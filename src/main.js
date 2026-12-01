import * as T from 'three';
import { loadReferenceTextures } from './textures.js';
import { createRoom } from './room.js';
import { canWalk, moveWithCollision, findPath } from './navigation.js';
import { Afternoon } from './afternoon.js';
import { progress } from './afternoon-state.js';
import { InteractionGuides } from './interaction-guides.js';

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
let renderer, room, camera, afternoon, guides;
let photoMode = false, capturing = false;
let entered = false, yaw = 0, pitch = -.03, destinationYaw, destinationPitch;
let path = [], activeView = 'room', guidedTarget = null, walking = false, blindsOpen = false, tvOn = true, lampOn = true;
let pointer = null, hover = null, lastPointer = null, modalPreviousFocus;
const keys = new Set(), raycaster = new T.Raycaster(), mouse = new T.Vector2();
const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimeout, audioCtx, ambience, soundOn = false;
function toast(text) { const node = $('#toast'); node.textContent = text; node.classList.add('visible'); clearTimeout(toastTimeout); toastTimeout = setTimeout(() => node.classList.remove('visible'), 3400); }
function enter(silent = false) {
  if (entered) return;
  entered = true; $('#welcome').classList.add('leaving');
  $('#plan-toggle').hidden = false;
  $('#guides-toggle').hidden = false;
  setTimeout(() => $('#welcome').hidden = true, 500);
  if (!silent && !guides?.enabled) toast('Click an object to try it, or turn on Hints to see the soft glows.');
}
function lookAt(point, immediate = false) {
  const dx = point[0] - camera.position.x, dz = point[2] - camera.position.z;
  destinationYaw = Math.atan2(-dx, -dz); destinationPitch = Math.atan2(point[1] - 1.65, Math.hypot(dx, dz));
  if (immediate) { yaw = destinationYaw; pitch = destinationPitch; destinationYaw = destinationPitch = undefined; }
}
function navigate(id, focusId = null) {
  if (!camera) return;
  enter(true); closeDetail(); clearHover();
  const view = VIEWS[id];
  const route = findPath(camera.position, { x: view.x, z: view.z });
  if (!route) { toast('There is furniture in the way. Try another spot.'); return; }
  path = route; activeView = id; guidedTarget = focusId; destinationYaw = destinationPitch = undefined;
  room.destination.visible = false;
  canvas.focus({ preventScroll: true });
  document.querySelectorAll('[data-view]').forEach(button => { const selected = button.dataset.view === id; button.classList.toggle('active', selected); button.setAttribute('aria-pressed', String(selected)); });
  if (motionReduced) { camera.position.x = view.x; camera.position.z = view.z; path = []; lookAt(focusId ? guides.target(focusId) : view.look, true); }
  else toast(`On your way to ${view.title.toLowerCase()}. Take your time.`);
}
function showDetail(tag, title, content) {
  if (photoMode) setPhotoMode(false);
  path = []; keys.clear(); room.destination.visible = false; hover = null; $('#hover-label').hidden = true;
  if ($('#modal-backdrop').hidden) modalPreviousFocus = document.activeElement;
  $('#detail-tag').textContent = tag; $('#detail-title').textContent = title; $('#detail-content').innerHTML = content;
  $('#modal-backdrop').hidden = false; $('#close-detail').focus();
  guides?.hide();
}
function closeDetail() {
  if ($('#modal-backdrop').hidden) return;
  if ($('#mv-stage')) $('#detail-content').replaceChildren();
  $('#modal-backdrop').hidden = true;
  if (afternoon) afternoon.active = null;
  guides?.update(performance.now(), entered && !photoMode);
  (modalPreviousFocus?.isConnected && modalPreviousFocus.offsetParent !== null ? modalPreviousFocus : canvas).focus({ preventScroll: true });
}
function textureImage(texture, alt) { return `<img class="detail-image" alt="${alt}" src="${texture.image.toDataURL('image/jpeg', .9)}">`; }
function openObject(id) {
  enter(true);
  if (afternoon?.open(id)) return;
  if (id === 'door') { afternoon.open('bag'); return; }
  if (id === 'swivelChair') { room.afternoonProps.spinChair(); toast('One little spin before you get back to your plans.'); return; }
  const content = {
    bed: () => showDetail('A SUNNY LITTLE CORNER', 'Just five more minutes.', '<p>Pink pillows, a patterned quilt, and a magazine you left halfway through. There is no hurry today. Stay in the sunshine a little longer.</p><button class="detail-action" data-action="blinds">Raise / lower the blinds</button>'),
    posters: () => showDetail('ALL THE THINGS I LOVE', 'All my favorites, right here.', `${textureImage(room.refs.posters[0], 'Music poster from the room reference')}<p>Music, movies, and magazine cutouts. Whenever you find a new favorite, there is always a little space left on the wall.</p>`),
    summer: () => showDetail('2013, FOREVER', 'The beach, next time.', `${textureImage(room.refs.summer, 'Summer collage poster')}<p>Put the places you dream of on the wall. One sunny afternoon, you will actually go.</p>`),
    collection: () => showDetail('MY VERY IMPORTANT COLLECTION', 'A weekend on every shelf.', '<p>Color-coded DVDs, treasured CD cases, and little dolls. Rearranging them could easily take a whole afternoon.</p><div class="playlist"><div>Movies & shows <span>ON REPEAT</span></div><div>CDs & players <span>MY FAVORITES</span></div><div>Dolls & keepsakes <span>KEEP FOREVER</span></div></div>'),
    tv: () => showDetail('CHANNEL 02', 'Saturday afternoon television.', `<div class="tv-card"><div><span>${tvOn ? 'SATURDAY<br>AFTERNOON' : 'STANDBY'}</span><small>${tvOn ? 'GOOD THINGS ARE ON THEIR WAY' : 'PRESS THE LITTLE BUTTON'}</small></div></div><p>A pink TV and matching VCR. Press the little button and give the afternoon some company.</p><button class="detail-action" data-action="tv">${tvOn ? 'Turn TV off' : 'Turn TV on'}</button>`),
    chair: () => showDetail('THE BEST SEAT IN THE ROOM', 'Saved you a seat.', '<p>An inflatable armchair, a purple throw, and a flower pillow. Put your headphones on. You could stay here for hours.</p><button class="detail-action" data-action="ambience">Toggle ambient sound</button>'),
    lamp: () => { lampOn = !lampOn; room.flowerLight.intensity = lampOn ? .7 : 0; room.glowMat.emissiveIntensity = lampOn ? .45 : 0; toast(lampOn ? 'The flower lamp is on. A little pink sunshine.' : 'Let the sunshine do its thing.'); },
    window: () => toggleBlinds(),
    laptop: () => showDetail('NOW PLAYING / AFTERNOON FAVORITES', 'Taylor Swift · Love Story', `<div class="mv-player"><div class="mv-toolbar"><span>Saturday video club</span><span>♡ Favorites</span></div><div id="mv-stage" class="mv-stage">${textureImage(room.refs.musicVideo, 'Taylor Swift in the Love Story music video')}<button class="mv-play" data-action="music-video" aria-label="Play Taylor Swift Love Story music video">▶<span>Play music video</span></button></div><div class="mv-caption"><strong>Love Story</strong><span>Taylor Swift · Official music video</span></div></div><p>A favorite video while you get ready. Sarah’s messages are waiting on your phone.</p><a class="task-secondary official-link" href="https://www.youtube.com/watch?v=8xg3vE8Ie_E" target="_blank" rel="noopener noreferrer">Watch on YouTube</a>`),
  };
  content[id]?.();
}
function toggleBlinds() { blindsOpen = !blindsOpen; toast(blindsOpen ? 'Blinds up. What a lovely day.' : 'A little softer light.'); }
function help() { showDetail('MAKE YOURSELF AT HOME', 'Make yourself at home.', '<ul><li>Soft light follows the real edges of interactive objects</li><li>Point at an outlined object to see its action, then click to try</li><li>Use Tab to focus an object and read its action</li><li>Use the guide note to find your next little task</li><li>Use Hints on / off for a quieter room</li><li>Click and drag to look around</li><li>Click the floor to walk there</li><li><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>: move forward, left, back, and right</li><li>Arrow keys: walk forward / back, turn left / right</li><li>Mouse wheel: move forward / back</li><li>The four buttons below take you to different corners</li><li><kbd>Esc</kbd>: close a window or stop walking</li></ul><p class="detail-note">On a touchscreen, drag to look and tap a glowing object or label. There is no countdown to this afternoon.</p>'); }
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
  thumbnail.getContext('2d').drawImage(output, 0, 0, thumbnail.width, thumbnail.height); afternoon.recordPhoto(thumbnail.toDataURL('image/jpeg', .55));
  const url = URL.createObjectURL(blob), anchor = document.createElement('a');
  anchor.href = url; anchor.download = `Saturday-2pm-${Date.now()}.png`; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
  setPhotoMode(false);
  $('#flash').classList.remove('active'); void $('#flash').offsetWidth; $('#flash').classList.add('active'); toast('Click. A little piece of the afternoon, saved.');
  } catch (error) { console.error('Photo capture failed:', error); toast('Could not save the photo. Please try again.'); }
  finally { capturing = false; }
}
function setPhotoMode(enabled) {
  if (enabled) { closeDetail(); enter(true); path = []; clearHover(); }
  photoMode = enabled; $('#photo-mode').hidden = !enabled; canvas.focus({ preventScroll: true });
  if (enabled) guides?.hide();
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

$('#enter').addEventListener('click', () => { enter(); canvas.focus({ preventScroll: true }); });
$('#start-message').addEventListener('click', () => { enter(); openObject('phone'); });
$('#help').addEventListener('click', help); $('#capture').addEventListener('click', capture); $('#sound').addEventListener('click', toggleSound);
$('#photo-shutter').addEventListener('click', capture); $('#cancel-photo').addEventListener('click', () => setPhotoMode(false));
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.view)));
$('#close-detail').addEventListener('click', closeDetail);
$('#modal-backdrop').addEventListener('click', event => { if (event.target === event.currentTarget) closeDetail(); });
$('#detail-content').addEventListener('click', event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'blinds') toggleBlinds();
  if (action === 'capture') capture();
  if (action === 'ambience') toggleSound();
  if (action === 'music-video') {
    $('#mv-stage').innerHTML = '<iframe title="Taylor Swift - Love Story official music video" src="https://www.youtube-nocookie.com/embed/8xg3vE8Ie_E?autoplay=1&rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
    $('#mv-stage iframe').focus();
  }
  if (action === 'tv') { tvOn = !tvOn; room.screenMaterial.map = tvOn ? room.tvTexture : null; room.screenMaterial.color.set(tvOn ? '#ffffff' : '#29242e'); room.screenMaterial.emissiveIntensity = tvOn ? .22 : 0; room.screenMaterial.needsUpdate = true; openObject('tv'); }
});
function toggleMap(value = $('#room-map').hidden) { $('#room-map').hidden = !value; $('#map-toggle').setAttribute('aria-expanded', String(value)); }
$('#map-toggle').addEventListener('click', () => toggleMap()); $('#close-map').addEventListener('click', () => toggleMap(false));
window.addEventListener('keydown', event => {
  if (!entered) {
    if (event.key === 'Tab') {
      const first = $('#enter'), last = $('#start-message');
      if (document.activeElement !== first && document.activeElement !== last) { event.preventDefault(); (event.shiftKey ? last : first).focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    return;
  }
  if (event.key === 'Escape') { closeDetail(); if (photoMode) setPhotoMode(false); path = []; keys.clear(); if (room) room.destination.visible = false; }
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
    event.preventDefault(); enter(true); path = []; destinationYaw = destinationPitch = undefined; keys.add(event.code);
  }
});
window.addEventListener('keyup', event => keys.delete(event.code)); window.addEventListener('blur', () => { keys.clear(); pointer = null; });
document.addEventListener('visibilitychange', () => { if (document.hidden) keys.clear(); });

function hitAt(clientX, clientY) {
  const rect = canvas.getBoundingClientRect(); mouse.set((clientX - rect.left) / rect.width * 2 - 1, -(clientY - rect.top) / rect.height * 2 + 1);
  raycaster.setFromCamera(mouse, camera);
  return raycaster.intersectObjects(room.scene.children, true).find(hit => effectivelyVisible(hit.object) && !hit.object.isPoints && hit.object !== room.destination);
}
function effectivelyVisible(object) { for (let current = object; current; current = current.parent) if (!current.visible) return false; return true; }
function interactionFor(object) { let p = object; while (p) { if (p.userData.interaction) return p.userData.interaction; p = p.parent; } return null; }
function clearHover() { hover = null; guides?.setHover(null); $('#hover-label').hidden = true; canvas.style.cursor = 'grab'; }
canvas.addEventListener('pointerdown', event => {
  if (!room || !$('#modal-backdrop').hidden || event.button !== 0) return;
  canvas.focus({ preventScroll: true }); canvas.setPointerCapture(event.pointerId);
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, dragged: false };
});
canvas.addEventListener('pointermove', event => {
  if (!room || !$('#modal-backdrop').hidden) return;
  lastPointer = { x: event.clientX, y: event.clientY };
  if (pointer && pointer.id === event.pointerId) {
    const dx = event.clientX - pointer.lastX, dy = event.clientY - pointer.lastY;
    if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) > 5) pointer.dragged = true;
    if (pointer.dragged) { enter(true); yaw -= dx * .0035; pitch = T.MathUtils.clamp(pitch - dy * .003, -1.05, .85); destinationYaw = destinationPitch = undefined; path = []; clearHover(); }
    pointer.lastX = event.clientX; pointer.lastY = event.clientY;
  } else {
    const hit = hitAt(event.clientX, event.clientY); hover = hit ? interactionFor(hit.object) : null;
    const label = $('#hover-label'); label.hidden = !hover;
    guides?.setHover(hover?.id || null);
    if (hover) { label.hidden = !!guides?.enabled; label.textContent = guides?.describe(hover.id) || hover.label; label.style.left = `${Math.max(8, Math.min(event.clientX + 17, innerWidth - 300))}px`; label.style.top = `${Math.min(event.clientY + 18, innerHeight - 75)}px`; canvas.style.cursor = 'pointer'; }
    else canvas.style.cursor = hit?.object === room.floor ? 'crosshair' : 'grab';
  }
});
canvas.addEventListener('pointerup', event => {
  if (!pointer || pointer.id !== event.pointerId) return;
  const clicked = !pointer.dragged; pointer = null;
  if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  if (!clicked || !room) return;
  const hit = hitAt(event.clientX, event.clientY); if (!hit) return;
  const item = interactionFor(hit.object);
  if (item) { openObject(item.id); return; }
  if (hit.object === room.floor) {
    enter(true); const route = findPath(camera.position, hit.point);
    if (route) { path = route; activeView = null; destinationYaw = destinationPitch = undefined; room.destination.position.set(hit.point.x, .018, hit.point.z); room.destination.visible = true; document.querySelectorAll('[data-view]').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); }); }
    else toast('There is furniture there. Try the floor beside it.');
  }
});
canvas.addEventListener('pointercancel', () => { pointer = null; clearHover(); });
canvas.addEventListener('pointerleave', clearHover);
canvas.addEventListener('wheel', event => {
  event.preventDefault(); if (!camera || !$('#modal-backdrop').hidden) return;
  enter(true); path = []; destinationYaw = destinationPitch = undefined;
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
    const refs = await loadReferenceTextures(); room = createRoom(renderer, refs); room.refs = refs;
    camera = new T.PerspectiveCamera(66, innerWidth / innerHeight, .035, 60); camera.rotation.order = 'YXZ';
    camera.position.set(VIEWS.room.x, 1.65, VIEWS.room.z); lookAt(VIEWS.room.look, true); resize();
    guides = new InteractionGuides({ room, camera, onOpen: openObject, onFind: (id, view) => { navigate(view, id); guides.setHover(id); }, reducedMotion: motionReduced });
    afternoon = new Afternoon({ show: showDetail, toast, onAudio: setListening, onCompose: () => setPhotoMode(true), onChange: state => { room.afternoonProps.setPacking(state); guides.setState(state); } });
    $('#welcome').focus({ preventScroll: true });
    $('#loading').style.opacity = 0; setTimeout(() => $('#loading').hidden = true, 550);
    let lastTime = performance.now();
    renderer.setAnimationLoop(now => {
      const dt = Math.min((now - lastTime) / 1000, .04); lastTime = now;
      if (document.hidden) return;
      walking = false;
      if ($('#modal-backdrop').hidden) {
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
          if (dist < travel) { camera.position.x = next.x; camera.position.z = next.z; path.shift(); if (!path.length) { room.destination.visible = false; if (activeView) lookAt(guidedTarget ? guides.target(guidedTarget) : VIEWS[activeView].look); } }
          else { const result = moveWithCollision(camera.position, dx / dist * travel, dz / dist * travel); camera.position.x = result.x; camera.position.z = result.z; }
          walking = true;
        }
        if (destinationYaw !== undefined) {
          const delta = Math.atan2(Math.sin(destinationYaw - yaw), Math.cos(destinationYaw - yaw)); yaw += delta * Math.min(1, dt * 5.5); pitch += (destinationPitch - pitch) * Math.min(1, dt * 5.5);
          if (Math.abs(delta) < .001 && Math.abs(destinationPitch - pitch) < .001) destinationYaw = destinationPitch = undefined;
        }
      }
      camera.position.y = 1.65 + (walking && !motionReduced ? Math.sin(now * .009) * .007 : 0);
      camera.rotation.set(pitch, yaw, 0, 'YXZ'); room.animate(now / 1000, blindsOpen);
      if (room.destination.visible) room.destination.scale.setScalar(1 + Math.sin(now * .004) * .07);
      const mapX = 10 + (camera.position.x + 3.8) / 7.6 * 160, mapY = 10 + (camera.position.z + 3.7) / 7.4 * 160;
      $('#map-player').setAttribute('cx', mapX); $('#map-player').setAttribute('cy', mapY); $('#map-heading').setAttribute('d', `M${mapX} ${mapY}l${-Math.sin(yaw) * 14} ${-Math.cos(yaw) * 14}`);
      renderer.render(room.scene, camera);
      guides.update(now, entered && $('#modal-backdrop').hidden && !photoMode);
      guides.render(renderer);
    });
    // Read-only scene diagnostics for local QA; omitted from production builds.
    if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__roomDebug = {
      snapshot: () => ({ ready: true, position: camera.position.toArray(), yaw, pitch, pathLength: path.length, canWalk: canWalk(camera.position.x, camera.position.z), blindsOpen, tvOn, entered, photoMode, chairRotation: room.afternoonProps.chairRotation, tasks: { progress: progress(afternoon.state), song: afternoon.state.song, destination: afternoon.state.destination, packed: afternoon.state.packed, zipped: afternoon.state.zipped, photoCount: afternoon.state.photoCount, reply: afternoon.state.reply, route: afternoon.state.route, headphonesTried: afternoon.state.headphonesTried }, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
      objects: () => [...room.interactives].map(([id, object]) => { const box = new T.Box3().setFromObject(object), anchor = object.userData.pickAnchor ? object.localToWorld(object.userData.pickAnchor.clone()) : object.userData.pickAtOrigin ? object.getWorldPosition(new T.Vector3()) : box.getCenter(new T.Vector3()), point = anchor.project(camera); return { id, x: (point.x + 1) / 2 * innerWidth, y: (1 - point.y) / 2 * innerHeight, visible: effectivelyVisible(object) && point.z > -1 && point.z < 1 }; }),
      floorPoint: (x, z) => { const point = new T.Vector3(x, .01, z).project(camera); return { x: (point.x + 1) / 2 * innerWidth, y: (1 - point.y) / 2 * innerHeight }; },
      contours: () => guides.outlines.diagnostics(),
    };
  } catch (error) {
    console.error('Room initialization failed:', error);
    $('#loading').hidden = true; $('#fatal').hidden = false;
    if (renderer) $('#fatal p').textContent = `The room assets could not load. Please reload and try again. ${error.message}`;
  }
}
boot();
