import { ITEMS, SONGS, PLACES, ROUTES, STORY, isReady } from './afternoon-state.js';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
export function itemChoice(state, id) {
  const song = SONGS.find(item => item.id === state.song), place = PLACES.find(item => item.id === state.destination), route = ROUTES.find(item => item.id === state.route);
  return { player: song ? `${song.title} · ${song.artist}` : 'Choose your song', headphones: state.headphonesTried ? `Listening level ${Math.round(state.volume * 100)}%` : 'Try your headphones', flyer: place ? `${place.name} · ${place.floor}` : 'Choose a meeting spot', foldedMap: route?.name || 'Save your route', phone: state.reply ? (state.reply === 'photo' ? 'Sarah knows you are bringing your camera' : 'Sarah is saving you a soda') : 'Read and reply to Sarah', camera: state.photo ? `${state.photoCount} photo${state.photoCount === 1 ? '' : 's'} · latest frame saved` : 'Take your first room photo' }[id];
}
export function buildBagManifest(state) {
  return {
    story: STORY, song: SONGS.find(item => item.id === state.song) || null,
    place: PLACES.find(item => item.id === state.destination) || null,
    route: ROUTES.find(item => item.id === state.route) || null,
    reply: state.reply === 'photo' ? 'I’m bringing my new camera. Photos today?' : state.reply === 'soda' ? 'Save me a soda. I’m on my way soon!' : null,
    photo: state.photo, photoCount: state.photoCount, listeningLevel: `${Math.round(state.volume * 100)}%`,
    items: ITEMS.filter(item => state.packed.includes(item.id)).map(item => ({ id: item.id, name: item.name, choice: itemChoice(state, item.id) })),
    complete: state.zipped && ITEMS.every(item => isReady(state, item.id) && state.packed.includes(item.id)),
  };
}

const text = (x, y, value, size = 22, color = '#735065', font = 'monospace', extra = '') => `<text x="${x}" y="${y}" font-size="${size}" font-family="${font}" fill="${color}" ${extra}>${esc(value)}</text>`;
function lines(value, max = 36) {
  const rows = [''];
  for (const word of String(value || '').split(' ')) { const i = rows.length - 1; if (rows[i].length && rows[i].length + word.length + 1 > max) rows.push(word); else rows[i] += `${rows[i] ? ' ' : ''}${word}`; }
  return rows;
}
const wrapped = (x, y, value, max = 36, size = 22, color = '#735065') => lines(value, max).map((row, i) => text(x, y + i * (size + 8), row, size, color)).join('');

