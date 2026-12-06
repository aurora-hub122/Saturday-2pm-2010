import * as T from 'three';

const OUTFITS = [
  { id: 'sundress', title: 'The strawberry sundress', color: '#ed8fb6', shape: 'M-.07 0H.07L.11-.24 .17-.7Q0-.76-.17-.7L-.11-.24Z', story: 'A little pink summer dress, saved for sunny afternoons.', length: .73 },
  { id: 'cami', title: 'The turquoise cami', color: '#73c7c1', shape: 'M-.09 0H-.05L-.04-.1H.04L.05 0H.09L.12-.42H-.12Z', story: 'Thin straps, soft cotton, and the bright turquoise that was everywhere.', length: .42 },
  { id: 'shorts', title: 'The denim shorts', color: '#8caacb', shape: 'M-.14 0H.14L.16-.31H.025L0-.15-.025-.31H-.16Z', story: 'Her favorite denim shorts. The pockets held cinema tickets and small treasures.', length: .31 },
  { id: 'gown', title: 'The lavender party dress', color: '#b19ad2', shape: 'M-.07 0H.07L.1-.2 .065-.35 .19-.95Q0-1.02-.19-.95L-.065-.35-.1-.2Z', story: 'A long dress for a school dance, with a tiny silver belt.', length: .97 },
  { id: 'tee', title: 'The sunshine T-shirt', color: '#f3d67c', shape: 'M-.06 0H.06L.18-.08 .14-.22 .09-.17 .1-.47H-.1L-.09-.17-.14-.22-.18-.08Z', story: 'A soft yellow tee. The sort of shirt you wear until it feels like home.', length: .47 },
];
function outline(source) {
  const commands = source.match(/[MLQHZ]|-?\d*\.?\d+/g); const shape = new T.Shape(); let command, i = 0;
  while (i < commands.length) {
    if (/[MLQHZ]/.test(commands[i])) command = commands[i++];
    const n = () => Number(commands[i++]);
    if (command === 'M') { shape.moveTo(n(), n()); command = 'L'; }
    else if (command === 'L') shape.lineTo(n(), n());
    else if (command === 'H') shape.lineTo(n(), shape.currentPoint.y);
    else if (command === 'Q') shape.quadraticCurveTo(n(), n(), n(), n());
    else { shape.closePath(); command = null; }
  }
  return shape;
}
const preview = item => `<svg viewBox="-25 -8 50 118" aria-hidden="true"><g transform="scale(100 -100)"><path d="${item.shape}" fill="${item.color}" stroke="#906d89" stroke-width=".012"/></g></svg>`;

