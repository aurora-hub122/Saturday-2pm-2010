import * as T from 'three';
import { ITEMS, isReady } from './afternoon-state.js';

const CONTENT = {
  player: ['Music player', 'Choose your afternoon song', 'bed'],
  headphones: ['Headphones', 'Try them on & set the volume', 'bed'],
  flyer: ['Sunny Plaza guide', 'Explore the mall & pick a shop', 'desk'],
  foldedMap: ['City map', 'Explore the lines & save a route', 'desk'],
  phone: ['Phone', 'Read & reply to Xia', 'desk'],
  camera: ['Camera', 'Frame a photo of your room', 'desk'],
  bag: ['Your day bag', 'Pack your things & zip up', 'room'],
  swivelChair: ['Swivel chair', 'Click for a little spin', 'desk'],
  window: ['Window blinds', 'Raise or lower the blinds', 'room'],
  bed: ['Your bed', 'Take a little sunshine break', 'bed'],
  posters: ['Poster wall', 'Take a closer look at your favorites', 'bed'],
  summer: ['Summer poster', 'Open your summer collage', 'room'],
  collection: ['Your collection', 'Explore your shelf of favorites', 'collection'],
  tv: ['Pink TV', 'Open the TV & switch it on or off', 'collection'],
  chair: ['Armchair', 'Settle in & turn on room sounds', 'room'],
  lamp: ['Flower lamp', 'Switch the pink light on or off', 'bed'],
  laptop: ['Laptop', 'Check your Saturday messages', 'desk'],
  door: ['The door', 'Check your bag before going out', 'desk'],
};
const SVG = 'http://www.w3.org/2000/svg';
const visible = object => { for (let current = object; current; current = current.parent) if (!current.visible) return false; return true; };
function owner(object) { for (let current = object; current; current = current.parent) if (current.userData.interaction) return current.userData.interaction.id; return null; }
const overlaps = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export class InteractionGuides {
  constructor({ room, camera, onOpen, onFind, reducedMotion }) {
    this.room = room; this.camera = camera; this.onOpen = onOpen; this.onFind = onFind; this.reducedMotion = reducedMotion;
    this.enabled = true; this.active = null; this.suggested = 'player'; this.state = null; this.noteDismissed = false;
    this.layer = document.querySelector('#interaction-guides'); this.svg = this.layer.querySelector('svg');
    this.note = document.querySelector('#guide-note'); this.toggle = document.querySelector('#guides-toggle');
    this.ray = new T.Raycaster(); this.point = new T.Vector3(); this.direction = new T.Vector3();
    this.lastVisibility = -Infinity; this.lastLayout = -Infinity; this.records = [];
    room.scene.updateMatrixWorld(true);
    for (const [id, object] of room.interactives) {
      const content = CONTENT[id]; if (!content) continue;
      const box = new T.Box3();
      // Exclude nested interactive props from their parent's outline and do not add raycast targets.
      object.traverse(child => {
        if (!child.isMesh || !visible(child) || owner(child) !== id) return;
        child.geometry.computeBoundingBox(); box.union(child.geometry.boundingBox.clone().applyMatrix4(child.matrixWorld));
      });
      const center = box.getCenter(new T.Vector3());
      const anchor = object.userData.pickAnchor ? object.localToWorld(object.userData.pickAnchor.clone()) : object.userData.pickAtOrigin ? object.getWorldPosition(new T.Vector3()) : center.clone();
      const corners = [];
      for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) corners.push(new T.Vector3(x, y, z));
      const halo = document.createElementNS(SVG, 'g'); halo.dataset.halo = id;
      for (const name of ['glow', 'edge']) { const ellipse = document.createElementNS(SVG, 'ellipse'); ellipse.classList.add(`halo-${name}`); halo.append(ellipse); }
      const ellipses = [...halo.children];
      const leader = document.createElementNS(SVG, 'path'); leader.classList.add('cue-leader'); halo.append(leader);
      const target = document.createElementNS(SVG, 'circle'); target.classList.add('cue-target'); target.setAttribute('r', '3'); halo.append(target);
      this.svg.append(halo);
      const button = document.createElement('button'); button.className = 'object-cue'; button.dataset.guide = id;
      button.hidden = true;
      button.setAttribute('aria-label', `${content[0]}: ${content[1]}`);
      button.title = `${content[0]} · ${content[1]}`;
      button.innerHTML = `<span class="cue-flower" aria-hidden="true">✳</span><span class="cue-copy"><strong>${content[0]}</strong><small>${content[1]}</small></span><span class="cue-click" aria-hidden="true">Click</span>`;
      button.addEventListener('pointerenter', () => { this.active = id; this.lastLayout = -Infinity; });
      button.addEventListener('pointerleave', () => { if (document.activeElement !== button) { this.active = null; this.lastLayout = -Infinity; } });
      button.addEventListener('focus', () => { this.active = id; this.lastLayout = -Infinity; });
      button.addEventListener('blur', () => { this.active = null; this.lastLayout = -Infinity; });
      button.addEventListener('click', () => this.onOpen(id));
      this.layer.append(button);
      this.records.push({ id, object, content, anchor, corners, halo, ellipses, leader, target, button, clear: false, projected: null });
    }
    this.toggle.addEventListener('click', () => {
      this.enabled = !this.enabled; this.toggle.setAttribute('aria-pressed', String(this.enabled));
      this.toggle.setAttribute('aria-label', this.enabled ? 'Hide object hints' : 'Show object hints');
      this.toggle.querySelector('span').textContent = this.enabled ? 'Hints on' : 'Hints off';
      this.active = null; this.lastVisibility = this.lastLayout = -Infinity;
    });
    window.addEventListener('resize', () => { this.lastLayout = this.lastVisibility = -Infinity; });
    document.querySelector('#guide-dismiss').addEventListener('click', () => { this.noteDismissed = true; this.note.hidden = true; });
    document.querySelector('#guide-find').addEventListener('click', () => {
      const record = this.records.find(item => item.id === this.suggested);
      if (record) { this.active = record.id; this.onFind(record.id, record.content[2]); this.lastVisibility = this.lastLayout = -Infinity; }
    });
  }
  describe(id) { const content = CONTENT[id]; return content ? `${content[0]} · ${content[1]} · Click to try` : ''; }
  target(id) { return this.records.find(record => record.id === id).anchor.toArray(); }
  setState(state) {
    this.state = state;
    this.suggested = ITEMS.find(item => !isReady(state, item.id))?.id || 'bag';
    const [name, action] = CONTENT[this.suggested];
    const prompts = { player: 'Start with a song.', headphones: 'Try your headphones.', flyer: 'Find somewhere new.', foldedMap: 'Plan your way there.', phone: 'Xia is waiting.', camera: 'Save a little of today.', bag: 'Pack for the afternoon.' };
    document.querySelector('#guide-next-title').textContent = state.zipped ? 'Your afternoon is ready.' : prompts[this.suggested];
    document.querySelector('#guide-next-description').textContent = state.zipped ? 'Keep exploring the glowing things. There is no rush.' : `${action}. Look for its soft glow, or let us take you there.`;
    document.querySelector('#guide-find').textContent = state.zipped ? 'Find my bag' : `Find ${name.toLowerCase()}`;
    this.lastVisibility = this.lastLayout = -Infinity;
  }
  setHover(id) { if (this.active === id) return; this.active = id; this.lastLayout = -Infinity; }
  hide() { this.layer.hidden = true; this.note.hidden = true; }
  update(now, show) {
    if (!show || !this.enabled) { this.hide(); return; }
    this.layer.hidden = false; this.note.hidden = this.noteDismissed;
    this.svg.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
    const checkVisibility = now - this.lastVisibility > 160;
    const candidates = [];
    for (const record of this.records) {
      const point = this.point.copy(record.anchor).project(this.camera);
      let eligible = visible(record.object) && point.z > -1 && point.z < 1 && Math.abs(point.x) < .96 && Math.abs(point.y) < .9;
      if (eligible && checkVisibility) {
        this.direction.subVectors(record.anchor, this.camera.position); const distance = this.direction.length();
        this.ray.set(this.camera.position, this.direction.normalize()); this.ray.far = distance + .1;
        const hit = this.ray.intersectObjects(this.room.scene.children, true).find(item => visible(item.object) && !item.object.isPoints && item.object !== this.room.destination);
        record.clear = !hit || owner(hit.object) === record.id;
      }
      eligible &&= record.clear;
      record.halo.style.display = eligible ? '' : 'none'; if (!eligible) record.button.hidden = true;
      if (!eligible) { record.projected = null; continue; }
      const x = (point.x + 1) * innerWidth / 2, y = (1 - point.y) * innerHeight / 2;
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
      for (const corner of record.corners) {
        const p = this.point.copy(corner).project(this.camera);
        const px = (p.x + 1) * innerWidth / 2, py = (1 - p.y) * innerHeight / 2;
        left = Math.min(left, px); right = Math.max(right, px); top = Math.min(top, py); bottom = Math.max(bottom, py);
      }
      const rx = Math.min(innerWidth * .48, Math.max(24, (right - left) * .54 + 8));
      const ry = Math.min(innerHeight * .45, Math.max(20, (bottom - top) * .55 + 8));
      const hx = (left + right) / 2, hy = (top + bottom) / 2;
      record.halo.classList.toggle('is-active', this.active === record.id);
      record.halo.classList.toggle('is-suggested', this.suggested === record.id);
      record.halo.style.opacity = this.reducedMotion ? '.8' : String(.75 + Math.sin(now / 1500 + this.records.indexOf(record)) * .1);
      for (const ellipse of record.ellipses) for (const [key, value] of Object.entries({ cx: hx, cy: hy, rx, ry })) ellipse.setAttribute(key, value.toFixed(1));
      record.projected = { x, y, top: hy - ry, rx, ry };
      candidates.push(record);
    }
    if (checkVisibility) this.lastVisibility = now;
    // Placement runs at a lower rate; the light rings still follow every camera frame.
    if (now - this.lastLayout < 60) return;
    this.lastLayout = now;
    candidates.sort((a, b) => (b.id === this.active) - (a.id === this.active) || (b.id === this.suggested) - (a.id === this.suggested) || Number(ITEMS.some(item => item.id === b.id)) - Number(ITEMS.some(item => item.id === a.id)));
    const occupied = [...document.querySelectorAll('.topbar, .plan-toggle, .guides-toggle, .bottom-bar, #guide-note, #room-map')].filter(node => !node.hidden).map(node => { const r = node.getBoundingClientRect(); return { x: r.left - 8, y: r.top - 8, w: r.width + 16, h: r.height + 16 }; });
    let full = 0;
    for (const record of candidates) {
      const p = record.projected;
      const keepCompact = record.id === this.active && record.button.classList.contains('is-compact') && record.placement;
      const expanded = !keepCompact && (record.id === this.active || full < (innerWidth < 600 ? 1 : 5));
      let w = expanded ? (innerWidth < 600 ? 172 : 196) : 44, h = expanded ? 64 : 44;
      const offsets = [[0, -Math.min(p.ry + 28, 100)], [p.rx + w / 2 + 8, 0], [-p.rx - w / 2 - 8, 0], [0, Math.min(p.ry + 30, 95)], [0, -140], [0, 140]];
      let placement;
      if (keepCompact) {
        placement = { x: T.MathUtils.clamp(record.placement.x + p.x - record.placedAnchor.x, 12, innerWidth - w - 12), y: T.MathUtils.clamp(record.placement.y + p.y - record.placedAnchor.y, 106, innerHeight - h - 118), w, h };
      }
      for (let pass = 0; pass < 2 && !placement; pass++) {
        for (const [dx, dy] of offsets) {
          const x = T.MathUtils.clamp(p.x + dx - w / 2, 12, innerWidth - w - 12), y = T.MathUtils.clamp(p.y + dy - h / 2, 106, innerHeight - h - 118);
          const rect = { x, y, w, h };
          const blocksObject = candidates.some(other => other.id !== record.id && overlaps(rect, { x: other.projected.x - 18, y: other.projected.y - 18, w: 36, h: 36 }));
          if (!blocksObject && !occupied.some(other => overlaps(rect, other))) { placement = rect; break; }
        }
        if (!placement && pass === 0) { w = h = 44; }
      }
      const button = record.button;
      button.classList.toggle('is-compact', w === 44); button.classList.toggle('is-suggested', record.id === this.suggested);
      if (placement) {
        button.hidden = false;
        button.style.left = `${placement.x}px`; button.style.top = `${placement.y}px`;
        button.style.setProperty('--cue-tooltip-left', `${T.MathUtils.clamp(placement.x + w + 8, 12, innerWidth - 184) - placement.x}px`);
        record.placement = placement; record.placedAnchor = { x: p.x, y: p.y };
        const endX = placement.x + w / 2, endY = placement.y + h / 2;
        record.leader.setAttribute('d', `M${p.x.toFixed(1)} ${p.y.toFixed(1)} Q${p.x.toFixed(1)} ${endY.toFixed(1)} ${endX.toFixed(1)} ${endY.toFixed(1)}`);
        record.leader.style.display = ''; record.target.style.display = '';
        record.target.setAttribute('cx', p.x.toFixed(1)); record.target.setAttribute('cy', p.y.toFixed(1));
        occupied.push({ x: placement.x - 5, y: placement.y - 5, w: w + 10, h: h + 10 }); if (w > 44) full++;
      } else { button.hidden = true; record.leader.style.display = record.target.style.display = 'none'; }
    }
  }
}
