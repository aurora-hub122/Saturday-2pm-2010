export const STORAGE_KEY = 'saturday-afternoon-v1';
export const SONGS = [
  { id: 'balloon', title: 'Love Confession', artist: 'Jay Chou', color: '#c86e92', video: 'bu7nU9Mhpyo', mood: 'Something sweet for the way there.' },
  { id: 'letsgo', title: "Let’s Go", artist: 'Jay Chou', color: '#b28c5c', video: 'NH43WjeoVgs', mood: 'Take the long way. There is time.' },
  { id: 'closer', title: 'Closer', artist: 'The Chainsmokers ft. Halsey', color: '#899abc', video: 'PT2_F-1esPk', mood: 'A familiar song for a brand-new afternoon.' },
  { id: 'feeling', title: "Can’t Stop the Feeling!", artist: 'Justin Timberlake', color: '#cba25b', video: 'ru0K8uYEZWw', mood: 'A little sunshine in your headphones.' },
];
export const PLACES = [
  { id: 'soda', name: 'Soda Club', floor: '1F', color: '#df9c9d', icon: '◡', description: 'Peach soda, opening-week stickers, and a table by the window.', reply: 'I’ll save you a peach soda. Window seat, okay?' },
  { id: 'records', name: 'Side B Records', floor: '3F', color: '#9da6c5', icon: '◎', description: 'Listening stations, little notebooks, and a stamp for your paper bag.', reply: 'Found the listening corner! Come help me pick a record.' },
  { id: 'roof', name: 'The Roof Garden', floor: '5F', color: '#93b9a6', icon: '✳', description: 'River views and a little live set at four. Bring your camera.', reply: 'Rooftop it is. You can see the whole river from up here!' },
];
export const ITEMS = [
  { id: 'player', name: 'Music player', location: 'On the bed', task: 'Choose your afternoon song' },
  { id: 'headphones', name: 'Headphones', location: 'On the bed', task: 'Try them on and set the volume' },
  { id: 'flyer', name: 'Opening flyer', location: 'On the desk', task: 'Pick a place at Sunny Plaza' },
  { id: 'foldedMap', name: 'Folded map', location: 'On the desk', task: 'Find and save today’s route' },
  { id: 'phone', name: 'Phone', location: 'On the desk', task: 'Reply to Xia’s invitation' },
  { id: 'camera', name: 'Camera', location: 'On the desk', task: 'Take your first room photo' },
];
export function freshAfternoon() {
  return { version: 1, song: null, headphonesTried: false, headphonesOn: false, volume: .55, destination: null, flyerOpen: false, mapOpen: false, route: null, reply: null, photo: null, photoCount: 0, packed: [], zipped: false };
}
export function isReady(state, id) {
  return { player: !!state.song, headphones: state.headphonesTried, flyer: !!state.destination, foldedMap: state.route === 'bus12', phone: !!state.reply, camera: !!state.photo }[id] === true;
}
export function progress(state) { return ITEMS.filter(item => isReady(state, item.id)).length + Number(state.zipped); }
export function normalizeAfternoon(value) {
  const next = freshAfternoon();
  if (!value || value.version !== 1) return next;
  next.song = SONGS.some(song => song.id === value.song) ? value.song : null;
  next.destination = PLACES.some(place => place.id === value.destination) ? value.destination : null;
  next.reply = ['photo', 'soda'].includes(value.reply) ? value.reply : null;
  next.volume = Number.isFinite(value.volume) ? Math.max(0, Math.min(1, value.volume)) : .55;
  for (const key of ['headphonesTried', 'flyerOpen', 'mapOpen']) next[key] = value[key] === true;
  // Sound always waits for a fresh user gesture after a reload.
  next.headphonesOn = false;
  next.route = value.route === 'bus12' ? 'bus12' : null;
  if (typeof value.photo === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value.photo) && value.photo.length < 180000) next.photo = value.photo;
  next.photoCount = next.photo ? Math.min(99, Math.max(1, Math.floor(Number(value.photoCount) || 1))) : 0;
  next.packed = ITEMS.map(item => item.id).filter(id => Array.isArray(value.packed) && value.packed.includes(id) && isReady(next, id));
  next.zipped = next.packed.length === ITEMS.length && value.zipped === true;
  return next;
}
export function updateAfternoon(state, action) {
  const next = { ...state, packed: [...state.packed] };
  const edit = id => { next.packed = next.packed.filter(item => item !== id); next.zipped = false; };
  switch (action.type) {
    case 'song': if (SONGS.some(song => song.id === action.id)) { if (next.song !== action.id) edit('player'); next.song = action.id; } break;
    case 'headphones': next.headphonesTried = true; next.headphonesOn = !!action.on; break;
    case 'volume': if (Number.isFinite(action.value)) next.volume = Math.max(0, Math.min(1, action.value)); break;
    case 'unfoldFlyer': next.flyerOpen = true; break;
    case 'destination': if (PLACES.some(place => place.id === action.id)) { if (next.destination !== action.id) edit('flyer'); next.destination = action.id; next.flyerOpen = true; } break;
    case 'unfoldMap': next.mapOpen = true; break;
    case 'route': next.route = 'bus12'; next.mapOpen = true; break;
    case 'reply': if (['photo', 'soda'].includes(action.id)) { if (next.reply !== action.id) edit('phone'); next.reply = action.id; } break;
    case 'photo': if (typeof action.data === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(action.data) && action.data.length < 180000) { edit('camera'); next.photo = action.data; next.photoCount = Math.min(99, next.photoCount + 1); } break;
    case 'pack': if (ITEMS.some(item => item.id === action.id) && isReady(next, action.id) && !next.packed.includes(action.id)) { next.packed.push(action.id); next.zipped = false; } break;
    case 'unpack': edit(action.id); break;
    case 'zip': if (next.packed.length === ITEMS.length) next.zipped = true; break;
    case 'unzip': next.zipped = false; break;
  }
  return next;
}
