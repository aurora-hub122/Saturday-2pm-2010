import * as T from 'three';
import { canvasTexture, labelTexture } from './textures.js';
import { SONGS } from './afternoon-state.js';

export function createInteractiveProps({ scene, bed, desk, group, box, sphere, cylinder, plane, tube, interactive, mat, trim, silver, dark, pink, barbie }) {
  const props = new Map();
  const register = (parent, id, label, position) => { const object = interactive(group(parent), id, label); object.position.set(...position); object.userData.pickAtOrigin = true; props.set(id, object); return object; };
  const surface = (texture, width, height, parent, z) => plane(width, height, 0, 0, z, mat('#fff', { map: texture, roughness: .9 }), parent);

  // A player and matching headphones are left on the quilt, within easy reach.
  const player = register(bed, 'player', 'Music player · Choose today’s song', [.42, .79, .55]); player.rotation.set(-Math.PI / 2, 0, .16);
  box(.25, .38, .035, 0, 0, 0, pink, player, .025);
  const playerScreen = surface(labelTexture('AFTERNOON', 'PICK YOUR SONG', '#759b9e'), .205, .16, player, .021); playerScreen.position.y = .075;
  const wheel = cylinder(.075, .075, .007, 0, -.09, .023, trim, player); wheel.rotation.x = Math.PI / 2;
  const center = cylinder(.027, .027, .009, 0, -.09, .028, mat('#d3a1b6'), player); center.rotation.x = Math.PI / 2;
  const headphones = register(bed, 'headphones', 'Headphones · Try them on', [-.23, .81, .25]); headphones.rotation.set(-Math.PI / 2, 0, -.25);
  headphones.userData.pickAnchor = new T.Vector3(0, .22, 0);
  const bandPoints = [];
  for (let i = 0; i <= 20; i++) { const angle = i / 20 * Math.PI; bandPoints.push([Math.cos(angle) * .22, Math.sin(angle) * .23, 0]); }
  tube(bandPoints, .026, mat('#c895b7', { roughness: .4 }), headphones);
  tube(bandPoints.map(([x, y, z]) => [x * .91, y * .91, z - .008]), .015, trim, headphones);
  for (const sign of [-1, 1]) {
    box(.11, .16, .08, sign * .2, -.04, 0, pink, headphones, .04);
    box(.07, .13, .07, sign * .15, -.04, 0, mat('#a16a91', { roughness: .95 }), headphones, .03);
    box(.018, .12, .025, sign * .22, .06, 0, silver, headphones, .005);
  }
  tube([[.23, -.1, 0], [.35, -.19, -.015], [.13, -.3, -.015], [-.03, -.3, -.015]], .004, mat('#e9dce2'), headphones);

  const flyerTexture = new T.TextureLoader().load('illustrations/sunny-plaza.svg');
  flyerTexture.colorSpace = T.SRGBColorSpace; flyerTexture.anisotropy = 4;
  const flyer = register(desk, 'flyer', 'Opening flyer · Find somewhere new', [-.68, .924, .015]); flyer.rotation.set(-Math.PI / 2, 0, -.11);
  box(.43, .59, .009, 0, 0, 0, mat('#e0a0b5'), flyer, .003); surface(flyerTexture, .42, .58, flyer, .006);
  box(.002, .58, .002, .066, 0, .008, mat('#9f4160'), flyer);

  const mapTexture = canvasTexture(512, 650, (c, w, h) => {
    c.fillStyle = '#dfebd9'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff5df'; c.lineWidth = 27;
    for (let x = 45; x < w; x += 100) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 60, h); c.stroke(); }
    for (let y = 60; y < h; y += 110) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 45); c.stroke(); }
    c.strokeStyle = '#9dc9ce'; c.lineWidth = 40; c.beginPath(); c.moveTo(0, 400); c.bezierCurveTo(100, 350, 300, 500, w, 420); c.stroke();
    c.fillStyle = '#517665'; c.fillRect(25, 25, w - 50, 150); c.fillStyle = '#fff7df'; c.font = 'bold 54px Georgia'; c.fillText('YOUR CITY', 46, 112);
    c.font = '20px monospace'; c.fillText('A LITTLE FURTHER TODAY', 40, h - 40);
    const lines = [
      ['#bd6579', [[50, 510], [465, 510]], false],
      ['#648eaf', [[330, 205], [330, 560]], false],
      ['#ae853e', [[115, 560], [115, 370], [220, 370], [220, 210]], false],
      ['#578d75', [[45, 285], [465, 285]], true],
    ];
    for (const [color, points, future] of lines) {
      c.strokeStyle = color; c.lineWidth = 8; c.setLineDash(future ? [12, 9] : []); c.beginPath();
      points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]);
      for (const [x, y] of points) { c.beginPath(); c.arc(x, y, 7, 0, Math.PI * 2); c.fillStyle = '#fff5df'; c.fill(); c.lineWidth = 3; c.stroke(); }
    }
  });
  const foldedMap = register(desk, 'foldedMap', 'Folded map · Plan your way there', [.61, .93, -.15]); foldedMap.rotation.set(-Math.PI / 2, 0, .1);
  for (let i = 0; i < 3; i++) {
    const sheet = group(foldedMap); sheet.position.set((i - 1) * .13, 0, i % 2 ? .012 : 0); sheet.rotation.y = (i - 1) * .025;
    box(.132, .44, .008, 0, 0, 0, mat('#d8e0c5'), sheet);
    const texture = mapTexture.clone(); texture.needsUpdate = true; texture.repeat.set(1 / 3, 1); texture.offset.x = i / 3;
    surface(texture, .13, .44, sheet, .006);
  }
  const phone = register(desk, 'phone', 'Phone · Sarah is waiting for a reply', [.36, .944, .19]); phone.rotation.set(-Math.PI / 2, 0, -.13);
  box(.18, .33, .023, 0, 0, 0, mat('#df91b5', { roughness: .35 }), phone, .025);
  const phoneScreen = surface(labelTexture('SARAH', 'ONE NEW MESSAGE', '#b2cbbf', '#465d55'), .148, .245, phone, .014);
  sphere(.011, 0, -.145, .014, trim, phone, [1, 1, .2]);
  box(.038, .005, .003, 0, .145, .015, dark, phone, .002);

  const camera = register(desk, 'camera', 'Camera · Take your first photo', [.85, 1.005, .16]); camera.rotation.y = -.2;
  box(.28, .17, .08, 0, 0, 0, silver, camera, .025);
  for (const [r, depth, z, material] of [[.06, .04, .055, silver], [.049, .008, .08, dark], [.032, .009, .086, mat('#587886', { metalness: .5, roughness: .1 })]]) { const lens = cylinder(r, r, depth, -.035, 0, z, material, camera); lens.rotation.x = Math.PI / 2; }
  box(.04, .02, .003, .085, .045, .042, trim, camera); cylinder(.018, .018, .012, .08, .09, 0, dark, camera);
  tube([[.14, 0, 0], [.23, -.03, .1], [.22, -.07, .21], [.13, -.07, .19], [.14, 0, 0]], .004, dark, camera);

  // A rounded school backpack with shoulder straps, a short handle and a front zip pocket.
  const bag = register(scene, 'bag', 'Schoolbag · Pack for the afternoon', [-1.34, .05, .53]); bag.rotation.set(0, -.13, .12);
  bag.userData.pickAnchor = new T.Vector3(0, .28, .17);
  const canvas = mat('#d4bb94', { roughness: 1 }); const lining = mat('#8a6874', { roughness: 1 });
  box(.51, .6, .29, 0, .33, 0, canvas, bag, .11);
  box(.39, .24, .075, 0, .24, .16, mat('#c888a2', { roughness: .95 }), bag, .055);
  tube([[-.17, .31, .204], [0, .32, .211], [.17, .31, .204]], .006, lining, bag);
  sphere(.012, .145, .305, .218, silver, bag);
  const bagLabel = surface(labelTexture('SATURDAY', 'SCHOOL CLUB', '#ce91aa'), .2, .1, bag, .204); bagLabel.position.y = .21;
  for (const sign of [-1, 1]) tube([[sign * .11, .56, -.12], [sign * .26, .5, -.24], [sign * .29, .23, -.26], [sign * .17, .08, -.11]], .023, mat('#ae7b94', { roughness: 1 }), bag);
  tube([[-.07, .6, 0], [-.07, .69, 0], [.07, .69, 0], [.07, .6, 0]], .015, lining, bag);
  const flap = group(bag); flap.position.set(0, .58, -.12);
  box(.41, .08, .25, 0, .01, .1, canvas, flap, .035); flap.rotation.x = -.9;
  tube([[-.21, .44, .115], [-.21, .56, .04], [0, .61, .015], [.21, .56, .04], [.21, .44, .115]], .006, lining, bag);
  const packedObjects = new Map();
  [...props].filter(([id]) => id !== 'bag').forEach(([id, object], i) => {
    const packed = object.clone(true); packed.userData = {}; packed.traverse(child => { child.userData = {}; child.raycast = () => {}; });
    packed.position.set((i % 3 - 1) * .12, .61, i < 3 ? -.055 : .065); packed.rotation.set(0, (i - 2) * .07, (i % 2 - .5) * .1); packed.scale.setScalar(.42); packed.visible = false; bag.add(packed); packedObjects.set(id, packed);
  });

  // A swivel chair faces the desk. Its upper half turns while the caster base stays put.
  const swivelChair = interactive(group(scene), 'swivelChair', 'Desk chair · Give it a little spin'); swivelChair.position.set(-2.23, 0, 1.94);
  cylinder(.035, .06, .45, 0, .28, 0, silver, swivelChair);
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * .4, x = Math.cos(a) * .39, z = Math.sin(a) * .39;
    tube([[0, .15, 0], [x * .55, .11, z * .55], [x, .08, z]], .023, silver, swivelChair);
    sphere(.056, x, .06, z, dark, swivelChair, [1, 1, .65]);
  }
  const seat = group(swivelChair);
  box(.56, .12, .53, 0, .56, 0, pink, seat, .055);
  box(.52, .47, .105, 0, .91, -.22, pink, seat, .05);
  for (const x of [-.19, .19]) tube([[x, .53, -.12], [x, .74, -.28], [x, .94, -.28]], .016, silver, seat);
  for (const x of [-.31, .31]) { tube([[x, .53, -.08], [x, .73, -.08], [x, .73, .12]], .016, silver, seat); box(.07, .04, .27, x, .75, .03, barbie, seat, .02); }

  let chairAngle = .18, zipped = false, lastSong, lastReply;
  seat.rotation.y = chairAngle;
  return {
    get chairRotation() { return seat.rotation.y; },
    setPacking(state) {
      zipped = state.zipped;
      for (const [id, object] of props) if (id !== 'bag') { object.visible = !state.packed.includes(id); packedObjects.get(id).visible = state.packed.includes(id) && !state.zipped; }
      if (lastSong !== state.song) {
        const song = SONGS.find(item => item.id === state.song); const texture = labelTexture(song?.title || 'AFTERNOON', song?.artist || 'PICK YOUR SONG', '#759b9e');
        playerScreen.material.map.dispose(); playerScreen.material.map = texture; playerScreen.material.needsUpdate = true; lastSong = state.song;
      }
      if (lastReply !== state.reply) {
        const texture = labelTexture('SARAH', state.reply ? 'SEE YOU SOON!' : 'ONE NEW MESSAGE', '#b2cbbf', '#465d55'); phoneScreen.material.map.dispose(); phoneScreen.material.map = texture; phoneScreen.material.needsUpdate = true; lastReply = state.reply;
      }
    },
    spinChair() { chairAngle += Math.PI * 1.5; },
    animate() { seat.rotation.y += (chairAngle - seat.rotation.y) * .045; flap.rotation.x += ((zipped ? 0 : -.9) - flap.rotation.x) * .08; },
  };
}
