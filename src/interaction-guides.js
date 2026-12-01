import * as T from 'three';
import { PREPARATION_ORDER, isReady } from './afternoon-state.js';
import { ObjectContours } from './object-contours.js';

const CONTENT = {
  player: ['Music player', 'Choose your afternoon song', 'bed'],
  headphones: ['Headphones', 'Try them on & set the volume', 'bed'],
  flyer: ['Sunny Plaza guide', 'Explore the mall & pick a shop', 'desk'],
  foldedMap: ['City map', 'Explore the lines & save a route', 'desk'],
  phone: ['Phone', 'Read & reply to Sarah', 'desk'],
  camera: ['Camera', 'Frame a photo of your room', 'desk'],
  bag: ['Your schoolbag', 'Pack your things & zip up', 'room'],
  swivelChair: ['Swivel chair', 'Click for a little spin', 'desk'],
  window: ['Window blinds', 'Raise or lower the blinds', 'room'],
  bed: ['Your bed', 'Take a little sunshine break', 'bed'],
  posters: ['Poster wall', 'Take a closer look at your favorites', 'bed'],
  summer: ['Summer poster', 'Open your summer collage', 'room'],
  collection: ['Your collection', 'Explore your shelf of favorites', 'collection'],
  tv: ['Pink TV', 'Open the TV & switch it on or off', 'collection'],
  chair: ['Armchair', 'Settle in & turn on room sounds', 'room'],
  lamp: ['Flower lamp', 'Switch the pink light on or off', 'bed'],
  laptop: ['Laptop', 'Watch Taylor Swift · Love Story', 'desk'],
  door: ['The door', 'Check your bag before going out', 'desk'],
};
const visible = object => { for (let current = object; current; current = current.parent) if (!current.visible) return false; return true; };
function owner(object) { for (let current = object; current; current = current.parent) if (current.userData.interaction) return current.userData.interaction.id; return null; }

