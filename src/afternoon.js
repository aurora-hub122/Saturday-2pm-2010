import { STORAGE_KEY, SONGS, PLACES, ITEMS, freshAfternoon, normalizeAfternoon, updateAfternoon, isReady, progress } from './afternoon-state.js';
import { FLOORS, TRANSIT_LINES, mallDirectory, transitMapSVG } from './plaza.js';

const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const check = yes => yes ? '<span class="task-check">✓ Saved</span>' : '';
export class Afternoon {
  constructor({ show, toast, onChange, onAudio, onCompose }) {
    this.show = show; this.toast = toast; this.onChange = onChange; this.onAudio = onAudio; this.onCompose = onCompose; this.active = null; this.futureMap = false; this.mallFloor = '1F'; this.mallPreview = 'soda'; this.transitLine = 'green';
    try { this.state = normalizeAfternoon(JSON.parse(localStorage.getItem(STORAGE_KEY))); } catch { this.state = freshAfternoon(); }
    this.detail = document.querySelector('#detail-content');
    this.detail.addEventListener('click', event => this.click(event));
    this.detail.addEventListener('input', event => {
      if (event.target.id !== 'listening-volume') return;
      this.dispatch({ type: 'volume', value: Number(event.target.value) }, false);
      const output = document.querySelector('#volume-value'); if (output) output.textContent = `${Math.round(this.state.volume * 100)}%`;
      if (this.state.headphonesOn) this.onAudio(true, this.state.volume);
    });
    this.detail.addEventListener('dragstart', event => {
      const card = event.target.closest('[data-pack-id]');
      if (card && isReady(this.state, card.dataset.packId)) { event.dataTransfer.setData('text/plain', card.dataset.packId); event.dataTransfer.effectAllowed = 'move'; }
    });
    this.detail.addEventListener('dragover', event => { if (event.target.closest('#bag-drop')) { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; } });
    this.detail.addEventListener('drop', event => {
      if (!event.target.closest('#bag-drop')) return; event.preventDefault();
      const id = event.dataTransfer.getData('text/plain');
      if (ITEMS.some(item => item.id === id) && isReady(this.state, id)) { this.dispatch({ type: 'pack', id }); this.toast(`${ITEMS.find(item => item.id === id).name} packed.`); }
    });
    document.querySelector('#plan-toggle').addEventListener('click', () => this.open('journal'));
    this.refresh();
  }
  get song() { return SONGS.find(song => song.id === this.state.song); }
  get place() { return PLACES.find(place => place.id === this.state.destination); }
  dispatch(action, render = true) {
    this.state = updateAfternoon(this.state, action);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); } catch { this.toast('This browser could not save progress. You can still finish this afternoon.'); }
    this.refresh();
    if (render && this.active && !document.querySelector('#modal-backdrop').hidden) this.render(false);
  }
  refresh() {
    document.querySelector('#plan-progress').textContent = `${progress(this.state)} / 7`;
    document.querySelector('#plan-label').textContent = this.state.zipped ? 'Ready for the afternoon' : 'A few things before you go';
    this.onChange?.(this.state);
  }
  open(id) {
    if (![...ITEMS.map(item => item.id), 'bag', 'journal'].includes(id)) return false;
    if (id === 'flyer') { this.mallFloor = this.place?.floor || '1F'; this.mallPreview = this.place?.id || 'soda'; }
    this.active = id; this.render(true); return true;
  }
  render(open) {
    const s = this.state, tag = 'YOUR SATURDAY / 14:00'; let title, html;
    const action = (name, text, extra = '', secondary = false) => `<button class="${secondary ? 'task-secondary' : 'detail-action'}" data-task="${name}" ${extra}>${text}</button>`;
    if (this.active === 'player') {
      title = 'One more song before you go.';
      html = `<div class="player-face" style="--album:${this.song?.color || '#b8779a'}"><div class="record-art">◎</div><div><small>AFTERNOON MIX / 2016</small><strong>${esc(this.song?.title || 'Find your soundtrack')}</strong><span>${esc(this.song?.artist || 'Four songs. A whole afternoon.')}</span></div></div><p>Choose the song you want to take with you.</p><div class="song-list">${SONGS.map((song, i) => `<button data-task="song" data-id="${song.id}" aria-pressed="${s.song === song.id}"><span class="track-number">0${i + 1}</span><span><strong>${esc(song.title)}</strong><small>${esc(song.artist)}</small></span><span>${s.song === song.id ? '✓' : '+'}</span></button>`).join('')}</div>${this.song ? `<p class="task-note">${this.song.mood} ${check(true)}</p><a class="task-secondary official-link" href="https://www.youtube.com/watch?v=${this.song.video}" target="_blank" rel="noopener noreferrer">Listen to the official video</a><p class="detail-note">Your choice is saved to today’s plan. The official video opens in a separate tab.</p>` : ''}`;
    } else if (this.active === 'headphones') {
      title = 'Your little bubble of sound.';
      html = `<div class="headphone-art ${s.headphonesOn ? 'wearing' : ''}" aria-hidden="true"><div></div><i></i><i></i><span>♫</span></div><p>Try your headphones and find a comfortable volume. A soft room sound plays when you put them on.</p>${action('headphones', s.headphonesOn ? 'Take them off' : 'Put them on', `aria-pressed="${s.headphonesOn}"`)}<label class="volume-control" for="listening-volume">Listening level <output id="volume-value">${Math.round(s.volume * 100)}%</output><input id="listening-volume" type="range" min="0" max="1" step="0.01" value="${s.volume}"></label><p class="task-note">${this.song ? `For later: ${esc(this.song.title)}.` : 'The music player is waiting on the bed.'} ${check(s.headphonesTried)}</p>`;
    } else if (this.active === 'flyer') {
      title = 'Somewhere new to meet.';
      html = !s.flyerOpen ? `<div class="flyer-cover"><img src="illustrations/sunny-plaza.svg" alt="Sunny Plaza grand opening flyer: an illustrated pink shopping mall with arched windows, a sun logo, trees, and festive bunting"></div><p>A folded opening-weekend guide, delivered this morning. Ten new places to meet, across five floors.</p>${action('unfoldFlyer', 'Open the mall guide')}` : mallDirectory(this.mallFloor, this.mallPreview, s.destination);
    } else if (this.active === 'foldedMap') {
      title = 'The city is getting bigger.';
      const line = TRANSIT_LINES.find(item => item.id === this.transitLine);
      html = !s.mapOpen ? `<div class="folded-map-art" aria-hidden="true"><svg viewBox="0 0 400 230"><path d="M0 180h400" stroke="#bd6579"/><path d="M260 0v230" stroke="#648eaf"/><path d="M0 115h330" stroke="#578d75" stroke-dasharray="9 7"/><path d="M65 230V60h170" stroke="#ae853e"/></svg><span>YOUR<br>CITY</span><i></i><i></i></div><p>A new mall. A longer riverside walk. A few more ways to get there. Unfold the city and see what is opening up.</p>${action('unfoldMap', 'Unfold the map')}` : `<div class="map-tabs">${action('today', 'Today', `aria-pressed="${!this.futureMap}"`, true)}${action('future', 'Next year', `aria-pressed="${this.futureMap}"`, true)}</div>${this.mapSVG()}<div class="transit-status"><span><i></i>Open today</span><span><i></i>${this.futureMap ? 'Extensions now open' : 'Dashed: under construction'}</span><span class="bus-key">··· Bus 12 / walk</span></div><div class="line-selector" role="group" aria-label="Explore the transit lines">${TRANSIT_LINES.map(item => `<button data-task="transitLine" data-id="${item.id}" aria-pressed="${item.id === this.transitLine}" style="--line:${item.color}"><i></i>${item.name}</button>`).join('')}</div><div class="line-story" aria-live="polite" style="--line:${line.color}"><strong>${line.name}</strong><p>${line.story}</p></div><div class="route-ticket"><small>${this.futureMap ? 'A LITTLE LOOK AHEAD / NEXT YEAR' : 'TODAY’S ROUTE'}</small><strong>${this.futureMap ? 'Four stops from home.' : 'Bus 12 · South Gate · a short walk'}</strong><p>${this.futureMap ? 'Green 04 will connect Home, East Field, Library, Arts Lane and Sunny Plaza. Two new Blue 02 stops will bring the river a little closer, too.' : `Get off at South Gate, then follow the dotted walk to Sunny Plaza. Xia will meet you at ${this.place?.name || 'the south entrance'}.`}</p></div>${this.futureMap ? action('today', 'Back to today’s route', '', true) : action('route', s.route ? '✓ Route saved' : 'Save today’s route')}<p class="detail-note">A fictional city, slowly growing. Next year is a preview; today’s saved trip uses Bus 12.</p>`;
    } else if (this.active === 'phone') {
      title = 'Xia is already making plans.';
      html = `<div class="phone-chat"><div class="chat-header"><span class="friend-avatar">X</span><div><strong>Xia</strong><small>Saturday plans</small></div><span>14:00</span></div><div class="chat-bubble">The new mall opens today!<time>13:58</time></div><div class="chat-bubble">Meet at three? I heard the rooftop is lovely.<time>13:59</time></div>${this.place ? `<div class="chat-update">Meeting at ${this.place.name} · ${this.place.floor}</div><div class="chat-bubble">${this.place.reply}<time>14:00</time></div>` : ''}${s.reply ? `<div class="chat-bubble mine">${s.reply === 'photo' ? 'I’m bringing my new camera. Photos today?' : 'Save me a soda. I’m on my way soon!'}<time>Sent</time></div><div class="chat-bubble">${s.reply === 'photo' ? 'Yes! I need a new profile picture :)' : 'Deal. There’s a window seat with our names on it.'}</div>` : ''}</div><p>Xia is waiting for your reply. How does today sound?</p><div class="reply-options">${action('reply', 'I’ll bring my new camera.', 'data-id="photo"', true)}${action('reply', 'Save me a soda!', 'data-id="soda"', true)}</div>${check(!!s.reply)}`;
    } else if (this.active === 'camera') {
      title = 'New camera. First afternoon.';
      html = `<div class="camera-preview">${s.photo ? `<img src="${s.photo}" alt="Your most recent photo of this room">` : '<span>▣<small>YOUR FIRST FRAME IS WAITING</small></span>'}<div class="camera-status"><span>BATTERY 100%</span><span>${String(s.photoCount).padStart(4, '0')} PHOTOS</span></div></div><p>${s.photo ? 'A little piece of today, saved. You can find another angle or pack your camera.' : 'Take a test photo before you head out. Look around the room, frame a little detail, and press the shutter.'}</p>${action('compose', s.photo ? 'Take another photo' : 'Look through the viewfinder')} ${check(!!s.photo)}<p class="detail-note">This photographs the virtual room. Your device camera stays off.</p>`;
    } else if (this.active === 'bag') {
      title = s.zipped ? 'A whole afternoon ahead.' : 'What are you taking with you?';
      html = `<div id="bag-drop" class="bag-drop ${s.zipped ? 'zipped' : ''}"><span class="bag-drawing" aria-hidden="true">▱</span><strong>${s.zipped ? 'ALL SET, LET’S GO.' : 'DROP YOUR LITTLE ESSENTIALS HERE'}</strong><span>${s.packed.length} / ${ITEMS.length} packed</span></div><div class="packing-list">${ITEMS.map(item => { const ready = isReady(s, item.id), packed = s.packed.includes(item.id); return `<div class="packing-item ${packed ? 'packed' : ''}" data-pack-id="${item.id}" draggable="${ready && !packed}"><div><strong>${item.name}</strong><small>${packed ? 'In your bag' : ready ? 'Ready to pack · drag or click' : item.task}</small></div><button class="task-secondary" data-task="${packed ? 'unpack' : ready ? 'pack' : 'open'}" data-id="${item.id}">${packed ? 'Unpack' : ready ? 'Pack' : 'Set up'}</button></div>`; }).join('')}</div>${s.zipped ? `${this.summary()}${action('postcard', 'Save my afternoon card')} ${action('unzip', 'Open the bag', '', true)}` : `${action('zip', 'Zip up and get ready', s.packed.length !== ITEMS.length ? 'disabled' : '')}<p class="task-note">${s.packed.length === ITEMS.length ? 'Everything is here. Your friend is waiting.' : 'Finish each little task, then pack your six essentials.'}</p>`}`;
    } else {
      title = 'A few things before you go.';
      html = `<p>No timer. No rush. Explore the room and get ready for your afternoon with Xia.</p><div class="journal-list">${ITEMS.map(item => `<button data-task="open" data-id="${item.id}"><span class="journal-tick">${isReady(s, item.id) ? '✓' : '○'}</span><span><strong>${item.name}</strong><small>${item.location} · ${item.task}</small></span></button>`).join('')}<button data-task="open" data-id="bag"><span class="journal-tick">${s.zipped ? '✓' : '○'}</span><span><strong>Your day bag</strong><small>On the floor beside the bed · Pack and zip up</small></span></button></div><p class="detail-note">Progress is saved in this browser. Sound stays off after reloading until you turn it on again.</p><button class="task-secondary reset-task" data-task="reset-prompt">Start a fresh afternoon</button><div id="reset-confirm" hidden><p>Clear this afternoon’s choices and photo?</p>${action('reset', 'Yes, start fresh')} ${action('cancel-reset', 'Keep my afternoon', '', true)}</div>`;
    }
    if (open) this.show(tag, title, html);
    else {
      const focused = document.activeElement;
      const identity = focused?.dataset.task, id = focused?.dataset.id;
      const scroll = document.querySelector('#detail').scrollTop;
      const mapPan = this.detail.querySelector('.transit-map-viewport')?.scrollLeft || 0;
      document.querySelector('#detail-title').textContent = title; this.detail.innerHTML = html;
      document.querySelector('#detail').scrollTop = scroll;
      const mapViewport = this.detail.querySelector('.transit-map-viewport'); if (mapViewport) mapViewport.scrollLeft = mapPan;
      if (identity) [...this.detail.querySelectorAll('[data-task]')].find(button => button.dataset.task === identity && button.dataset.id === id)?.focus({ preventScroll: true });
    }
  }
  mapSVG() {
    return transitMapSVG(this.futureMap, this.transitLine);
  }
  summary() { return `<div class="afternoon-summary"><small>YOUR SATURDAY / SEPTEMBER 2016</small><strong>${this.place?.name || 'Sunny Plaza'} at three.</strong><p>${esc(this.song?.title || '')}<br>Bus 12 · South Gate<br>${this.state.reply === 'photo' ? 'A new camera. A new profile picture.' : 'A window seat and peach soda.'}</p><span>Xia: “See you soon!”</span></div>`; }
  async click(event) {
    const button = event.target.closest('[data-task]'); if (!button || button.disabled) return;
    const type = button.dataset.task, id = button.dataset.id;
    if (type === 'open') { this.open(id); return; }
    if (type === 'compose') { this.onCompose(); return; }
    if (type === 'mallFloor' && FLOORS.some(floor => floor.id === id)) {
      this.mallFloor = id; this.mallPreview = PLACES.find(place => place.floor === id).id; this.render(false); return;
    }
    if (type === 'inspectPlace' && PLACES.some(place => place.id === id)) {
      this.mallPreview = id; this.mallFloor = PLACES.find(place => place.id === id).floor; this.render(false); return;
    }
    if (type === 'transitLine' && TRANSIT_LINES.some(line => line.id === id)) { this.transitLine = id; this.render(false); return; }
    if (type === 'today' || type === 'future') { this.futureMap = type === 'future'; this.render(false); return; }
    if (type === 'headphones') { const enabled = !this.state.headphonesOn; this.dispatch({ type, on: enabled }); await this.onAudio(enabled, this.state.volume); return; }
    if (type === 'reset-prompt') { document.querySelector('#reset-confirm').hidden = false; return; }
    if (type === 'cancel-reset') { document.querySelector('#reset-confirm').hidden = true; return; }
    if (type === 'reset') { this.state = freshAfternoon(); try { localStorage.removeItem(STORAGE_KEY); } catch {} await this.onAudio(false, this.state.volume); this.refresh(); this.render(false); this.toast('A fresh afternoon. Everything is back in its place.'); return; }
    if (type === 'postcard') { await this.exportCard(); return; }
    this.dispatch({ type, id });
    if (type === 'unfoldFlyer' || type === 'unfoldMap') {
      document.querySelector('#detail').scrollTop = 0;
      document.querySelector('#close-detail').focus({ preventScroll: true });
    }
    const notices = { song: 'Your song is saved.', destination: 'Meeting spot saved. Xia has a plan!', route: 'Route saved. South Gate, then a little walk.', reply: 'Xia: “See you soon!”', pack: 'One more thing in your bag.', unpack: 'Back in its place.', zip: 'All set. There is a whole afternoon ahead.' };
    if (notices[type]) this.toast(notices[type]);
  }
  recordPhoto(data) { this.dispatch({ type: 'photo', data }, false); }
  async exportCard() {
    const canvas = document.createElement('canvas'); canvas.width = 1000; canvas.height = 1200;
    const c = canvas.getContext('2d'); c.fillStyle = '#f7efe2'; c.fillRect(0, 0, 1000, 1200);
    c.fillStyle = '#ad4d74'; c.fillRect(45, 45, 910, 10); c.font = '24px monospace'; c.fillText('SATURDAY / SEPTEMBER 2016 / 14:00', 65, 105);
    if (this.state.photo) { const photo = new Image(); photo.src = this.state.photo; await photo.decode(); const scale = Math.max(870 / photo.width, 560 / photo.height); c.save(); c.beginPath(); c.rect(65, 150, 870, 560); c.clip(); c.drawImage(photo, 500 - photo.width * scale / 2, 430 - photo.height * scale / 2, photo.width * scale, photo.height * scale); c.restore(); }
    c.fillStyle = '#4f3a41'; c.font = 'bold 44px Georgia'; c.fillText(`${this.place.name} at three.`, 65, 790, 870);
    c.font = '26px monospace'; c.fillText(this.song.title, 65, 860, 870); c.font = '22px monospace'; c.fillText('Bus 12 / South Gate / a short walk', 65, 910); c.fillText('A new camera. A friend waiting.', 65, 960);
    c.fillStyle = '#ad4d74'; c.font = 'italic 36px Georgia'; c.fillText('You have the whole afternoon.', 65, 1090);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png')); if (!blob) return;
    const url = URL.createObjectURL(blob), link = document.createElement('a'); link.href = url; link.download = 'my-saturday-afternoon.png'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 10000); this.toast('Your afternoon card is saved.');
  }
}