export function backpackArtwork(manifest) {
  const has = id => manifest.items.some(item => item.id === id);
  return `<g stroke-linejoin="round" stroke-linecap="round">
    <path d="M345 446Q208 505 242 843Q250 905 335 925M655 446Q792 505 758 843Q750 905 665 925" fill="none" stroke="#b8849b" stroke-width="40"/>
    <path d="M452 389V348Q500 315 548 348V389" fill="none" stroke="#a8758e" stroke-width="21"/>
    <path d="M280 555V534Q280 366 500 366T720 534V915Q720 1000 640 1000H360Q280 1000 280 915Z" fill="#d6bd9b" stroke="#b99179" stroke-width="5"/>
    <ellipse cx="500" cy="459" rx="201" ry="65" fill="#987487"/><path d="M301 536V513Q301 397 500 397T699 513V536" fill="none" stroke="#af7e95" stroke-width="7" stroke-dasharray="3 9"/>
    ${has('player') ? `<g transform="translate(236 245) rotate(-12 77 135)"><rect width="154" height="245" rx="22" fill="#dba6bf" stroke="#b4819e" stroke-width="4"/><rect x="13" y="17" width="128" height="95" rx="7" fill="#91b6b2"/>${text(77, 53, 'AFTERNOON', 15, '#f8f2df', 'monospace', 'text-anchor="middle"')}${wrapped(25, 77, manifest.song?.title, 13, 12, '#fff6e7')}<circle cx="77" cy="172" r="43" fill="#f6e9df"/><circle cx="77" cy="172" r="16" fill="#bd8fa9"/></g>` : ''}
    ${has('headphones') ? `<g transform="translate(430 220) rotate(6)"><path d="M-65 136V76a70 70 0 0 1 140 0v60" fill="none" stroke="#bd83a6" stroke-width="23"/><path d="M-65 136V76a70 70 0 0 1 140 0v60" fill="none" stroke="#e7bed2" stroke-width="9"/><rect x="-88" y="107" width="39" height="69" rx="15" fill="#cb98b8"/><rect x="58" y="107" width="39" height="69" rx="15" fill="#cb98b8"/>${text(5, 93, manifest.listeningLevel, 17, '#ab7d97', 'monospace', 'text-anchor="middle"')}</g>` : ''}
    ${has('foldedMap') ? `<g transform="translate(603 269) rotate(12 70 120)"><path d="m0 0 52 9L109 0l49 9v222l-49-9-57 9L0 222Z" fill="#e4e8d3" stroke="#b4c0a2" stroke-width="3"/><path d="M5 90h147M40 15v192M116 12v190" stroke="#fff9e8" stroke-width="12"/><path d="M5 164h147" stroke="#bd6579" stroke-width="7"/><path d="M95 19v189" stroke="#648eaf" stroke-width="7"/><path d="M6 72h145" stroke="#578d75" stroke-width="6" stroke-dasharray="8 5"/>${text(17, 43, 'YOUR CITY', 16, '#557f70')}</g>` : ''}
    ${has('flyer') ? `<g transform="translate(418 382) rotate(-4 90 80)"><rect width="184" height="154" fill="#edc2d2" stroke="#b77999" stroke-width="3"/>${text(92, 32, 'SUNNY PLAZA', 20, '#9b5174', 'Georgia', 'text-anchor="middle"')}<circle cx="92" cy="55" r="12" fill="#f7d79b"/><path d="M22 140V86h140v54" fill="#c58eab"/><path d="M22 86h140" stroke="#fff0d7" stroke-width="9"/><g fill="#bfd4c7"><rect x="32" y="99" width="24" height="26" rx="10"/><rect x="66" y="99" width="24" height="26" rx="10"/><rect x="100" y="99" width="24" height="26" rx="10"/><rect x="134" y="99" width="18" height="26" rx="8"/></g></g>` : ''}
    ${has('phone') ? `<g transform="translate(205 510) rotate(-13 50 80)"><rect width="110" height="186" rx="19" fill="#da9db8" stroke="#b77b97" stroke-width="3"/><rect x="10" y="18" width="90" height="137" rx="6" fill="#b9cebd"/>${text(55, 48, 'SARAH', 22, '#5d7868', 'monospace', 'text-anchor="middle"')}${text(55, 84, 'SEE YOU', 12, '#5d7868', 'monospace', 'text-anchor="middle"')}${text(55, 106, 'AT THREE!', 12, '#5d7868', 'monospace', 'text-anchor="middle"')}<circle cx="55" cy="171" r="7" fill="#f6e9e1"/></g>` : ''}
    ${has('camera') ? `<g transform="translate(644 491) rotate(10 70 45)"><rect width="156" height="108" rx="18" fill="#bdbbb4" stroke="#96928c" stroke-width="4"/><circle cx="65" cy="59" r="37" fill="#67636a"/><circle cx="65" cy="59" r="24" fill="#6b929d"/><rect x="115" y="13" width="24" height="15" rx="3" fill="#f9edd7"/></g>` : ''}
    <path d="M282 526Q500 578 718 526V915Q718 1000 638 1000H362Q282 1000 282 915Z" fill="#d9c3a4" stroke="#b99179" stroke-width="5"/>
    <path d="M297 536Q500 589 703 536" fill="none" stroke="#af7e95" stroke-width="7" stroke-dasharray="3 9"/>
    <path d="M695 528v32" stroke="#a8758e" stroke-width="7"/><rect x="685" y="550" width="20" height="33" rx="7" fill="#edd6b7" stroke="#a8758e" stroke-width="3"/>
    <path d="M309 594v302q0 74 63 74h256q63 0 63-74V594" fill="none" stroke="#b99179" stroke-width="2" stroke-dasharray="4 8"/>
    <rect x="330" y="648" width="340" height="258" rx="35" fill="#d4a2b5" stroke="#b78098" stroke-width="4"/>
    <path d="M347 684h306" stroke="#a8748b" stroke-width="5"/><circle cx="627" cy="684" r="8" fill="#f3dfc2"/>
    ${manifest.photo ? `<rect x="378" y="723" width="244" height="152" rx="3" fill="#fff9ee"/><image href="${esc(manifest.photo)}" x="388" y="733" width="224" height="117" preserveAspectRatio="xMidYMid slice"/>${text(500, 865, 'YOUR FIRST SUMMER FRAME', 11, '#9c6b83', 'monospace', 'text-anchor="middle"')}` : text(500, 798, 'SATURDAY CLUB', 24, '#fff3e3', 'Georgia', 'text-anchor="middle"')}
    <path d="M336 922q164 59 328 0" fill="none" stroke="#f4e5ce" stroke-width="2" stroke-dasharray="4 9"/>
  </g>`;
}

