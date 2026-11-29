import * as T from 'three';
import { loadReferenceTextures } from './textures.js';
import { createRoom } from './room.js';
import { canWalk, moveWithCollision, findPath } from './navigation.js';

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
  room: { x: 1.56, z: 3.03, look: [-.25, 1.1, -2.9], title: '我的房间' },
  bed: { x: -1.06, z: 1.45, look: [-2.45, .91, -1.25], title: '阳光床边' },
  collection: { x: .85, z: .4, look: [3.05, 1.48, -1.4], title: '我的收藏' },
  desk: { x: -1.19, z: 1.97, look: [-2.32, 1.16, 3.1], title: '书桌时光' },
};
let renderer, room, camera;
let entered = false, yaw = 0, pitch = -.03, destinationYaw, destinationPitch;
let path = [], activeView = 'room', walking = false, blindsOpen = false, tvOn = true, lampOn = true;
let pointer = null, hover = null, lastPointer = null, modalPreviousFocus;
const keys = new Set(), raycaster = new T.Raycaster(), mouse = new T.Vector2();
const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let toastTimeout, audioCtx, ambience, soundOn = false;
function toast(text) { const node = $('#toast'); node.textContent = text; node.classList.add('visible'); clearTimeout(toastTimeout); toastTimeout = setTimeout(() => node.classList.remove('visible'), 3400); }
function enter(silent = false) {
  if (entered) return;
  entered = true; $('#welcome').classList.add('leaving');
  setTimeout(() => $('#welcome').hidden = true, 500);
  if (!silent) toast('拖动环顾，点击地面走近。喜欢的东西，可以点开看看。');
}
function lookAt(point, immediate = false) {
  const dx = point[0] - camera.position.x, dz = point[2] - camera.position.z;
  destinationYaw = Math.atan2(-dx, -dz); destinationPitch = Math.atan2(point[1] - 1.65, Math.hypot(dx, dz));
  if (immediate) { yaw = destinationYaw; pitch = destinationPitch; destinationYaw = destinationPitch = undefined; }
}
function navigate(id) {
  if (!camera) return;
  enter(true); closeDetail(); clearHover();
  const view = VIEWS[id];
  const route = findPath(camera.position, { x: view.x, z: view.z });
  if (!route) { toast('前面有家具，换个方向走走。'); return; }
  path = route; activeView = id; destinationYaw = destinationPitch = undefined;
  room.destination.visible = false;
  canvas.focus({ preventScroll: true });
  document.querySelectorAll('[data-view]').forEach(button => { const selected = button.dataset.view === id; button.classList.toggle('active', selected); button.setAttribute('aria-pressed', String(selected)); });
  if (motionReduced) { camera.position.x = view.x; camera.position.z = view.z; path = []; lookAt(view.look, true); }
  else toast(`去${view.title}，慢慢走。`);
}
function showDetail(tag, title, content) {
  path = []; keys.clear(); room.destination.visible = false; hover = null; $('#hover-label').hidden = true;
  modalPreviousFocus = document.activeElement;
  $('#detail-tag').textContent = tag; $('#detail-title').textContent = title; $('#detail-content').innerHTML = content;
  $('#modal-backdrop').hidden = false; $('#close-detail').focus();
}
function closeDetail() {
  if ($('#modal-backdrop').hidden) return;
  $('#modal-backdrop').hidden = true;
  (modalPreviousFocus?.isConnected ? modalPreviousFocus : canvas).focus({ preventScroll: true });
}
function textureImage(texture, alt) { return `<img class="detail-image" alt="${alt}" src="${texture.image.toDataURL('image/jpeg', .9)}">`; }
function openObject(id) {
  enter(true);
  const content = {
    bed: () => showDetail('A SUNNY LITTLE CORNER', '还可以再赖五分钟。', '<p>粉色枕头、圆环花纹被子，和刚翻到一半的杂志。今天不用赶时间，先让阳光陪你待一会儿。</p><button class="detail-action" data-action="blinds">拉起 / 放下百叶窗</button>'),
    posters: () => showDetail('ALL THE THINGS I LOVE', '喜欢的，都贴在这里。', `${textureImage(room.refs.posters[0], '参考照片中的音乐海报')}<p>音乐、电影、杂志剪页。每次有了新的喜欢，就给它留一小块墙面。</p>`),
    summer: () => showDetail('2013, FOREVER', '下次一起去海边。', `${textureImage(room.refs.summer, '用户提供的夏日拼贴海报')}<p>把想去的地方贴起来。总会有一个天气很好的下午，真的出发。</p>`),
    collection: () => showDetail('MY VERY IMPORTANT COLLECTION', '每一格，都有一个周末。', '<p>按颜色排好的 DVD、舍不得扔的 CD 盒、喜欢的小玩偶。重新摆一遍，也能过掉一整个下午。</p><div class="playlist"><div>电影与剧集 <span>ON REPEAT</span></div><div>唱片与随身听 <span>MY FAVORITES</span></div><div>玩偶与小物件 <span>KEEP FOREVER</span></div></div>'),
    tv: () => showDetail('CHANNEL 02', '周六下午，随便看看。', `<div class="tv-card"><div><span>${tvOn ? 'SATURDAY<br>AFTERNOON' : 'STANDBY'}</span><small>${tvOn ? 'GOOD THINGS ARE ON THEIR WAY' : 'PRESS THE LITTLE BUTTON'}</small></div></div><p>粉色电视和配套录像机。按一下开关，让房间里多一点热闹。</p><button class="detail-action" data-action="tv">${tvOn ? '关闭电视' : '打开电视'}</button>`),
    chair: () => showDetail('THE BEST SEAT IN THE ROOM', '这个位置，留给你。', '<p>透明的充气沙发，紫色毯子，还有一个花朵抱枕。把耳机戴上，就能在这里坐很久。</p><button class="detail-action" data-action="ambience">打开 / 关闭环境声</button>'),
    lamp: () => { lampOn = !lampOn; room.flowerLight.intensity = lampOn ? .7 : 0; room.glowMat.emissiveIntensity = lampOn ? .45 : 0; toast(lampOn ? '花朵灯亮了。粉色也可以是一种天气。' : '先让阳光照着就好。'); },
    window: () => toggleBlinds(),
    camera: () => showDetail('FIRST PHOTO OF THE AFTERNOON', '新相机，第一次出门。', '<p>电量 100%，存储卡里还是空的。先给自己的房间拍一张吧。</p><p class="detail-note">会保存当前视角的房间画面。关闭窗口、调整视角后，也可以点击右上角相机。</p><button class="detail-action" data-action="capture">拍下这个下午</button>'),
    player: () => showDetail('THE AFTERNOON PLAYLIST', '离出门，还有一首歌。', '<div class="playlist"><div>告白气球 <span>JAY CHOU</span></div><div>说走就走 <span>JAY CHOU</span></div><div>Closer <span>THE CHAINSMOKERS</span></div><div>Can’t Stop the Feeling! <span>JUSTIN TIMBERLAKE</span></div></div><p class="detail-note">这是房间里的歌单便条。本版可试听原创合成环境声，歌曲播放将在后续接入。</p><button class="detail-action" data-action="ambience">打开 / 关闭环境声</button>'),
    laptop: () => showDetail('ONE NEW MESSAGE', '小夏发来一条消息。', '<div class="playlist"><div>「新商场今天开！」<span>13:58</span></div><div>「三点见？我想去顶楼看看」<span>13:59</span></div><div>「记得带你的新相机 :)」<span>14:00</span></div></div><p>先选一首喜欢的歌，看看窗外，再决定今天要去哪里。</p>'),
    door: () => showDetail('THE AFTERNOON IS STILL YOURS', '外面的世界，等一会儿。', '<p>这里是故事开始的房间。今天可以先看看床边的海报、打开粉色电视，再到书桌前读一读朋友的消息。</p><p class="detail-note">商场与出行场景会在后续章节开放。</p>'),
  };
  content[id]?.();
}
function toggleBlinds() { blindsOpen = !blindsOpen; toast(blindsOpen ? '百叶窗拉起来了。今天真是个好天气。' : '留下一点柔软的光。'); }
function help() { showDetail('MAKE YOURSELF AT HOME', '房间怎么逛？', '<ul><li>按住鼠标拖动：环顾四周</li><li>点击空地：走到那里</li><li><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>：前后左右走动</li><li>方向键：前后走、左右转头</li><li>滚轮：向前 / 向后走</li><li>点击物件：查看、开关或拍照</li><li>下方四个按钮：自动走到不同角落</li><li><kbd>Esc</kbd>：关闭窗口 / 停下</li></ul><p class="detail-note">触屏可以单指拖动环顾、轻点空地移动。这个下午没有倒计时。</p>'); }
async function capture() {
  if (!renderer) return;
  closeDetail();
  renderer.render(room.scene, camera);
  const blob = await new Promise(resolve => renderer.domElement.toBlob(resolve, 'image/png'));
  if (!blob) { toast('照片暂时没能保存，请再试一次。'); return; }
  const url = URL.createObjectURL(blob), anchor = document.createElement('a');
  anchor.href = url; anchor.download = `Saturday-2pm-${Date.now()}.png`; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 10000);
  $('#flash').classList.remove('active'); void $('#flash').offsetWidth; $('#flash').classList.add('active'); toast('咔嚓。这个下午，存好了。');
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
    $('#sound').setAttribute('aria-pressed', String(soundOn)); $('#sound').setAttribute('aria-label', soundOn ? '关闭环境声' : '打开环境声');
    toast(soundOn ? '窗外有风，房间里有一点点声音。' : '安静地待一会儿。');
  } catch { toast('浏览器暂时无法播放环境声，其他操作可以继续。'); }
}