export class InteractionGuides {
  constructor({ room, camera, onOpen, onFind }) {
    this.room = room; this.camera = camera; this.onOpen = onOpen; this.onFind = onFind;
    this.enabled = true; this.active = null; this.suggested = 'phone'; this.noteDismissed = false; this.shown = false;
    this.layer = document.querySelector('#interaction-guides'); this.note = document.querySelector('#guide-note'); this.toggle = document.querySelector('#guides-toggle');
    this.outlines = new ObjectContours(room.scene, room.interactives);
    this.ray = new T.Raycaster(); this.point = new T.Vector3(); this.direction = new T.Vector3(); this.records = []; this.lastVisibility = -Infinity;
    room.scene.updateMatrixWorld(true);
    for (const [id, object] of room.interactives) {
      const content = CONTENT[id]; if (!content) continue;
      const box = new T.Box3().setFromObject(object), center = box.getCenter(new T.Vector3());
      const anchor = object.userData.pickAnchor ? object.localToWorld(object.userData.pickAnchor.clone()) : object.userData.pickAtOrigin ? object.getWorldPosition(new T.Vector3()) : center;
      const button = document.createElement('button'); button.className = 'object-cue'; button.dataset.guide = id; button.hidden = true;
      button.setAttribute('aria-label', `${content[0]}: ${content[1]}`);
      button.innerHTML = `<strong>${content[0]}</strong><small>${content[1]}</small><span aria-hidden="true">Click to try</span>`;
      button.addEventListener('pointerenter', () => this.setHover(id));
      button.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch' && document.activeElement !== button) this.setHover(null); });
      button.addEventListener('focus', () => this.setHover(id));
      button.addEventListener('blur', () => this.setHover(null));
      button.addEventListener('click', () => this.onOpen(id));
      this.layer.append(button); this.records.push({ id, object, anchor, button, clear: false });
    }
    this.toggle.addEventListener('click', () => {
      this.enabled = !this.enabled; this.toggle.setAttribute('aria-pressed', String(this.enabled));
      this.toggle.setAttribute('aria-label', this.enabled ? 'Hide object hints' : 'Show object hints');
      this.toggle.querySelector('span').textContent = this.enabled ? 'Hints on' : 'Hints off';
      this.active = null; this.lastVisibility = -Infinity;
    });
    document.querySelector('#guide-dismiss').addEventListener('click', () => { this.noteDismissed = true; this.note.hidden = true; });
    document.querySelector('#guide-find').addEventListener('click', () => {
      const record = this.records.find(item => item.id === this.suggested);
      if (record) { this.onFind(record.id, CONTENT[record.id][2]); this.setHover(record.id); }
    });
  }
  describe(id) { const content = CONTENT[id]; return content ? `${content[0]} · ${content[1]} · Click to try` : ''; }
  target(id) { return this.records.find(record => record.id === id).anchor.toArray(); }
  setState(state) {
    this.suggested = PREPARATION_ORDER.find(id => !isReady(state, id)) || 'bag';
    const [name, action] = CONTENT[this.suggested];
    const prompts = { player: 'Start with a song.', headphones: 'Try your headphones.', flyer: 'Find somewhere new.', foldedMap: 'Plan your way there.', phone: 'Sarah is waiting.', camera: 'Save a little of today.', bag: 'Pack for the afternoon.' };
    document.querySelector('#guide-next-title').textContent = state.zipped ? 'Your afternoon is ready.' : prompts[this.suggested];
    document.querySelector('#guide-next-description').textContent = state.zipped ? 'Look for the softly lit edges. There is no rush.' : `${action}. Follow its softly lit edges, or let us take you there.`;
    document.querySelector('#guide-find').textContent = state.zipped ? 'Find my bag' : `Find ${name.toLowerCase()}`;
    this.lastVisibility = -Infinity;
  }
  setHover(id) { this.active = id; }
  hide() { this.shown = false; this.layer.hidden = true; this.note.hidden = true; }
  update(now, show) {
    if (!show || !this.enabled) { this.hide(); return; }
    this.shown = true; this.layer.hidden = false; this.note.hidden = this.noteDismissed;
    const checkVisibility = now - this.lastVisibility > 160;
    for (const record of this.records) {
      const point = this.point.copy(record.anchor).project(this.camera);
      let eligible = visible(record.object) && point.z > -1 && point.z < 1 && Math.abs(point.x) < .96 && Math.abs(point.y) < .9;
      if (eligible && checkVisibility) {
        this.direction.subVectors(record.anchor, this.camera.position); const distance = this.direction.length();
        this.ray.set(this.camera.position, this.direction.normalize()); this.ray.far = distance + .1;
        const hit = this.ray.intersectObjects(this.room.scene.children, true).find(item => visible(item.object) && !item.object.isPoints && item.object !== this.room.destination);
        record.clear = !hit || owner(hit.object) === record.id;
      }
      eligible &&= record.clear; record.button.hidden = !eligible; record.screen = null;
      if (!eligible) continue;
      const x = (point.x + 1) * innerWidth / 2, y = (1 - point.y) * innerHeight / 2;
      record.screen = { x, y };
      record.button.classList.toggle('is-active', record.id === this.active);
    }
    const occupied = [...document.querySelectorAll('.topbar, .plan-toggle, .guides-toggle, .bottom-bar, #guide-note, #room-map')].filter(node => !node.hidden).map(node => node.getBoundingClientRect());
    for (const record of this.records.filter(item => item.screen)) {
      const { x, y } = record.screen;
      const positions = [[x - 90, y - 112], [x - 90, y + 26], [x + 28, y - 45], [x - 208, y - 45]].map(([left, top]) => ({ left: T.MathUtils.clamp(left, 12, innerWidth - 192), top: T.MathUtils.clamp(top, 108, innerHeight - 215) }));
      const fits = p => !occupied.some(r => p.left < r.right + 5 && p.left + 180 > r.left - 5 && p.top < r.bottom + 5 && p.top + 104 > r.top - 5) && !this.records.some(other => other.id !== record.id && other.screen && other.screen.x > p.left - 18 && other.screen.x < p.left + 198 && other.screen.y > p.top - 18 && other.screen.y < p.top + 122);
      const placement = positions.find(fits) || positions[0];
      record.button.style.left = `${placement.left}px`; record.button.style.top = `${placement.top}px`;
    }
    if (checkVisibility) this.lastVisibility = now;
  }
  render(renderer) { if (this.shown && this.enabled) this.outlines.render(renderer, this.camera, this.active); }
}
