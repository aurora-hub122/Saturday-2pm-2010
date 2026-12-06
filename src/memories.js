export const SONGS = [
  { id: 'lovestory', title: 'Love Story', artist: 'Taylor Swift', color: '#cba25b', src: 'audio/love-story.mp3', mood: 'A favorite story, one more time.' },
  { id: 'lonelygirl', title: 'One Less Lonely Girl', artist: 'Justin Bieber', color: '#b28c5c', src: 'audio/one-less-lonely-girl.mp3', mood: 'A familiar voice from her teenage years.' },
  { id: 'closer', title: 'Closer', artist: 'The Chainsmokers ft. Halsey', color: '#899abc', src: 'audio/closer.mp3', mood: 'A familiar song for a brand-new afternoon.' },
  { id: 'balloon', title: 'Love Confession', artist: 'Jay Chou', color: '#c86e92', src: 'audio/love-confession.mp3', mood: 'Something sweet for the way there.' },
];
export const PLACES = [
  { id: 'soda', name: 'Soda Club', floor: '1F', unit: '101', category: 'Drinks & window seats', color: '#df9c9d', icon: '◡', description: 'Peach soda, opening-week stickers, and a table by the window. Our new after-school meeting place.' },
  { id: 'bakery', name: 'Cloud Bakery', floor: '1F', unit: '102', category: 'Something warm', color: '#d8b17e', icon: '♨', description: 'Fresh milk buns and a counter that stays open after school. The first batch is just out of the oven.' },
  { id: 'cameraShop', name: 'Lens & Light', floor: '2F', unit: '201', category: 'Cameras & first prints', color: '#b9b4c9', icon: '▣', description: 'Try a little silver camera, print a first photo, and fill the wall with new afternoons.' },
  { id: 'paper', name: 'Paper Days', floor: '2F', unit: '202', category: 'Notebooks & little plans', color: '#b7c49f', icon: '▤', description: 'Pastel notebooks, gel pens, and a postcard rack. A clean page for everything you want to do next.' },
  { id: 'records', name: 'Side B Records', floor: '3F', unit: '301', category: 'Music & discoveries', color: '#9da6c5', icon: '◎', description: 'Listening stations, little notebooks, and a stamp for your paper bag. The listening party starts at 3:30.' },
  { id: 'homewares', name: 'Room for More', floor: '3F', unit: '302', category: 'Things for your room', color: '#c7a8bb', icon: '⌂', description: 'Flower lamps, soft cushions, and your dream room in a shop window. A new detail to take home someday.' },
  { id: 'cinema', name: 'Saturday Cinema', floor: '4F', unit: '401', category: 'Matinees & popcorn', color: '#c397b0', icon: '▸', description: 'The first weekend matinee, two seats together, and a paper ticket worth keeping.' },
  { id: 'arcade', name: 'Pocket Arcade', floor: '4F', unit: '402', category: 'Games & photo booths', color: '#a0bdc5', icon: '✚', description: 'A pocketful of tokens, a claw machine, and a photo booth for a new strip of silly faces.' },
  { id: 'roof', name: 'The Roof Garden', floor: '5F', unit: '501', category: 'Music & river views', color: '#93b9a6', icon: '✳', description: 'River views and a little live set at four. Bring your camera. Yesterday this was a building site; today we can stay all afternoon.' },
  { id: 'terrace', name: 'River Terrace', floor: '5F', unit: '502', category: 'Sky & a little space', color: '#c6b784', icon: '☼', description: 'A public terrace, a new walking path below, and a place to watch the city slowly open up.' },
];
export const ITEMS = [
  { id: 'player', name: 'Music player', location: 'On the bed' },
  { id: 'headphones', name: 'Headphones', location: 'On the bed' },
  { id: 'flyer', name: 'Opening flyer', location: 'On the desk' },
  { id: 'foldedMap', name: 'Folded map', location: 'On the desk' },
  { id: 'phone', name: 'Phone', location: 'On the desk' },
  { id: 'camera', name: 'Camera', location: 'On the desk' },
];

export function freshExploration() { return { song: null, headphonesOn: false, volume: .55, packed: [], closed: false }; }