export function createWardrobe({ group, box, sphere, cylinder, tube, interactive, mat, barbie, barbieInterior, silver, wood }) {
  const wardrobe = interactive(group(), 'wardrobe', 'Mom’s wardrobe'); wardrobe.position.set(3.34, 0, 2.48); wardrobe.rotation.y = -Math.PI / 2;
  wardrobe.userData.fixed = true;
  for (const x of [-.79, .79]) box(.065, 2.95, .78, x, 1.5, 0, barbie, wardrobe);
  for (const y of [.04, 2.91]) box(1.65, .065, .8, 0, y, 0, barbie, wardrobe);
  box(1.6, 2.9, .04, 0, 1.49, -.38, barbieInterior, wardrobe);
  box(1.58, .05, .75, 0, 2.55, 0, barbie, wardrobe);
  cylinder(.015, .015, 1.5, 0, 2.35, 0, silver, wardrobe).rotation.z = Math.PI / 2;
  for (const [i, item] of OUTFITS.entries()) {
    const x = -.62 + i * .31, garment = interactive(group(wardrobe), `wardrobe-${item.id}`, item.title); garment.position.set(x, 2.16, .06);
    garment.userData.fixed = true;
    if (item.id === 'shorts') garment.userData.pickAnchor = new T.Vector3(-.075, -.18, .05);
    garment.userData.exhibit = { title: item.title, story: item.story, preview: preview(item) };
    const geometry = new T.ExtrudeGeometry(outline(item.shape), { depth: .045, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: .006, bevelThickness: .006 });
    garment.add(new T.Mesh(geometry, mat(item.color, { roughness: .95 })));
    tube([[x, 2.35, .07], [x-.11, 2.2, .07], [x+.11, 2.2, .07], [x, 2.35, .07]], .007, wood, wardrobe);
    if (item.id === 'shorts') { box(.27, .024, .06, 0, -.045, .04, mat('#577ca6'), garment); tube([[0, -.08, .075], [0, -.18, .075]], .003, silver, garment); }
    if (item.id === 'gown') box(.15, .023, .06, 0, -.33, .04, silver, garment);
    if (item.id === 'sundress') for (const sign of [-1,1]) tube([[sign*.065, 0, .026], [sign*.06, .07, .026]], .009, mat(item.color), garment);
    if (item.id === 'tee') sphere(.026, 0, -.23, .052, mat('#e88bae'), garment, [1, 1, .25]);
  }
  for (const [i, type] of ['schoolbag', 'purse', 'tote'].entries()) {
    const title = ['Her little schoolbag', 'The pink shoulder bag', 'The mint tote'][i];
    const bag = interactive(group(wardrobe), `wardrobe-${type}`, title); bag.position.set(-.5+i*.5, .09, .12); bag.userData.loose = true;
    bag.userData.pickAnchor = new T.Vector3(0, [.2, .13, .18][i], .08);
    bag.userData.exhibit = { title, story: ['A backpack with room for notebooks, a camera, and a whole afternoon.', 'A tiny bag for a lip balm and a little pocket money.', 'A soft tote for books, magazines, and whatever she found on the way home.'][i] };
    const color = ['#d0b491','#e997bf','#a0c7b1'][i], material = mat(color, { roughness: .9 });
    box([.32,.27,.33][i], [.37,.2,.32][i], .14, 0, [.2,.13,.18][i], 0, material, bag, .045);
    if (i === 0) { box(.23,.12,.025,0,.15,.083,mat('#c88da9'),bag,.024); tube([[-.06,.37,0],[-.06,.46,0],[.06,.46,0],[.06,.37,0]],.013,wood,bag); }
    if (i === 1) { tube([[-.11,.21,0],[-.15,.48,0],[.15,.48,0],[.11,.21,0]],.009,silver,bag); sphere(.018,0,.13,.08,silver,bag,[1,1,.35]); }
    if (i === 2) for (const z of [-.05,.05]) tube([[-.1,.32,z],[-.1,.52,z],[.1,.52,z],[.1,.32,z]],.012,mat('#e7ddb8'),bag);
  }
  const keepsake = interactive(group(wardrobe), 'wardrobe-keepsake', 'The teddy on the top shelf'); keepsake.position.set(0, 2.59, .34); keepsake.userData.loose = true;
  keepsake.userData.pickAnchor = new T.Vector3(0, .12, .085);
  keepsake.userData.exhibit = { title: 'The teddy she kept', story: 'A small friend who stayed, even when she got too old to carry him everywhere.' };
  sphere(.12,0,.12,0,mat('#c59e75'),keepsake,[.85,1.1,.7]); sphere(.09,0,.28,0,mat('#c59e75'),keepsake);
  for (const sign of [-1,1]) { sphere(.042,sign*.072,.34,0,mat('#c59e75'),keepsake); sphere(.009,sign*.035,.29,.079,mat('#493943'),keepsake); }
  const curtain = interactive(group(wardrobe), 'wardrobeCurtain', 'Wardrobe curtain'); curtain.userData.fixed = true;
  curtain.userData.pickAnchor = new T.Vector3(-.72, 1.48, .49);
  const cloth = mat('#b99bc5', { side: T.DoubleSide, roughness: 1 }); const panels = [];
  for (const sign of [-1,1]) {
    const panel = new T.Mesh(new T.PlaneGeometry(.78,2.69,32,1),cloth), vertices = panel.geometry.attributes.position;
    for(let i=0;i<vertices.count;i++) vertices.setZ(i,Math.cos(vertices.getX(i)*Math.PI*18)*.027);
    panel.geometry.computeVertexNormals(); panel.position.set(sign*.385,1.48,.48); panel.castShadow = true; curtain.add(panel); panels.push({ panel, sign });
  }
  box(1.57,.06,.09,0,2.85,.48,mat('#b58bab'),curtain,.02);
  let opened = false;
  return { get open(){ return opened; }, toggle(){ opened=!opened; return opened; }, animate(){ for(const {panel,sign} of panels){ panel.scale.x=T.MathUtils.lerp(panel.scale.x,opened ? .16 : 1,.12); panel.position.x=T.MathUtils.lerp(panel.position.x,sign*(opened ? .72 : .385),.12); } } };
}
