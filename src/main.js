import * as T from 'three';
import { loadReferenceTextures } from './textures.js';
import { newspaperIllustration } from './desk-details.js';
import { createRoom } from './room.js';
import { canWalk, moveWithCollision, findPath } from './navigation.js';
import { Exploration } from './exploration.js';
import { gameDesktop } from './games.js';
import { ObjectDrag } from './object-drag.js';
import { createOnboarding } from './onboarding.js';

const $ = selector => document.querySelector(selector);
const canvas = $('#room');
const icons = {
  sound: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  camera: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="m8 6 1-3h6l1 3"/><circle cx="12" cy="13" r="4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.4 9a2.7 2.7 0 1 1 4.8 1.6c-1.3 1-2.2 1.3-2.2 3M12 17v.1"/>',
  room: '<path d="m3 10 9-7 9 7v10H3V10Z"/><path d="M9 20v-7h6v7"/>',
  bed: '<path d="M3 6v15m18-10v10M3 17h18M3 11h18v6M6 11V7h6v4m0 0V7h6v4"/>',
  disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M5.6 10A7 7 0 0 1 10 5.6M14 18.4a7 7 0 0 0 4.4-4.4"/>',
  desk: '<path d="M3 13h18M5 13v8m14-8v8M7 4h10v7H7zM10 11v2m4-2v2M4 17h3m10 0h3"/>',
  map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16"/>',
};
document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[node.dataset.icon]}</svg>`; });

const VIEWS = {
  room: { x: 1.56, z: 3.03, look: [-.25, 1.1, -2.9], title: 'The room' },
  bed: { x: -1.06, z: 1.45, look: [-2.45, .91, -1.25], title: 'Bedside' },
  collection: { x: .85, z: .4, look: [3.05, 1.48, -1.4], title: 'Collection' },
  desk: { x: -1.19, z: 1.97, look: [-2.32, 1.16, 3.1], title: 'The desk' },
};
const EYE_HEIGHT = 1.12;
let renderer, room, camera, exploration, mover;
const onboarding = createOnboarding(() => { enter(); canvas.focus({ preventScroll: true }); });
let photoMode = false, capturing = false;
let entered = false, yaw = 0, pitch = -.03, destinationYaw, destinationPitch;
let path = [], activeView = 'room', walking = false, blindsOpen = false, tvOn = true, lampOn = true;
let seated = null, seatTransition = null;
let pointer = null, hover = null, lastPointer = null, modalPreviousFocus;
const keys = new Set(), raycaster = new T.Raycaster(), mouse = new T.Vector2();
const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimeout, audioCtx, ambience, soundOn = false;
function toast(text) { const node = $('#toast'); node.textContent = text; node.classList.add('visible'); clearTimeout(toastTimeout); toastTimeout = setTimeout(() => node.classList.remove('visible'), 3400); }
function enter(silent = false) {
  if (entered) return;
  entered = true; $('#welcome').classList.add('leaving');
  setTimeout(() => $('#welcome').hidden = true, 500);
}
function lookAt(point, immediate = false) {
  const dx = point[0] - camera.position.x, dz = point[2] - camera.position.z;
  destinationYaw = Math.atan2(-dx, -dz); destinationPitch = Math.atan2(point[1] - camera.position.y, Math.hypot(dx, dz));
  if (immediate) { yaw = destinationYaw; pitch = destinationPitch; destinationYaw = destinationPitch = undefined; }
}
function navigate(id) {
  if (!camera) return;
  enter(true); closeDetail(); standUp(); clearHover();
  const view = VIEWS[id];
  const route = findPath(camera.position, { x: view.x, z: view.z });
  if (!route) { toast('There is furniture in the way. Try another spot.'); return; }
  path = route; activeView = id; destinationYaw = destinationPitch = undefined;
  room.destination.visible = false;
  canvas.focus({ preventScroll: true });
  document.querySelectorAll('[data-view]').forEach(button => { const selected = button.dataset.view === id; button.classList.toggle('active', selected); button.setAttribute('aria-pressed', String(selected)); });
  if (motionReduced) { camera.position.x = view.x; camera.position.z = view.z; path = []; lookAt(view.look, true); }
  else toast(`On your way to ${view.title.toLowerCase()}. Take your time.`);
}
function standUp() {
  if (!seated) return;
  const saved = seated.standing;
  let spot = { x: saved[0], z: saved[2] };
  if (!canWalk(spot.x, spot.z)) {
    const candidates = [];
    for (let x = -3.4; x <= 3.4; x += .2) for (let z = -3.3; z <= 3.3; z += .2) if (canWalk(x, z)) candidates.push({ x, z });
    spot = candidates.sort((a,b)=>Math.hypot(a.x-saved[0],a.z-saved[2])-Math.hypot(b.x-saved[0],b.z-saved[2]))[0] || VIEWS.room;
  }
  room.interactives.get(seated.id).userData.occupied = false;
  seated = seatTransition = null; camera.position.set(spot.x, EYE_HEIGHT, spot.z);
  destinationYaw = destinationPitch = undefined; path = []; keys.clear();
  $('#stand-up').hidden = true;
}
function sitOn(id) {
  if (seated?.id === id) return;
  closeDetail(); standUp(); mover.end(); clearHover(); keys.clear(); path = [];
  const object = room.interactives.get(id);
  const target = object.localToWorld(new T.Vector3(...(id === 'bed' ? [.45,1.4,1.12] : [0,1.32,.1])));
  const look = id === 'bed' ? object.localToWorld(new T.Vector3(.02,.8,.2)) : room.interactives.get('laptop').getWorldPosition(new T.Vector3()).add(new T.Vector3(0,.12,0));
  seated = { id, standing: camera.position.toArray(), eyeHeight: target.y };
  object.userData.occupied = true;
  const dx=look.x-target.x, dz=look.z-target.z, targetYaw=Math.atan2(-dx,-dz);
  const turn=Math.atan2(Math.sin(targetYaw-yaw),Math.cos(targetYaw-yaw));
  seatTransition = { from: camera.position.clone(), to: target, yaw, turn, pitch, targetPitch: Math.atan2(look.y-target.y,Math.hypot(dx,dz)), elapsed:0 };
  destinationYaw = destinationPitch = undefined; activeView = null; room.destination.visible = false;
  document.querySelectorAll('[data-view]').forEach(button=>{button.classList.remove('active');button.setAttribute('aria-pressed','false');});
  $('#stand-up').hidden = false; canvas.focus({preventScroll:true});
  if (motionReduced) { camera.position.copy(target); yaw += turn; pitch=seatTransition.targetPitch; seatTransition=null; }
}
$('#stand-up').addEventListener('click',()=>{standUp();canvas.focus({preventScroll:true});});
function showDetail(tag, title, content) {
  if (photoMode) setPhotoMode(false);
  path = []; keys.clear(); room.destination.visible = false; hover = null;
  if ($('#modal-backdrop').hidden) modalPreviousFocus = document.activeElement;
  $('#detail-tag').textContent = tag; $('#detail-title').textContent = title; $('#detail-content').innerHTML = content;
  $('#modal-backdrop').hidden = false; $('#close-detail').focus();
}
function closeDetail() {
  if ($('#modal-backdrop').hidden) return;
  $('#modal-backdrop').hidden = true;
  if (exploration) exploration.active = null;
  (modalPreviousFocus?.isConnected && modalPreviousFocus.offsetParent !== null ? modalPreviousFocus : canvas).focus({ preventScroll: true });
}
function textureImage(texture, alt) { return `<img class="detail-image" alt="${alt}" src="${texture.image.toDataURL('image/jpeg', .9)}">`; }
function exhibitPreview(object, above = false) {
  const scene = new T.Scene(); scene.background = new T.Color('#f2e3ec'); scene.environment = room.scene.environment; scene.environmentIntensity = above ? .4 : .16;
  const copy = object.clone(true); copy.position.set(0, 0, 0); copy.rotation.set(0, 0, 0); scene.add(copy);
  const bounds = new T.Box3().setFromObject(copy), center = bounds.getCenter(new T.Vector3()), size = bounds.getSize(new T.Vector3()); copy.position.sub(center);
  scene.add(new T.HemisphereLight('#fff5ef', '#b895a9', .65));
  const light = new T.DirectionalLight('#fff6e8', above ? 1.3 : 1.1); light.position.set(-2, 3, 4); scene.add(light);
  const length = Math.max(size.x, size.y, size.z, .1), lens = new T.PerspectiveCamera(35, 1, .001, 50); if (above) lens.position.set(length * .25,length * 1.65,length * 1.45); else lens.position.set(length * .12, length * .08, length * 2.3); lens.lookAt(0, 0, 0);
  const target = new T.WebGLRenderTarget(384, 384), previous = renderer.getRenderTarget();
  target.texture.colorSpace = T.SRGBColorSpace;
  try {
    renderer.setRenderTarget(target); renderer.render(scene, lens);
    const pixels = new Uint8Array(384 * 384 * 4); renderer.readRenderTargetPixels(target, 0, 0, 384, 384, pixels);
    const output = document.createElement('canvas'); output.width = output.height = 384; const ctx = output.getContext('2d'), data = ctx.createImageData(384, 384);
    for (let row = 0; row < 384; row++) data.data.set(pixels.subarray(row * 1536, (row + 1) * 1536), (383 - row) * 1536);
    ctx.putImageData(data, 0, 0); return `<img src="${output.toDataURL('image/png')}" alt="A closer look at this object">`;
  } finally { renderer.setRenderTarget(previous); target.dispose(); }
}
function openObject(id) {
  enter(true);
  if (exploration?.open(id)) return;
  if (id === 'door') { showDetail('HER LITTLE WORLD', 'A door to another Saturday.', '<p>This was where Mom listened to music, covered the walls with her favorites, and dreamed about the world outside.</p>'); return; }
  if (id === 'swivelChair' || id === 'bed') { sitOn(id); return; }
  if (id === 'deskLamp') { room.deskDetails.toggleLamp(); return; }
  if (id.startsWith('desk-drawer-')) { const drawer=room.deskDetails.toggleDrawer(id,camera.position); if(drawer?.open) showDrawer(id); return; }
  const object = room.interactives.get(id), exhibit = object?.userData.exhibit;
  if (object?.userData.newspaper) { const paper=object.userData.newspaper; showDetail('SUMMER / 2016',paper.headline,`<article class="newspaper-reader"><header>${exhibit.title}<small>SUMMER EDITION · 2016</small></header><div class="newspaper-city" aria-hidden="true">${newspaperIllustration}</div><h3>${paper.headline}</h3><div class="newspaper-columns">${paper.article.map(paragraph=>`<p>${paragraph}</p>`).join('')}</div><footer>A little piece of Mom’s neighborhood.</footer></article><button class="detail-action" data-desk-inspect="desk-drawer-newspapers">Back to the newspaper drawer</button>`);return; }
  if (exhibit) { showDetail('A LITTLE PIECE OF HER WORLD', exhibit.title, `<div class="exhibit-preview">${exhibitPreview(object,exhibit.previewAbove)}</div><p>${exhibit.story}</p>${id.startsWith('desk-') ? `<button class="detail-action" data-desk-inspect="${room.deskDetails.drawers.find(d=>d.itemIds.includes(id))?.id}">Back to the drawer</button>` : ''}${exhibit.details ? `<dl class="clothing-details">${exhibit.details.map(([label,text])=>`<div><dt>${label}</dt><dd>${text}</dd></div>`).join('')}</dl>` : ''}`); return; }
  if (id === 'wardrobeCurtain') { room.wardrobe.toggle(); return; }
  if (id === 'wardrobe') { if (!room.wardrobe.open) room.wardrobe.toggle(); return; }
  if (object?.userData.decorPhoto) { const photo = object.userData.decorPhoto; showDetail('ON MOM’S WALL', photo.caption, textureImage(photo.texture, photo.caption)); return; }
  const content = {
    posters: () => showDetail('ALL THE THINGS I LOVE', 'All my favorites, right here.', `${textureImage(room.refs.posters[0], 'Music poster from the room reference')}<p>Music, movies, and magazine cutouts. Whenever you find a new favorite, there is always a little space left on the wall.</p>`),
    summer: () => showDetail('2013, FOREVER', 'The beach, next time.', `${textureImage(room.refs.summer, 'Summer collage poster')}<p>Put the places you dream of on the wall. One sunny afternoon, you will actually go.</p>`),
    collection: () => showDetail('MY VERY IMPORTANT COLLECTION', 'A weekend on every shelf.', '<p>Color-coded DVDs, treasured CD cases, and little dolls. Rearranging them could easily take a whole afternoon.</p><div class="playlist"><div>Movies & shows <span>ON REPEAT</span></div><div>CDs & players <span>MY FAVORITES</span></div><div>Dolls & keepsakes <span>KEEP FOREVER</span></div></div>'),
    tv: () => showDetail('MOM’S TV', 'A Saturday talent show.', `<div class="tv-still ${tvOn ? '' : 'is-off'}">${textureImage(room.refs.tvStage, 'The talent-show stage from your supplied screenshot')}${!tvOn ? '<span>STANDBY</span>' : ''}</div><p>A favorite talent show on the little pink TV.</p><button class="detail-action" data-action="tv">${tvOn ? 'Turn TV off' : 'Turn TV on'}</button>`),
    chair: () => showDetail('THE BEST SEAT IN THE ROOM', 'Saved you a seat.', '<p>An inflatable armchair, a purple throw, and a flower pillow. Put your headphones on. You could stay here for hours.</p><button class="detail-action" data-action="ambience">Toggle ambient sound</button>'),
    lamp: () => { lampOn = !lampOn; room.flowerLight.intensity = lampOn ? .7 : 0; room.glowMat.emissiveIntensity = lampOn ? .45 : 0; toast(lampOn ? 'The flower lamp is on. A little pink sunshine.' : 'Let the sunshine do its thing.'); },
    window: () => toggleBlinds(),
    laptop: () => showLaptop(),
  };
  content[id]?.();
}
function showDrawer(id) {
  const drawer=room.deskDetails.drawers.find(d=>d.id===id);if(!drawer)return;
  showDetail('INSIDE MOM’S DESK',drawer.title,`<div class="drawer-preview">${exhibitPreview(drawer.object,true)}</div><p>${drawer.description}</p><div class="drawer-items">${drawer.itemIds.map(itemId=>`<button data-desk-item="${itemId}">${room.deskDetails.items.get(itemId).userData.exhibit.title}</button>`).join('')}</div><button class="detail-action" data-desk-close="${id}">Close drawer</button>`);
}
function toggleBlinds() { blindsOpen = !blindsOpen; toast(blindsOpen ? 'Blinds up. What a lovely day.' : 'A little softer light.'); }
function showLaptop(selectedId) { showDetail('SUMMER / 2016', 'Mom’s computer', gameDesktop(room.refs, selectedId)); }
function help() { showDetail('MAKE YOURSELF AT HOME', 'Room controls', '<ul><li>WASD: walk around</li><li>Drag empty space to look around</li><li>Click objects to see what they do</li><li>Click the desk chair or bed to sit down</li><li>Stand up: use the button, WASD, or click the floor</li><li>Drag small objects to move them; the bed stays in place</li><li>Click the floor to walk there</li><li>The four small buttons on the right visit different corners</li><li>Esc: close a window or stop walking</li></ul><p>There is no checklist, timer, or order to follow.</p>'); }
async function capture() {
  if (!renderer || capturing) return;
  capturing = true;
  closeDetail();
  try {
  renderer.render(room.scene, camera);
  let output = renderer.domElement;
  if (photoMode) {
    const frame = $('#viewfinder-guide').getBoundingClientRect(), rect = canvas.getBoundingClientRect(), ratio = output.width / rect.width;
    const crop = document.createElement('canvas'); crop.width = Math.round(frame.width * ratio); crop.height = Math.round(frame.height * ratio);
    crop.getContext('2d').drawImage(output, (frame.left - rect.left) * ratio, (frame.top - rect.top) * ratio, frame.width * ratio, frame.height * ratio, 0, 0, crop.width, crop.height); output = crop;
  }
  const blob = await new Promise(resolve => output.toBlob(resolve, 'image/png'));
  if (!blob) { toast('Could not save the photo. Please try again.'); return; }
  const thumbnail = document.createElement('canvas'); thumbnail.width = 480; thumbnail.height = Math.round(output.height / output.width * 480);
  thumbnail.getContext('2d').drawImage(output, 0, 0, thumbnail.width, thumbnail.height); exploration.recordPhoto(thumbnail.toDataURL('image/jpeg', .55));
  const url = URL.createObjectURL(blob), anchor = document.createElement('a');
  anchor.href = url; anchor.download = `Saturday-2pm-${Date.now()}.png`; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
  setPhotoMode(false);
  $('#flash').classList.remove('active'); void $('#flash').offsetWidth; $('#flash').classList.add('active'); toast('Click. A little piece of Mom’s room, saved.');
  } catch (error) { console.error('Photo capture failed:', error); toast('Could not save the photo. Please try again.'); }
  finally { capturing = false; }
}
function setPhotoMode(enabled) {
  if (enabled) { closeDetail(); enter(true); path = []; clearHover(); }
  photoMode = enabled; $('#photo-mode').hidden = !enabled; canvas.focus({ preventScroll: true });
  if (enabled) toast('Find your angle. Press Space or the shutter when you are ready.');
}
async function setListening(enabled, volume) {
  if (enabled !== soundOn) await toggleSound();
  if (ambience && audioCtx) ambience.gain.setTargetAtTime(enabled ? volume * .32 : 0, audioCtx.currentTime, .12);
}
async function toggleSound() {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      ambience = audioCtx.createGain(); ambience.gain.value = 0; ambience.connect(audioCtx.destination);
      // Gentle, original room tone; no copyrighted recording or automatic playback.
      const buffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 3, audioCtx.sampleRate), data = buffer.getChannelData(0);
      let last = 0; for (let i = 0; i < data.length; i++) { last = (last + (Math.random() * 2 - 1) * .025) / 1.025; data[i] = last; }
      const noise = audioCtx.createBufferSource(); noise.buffer = buffer; noise.loop = true;
      const lowpass = audioCtx.createBiquadFilter(); lowpass.type = 'lowpass'; lowpass.frequency.value = 650; noise.connect(lowpass); lowpass.connect(ambience); noise.start();
      for (const frequency of [196, 293.66, 440]) { const tone = audioCtx.createOscillator(), gain = audioCtx.createGain(); tone.type = 'sine'; tone.frequency.value = frequency; gain.gain.value = .002; tone.connect(gain); gain.connect(ambience); tone.start(); }
    }
    await audioCtx.resume(); soundOn = !soundOn;
    ambience.gain.setTargetAtTime(soundOn ? .32 : 0, audioCtx.currentTime, .5);
    $('#sound').setAttribute('aria-pressed', String(soundOn)); $('#sound').setAttribute('aria-label', soundOn ? 'Turn ambient sound off' : 'Turn ambient sound on');
    toast(soundOn ? 'A little breeze. A little company.' : 'A quiet moment, just for you.');
  } catch { toast('Ambient sound is unavailable in this browser. You can keep exploring.'); }
}

$('#help').addEventListener('click', help); $('#capture').addEventListener('click', () => setPhotoMode(true)); $('#sound').addEventListener('click', toggleSound);
$('#photo-shutter').addEventListener('click', capture); $('#cancel-photo').addEventListener('click', () => setPhotoMode(false));
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.view)));
$('#close-detail').addEventListener('click', closeDetail);
$('#modal-backdrop').addEventListener('click', event => { if (event.target === event.currentTarget) closeDetail(); });
$('#detail-content').addEventListener('click', event => {
  const drawerClose=event.target.closest('[data-desk-close]')?.dataset.deskClose;
  const drawerInspect=event.target.closest('[data-desk-inspect]')?.dataset.deskInspect;
  const drawerItem=event.target.closest('[data-desk-item]')?.dataset.deskItem;
  if(drawerClose){room.deskDetails.setDrawer(drawerClose,false);closeDetail();return;}
  if(drawerInspect){showDrawer(drawerInspect);return;}
  if(drawerItem){openObject(drawerItem);return;}

  const game = event.target.closest('[data-game]')?.dataset.game;
  if (game) { showLaptop(game === 'desktop' ? null : game); (game === 'desktop' ? document.querySelector('.desktop-icon') : document.querySelector('.game-window-bar button'))?.focus(); return; }
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'blinds') toggleBlinds();
  if (action === 'capture') capture();
  if (action === 'ambience') toggleSound();
  if (action === 'tv') { tvOn = !tvOn; room.screenMaterial.map = tvOn ? room.tvTexture : null; room.screenMaterial.color.set(tvOn ? '#ffffff' : '#29242e'); room.screenMaterial.emissiveIntensity = tvOn ? .22 : 0; room.screenMaterial.needsUpdate = true; openObject('tv'); }
});
function toggleMap(value = $('#room-map').hidden) { $('#room-map').hidden = !value; $('#map-toggle').setAttribute('aria-expanded', String(value)); }
$('#map-toggle').addEventListener('click', () => toggleMap()); $('#close-map').addEventListener('click', () => toggleMap(false));
window.addEventListener('keydown', event => {
  if (!entered) {
    if (event.key === 'Tab') {
      const buttons = [...$('#welcome').querySelectorAll('button')].filter(node => !node.hidden);
      const first = buttons[0], last = buttons.at(-1);
      if (!buttons.includes(document.activeElement)) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    return;
  }
  if (event.key === 'Escape') { const hadDetail = !$('#modal-backdrop').hidden; closeDetail(); if (!hadDetail) standUp(); if (photoMode) setPhotoMode(false); pointer = null; mover?.end(); path = []; keys.clear(); if (room) room.destination.visible = false; }
  if (photoMode && event.code === 'Space') { event.preventDefault(); capture(); return; }
  if (!$('#modal-backdrop').hidden) {
    if (event.key === 'Tab') {
      const focusable = [...$('#detail').querySelectorAll('button, a[href], input, [tabindex="0"]')];
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    return;
  }
  if (/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(event.code) && !['INPUT', 'TEXTAREA', 'BUTTON', 'A'].includes(document.activeElement.tagName)) {
    event.preventDefault(); enter(true); if (/^(Key[WASD]|Arrow(Up|Down))$/.test(event.code)) standUp(); path = []; destinationYaw = destinationPitch = undefined; keys.add(event.code);
  }
});
window.addEventListener('keyup', event => keys.delete(event.code)); window.addEventListener('blur', () => { keys.clear(); pointer = null; mover?.end(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) keys.clear(); });

function hitAt(clientX, clientY) {
  const rect = canvas.getBoundingClientRect(); mouse.set((clientX - rect.left) / rect.width * 2 - 1, -(clientY - rect.top) / rect.height * 2 + 1);
  raycaster.setFromCamera(mouse, camera);
  return raycaster.intersectObjects(room.scene.children, true).find(hit => effectivelyVisible(hit.object) && !hit.object.isPoints && hit.object !== room.destination);
}
function effectivelyVisible(object) { for (let current = object; current; current = current.parent) if (!current.visible) return false; return true; }
function interactionFor(object) { let p = object; while (p) { if (p.userData.interaction) return p.userData.interaction; p = p.parent; } return null; }
function clearHover() { hover = null; canvas.style.cursor = 'grab'; }
canvas.addEventListener('pointerdown', event => {
  if (!entered || !room || !$('#modal-backdrop').hidden || event.button !== 0) return;
  canvas.focus({ preventScroll: true }); canvas.setPointerCapture(event.pointerId);
  const hit = hitAt(event.clientX, event.clientY), item = !photoMode && hit && interactionFor(hit.object);
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, dragged: false, object: item?.id, hit: hit?.point.clone(), mesh: hit?.object };
});
canvas.addEventListener('pointermove', event => {
  if (!entered || !room || !$('#modal-backdrop').hidden) return;
  if (pointer && pointer.id === event.pointerId) {
    const dx = event.clientX - pointer.lastX, dy = event.clientY - pointer.lastY;
    if (!pointer.dragged && Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 7) {
      pointer.dragged = true;
      if (pointer.object) mover.begin(pointer.object, pointer.hit, pointer.mesh);
      path = []; destinationYaw = destinationPitch = undefined;
    }
    if (pointer.dragged) {
      if (mover.active) { hitAt(event.clientX, event.clientY); mover.move(raycaster.ray); canvas.style.cursor = 'grabbing'; }
      else { yaw -= dx * .0035; pitch = T.MathUtils.clamp(pitch - dy * .003, -1.05, .85); }
    }
    pointer.lastX = event.clientX; pointer.lastY = event.clientY;
  }
});
canvas.addEventListener('pointerup', event => {
  if (!pointer || pointer.id !== event.pointerId) return;
  const clicked = !pointer.dragged; pointer = null; mover.end(); clearHover();
  if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  if (!clicked || !room || photoMode) return;
  const hit = hitAt(event.clientX, event.clientY); if (!hit) return;
  const item = interactionFor(hit.object);
  if (item) { openObject(item.id); return; }
  if (hit.object === room.floor) {
    standUp();
    const route = findPath(camera.position, hit.point);
    if (route) { path = route; activeView = null; destinationYaw = destinationPitch = undefined; document.querySelectorAll('[data-view]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); }); }
  }
});
canvas.addEventListener('pointercancel', () => { pointer = null; mover?.end(); clearHover(); });
canvas.addEventListener('pointerleave', clearHover);
canvas.addEventListener('wheel', event => {
  event.preventDefault(); if (!entered || !camera || !$('#modal-backdrop').hidden) return;
  enter(true); standUp(); path = []; destinationYaw = destinationPitch = undefined;
  const amount = T.MathUtils.clamp(event.deltaY * -.002, -.4, .4);
  const next = moveWithCollision(camera.position, -Math.sin(yaw) * amount, -Math.cos(yaw) * amount); camera.position.x = next.x; camera.position.z = next.z;
}, { passive: false });

function resize() {
  if (!renderer) return;
  renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight;
  camera.fov = innerWidth < 600 ? 78 : 70; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
async function boot() {
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.13; renderer.outputColorSpace = T.SRGBColorSpace;
    await document.fonts.load('16px DotGothic16');
    const refs = await loadReferenceTextures(); room = createRoom(renderer, refs); room.refs = refs;
    camera = new T.PerspectiveCamera(66, innerWidth / innerHeight, .035, 60); camera.rotation.order = 'YXZ';
    camera.position.set(VIEWS.room.x, EYE_HEIGHT, VIEWS.room.z); lookAt(VIEWS.room.look, true); resize();
    mover = new ObjectDrag(room, camera);
    exploration = new Exploration({ show: showDetail, onAudio: setListening, onChange: state => room.afternoonProps.setPacking(state) });
    $('#welcome').focus({ preventScroll: true });
    $('#loading').style.opacity = 0; setTimeout(() => $('#loading').hidden = true, 550);
    let lastTime = performance.now();
    renderer.setAnimationLoop(now => {
      const dt = Math.min((now - lastTime) / 1000, .04); lastTime = now;
      if (document.hidden) return;
      walking = false;
      if (seatTransition) {
        const transition=seatTransition; transition.elapsed=Math.min(1,transition.elapsed+dt/.7);
        const t=transition.elapsed*transition.elapsed*(3-2*transition.elapsed);
        camera.position.lerpVectors(transition.from,transition.to,t); yaw=transition.yaw+transition.turn*t; pitch=transition.pitch+(transition.targetPitch-transition.pitch)*t;
        if(transition.elapsed===1)seatTransition=null;
      }
      if (entered && $('#modal-backdrop').hidden && !mover.active && !seatTransition) {
        if (keys.has('ArrowLeft')) yaw += dt * 1.1;
        if (keys.has('ArrowRight')) yaw -= dt * 1.1;
        const forward = Number(keys.has('KeyW') || keys.has('ArrowUp')) - Number(keys.has('KeyS') || keys.has('ArrowDown'));
        const right = Number(keys.has('KeyD')) - Number(keys.has('KeyA'));
        if (forward || right) {
          const speed = dt * 1.8 / Math.max(1, Math.hypot(forward, right));
          const next = moveWithCollision(camera.position, (-Math.sin(yaw) * forward + Math.cos(yaw) * right) * speed, (-Math.cos(yaw) * forward - Math.sin(yaw) * right) * speed);
          walking = Math.hypot(next.x - camera.position.x, next.z - camera.position.z) > .0001; camera.position.x = next.x; camera.position.z = next.z;
        }
        if (path.length) {
          const next = path[0], dx = next.x - camera.position.x, dz = next.z - camera.position.z, dist = Math.hypot(dx, dz), travel = dt * 2.1;
          if (dist < travel) { camera.position.x = next.x; camera.position.z = next.z; path.shift(); if (!path.length) { room.destination.visible = false; if (activeView) lookAt(VIEWS[activeView].look); } }
          else { const result = moveWithCollision(camera.position, dx / dist * travel, dz / dist * travel); camera.position.x = result.x; camera.position.z = result.z; }
          walking = true;
        }
        if (destinationYaw !== undefined) {
          const delta = Math.atan2(Math.sin(destinationYaw - yaw), Math.cos(destinationYaw - yaw)); yaw += delta * Math.min(1, dt * 5.5); pitch += (destinationPitch - pitch) * Math.min(1, dt * 5.5);
          if (Math.abs(delta) < .001 && Math.abs(destinationPitch - pitch) < .001) destinationYaw = destinationPitch = undefined;
        }
      }
      if (!seatTransition) camera.position.y = (seated?.eyeHeight || EYE_HEIGHT) + (walking && !motionReduced ? Math.sin(now * .009) * .007 : 0);
      camera.rotation.set(pitch, yaw, 0, 'YXZ'); room.animate(now / 1000, blindsOpen);
      if (room.destination.visible) room.destination.scale.setScalar(1 + Math.sin(now * .004) * .07);
      const mapX = 10 + (camera.position.x + 3.8) / 7.6 * 160, mapY = 10 + (camera.position.z + 3.7) / 7.4 * 160;
      $('#map-player').setAttribute('cx', mapX); $('#map-player').setAttribute('cy', mapY); $('#map-heading').setAttribute('d', `M${mapX} ${mapY}l${-Math.sin(yaw) * 14} ${-Math.cos(yaw) * 14}`);
      renderer.render(room.scene, camera);
    });
    // Read-only scene diagnostics for local QA; omitted from production builds.
    if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__roomDebug = {
      snapshot: () => ({ ready: true, position: camera.position.toArray(), yaw, pitch, pathLength: path.length, canWalk: canWalk(camera.position.x, camera.position.z), seated: seated?.id || null, seatTransition: !!seatTransition, blindsOpen, wardrobeOpen: room.wardrobe.open, deskLampOn: room.deskDetails.lampOn, drawers: room.deskDetails.drawers.map(d=>({id:d.id,open:d.open,offset:d.object.position.z,itemsVisible:d.contents.visible})), tvOn, entered, photoMode, chairRotation: room.afternoonProps.chairRotation, exploring: { song: exploration.state.song, packed: exploration.state.packed, photoCount: exploration.state.photoCount, headphonesOn: exploration.state.headphonesOn }, storyPage: onboarding.page, dragging: mover.active?.id || null, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
      objects: () => [...room.interactives].map(([id, object]) => { const box = new T.Box3().setFromObject(object), anchor = object.userData.pickAnchor ? object.localToWorld(object.userData.pickAnchor.clone()) : object.userData.pickAtOrigin ? object.getWorldPosition(new T.Vector3()) : box.getCenter(new T.Vector3()), point = anchor.project(camera); return { id, x: (point.x + 1) / 2 * innerWidth, y: (1 - point.y) / 2 * innerHeight, visible: effectivelyVisible(object) && point.z > -1 && point.z < 1 }; }),
      floorPoint: (x, z) => { const point = new T.Vector3(x, .01, z).project(camera); return { x: (point.x + 1) / 2 * innerWidth, y: (1 - point.y) / 2 * innerHeight }; },
      objectPositions: () => [...room.interactives].map(([id, object]) => ({ id, world: object.getWorldPosition(new T.Vector3()).toArray() })),
    };
  } catch (error) {
    console.error('Room initialization failed:', error);
    $('#loading').hidden = true; $('#fatal').hidden = false;
    if (renderer) $('#fatal p').textContent = `The room assets could not load. Please reload and try again. ${error.message}`;
  }
}
boot();
