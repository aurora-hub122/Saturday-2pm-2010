import { cameraPlayback, loadCameraMemories } from './camera-album.js';
import { SONGS, ITEMS, freshExploration } from './memories.js';
import { FLOORS, TRANSIT_LINES, mallDirectory, transitMapSVG } from './plaza.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const button = (type, label, extra = '') => `<button class="task-secondary" data-explore="${type}" ${extra}>${label}</button>`;
export class Exploration {
  constructor({ show, onAudio, onChange }) {
    Object.assign(this, { show, onAudio, onChange });
    this.state = freshExploration(); this.active = null; this.floor = '1F'; this.shop = 'soda'; this.future = false; this.line = 'green';
    try { localStorage.removeItem('saturday-afternoon-v1'); } catch {}
    this.detail = document.querySelector('#detail-content');
    this.photos = null; this.cameraIndex = 0; this.cameraDisplay = true; this.cameraInfo = false; this.cameraMenu = false; this.cameraError = false;
    this.detail.addEventListener('click', event => {
      const cameraButton = event.target.closest('[data-camera-action]');
      if (cameraButton) this.cameraAction(cameraButton.dataset.cameraAction); else this.click(event);
    });
    document.querySelector('#detail').addEventListener('keydown', event => {
      if (this.active !== 'camera' || !this.photos || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault(); event.stopPropagation();
      this.cameraAction({ArrowLeft:'previous',ArrowRight:'next',Home:'first',End:'last'}[event.key]);
    });
    let swipe = null;
    this.detail.addEventListener('pointerdown', event => { if (event.isPrimary && event.target.closest('.ccd-display')) swipe = {x:event.clientX,y:event.clientY,id:event.pointerId}; });
    this.detail.addEventListener('pointerup', event => {
      if (!swipe || swipe.id !== event.pointerId) return;
      const dx=event.clientX-swipe.x,dy=event.clientY-swipe.y;swipe=null;
      if (this.active==='camera' && Math.abs(dx)>35 && Math.abs(dx)>Math.abs(dy)*1.4) this.cameraAction(dx<0?'next':'previous');
    });
    this.detail.addEventListener('pointercancel',()=>{swipe=null;});
    this.detail.addEventListener('input', event => {
      if (event.target.id !== 'listening-volume') return;
      this.state.volume = Number(event.target.value); document.querySelector('#volume-value').textContent = `${Math.round(this.state.volume * 100)}%`;
      if (this.state.headphonesOn) this.onAudio(true, this.state.volume);
    });
    this.sync();
  }
  sync() { this.onChange(this.state); }
  open(id) { if (![...ITEMS.map(item => item.id), 'bag'].includes(id)) return false; this.active = id; if(id==='camera' && !this.photos && !this.albumLoading && !this.cameraError) this.loadAlbum(); this.render(); return true; }
  render() {
    const s = this.state; let title, html;
    if (this.active === 'player') {
      const song = SONGS.find(item => item.id === s.song);
      title = 'Mom’s afternoon mix.';
      html = `<div class="player-face"><div class="record-art">◎</div><div><small>SUMMER 2016</small><strong>${esc(song?.title || 'Her favorite songs')}</strong><span>${esc(song?.artist || 'A tiny player. A whole soundtrack.')}</span></div></div><div class="song-list">${SONGS.map((song, i) => `<button data-explore="song" data-id="${song.id}" aria-pressed="${s.song === song.id}"><span>0${i + 1}</span><span><strong>${esc(song.title)}</strong><small>${esc(song.artist)}</small></span><span>${s.song === song.id ? '♫' : '▷'}</span></button>`).join('')}</div>${song ? `<a class="task-secondary official-link" href="https://www.youtube.com/watch?v=${song.video}" target="_blank" rel="noopener noreferrer">Open the official music video</a>` : ''}`;
    } else if (this.active === 'headphones') {
      title = 'Try her headphones.';
      html = `<div class="headphone-art ${s.headphonesOn ? 'wearing' : ''}" aria-hidden="true"><div></div><i></i><i></i><span>♫</span></div><p>Imagine the songs she used to play, over and over.</p>${button('headphones', s.headphonesOn ? 'Take them off' : 'Put them on', `aria-pressed="${s.headphonesOn}"`)}<label class="volume-control" for="listening-volume">Volume <output id="volume-value">${Math.round(s.volume * 100)}%</output><input id="listening-volume" type="range" min="0" max="1" step=".01" value="${s.volume}"></label>`;
    } else if (this.active === 'flyer') {
      title = 'A brand-new mall, once upon a time.';
      html = mallDirectory(this.floor, this.shop, null).replace(/<button class="detail-action" data-task="destination"[^>]*>.*?<\/button>/, '').replace('YOUR OPENING-WEEKEND GUIDE', 'FROM MOM’S ROOM / 2016');
    } else if (this.active === 'foldedMap') {
      title = 'The city she grew up in.';
      html = `<div class="map-tabs">${button('today', 'In 2016', `aria-pressed="${!this.future}"`)}${button('future', 'A year later', `aria-pressed="${this.future}"`)}</div>${transitMapSVG(this.future, this.line)}<div class="line-selector">${TRANSIT_LINES.map(line => button('line', line.name, `data-id="${line.id}" aria-pressed="${this.line === line.id}" style="--line:${line.color}"`)).join('')}</div><div class="line-story"><p>${TRANSIT_LINES.find(item => item.id === this.line).story}</p></div><p>New lines, new places, and a city with a little more to discover.</p>`;
    } else if (this.active === 'phone') {
      title = 'A conversation from back then.';
      html = `<div class="phone-chat"><div class="chat-header"><span class="friend-avatar">S</span><div><strong>Sarah & Mom</strong><small>Saved messages / summer 2016</small></div></div><div class="chat-bubble">The new mall opens today. Meet at three?<time>13:58</time></div><div class="chat-bubble mine">Just grabbing my camera. See you there!<time>13:59</time></div><div class="chat-bubble">We need a photo for our bedroom walls ♡<time>14:00</time></div></div><p>Before she was your mom, she made little Saturday plans, too.</p>`;
    } else if (this.active === 'camera') {
      title = 'Mom’s little memory card.';
      html = cameraPlayback({photos:this.photos,index:this.cameraIndex,display:this.cameraDisplay,info:this.cameraInfo,menu:this.cameraMenu,error:this.cameraError});
    } else {
      title = 'What fits in her schoolbag?';
      html = `<div class="free-bag-art" aria-hidden="true"><svg viewBox="0 0 180 190"><path d="M48 60Q8 72 30 168M132 60q40 12 18 108" fill="none" stroke="#bb90a6" stroke-width="13"/><path d="M72 36V21q18-16 36 0v15" fill="none" stroke="#9f748e" stroke-width="8"/><path d="M35 78q0-46 55-46t55 46v83q0 18-18 18H53q-18 0-18-18Z" fill="#d7c09e" stroke="#b38e78" stroke-width="2"/><path d="M42 75q0-35 48-35t48 35" fill="none" stroke="#b4859b" stroke-width="3" stroke-dasharray="2 4"/><rect x="49" y="110" width="82" height="52" rx="12" fill="#d6a4bc" stroke="#b983a0" stroke-width="2"/><path d="M56 123h68" stroke="#ac7a94" stroke-width="2"/><circle cx="118" cy="124" r="3" fill="#f9e6ba"/></svg></div><p>Try putting things in. Take them out. It’s your room to play with.</p>${button('bagToggle', s.closed ? 'Open the bag' : 'Close the bag')}<div class="free-bag-items">${ITEMS.map(item => button('pack', `${s.packed.includes(item.id) ? 'Take out' : 'Put in'} ${item.name.toLowerCase()}`, `data-id="${item.id}" aria-pressed="${s.packed.includes(item.id)}"`)).join('')}</div>`;
    }
    this.show('MOM’S CHILDHOOD ROOM', title, html);
  }
  async click(event) {
    const target = event.target.closest('[data-explore], [data-task]'); if (!target) return;
    const type = target.dataset.explore || target.dataset.task, id = target.dataset.id;
    if (type === 'song' && SONGS.some(item => item.id === id)) this.state.song = id;
    else if (type === 'headphones') { this.state.headphonesOn = !this.state.headphonesOn; await this.onAudio(this.state.headphonesOn, this.state.volume); }
    else if (type === 'mallFloor') { this.floor = id; this.shop = 'soda'; }
    else if (type === 'inspectPlace') this.shop = id;
    else if (type === 'today' || type === 'future') this.future = type === 'future';
    else if (type === 'line') this.line = id;
    else if (type === 'bagToggle') this.state.closed = !this.state.closed;
    else if (type === 'pack' && ITEMS.some(item => item.id === id)) this.state.packed = this.state.packed.includes(id) ? this.state.packed.filter(value => value !== id) : [...this.state.packed, id];
    else return;
    this.sync(); this.render();
  }
  async loadAlbum() {
    this.albumLoading=true;this.cameraError=false;
    try {this.photos=await loadCameraMemories();} catch {this.cameraError=true;}
    finally {this.albumLoading=false;if(this.active==='camera')this.render();}
  }
  cameraAction(action) {
    if (this.active!=='camera') return;
    if (action==='retry') {this.loadAlbum();this.render();return;}
    if (!this.photos) return;
    const focusAction=document.activeElement?.dataset.cameraAction, scroll=document.querySelector('#detail').scrollTop;
    if(action==='previous') this.cameraIndex=(this.cameraIndex+this.photos.length-1)%this.photos.length;
    else if(action==='next') this.cameraIndex=(this.cameraIndex+1)%this.photos.length;
    else if(action==='first') this.cameraIndex=0;
    else if(action==='last') this.cameraIndex=this.photos.length-1;
    else if(action==='display') this.cameraDisplay=!this.cameraDisplay;
    else if(action==='info') {this.cameraInfo=!this.cameraInfo;this.cameraDisplay=true;}
    else if(action==='menu') this.cameraMenu=!this.cameraMenu;
    else return;
    if(['previous','next','first','last'].includes(action))this.cameraMenu=false;
    this.render();
    const focus=focusAction?this.detail.querySelector(`[data-camera-action="${focusAction}"]`):this.detail.querySelector('.ccd-display');
    focus?.focus({preventScroll:true});document.querySelector('#detail').scrollTop=scroll;
  }
  recordPhoto(data) { this.state.photo = data; this.state.photoCount++; }
}
