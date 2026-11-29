import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { random, noiseTexture, woodFloorTextures, crochetRugTextures, duvetTexture, knitTexture, flowerTexture, labelTexture, outsideTexture } from './textures.js';

const PI = Math.PI;
const palette = ['#c85c8d', '#f1b548', '#7dbdbd', '#a4b260', '#9e70ae'];
const mat = (color, opts = {}) => new T.MeshStandardMaterial({ color, roughness: .75, ...opts });

export function createRoom(renderer, refs) {
  const scene = new T.Scene(); scene.background = new T.Color('#d8d1c9');
  scene.fog = new T.Fog('#e1d8cc', 14, 30);
  const pmrem = new T.PMREMGenerator(renderer);
  const environment = new RoomEnvironment();
  const envTarget = pmrem.fromScene(environment, .04);
  scene.environment = envTarget.texture; scene.environmentIntensity = .32;
  environment.dispose(); pmrem.dispose();
  const white = mat('#eee9df'), trim = mat('#f5f0e6', { roughness: .48 }), pink = mat('#d992b5', { roughness: .4 });
  const wood = mat('#c19a75'), silver = mat('#b9b8b5', { metalness: .65, roughness: .35 });
  const dark = mat('#3b343a');
  const khaki = mat('#b6a078', { roughness: .65 });
  const barbie = mat('#e83e98', { roughness: .45 });
  const barbieInterior = mat('#ce337e', { roughness: .68 });
  const interactives = new Map();
  function group(parent = scene) { const g = new T.Group(); parent.add(g); return g; }
  function mesh(geometry, material, x, y, z, parent = scene, shadow = true) {
    const m = new T.Mesh(geometry, material); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
  }
  function box(w, h, d, x, y, z, material = white, parent = scene, radius = 0) {
    return mesh(radius ? new RoundedBoxGeometry(w, h, d, 3, Math.min(radius, w / 2, h / 2, d / 2)) : new T.BoxGeometry(w, h, d), material, x, y, z, parent);
  }
  function sphere(r, x, y, z, material, parent = scene, scale = [1, 1, 1]) {
    const s = mesh(new T.SphereGeometry(r, 20, 14), material, x, y, z, parent); s.scale.set(...scale); return s;
  }
  function cylinder(r1, r2, h, x, y, z, material, parent = scene, segments = 20) {
    return mesh(new T.CylinderGeometry(r1, r2, h, segments), material, x, y, z, parent);
  }
  function plane(w, h, x, y, z, material, parent = scene) { return mesh(new T.PlaneGeometry(w, h), material, x, y, z, parent, false); }
  function tube(points, radius, material, parent = scene) {
    return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), Math.max(15, points.length * 5), radius, 6, false), material, 0, 0, 0, parent, false);
  }
  function interactive(object, id, label) { object.userData.interaction = { id, label }; interactives.set(id, object); return object; }
  function picture(texture, w, h, x, y, z, ry = 0, parent = scene, border = false) {
    const p = group(parent); p.position.set(x, y, z); p.rotation.y = ry;
    if (border) box(w + .045, h + .045, .018, 0, 0, -.012, trim, p);
    const paper = new T.MeshStandardMaterial({ map: texture, roughness: .9 });
    plane(w, h, 0, 0, .003, paper, p);
    return p;
  }
  function contactShadow(w, d, x, z, opacity = .18, height = .008) {
    const data = new Uint8Array(64 * 64 * 4);
    for (let y = 0; y < 64; y++) for (let xx = 0; xx < 64; xx++) {
      const i = (y * 64 + xx) * 4, r = Math.max(Math.abs(xx - 31.5), Math.abs(y - 31.5)) / 32;
      data[i] = 50; data[i + 1] = 30; data[i + 2] = 25; data[i + 3] = Math.max(0, (1 - r ** 3)) * 255 * opacity;
    }
    const tex = new T.DataTexture(data, 64, 64); tex.needsUpdate = true;
    const p = plane(w, d, x, height, z, new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })); p.rotation.x = -PI / 2;
    p.raycast = () => {}; // Decorative contact shadows must never intercept a floor click.
  }

  scene.add(new T.HemisphereLight('#fff5e4', '#a3a3b1', .95));
  const sun = new T.DirectionalLight('#fff0d2', 4.2); sun.position.set(-2.8, 5.4, -8); sun.target.position.set(.6, 0, 1.9);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -7; sun.shadow.camera.right = 7; sun.shadow.camera.top = 7; sun.shadow.camera.bottom = -7; sun.shadow.camera.near = .1; sun.shadow.camera.far = 24; sun.shadow.normalBias = .025; sun.shadow.bias = -.00015; sun.shadow.radius = 3; scene.add(sun, sun.target);
  const fill = new T.PointLight('#b9e5fa', 5, 9, 2); fill.position.set(-.2, 2.3, -3.05); scene.add(fill);

  // Architecture: actual opening in the back wall admits the afternoon light.
  const oak = woodFloorTextures();
  const floorMat = mat('#ffffff', { map: oak.color, bumpMap: oak.bump, bumpScale: .009, roughness: .58 });
  const floor = box(7.6, .16, 7.4, 0, -.09, 0, floorMat); floor.name = 'walkable-floor'; floor.castShadow = false;
  // A soft crochet rug extends past the bed on the open side and at its foot.
  const crochet = crochetRugTextures();
  const rug = box(3.1, .025, 4.9, -2.05, .003, -1.05, mat('#fff', { map: crochet.color, bumpMap: crochet.bump, bumpScale: .012, roughness: 1 }), scene, .01);
  rug.name = 'crochet-bedside-rug'; rug.castShadow = false;
  rug.raycast = () => {}; // A walkable textile, not an obstacle or an invisible click target.
  const edging = mat('#e7c9c1', { roughness: 1 });
  for (const x of [-3.59, -.51]) {
    const points = [];
    for (let i = 0; i <= 140; i++) points.push([x + Math.sin(i * Math.PI / 2) * .012, .02, -3.49 + i * 4.88 / 140]);
    const edge = tube(points, .007, edging); edge.raycast = () => {};
  }
  for (const z of [-3.49, 1.39]) {
    const points = [];
    for (let i = 0; i <= 90; i++) points.push([-3.59 + i * 3.08 / 90, .02, z + Math.sin(i * Math.PI / 2) * .012]);
    const edge = tube(points, .007, edging); edge.raycast = () => {};
  }
  const wallNoise = noiseTexture('#f3cfdc', 256, 5); wallNoise.wrapS = wallNoise.wrapT = T.RepeatWrapping; wallNoise.repeat.set(4, 3);
  const wall = mat('#ffffff', { map: wallNoise, roughness: .98 });
  box(.16, 3.65, 7.5, -3.8, 1.82, 0, wall);
  box(.16, 3.65, 7.5, 3.8, 1.82, 0, wall);
  box(7.6, .12, 7.4, 0, 3.68, 0, mat('#f5e3e8'));
  box(2.0, 3.65, .16, -2.8, 1.82, -3.7, wall);
  box(2.9, 3.65, .16, 2.35, 1.82, -3.7, wall);
  box(2.72, .66, .16, -.45, .33, -3.7, wall);
  box(2.72, .45, .16, -.45, 3.43, -3.7, wall);
  box(7.6, 3.65, .16, 0, 1.82, 3.7, wall);
  for (const z of [-3.6, 3.6]) box(7.5, .13, .06, 0, .09, z, trim);
  for (const x of [-3.69, 3.69]) box(.06, .13, 7.2, x, .09, 0, trim);
  for (const z of [-3.6, 3.6]) box(7.5, .09, .09, 0, 3.53, z, trim);
  for (const x of [-3.69, 3.69]) box(.09, .09, 7.2, x, 3.53, 0, trim);

  const outside = plane(3.0, 2.8, -.45, 1.96, -3.82, new T.MeshBasicMaterial({ map: outsideTexture() }));
  outside.name = 'outside-view';
  const windowGroup = interactive(group(), 'window', 'Window · Let the sunshine in');
  for (const x of [-1.88, .98]) box(.105, 2.66, .12, x, 1.97, -3.57, trim, windowGroup);
  for (const y of [.67, 1.8, 3.28]) box(2.96, .085, .15, -.45, y, -3.57, trim, windowGroup);
  box(3.13, .09, .29, -.45, .65, -3.49, trim, windowGroup);
  const blinds = group(windowGroup); blinds.name = 'blinds';
  for (let i = 0; i < 28; i++) {
    const slat = box(2.74, .019, .105, -.45, .78 + i * .085, -3.5, mat('#f2ede2'), blinds);
    slat.rotation.x = .45; slat.userData.originalY = slat.position.y;
  }
  for (const x of [-1.64, .72]) tube([[x, .74, -3.43], [x, 1.8, -3.43], [x, 3.19, -3.43]], .005, mat('#d0c5b2'), windowGroup);
  tube([[1.06, 3.2, -3.49], [1.06, 1.9, -3.4], [1.08, 1.4, -3.39]], .008, trim, windowGroup);
  sphere(.025, 1.08, 1.39, -3.39, wood, windowGroup, [.7, 1.6, .7]);

  // Bed: rounded timber frame, a genuinely draped patterned quilt and layered pillows.
  const bed = interactive(group(), 'bed', 'Bedside · Five more minutes'); bed.position.set(-2.5, 0, -1.52);
  box(1.94, .29, 3.66, 0, .28, 0, khaki, bed, .065);
  for (const x of [-.83, .83]) for (const z of [-1.62, 1.62]) cylinder(.045, .05, .32, x, .16, z, khaki, bed);
  box(1.88, .24, 3.55, 0, .54, 0, mat('#f6e6dc'), bed, .105);
  const quiltMap = duvetTexture(); const quiltMat = mat('#fff', { map: quiltMap, roughness: 1, bumpMap: noiseTexture('#b0a0a0', 128, 15), bumpScale: .007, side: T.DoubleSide });
  const quilt = new T.PlaneGeometry(2.08, 3.45, 40, 50);
  const qpos = quilt.attributes.position;
  for (let i = 0; i < qpos.count; i++) {
    const x = qpos.getX(i), y = qpos.getY(i);
    const edge = Math.max(0, Math.abs(x) - .86);
    qpos.setZ(i, -.04 + Math.sin(y * 8 + x * 5) * .012 - edge * 1.2);
  }
  quilt.computeVertexNormals(); const quiltMesh = mesh(quilt, quiltMat, 0, .72, .09, bed); quiltMesh.rotation.x = -PI / 2;
  const footDrape = new T.PlaneGeometry(2.07, .51, 30, 12);
  for (let i = 0; i < footDrape.attributes.position.count; i++) { const x = footDrape.attributes.position.getX(i); footDrape.attributes.position.setZ(i, Math.sin(x * 22) * .018); }
  footDrape.computeVertexNormals(); mesh(footDrape, quiltMat, 0, .44, 1.815, bed);
  for (const x of [-.98, .98]) box(.075, 1.08, .08, x, .7, -1.78, khaki, bed, .025);
  for (const y of [.62, .91, 1.23]) box(1.99, .075, .06, 0, y, -1.78, khaki, bed, .02);
  const pillowBase = box(1.25, .2, .65, .05, .87, -1.15, mat('#f5d1c7'), bed, .09); pillowBase.rotation.x = -.08;
  const pillow1 = box(.8, .66, .23, -.45, 1.01, -1.22, mat('#fff', { map: knitTexture(), bumpMap: knitTexture(), bumpScale: .015 }), bed, .105); pillow1.rotation.set(-.23, -.05, -.12);
  const pillow2 = box(.7, .7, .24, .31, 1.02, -1.3, mat('#fff', { map: flowerTexture(), roughness: 1 }), bed, .11); pillow2.rotation.set(-.2, .08, .16);
  const pillow3 = box(.39, .15, .35, -.66, .78, -.68, mat('#b9bc78'), bed, .07); pillow3.rotation.y = -.4;
  const magazine = group(bed); magazine.position.set(-.3, .76, .95); magazine.rotation.set(-PI / 2, 0, -.18);
  picture(labelTexture('SUMMER\nPLAYLIST', 'THE BEST DAYS ARE STILL AHEAD', '#9c6889'), .48, .64, 0, 0, 0, 0, magazine);
  contactShadow(2.4, 4.1, -2.5, -1.52, .25, .025);

  // Dense, slightly irregular poster wall, borrowed from the supplied visual references.
  const posterWall = interactive(group(), 'posters', 'Poster wall · All my favorites');
  const arrangements = [
    [2.89, -2.95, .56, .78, 0], [2.89, -2.2, .65, .86, 1], [2.91, -1.34, .65, .92, 2], [2.83, -.52, .61, .86, 8],
    [1.98, -2.98, .6, .81, 3], [1.9, -2.24, .65, .83, 7], [1.92, -1.39, .64, .86, 4], [1.93, -.55, .6, .86, 6],
    [1.1, -2.93, .58, .72, 4], [1.03, -2.19, .64, .8, 2], [1.02, -1.35, .57, .69, 5], [1.01, -.57, .55, .73, 1],
  ];
  arrangements.forEach(([y, z, w, h, index], i) => {
    const p = picture(refs.posters[index], w, h, -3.705, y, z, PI / 2, posterWall); p.rotateZ((i % 3 - 1) * .022);
    for (const xx of [-w * .35, w * .35]) {
      const tape = box(.12, .045, .002, xx, h / 2 - .01, .006, mat('#ede2c7', { transparent: true, opacity: .68 }), p); tape.rotation.z = -.15;
    }
  });
  picture(refs.posters[6], .53, 1.07, -2.35, 2.12, -3.6, 0, posterWall);
  const summer = picture(refs.summer, .91, 1.05, -3.7, 2.16, .68, PI / 2, scene, true);
  interactive(summer, 'summer', 'Summer poster · 2013, forever'); summer.rotation.z = -.025;
  const postcard = picture(labelTexture('let’s go\nsomewhere', 'SATURDAY CLUB', '#9abeb7'), .39, .46, -3.7, 1.25, .65, PI / 2, scene, true); postcard.rotation.z = .06;

  // Fairy lights above the bed.
  const string = [[-3.53, 1.58, -3.36], [-2.75, 1.49, -3.38], [-1.92, 1.57, -3.4], [-1.1, 1.5, -3.43], [.16, 1.63, -3.44]];
  tube(string, .009, mat('#e8dac7'));
  for (let i = 0; i < 8; i++) {
    const x = -3.47 + i * .51, y = 1.55 + Math.sin(i * 1.7) * .055;
    const lantern = sphere(.075, x, y - .05, -3.37, mat(palette[i % 5], { emissive: palette[i % 5], emissiveIntensity: .22 })); lantern.name = 'fairy-lantern';
    cylinder(.025, .025, .04, x, y + .025, -3.37, trim);
  }

  function book(parent, x, y, z, h, color, title = 'SATURDAY', thickness = .042) {
    const g = group(parent); g.position.set(x, y, z);
    box(thickness, h, .19, 0, h / 2, 0, mat(color), g, .004);
    const spine = labelTexture(title, 'DVD · STEREO', color, '#eee7d7');
    plane(thickness * .85, h * .91, 0, h / 2, .097, new T.MeshStandardMaterial({ map: spine }), g);
    return g;
  }
  function disc(parent, x, y, z, r = .12, color = '#c6b7cd') {
    const cd = mesh(new T.CylinderGeometry(r, r, .007, 40), mat(color, { metalness: .8, roughness: .22 }), x, y, z, parent);
    const hole = cylinder(r * .1, r * .1, .009, x, y + .004, z, dark, parent);
    const ring = mesh(new T.TorusGeometry(r * .34, .002, 5, 40), silver, x, y + .005, z, parent); ring.rotation.x = PI / 2;
    return [cd, hole, ring];
  }
  function doll(parent, x, y, z, color, height = .38) {
    const d = group(parent); d.position.set(x, y, z); d.scale.setScalar(height / .38);
    cylinder(.033, .052, .13, 0, .17, 0, mat(color), d);
    sphere(.048, 0, .31, 0, mat('#e9b694'), d);
    sphere(.053, 0, .33, -.014, mat('#5f3528'), d, [1, 1.15, .7]);
    for (const sign of [-1, 1]) {
      cylinder(.012, .014, .13, sign * .021, .065, 0, mat('#e9b694'), d, 8);
      const arm = cylinder(.011, .013, .12, sign * .048, .185, 0, mat('#e9b694'), d, 8); arm.rotation.z = sign * .16;
      sphere(.01, sign * .018, .32, .042, dark, d);
    }
    return d;
  }
  // Collection bookcase to the right of the window.
  const shelf = interactive(group(), 'collection', 'Collection · A shelf of favorites'); shelf.position.set(2.65, 0, -3.15);
  box(1.65, 2.98, .055, 0, 1.53, -.32, barbieInterior, shelf);
  for (const x of [-.83, .83]) box(.065, 3.05, .66, x, 1.54, 0, barbie, shelf);
  for (const y of [.08, .65, 1.23, 1.83, 2.4, 3.03]) box(1.68, .055, .67, 0, y, 0, barbie, shelf);
  const titles = ['BRITNEY', 'THE O.C.', 'HIGH SCHOOL', 'GILMORE', 'FRIENDS', 'SUMMER', 'GIRL TALK', 'TEEN POP'];
  for (const y of [1.87, 2.44]) for (let i = 0; i < 23; i++) book(shelf, -.74 + i * .066, y, .035, .39 + random() * .1, ['#e6c4b7', '#a6bec5', '#e5d9ad', '#d6a7bc', '#b1a9a9', '#f2e6cf'][i % 6], titles[i % titles.length], .047);
  for (let i = 0; i < 10; i++) {
    const b = box(.44, .034, .27, -.47, .7 + i * .036, .02, mat(palette[i % 5]), shelf, .005); b.rotation.y = (i % 3) * .035;
  }
  picture(refs.posters[8], .44, .5, -.46, 1.52, .21, .12, shelf, true);
  doll(shelf, .28, 1.27, .08, '#bd4e86', .45); doll(shelf, .61, 1.27, .07, '#b2bc69', .42);
  doll(shelf, .5, .69, .06, '#a17fb6', .4);
  const boombox = group(shelf); boombox.position.set(-.27, .15, .06);
  box(.66, .29, .27, 0, .15, 0, pink, boombox, .07);
  for (const x of [-.22, .22]) {
    const speaker = cylinder(.09, .09, .018, x, .17, .145, dark, boombox); speaker.rotation.x = PI / 2;
    const ring = mesh(new T.TorusGeometry(.075, .006, 6, 24), silver, x, .17, .158, boombox); ring.rotation.z = .2;
  }
  box(.16, .075, .005, 0, .17, .143, mat('#9fbcc0'), boombox, .01);
  const handle = mesh(new T.TorusGeometry(.16, .012, 6, 20, PI), white, 0, .31, 0, boombox); handle.rotation.z = 0;
  const framedCD = picture(refs.cd, .34, .34, .47, .3, .19, -.15, shelf, true);
  framedCD.name = 'framed-disc';
  const upperFrame = picture(refs.posters[3], .35, .42, -.49, 3.29, 0, 0, shelf, true); upperFrame.rotateZ(.06);
  sphere(.12, .43, 3.14, 0, mat('#ad7baf'), shelf, [1, 1, .8]);
  contactShadow(1.9, 1.1, 2.65, -3.15, .2);

  // Low cube console and the rounded pink television, facing the interior.
  const console = group(); console.position.set(3.29, 0, -.5); console.rotation.y = -PI / 2;
  for (const x of [-1.27, 1.27]) box(.065, 1.0, .72, x, .53, 0, barbie, console);
  for (const y of [.06, .54, 1.06]) box(2.6, .065, .74, 0, y, 0, barbie, console);
  for (const x of [-.43, .43]) box(.05, 1.0, .7, x, .54, 0, barbie, console);
  box(2.6, 1.04, .04, 0, .54, -.35, barbieInterior, console);
  for (let i = 0; i < 9; i++) box(.53, .033, .31, -.83, .59 + i * .034, .1, mat(palette[i % 5]), console, .003);
  for (let i = 0; i < 5; i++) box(.63, .065, .38, .8, .13 + i * .067, .05, mat(['#d1b456', '#d17e9b', '#99b8b3', '#c4c09a', '#ac9abb'][i]), console, .008);
  const gamecube = group(console); gamecube.position.set(0, .59, .01);
  box(.43, .34, .4, 0, .17, 0, silver, gamecube, .015);
  const lid = cylinder(.16, .16, .005, 0, .343, 0, mat('#9d9ca1'), gamecube);
  for (let i = 0; i < 4; i++) { const port = cylinder(.025, .025, .005, -.14 + i * .094, .2, .203, dark, gamecube); port.rotation.x = PI / 2; }
  box(.16, .037, .012, 0, .09, .204, white, gamecube);
  // TV + VCR are one interactive object; the switch changes the actual screen.
  const tv = interactive(group(console), 'tv', 'Pink TV · Switch it on'); tv.position.set(.38, 1.1, -.02);
  box(1.18, .28, .59, 0, .16, 0, pink, tv, .1);
  box(.77, .046, .018, -.1, .19, .302, mat('#b37d9b'), tv, .014);
  for (let i = 0; i < 4; i++) sphere(.024, -.35 + i * .22, .07, .302, mat('#ede7cc'), tv, [1, 1, .35]);
  box(1.13, .9, .7, 0, .77, -.04, pink, tv, .14);
  box(.98, .7, .055, 0, .82, .321, mat('#817d9b'), tv, .08);
  const tvTexture = labelTexture('SATURDAY\nAFTERNOON', 'CHANNEL 02 · SUNNY DAYS', '#b8c7c4', '#fff8d7');
  const screenMaterial = mat('#fff', { map: tvTexture, emissive: '#fff', emissiveMap: tvTexture, emissiveIntensity: .22, roughness: .24 });
  const screen = box(.86, .58, .055, 0, .83, .355, screenMaterial, tv, .065); screen.name = 'tv-screen';
  for (let i = 0; i < 3; i++) sphere(.028, -.24 + i * .24, .427, .343, mat('#ede7ce'), tv, [1, 1, .3]);
  cylinder(.05, .05, .06, .42, .4, .28, white, tv).rotation.x = PI / 2;
  // Jewel lamp, CD wallet, photo frame on the left side of the console.
  const lamp = group(console); lamp.position.set(-.82, 1.1, 0);
  cylinder(.12, .15, .035, 0, .02, 0, silver, lamp); cylinder(.018, .025, .37, 0, .21, 0, silver, lamp);
  cylinder(.17, .13, .16, 0, .46, 0, mat('#b48ebd', { transparent: true, opacity: .66, roughness: .25 }), lamp);
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; tube([[Math.cos(a) * .15, .44, Math.sin(a) * .15], [Math.cos(a) * .15, .3, Math.sin(a) * .15]], .003, silver, lamp); sphere(.028, Math.cos(a) * .15, .28 + (i % 2) * .04, Math.sin(a) * .15, mat('#ceb8d2', { transparent: true, opacity: .7, metalness: .15, roughness: .12 }), lamp, [.75, 1.3, .75]); }
  const wallet = box(.36, .035, .29, -.71, 1.12, .21, dark, console, .015); wallet.rotation.y = -.3;
  disc(console, -.73, 1.145, .19, .115, '#c8b8a5');
  picture(refs.posters[6], .28, .4, -.54, 1.33, -.13, -.17, console, true);
  tube([[-1.3, 1.03, .39], [-.7, .83, .4], [0, .76, .4], [.7, .83, .4], [1.3, 1.03, .39]], .007, barbie, console);
  for (let i = 0; i < 5; i++) sphere(.047, -1.2 + i * .6, .81 + Math.abs(i - 2) * .07, .41, mat(palette[i], { emissive: palette[i], emissiveIntensity: .3 }), console);
  contactShadow(1.3, 3.1, 3.29, -.5, .2);

  // Wardrobe with hanging clothes and a curtain of tiny translucent beads.
  const wardrobe = group(); wardrobe.position.set(3.34, 0, 2.48); wardrobe.rotation.y = -PI / 2;
  for (const x of [-.79, .79]) box(.065, 2.95, .78, x, 1.5, 0, barbie, wardrobe);
  for (const y of [.04, 2.91]) box(1.65, .065, .8, 0, y, 0, barbie, wardrobe);
  box(1.6, 2.9, .04, 0, 1.49, -.38, barbieInterior, wardrobe);
  box(1.58, .05, .75, 0, 2.55, 0, barbie, wardrobe);
  cylinder(.015, .015, 1.5, 0, 2.35, 0, silver, wardrobe).rotation.z = PI / 2;
  for (let i = 0; i < 8; i++) {
    const garment = box(.13, .91 + i % 3 * .12, .36, -.61 + i * .175, 1.7 - i % 3 * .055, 0, mat(['#9bbfc4', '#e0cbaf', '#b8c4c0', '#85699a', '#c6a0b8', '#587e9a', '#ece6d7', '#a5b8be'][i]), wardrobe, .045); garment.rotation.z = (i % 2 - .5) * .025;
    tube([[-.61 + i * .175, 2.35, 0], [-.68 + i * .175, 2.23, .15], [-.54 + i * .175, 2.23, .15], [-.61 + i * .175, 2.35, 0]], .008, wood, wardrobe);
  }
  sphere(.18, -.37, 2.75, 0, mat('#b99168'), wardrobe, [1, .85, .8]);
  sphere(.19, .23, 2.75, 0, mat('#ddc0aa'), wardrobe, [1, .8, .75]);
  const beadGeometry = new T.SphereGeometry(.014, 7, 5);
  const beads = new T.InstancedMesh(beadGeometry, mat('#cfbccc', { metalness: .3, roughness: .25 }), 19 * 30);
  const dummy = new T.Object3D(); let beadIndex = 0;
  for (let i = 0; i < 19; i++) {
    const x = -.73 + i * .081;
    tube([[x, .25, .43], [x + .012, 1.5, .43], [x, 2.83, .43]], .002, mat('#b5a7b4'), wardrobe);
    for (let j = 0; j < 30; j++) { dummy.position.set(x + Math.sin(j * .3) * .008, .25 + j * .085, .43); dummy.scale.set(1, 1.5, 1); dummy.updateMatrix(); beads.setMatrixAt(beadIndex++, dummy.matrix); }
  }
  wardrobe.add(beads);

  // Clear inflatable armchair with chunky pink cushion and a purple throw.
  const chair = interactive(group(), 'chair', 'Armchair · The best seat'); chair.position.set(-.08, 0, .43); chair.rotation.y = -.32;
  const clearPlastic = new T.MeshPhysicalMaterial({ color: '#c2bdc8', transparent: true, opacity: .4, roughness: .14, metalness: .08, clearcoat: 1, clearcoatRoughness: .15, side: T.DoubleSide, depthWrite: false });
  box(1.16, .32, 1.12, 0, .29, 0, clearPlastic, chair, .16);
  box(1.08, .68, .28, 0, .65, -.41, clearPlastic, chair, .13);
  for (const x of [-.49, .49]) box(.23, .57, .97, x, .48, .02, clearPlastic, chair, .115);
  box(.78, .13, .78, 0, .49, .04, mat('#b577ad'), chair, .06);
  const throwMat = mat('#965d9e', { map: knitTexture(), roughness: 1 });
  box(.57, .055, .9, .15, .58, .02, throwMat, chair, .025);
  box(.57, .55, .05, .15, .3, .48, throwMat, chair, .025);
  // A soft flower cushion gives the chair the playful silhouette in the reference.
  const flowerCushion = group(chair); flowerCushion.position.set(.04, .73, -.2); flowerCushion.rotation.x = -.2;
  const cushionMat = mat('#e079a9', { roughness: 1 });
  for (let i = 0; i < 5; i++) { const a = i * PI * .4; const petal = sphere(.12, Math.sin(a) * .14, Math.cos(a) * .14, 0, cushionMat, flowerCushion, [1, 1.2, .6]); petal.rotation.z = -a; }
  sphere(.11, 0, 0, .015, mat('#dd8db0'), flowerCushion, [1, 1, .6]);
  contactShadow(1.65, 1.65, -.08, .43, .2);

  // Bedside drawers and glowing flower wall light.
  const bedside = group(); bedside.position.set(-3.03, 0, 1.04);
  box(.7, .65, .65, 0, .33, 0, barbie, bedside, .025);
  for (let i = 0; i < 2; i++) { box(.61, .25, .03, 0, .19 + i * .29, .34, barbie, bedside, .008); sphere(.022, 0, .19 + i * .29, .365, silver, bedside); }
  const flowerLamp = interactive(group(), 'lamp', 'Flower lamp · A little pink light'); flowerLamp.position.set(-3.65, 2.53, 1.51); flowerLamp.rotation.y = PI / 2;
  const glowMat = mat('#e7769c', { emissive: '#eb6e93', emissiveIntensity: .45, roughness: .45 });
  for (let i = 0; i < 5; i++) { const a = i * PI * .4; const petal = sphere(.15, Math.sin(a) * .2, Math.cos(a) * .2, 0, glowMat, flowerLamp, [.75, 1.45, .4]); petal.rotation.z = -a; }
  sphere(.095, 0, 0, .045, mat('#ef8ba6', { emissive: '#ef6d91', emissiveIntensity: .5 }), flowerLamp, [1, 1, .35]);
  tube([[0, -.25, -.02], [.08, -.51, -.03], [.02, -.8, -.02]], .012, mat('#8eaa68'), flowerLamp);
  const flowerLight = new T.PointLight('#ef86ad', .7, 2.2); flowerLight.position.set(-3.24, 2.53, 1.51); scene.add(flowerLight);

  // Desk on the opposite wall: a laptop, compact camera, notebook and player.
  const desk = group(); desk.position.set(-2.28, 0, 3.13); desk.rotation.y = PI;
  box(2.25, .09, .83, 0, .86, 0, trim, desk, .025);
  for (const x of [-1.02, 1.02]) for (const z of [-.31, .31]) box(.065, .8, .065, x, .41, z, trim, desk);
  box(.61, .57, .7, .75, .5, 0, barbie, desk, .025);
  for (let i = 0; i < 3; i++) { box(.56, .15, .025, .75, .32 + i * .17, .365, barbie, desk, .008); box(.1, .012, .022, .75, .32 + i * .17, .385, silver, desk); }
  const laptop = interactive(group(desk), 'laptop', 'Laptop · Weekend plans'); laptop.position.set(-.1, .92, -.02);
  box(.65, .025, .44, 0, 0, 0, silver, laptop, .015);
  for (let row = 0; row < 5; row++) for (let col = 0; col < 11; col++) box(.043, .006, .03, -.26 + col * .052, .016, -.13 + row * .039, dark, laptop, .003);
  box(.17, .003, .08, 0, .016, .15, mat('#d0cecc'), laptop, .004);
  const display = group(laptop); display.position.set(0, .015, -.21); display.rotation.x = -.18;
  box(.66, .43, .025, 0, .215, 0, silver, display, .018);
  picture(labelTexture('SATURDAY', 'you have one new message ♡', '#99bfbc'), .6, .355, 0, .22, .016, 0, display);
  const player = interactive(group(desk), 'player', 'Music player · Afternoon playlist'); player.position.set(-.84, .93, .18); player.rotation.x = -PI / 2;
  box(.19, .3, .025, 0, 0, 0, pink, player, .02);
  box(.15, .13, .005, 0, .057, .015, mat('#6a999e'), player, .005);
  const clickwheel = cylinder(.057, .057, .004, 0, -.075, .018, trim, player); clickwheel.rotation.x = PI / 2;
  const wheelCenter = cylinder(.021, .021, .006, 0, -.075, .021, mat('#d8bbb9'), player); wheelCenter.rotation.x = PI / 2;
  tube([[-.82, .94, .04], [-.98, .94, -.1], [-.72, .94, -.28], [-.48, .94, -.15]], .005, mat('#f2eee3'), desk);
  const cameraProp = interactive(group(desk), 'camera', 'Camera · Capture the afternoon'); cameraProp.position.set(.75, 1.0, .12); cameraProp.rotation.y = -.2;
  box(.26, .15, .075, 0, 0, 0, silver, cameraProp, .025);
  for (const [r, depth, z, m] of [[.055, .04, .055, silver], [.045, .008, .08, dark], [.029, .009, .086, mat('#587886', { metalness: .5, roughness: .1 })]]) { const lens = cylinder(r, r, depth, -.035, 0, z, m, cameraProp); lens.rotation.x = PI / 2; }
  box(.035, .018, .003, .082, .04, .039, trim, cameraProp);
  cylinder(.017, .017, .012, .08, .08, 0, dark, cameraProp);
  tube([[.13, 0, 0], [.25, -.03, .1], [.26, -.06, .24], [.15, -.06, .23], [.13, 0, 0]], .004, dark, cameraProp);
  const notebook = box(.34, .025, .43, .41, .929, -.1, mat('#b5b8da'), desk, .008); notebook.rotation.y = -.15;
  const pencil = cylinder(.005, .005, .24, .43, .95, -.1, mat('#f2b946'), desk, 6); pencil.rotation.z = PI / 2; pencil.rotation.y = -.25;
  cylinder(.075, .055, .13, -1, .99, -.23, mat('#b2b58a'), desk);
  for (let i = 0; i < 6; i++) { const a = i * PI / 3; const leaf = sphere(.07, -1 + Math.cos(a) * .05, 1.13, -.23 + Math.sin(a) * .05, mat('#73956b'), desk, [.5, 1.8, .35]); leaf.rotation.z = Math.cos(a) * .5; }
  contactShadow(2.6, 1.3, -2.28, 3.13, .17);

  // The door and a pinboard keep the reverse view as complete as the starting view.
  const door = interactive(group(), 'door', 'Door · Stay a little longer'); door.position.set(.96, 0, 3.57); door.rotation.y = PI;
  box(1.17, 2.57, .065, 0, 1.3, 0, trim, door, .01);
  for (const y of [.73, 1.87]) box(.9, .78, .025, 0, y, .044, mat('#e8ded0'), door, .012);
  for (const x of [-.62, .62]) box(.07, 2.68, .13, x, 1.34, 0, trim, door);
  box(1.3, .07, .13, 0, 2.7, 0, trim, door);
  sphere(.045, -.43, 1.2, .09, mat('#a18a6c', { metalness: .7, roughness: .3 }), door);
  const pinboard = group(); pinboard.position.set(-2.35, 2.1, 3.58); pinboard.rotation.y = PI;
  box(1.42, .87, .025, 0, 0, 0, wood, pinboard);
  const notes = [labelTexture('NEW\nOPENING', 'SUNNY PLAZA · THIS WEEKEND', '#df9baf'), labelTexture('meet me\nat three', 'DON’T FORGET YOUR CAMERA', '#efe2af'), refs.summer];
  notes.forEach((tex, i) => { const note = picture(tex, .34, .43, -.47 + i * .47, .02 + (i % 2) * .09, .025, 0, pinboard); note.rotation.z = (i - 1) * .08; sphere(.014, 0, .2, .01, mat(palette[i]), note); });

  // Sunlit floating dust, deliberately subtle.
  const dustGeometry = new T.BufferGeometry(); const dustPositions = new Float32Array(100 * 3);
  for (let i = 0; i < 100; i++) { dustPositions[i * 3] = -1.6 + random() * 3.2; dustPositions[i * 3 + 1] = .6 + random() * 2.5; dustPositions[i * 3 + 2] = -3 + random() * 4; }
  dustGeometry.setAttribute('position', new T.BufferAttribute(dustPositions, 3));
  const dust = new T.Points(dustGeometry, new T.PointsMaterial({ color: '#fff0c8', size: .009, transparent: true, opacity: .38, depthWrite: false })); scene.add(dust);

  // Floor destination ring: appears only after an intentional navigation click.
  const destination = mesh(new T.RingGeometry(.12, .14, 40), new T.MeshBasicMaterial({ color: '#fff3dc', transparent: true, opacity: .7, side: T.DoubleSide, depthWrite: false }), 0, .018, 0, scene, false);
  destination.rotation.x = -PI / 2; destination.visible = false;

  return { scene, floor, interactives, destination, screenMaterial, tvTexture, blinds, sun, flowerLight, glowMat, envTarget,
    animate(time, blindsOpen) {
      dust.rotation.y = Math.sin(time * .025) * .03;
      blinds.children.forEach((slat, i) => { const goal = blindsOpen ? 3.13 - (27 - i) * .019 : slat.userData.originalY; slat.position.y = T.MathUtils.lerp(slat.position.y, goal, .065); });
    },
  };
}
