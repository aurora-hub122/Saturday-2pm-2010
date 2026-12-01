export const STORAGE_KEY = 'saturday-afternoon-v1';
export const STORY = { season: 'SUMMER 2016', day: 'Saturday', time: '14:00', meetingTime: '15:00', friend: 'Sarah', plaza: 'Sunny Plaza' };
export const PREPARATION_ORDER = ['phone', 'player', 'headphones', 'flyer', 'foldedMap', 'camera'];
export const ROUTES = [
  { id: 'bus12', name: 'Bus 12 & a short walk', ticket: 'Bus 12 · South Gate · a short walk', stops: ['Home', 'Bus 12', 'South Gate', 'Sunny Plaza'], duration: 'About 20 minutes', note: 'Get off at South Gate, then follow the short walk to the south entrance.' },
  { id: 'riverside', name: 'The riverside walk', ticket: 'Home · River Walk · Sunny Plaza', stops: ['Home', 'River Walk', 'Sunny Plaza'], duration: 'About 35 minutes', note: 'Take the longer way along the river. There is time for a few photos before three.' },
];
export const SONGS = [
  { id: 'balloon', title: 'Love Confession', artist: 'Jay Chou', color: '#c86e92', video: 'bu7nU9Mhpyo', mood: 'Something sweet for the way there.' },
  { id: 'letsgo', title: "Let’s Go", artist: 'Jay Chou', color: '#b28c5c', video: 'NH43WjeoVgs', mood: 'Take the long way. There is time.' },
  { id: 'closer', title: 'Closer', artist: 'The Chainsmokers ft. Halsey', color: '#899abc', video: 'PT2_F-1esPk', mood: 'A familiar song for a brand-new afternoon.' },
  { id: 'feeling', title: "Can’t Stop the Feeling!", artist: 'Justin Timberlake', color: '#cba25b', video: 'ru0K8uYEZWw', mood: 'A little sunshine in your headphones.' },
];
export const PLACES = [
  { id: 'soda', name: 'Soda Club', floor: '1F', unit: '101', category: 'Drinks & window seats', color: '#df9c9d', icon: '◡', description: 'Peach soda, opening-week stickers, and a table by the window. Our new after-school meeting place.', reply: 'I’ll save you a peach soda. Window seat, okay?' },
  { id: 'bakery', name: 'Cloud Bakery', floor: '1F', unit: '102', category: 'Something warm', color: '#d8b17e', icon: '♨', description: 'Fresh milk buns and a counter that stays open after school. The first batch is just out of the oven.', reply: 'It smells so good here. I’m saving us two warm milk buns!' },
  { id: 'cameraShop', name: 'Lens & Light', floor: '2F', unit: '201', category: 'Cameras & first prints', color: '#b9b4c9', icon: '▣', description: 'Try a little silver camera, print a first photo, and fill the wall with new afternoons.', reply: 'The photo printer is ready! Let’s print the first shot from your new camera.' },
  { id: 'paper', name: 'Paper Days', floor: '2F', unit: '202', category: 'Notebooks & little plans', color: '#b7c49f', icon: '▤', description: 'Pastel notebooks, gel pens, and a postcard rack. A clean page for everything you want to do next.', reply: 'I found matching notebooks. We should start a list of places to go.' },
  { id: 'records', name: 'Side B Records', floor: '3F', unit: '301', category: 'Music & discoveries', color: '#9da6c5', icon: '◎', description: 'Listening stations, little notebooks, and a stamp for your paper bag. The listening party starts at 3:30.', reply: 'Found the listening corner! Come help me pick a record.' },
  { id: 'homewares', name: 'Room for More', floor: '3F', unit: '302', category: 'Things for your room', color: '#c7a8bb', icon: '⌂', description: 'Flower lamps, soft cushions, and your dream room in a shop window. A new detail to take home someday.', reply: 'There’s a pink flower lamp exactly like yours. Come look at the window!' },
  { id: 'cinema', name: 'Saturday Cinema', floor: '4F', unit: '401', category: 'Matinees & popcorn', color: '#c397b0', icon: '▸', description: 'The first weekend matinee, two seats together, and a paper ticket worth keeping.', reply: 'The new cinema is finally open. Two seats for the matinee?' },
  { id: 'arcade', name: 'Pocket Arcade', floor: '4F', unit: '402', category: 'Games & photo booths', color: '#a0bdc5', icon: '✚', description: 'A pocketful of tokens, a claw machine, and a photo booth for a new strip of silly faces.', reply: 'There’s a photo booth! We need a strip for our bedroom walls.' },
  { id: 'roof', name: 'The Roof Garden', floor: '5F', unit: '501', category: 'Music & river views', color: '#93b9a6', icon: '✳', description: 'River views and a little live set at four. Bring your camera. Yesterday this was a building site; today we can stay all afternoon.', reply: 'Rooftop it is. You can see the whole river from up here!' },
  { id: 'terrace', name: 'River Terrace', floor: '5F', unit: '502', category: 'Sky & a little space', color: '#c6b784', icon: '☼', description: 'A public terrace, a new walking path below, and a place to watch the city slowly open up.', reply: 'I can see the new riverside path from here. Let’s walk there after.' },
];
export const ITEMS = [
  { id: 'player', name: 'Music player', location: 'On the bed', task: 'Choose your afternoon song' },
  { id: 'headphones', name: 'Headphones', location: 'On the bed', task: 'Try them on and set the volume' },
  { id: 'flyer', name: 'Opening flyer', location: 'On the desk', task: 'Pick a place at Sunny Plaza' },
  { id: 'foldedMap', name: 'Folded map', location: 'On the desk', task: 'Find and save today’s route' },
  { id: 'phone', name: 'Phone', location: 'On the desk', task: 'Reply to Sarah’s invitation' },
  { id: 'camera', name: 'Camera', location: 'On the desk', task: 'Take your first room photo' },
];
export function freshAfternoon() {
  return { version: 1, song: null, headphonesTried: false, headphonesOn: false, volume: .55, destination: null, flyerOpen: false, mapOpen: false, route: null, reply: null, photo: null, photoCount: 0, packed: [], zipped: false };
}
export function isReady(state, id) {
  return { player: !!state.song, headphones: state.headphonesTried, flyer: !!state.destination, foldedMap: ROUTES.some(route => route.id === state.route), phone: !!state.reply, camera: !!state.photo }[id] === true;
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
  next.route = ROUTES.some(route => route.id === value.route) ? value.route : null;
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
    case 'route': { const id = action.id || 'bus12'; if (ROUTES.some(route => route.id === id)) { if (next.route !== id) edit('foldedMap'); next.route = id; next.mapOpen = true; } break; }
    case 'reply': if (['photo', 'soda'].includes(action.id)) { if (next.reply !== action.id) edit('phone'); next.reply = action.id; } break;
    case 'photo': if (typeof action.data === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(action.data) && action.data.length < 180000) { edit('camera'); next.photo = action.data; next.photoCount = Math.min(99, next.photoCount + 1); } break;
    case 'pack': if (ITEMS.some(item => item.id === action.id) && isReady(next, action.id) && !next.packed.includes(action.id)) { next.packed.push(action.id); next.zipped = false; } break;
    case 'packAll': if (ITEMS.every(item => isReady(next, item.id))) { next.packed = ITEMS.map(item => item.id); next.zipped = false; } break;
    case 'unpack': edit(action.id); break;
    case 'zip': if (next.packed.length === ITEMS.length) next.zipped = true; break;
    case 'unzip': next.zipped = false; break;
  }
  return next;
}