export function bagPreviewSVG(state) {
  const manifest = buildBagManifest(state);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="760" viewBox="170 210 660 820" aria-hidden="true">${backpackArtwork(manifest)}</svg>`;
}

export function saturdayBagSVG(manifest) {
  const { song, place, route, story } = manifest;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1760" viewBox="0 0 1000 1760" role="img" aria-label="Your personalized Saturday schoolbag">
    <title>Your Saturday bag: ${esc(place?.name)}, ${esc(route?.name)}, ${esc(song?.title)}</title>
    <rect width="1000" height="1760" fill="#f8f0e3"/><rect x="24" y="24" width="952" height="1712" rx="14" fill="none" stroke="#d9b5c4" stroke-width="2"/>
    ${text(65, 81, `SATURDAY / ${story.season} / ${story.time}`, 20, '#a66483')}
    ${text(65, 145, 'A whole afternoon ahead.', 48, '#85506c', 'Georgia')}
    ${text(65, 185, `Packed by you. Meet ${story.friend} at ${story.meetingTime}.`, 22, '#927365')}
    <ellipse cx="500" cy="1020" rx="302" ry="28" fill="#e9d9cd"/>
    ${backpackArtwork(manifest)}
    <rect x="61" y="1070" width="878" height="592" rx="14" fill="#f1e2df" stroke="#d5b5c1" stroke-dasharray="6 7"/>
    ${text(88, 1112, 'MEET', 17, '#ab6c87')}${text(88, 1152, `${place?.name} at ${story.meetingTime}`, 29, '#79516a', 'Georgia')}
    ${text(88, 1184, `${story.plaza} / ${place?.floor} / ${place?.unit}`, 18, '#8b726b')}
    ${text(88, 1234, 'WAY THERE', 17, '#ab6c87')}${text(88, 1272, route?.name, 27, '#79516a', 'Georgia')}
    ${text(88, 1304, `${route?.stops.join(' / ')} · ${route?.duration}`, 17, '#8b726b')}
    ${text(88, 1354, 'SOUNDTRACK', 17, '#ab6c87')}${wrapped(88, 1392, song?.title, 39, 27, '#79516a')}
    ${text(88, 1467, song?.artist, 18, '#8b726b')}
    ${text(88, 1517, 'YOUR MESSAGE TO SARAH', 17, '#ab6c87')}${wrapped(88, 1553, manifest.reply, 55, 20, '#79516a')}
    ${text(88, 1633, 'Sarah: “See you at three!”', 18, '#8b726b')}
    ${text(500, 1706, 'PLAYER · HEADPHONES · FLYER · MAP · PHONE · CAMERA', 15, '#9c7787', 'monospace', 'text-anchor="middle"')}
  </svg>`;
}

export function resultHTML(state) {
  const m = buildBagManifest(state);
  return `<section class="saturday-result" aria-label="Your generated Saturday bag"><div class="saturday-poster">${saturdayBagSVG(m)}</div><div class="bag-manifest"><small>MADE FROM YOUR CHOICES</small><h3>Your Saturday,<br>packed and ready.</h3><dl><div><dt>MEET SARAH / ${m.story.meetingTime}</dt><dd>${esc(m.place.name)}<span>${m.story.plaza} · ${m.place.floor} · Unit ${m.place.unit}</span></dd></div><div><dt>YOUR WAY THERE</dt><dd>${esc(m.route.name)}<span>${esc(m.route.stops.join(' · '))}<br>${m.route.duration}</span></dd></div><div><dt>YOUR SOUNDTRACK</dt><dd>${esc(m.song.title)}<span>${esc(m.song.artist)}</span></dd></div></dl><div class="bag-sent-message"><small>YOUR MESSAGE TO SARAH</small><p>“${esc(m.reply)}”</p><span>Sarah: “See you at three!”</span></div><h4>All six essentials are here.</h4><ul>${m.items.map(item => `<li><b>✓ ${item.name}</b><span>${esc(item.choice)}</span></li>`).join('')}</ul></div></section>`;
}

export async function renderBagPNG(state) {
  const manifest = buildBagManifest(state);
  if (!manifest.complete) throw new Error('Finish preparing and pack your six essentials first.');
  const url = URL.createObjectURL(new Blob([saturdayBagSVG(manifest)], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const image = new Image(); image.src = url; await image.decode();
    const canvas = document.createElement('canvas'); canvas.width = 1000; canvas.height = 1760;
    canvas.getContext('2d').drawImage(image, 0, 0);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('The image could not be saved.');
    return blob;
  } finally { URL.revokeObjectURL(url); }
}