$('#enter').addEventListener('click', () => { enter(); canvas.focus({ preventScroll: true }); });
$('#help').addEventListener('click', help); $('#capture').addEventListener('click', capture); $('#sound').addEventListener('click', toggleSound);
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.view)));
$('#close-detail').addEventListener('click', closeDetail);
$('#modal-backdrop').addEventListener('click', event => { if (event.target === event.currentTarget) closeDetail(); });
$('#detail-content').addEventListener('click', event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'blinds') toggleBlinds();
  if (action === 'capture') capture();
  if (action === 'ambience') toggleSound();
  if (action === 'tv') { tvOn = !tvOn; room.screenMaterial.map = tvOn ? room.tvTexture : null; room.screenMaterial.color.set(tvOn ? '#ffffff' : '#29242e'); room.screenMaterial.emissiveIntensity = tvOn ? .22 : 0; room.screenMaterial.needsUpdate = true; openObject('tv'); }
});
function toggleMap(value = $('#room-map').hidden) { $('#room-map').hidden = !value; $('#map-toggle').setAttribute('aria-expanded', String(value)); }
$('#map-toggle').addEventListener('click', () => toggleMap()); $('#close-map').addEventListener('click', () => toggleMap(false));
window.addEventListener('keydown', event => {
  if (event.key === 'Escape') { closeDetail(); path = []; keys.clear(); if (room) room.destination.visible = false; }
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
  return raycaster.intersectObjects(room.scene.children, true).find(hit => hit.object.visible && !hit.object.isPoints && hit.object !== room.destination);
}
function interactionFor(object) { let p = object; while (p) { if (p.userData.interaction) return p.userData.interaction; p = p.parent; } return null; }
function clearHover() { hover = null; $('#hover-label').hidden = true; canvas.style.cursor = 'grab'; }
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
    if (hover) { label.textContent = hover.label; label.style.left = `${Math.min(event.clientX + 17, innerWidth - 250)}px`; label.style.top = `${Math.min(event.clientY + 18, innerHeight - 75)}px`; canvas.style.cursor = 'pointer'; }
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
    else toast('那里有家具，点旁边的空地试试。');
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
          if (dist < travel) { camera.position.x = next.x; camera.position.z = next.z; path.shift(); if (!path.length) { room.destination.visible = false; if (activeView) lookAt(VIEWS[activeView].look); } }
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
    });
    // Read-only scene diagnostics for local QA; omitted from production builds.
    if (['localhost', '127.0.0.1'].includes(location.hostname)) window.__roomDebug = {
      snapshot: () => ({ ready: true, position: camera.position.toArray(), yaw, pitch, pathLength: path.length, canWalk: canWalk(camera.position.x, camera.position.z), blindsOpen, tvOn, entered, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
      objects: () => [...room.interactives].map(([id, object]) => { const box = new T.Box3().setFromObject(object), anchor = id === 'camera' ? object.getWorldPosition(new T.Vector3()) : box.getCenter(new T.Vector3()), point = anchor.project(camera); return { id, x: (point.x + 1) / 2 * innerWidth, y: (1 - point.y) / 2 * innerHeight, visible: point.z < 1 }; }),
      floorPoint: (x, z) => { const point = new T.Vector3(x, .01, z).project(camera); return { x: (point.x + 1) / 2 * innerWidth, y: (1 - point.y) / 2 * innerHeight }; },
    };
  } catch (error) {
    console.error('Room initialization failed:', error);
    $('#loading').hidden = true; $('#fatal').hidden = false;
    if (renderer) $('#fatal p').textContent = `房间素材暂时未加载成功，请刷新重试。${error.message}`;
  }
}
boot();
