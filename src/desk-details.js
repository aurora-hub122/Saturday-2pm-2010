import * as T from 'three';
import { canvasTexture } from './textures.js';
import { OBSTACLES } from './navigation.js';

export const DRAWERS = [
  {id:'desk-drawer-jewelry',title:'A drawer full of little sparkles.',description:'Pearls, tiny earrings, bracelets and a favorite necklace, tucked into a soft divided tray.'},
  {id:'desk-drawer-stationery',title:'For notes, scraps & little ideas.',description:'Pastel tape, little scissors, pencils and a notebook. The beginning of another scrapbook page.'},
  {id:'desk-drawer-newspapers',title:'A few pages from 2016.',description:'Old neighborhood papers she kept. A new mall, music in the square, and an ordinary summer weekend.'},
];

export const newspaperIllustration = `<svg viewBox="0 0 660 145" role="presentation"><rect width="660" height="145" fill="#ddccb6"/><circle cx="490" cy="36" r="22" fill="#eaddc6"/><g fill="#ad9690" stroke="#8e7d75" stroke-width="2"><path d="M65 128V57h110v71M190 128V39h120v89M330 128V19h139v109M490 128V61h101v67"/><path d="M57 57h126l-11-13H68ZM181 39h138l-12-13H193ZM322 19h155v-8H322Z"/></g><g fill="#eaddc6"><path d="M81 69h24v25H81Zm39 0h24v25h-24ZM205 51h24v26h-24Zm40 0h24v26h-24ZM346 31h25v24h-25Zm40 0h25v24h-25Zm40 0h25v24h-25ZM346 64h25v24h-25Zm40 0h25v24h-25Zm40 0h25v24h-25ZM509 74h25v25h-25Zm38 0h25v25h-25Z"/><path d="M370 128v-19q29-29 58 0v19Z"/></g><g fill="#8e7d75"><path d="M201 86h99v14h-99ZM76 100h90v11H76ZM502 103h76v10h-76Z"/><path d="M26 129h609v3H26Z"/></g><g stroke="#8e7d75" stroke-width="3"><path d="M39 129V83m580 46V80"/></g><g fill="#b29e8b"><ellipse cx="39" cy="75" rx="15" ry="22"/><ellipse cx="619" cy="71" rx="16" ry="24"/></g></svg>`;

function newspaperTexture(title,headline,section) {
  return canvasTexture(768,1050,c=>{
    c.scale(.75,.75);const w=1024,h=1400;
    c.fillStyle='#eee1c4';c.fillRect(0,0,w,h);c.fillStyle='#62574e';c.textAlign='center';c.font='68px DotGothic16';c.fillText(title,w/2,106,w-70);c.font='24px DotGothic16';c.fillText('SUMMER EDITION  /  2016  /  YOUR NEIGHBORHOOD',w/2,155,w-80);
    c.fillRect(35,180,w-70,4);c.font='46px DotGothic16';c.fillText(headline,w/2,253,w-80);c.font='23px DotGothic16';c.fillText(section,w/2,302,w-90);
    c.fillStyle='#bca5a0';c.fillRect(45,338,934,330);c.fillStyle='#dccbb0';c.fillRect(75,387,874,245);
    c.fillStyle='#a18c85';for(let i=0;i<5;i++){c.fillRect(100+i*165,435,125,195);c.fillStyle='#e5d6ba';for(let row=0;row<3;row++)for(let col=0;col<3;col++)c.fillRect(112+i*165+col*35,453+row*49,19,27);c.fillStyle='#a18c85';}
    c.fillStyle='#78695c';c.textAlign='left';c.font='24px DotGothic16';
    const lines=['A little more to discover','Summer days in our town','Neighbors meet in the square','New shopfronts open today','There is music after lunch','Keep a ticket, keep a memory','Walk a little further today','Bring a friend and a camera'];
    for(let column=0;column<3;column++){const x=47+column*320;c.font='28px DotGothic16';c.fillText(['LOCAL LIFE','CULTURE','WEEKEND'][column],x,731,295);c.font='19px DotGothic16';for(let row=0;row<19;row++)c.fillText(lines[(row+column*2)%lines.length],x,778+row*26,282);}
    c.fillRect(45,1300,934,2);c.font='22px DotGothic16';c.fillText('THE SATURDAY POST  ·  A LITTLE PIECE OF 2016',45,1350,920);
  });
}

export function createDeskDetails({desk,scene,group,box,sphere,cylinder,plane,tube,interactive,mat,barbie,trim,silver}) {
  const gold=mat('#d6b571',{metalness:.85,roughness:.22}), roseGold=mat('#ce9b9f',{metalness:.75,roughness:.25});
  const lining=mat('#e6c4cf',{roughness:1}), ivory=mat('#f4e5cf',{roughness:1});
  const cabinet=group(desk);cabinet.position.set(.75,0,0);
  for(const x of [-.29,.29])box(.035,.59,.7,x,.5,0,barbie,cabinet,.008);
  box(.6,.59,.028,0,.5,-.34,barbie,cabinet);for(const y of [.215,.795])box(.61,.03,.7,0,y,0,barbie,cabinet,.008);
  for(const x of [-.24,.24])for(const z of [-.26,.26])cylinder(.018,.024,.22,x,.11,z,trim,cabinet);
  const drawers=[],items=new Map(),sparkles=[];
  function item(parent,id,title,story,x,y,z) {
    const object=interactive(group(parent),id,title);object.position.set(x,y,z);object.userData.fixed=true;object.userData.pickAtOrigin=true;
    object.userData.exhibit={title,story,previewAbove:true};items.set(id,object);return object;
  }
  function torus(parent,r,t,x,y,z,material=gold){const mesh=new T.Mesh(new T.TorusGeometry(r,t,8,32),material);mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
  for(const [i,info]of DRAWERS.entries()){
    const drawer=interactive(group(cabinet),info.id,info.title);drawer.position.y=.68-i*.17;drawer.userData.fixed=true;drawer.userData.pickAnchor=new T.Vector3(0,0,.39);
    box(.55,.018,.63,0,-.064,.015,ivory,drawer,.004);box(.52,.006,.6,0,-.051,.015,lining,drawer);
    for(const x of [-.272,.272])box(.018,.12,.64,x,-.005,.015,barbie,drawer,.004);
    box(.55,.12,.018,0,-.005,-.298,barbie,drawer,.004);box(.565,.15,.028,0,0,.355,barbie,drawer,.009);box(.115,.016,.025,0,0,.382,silver,drawer,.005);
    const contents=group(drawer);contents.visible=false;
    drawers.push({...info,object:drawer,contents,open:false,target:0,itemIds:[]});
  }
  function addTo(index,id,title,story,x,z){const object=item(drawers[index].contents,id,title,story,x,-.04,z);drawers[index].itemIds.push(id);return object;}
  // A velvet-style organizer with small metal, pearl and crystal keepsakes.
  const jewelry=drawers[0].contents;
  box(.009,.045,.59,0,-.026,.015,ivory,jewelry);for(const z of [-.075,.13])box(.52,.045,.009,0,-.026,z,ivory,jewelry);
  const necklace=addTo(0,'desk-necklace','The pink-heart necklace','A fine gold-colored chain with a little pink heart. Something she wore on days that felt special.',-.135,-.19);
  for(let i=0;i<32;i++){const a=i/32*Math.PI*2;const link=torus(necklace,.0055,.0016,Math.cos(a)*.075,.009,Math.sin(a)*.065);link.rotation.z=i%2?.55:0;}
  const heart=new T.Shape();heart.moveTo(0,-.018);heart.bezierCurveTo(-.045,.005,-.023,.035,0,.016);heart.bezierCurveTo(.023,.035,.045,.005,0,-.018);
  const pendant=new T.Mesh(new T.ExtrudeGeometry(heart,{depth:.005,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:2,steps:1}),new T.MeshPhysicalMaterial({color:'#d99cba',metalness:.3,roughness:.16,clearcoat:1}));pendant.rotation.x=-Math.PI/2;pendant.position.set(0,.012,.066);necklace.add(pendant);
  const studs=addTo(0,'desk-earrings','The tiny crystal studs','Two little crystal earrings, kept together in their own compartment.',.13,-.19);
  for(const x of [-.039,.039]){sphere(.02,x,.012,0,gold,studs,[1,.35,1]);const gem=new T.Mesh(new T.OctahedronGeometry(.014),new T.MeshPhysicalMaterial({color:'#d8e5ec',metalness:.25,roughness:.08,clearcoat:1}));gem.position.set(x,.023,0);studs.add(gem);}
  const pearls=addTo(0,'desk-pearls','The pearl bracelet','A little circle of cream-colored pearls, with one gold-colored clasp.',-.135,.035);
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2;sphere(.009,Math.cos(a)*.06,.012,Math.sin(a)*.06,ivory,pearls);}
  sphere(.009,.06,.012,0,gold,pearls);
  const chain=addTo(0,'desk-chain-bracelet','The little chain bracelet','A delicate bracelet made of tiny linked loops. It catches the light when you move it.',.13,.035);
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2;torus(chain,.007,.002,Math.cos(a)*.061,.01,Math.sin(a)*.045);}
  const bangles=addTo(0,'desk-bangles','The mixed-metal bangles','Three slim bangles in gold, silver and rose tones. She liked to wear them together.',-.13,.235);
  [gold,silver,roseGold].forEach((m,i)=>torus(bangles,.044,.0035,(i-1)*.023,.009+i*.003,0,m));
  const rings=addTo(0,'desk-rings','Her little gemstone rings','A handful of small rings, with pastel stones and shiny bands.',.13,.235);
  for(const [i,color]of ['#d7b6d9','#91bdb9','#edbfcb'].entries()){const x=(i-1)*.047;torus(rings,.018,.003,x,.009,0,i%2?silver:gold);const gem=new T.Mesh(new T.OctahedronGeometry(.012),new T.MeshPhysicalMaterial({color,roughness:.12,metalness:.25,clearcoat:1}));gem.position.set(x,.016,-.018);rings.add(gem);}
  const shineShape=new T.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.002:.014;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?shineShape.lineTo(x,y):shineShape.moveTo(x,y);}shineShape.closePath();
  for(const [i,object]of [necklace,studs,pearls,chain,rings].entries()){const material=new T.MeshBasicMaterial({color:'#fff6d7',transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide,toneMapped:false});const shine=new T.Mesh(new T.ShapeGeometry(shineShape),material);shine.rotation.x=-Math.PI/2;const spots=[[0,.066],[.039,0],[.06,0],[.061,0],[0,-.018]];shine.position.set(spots[i][0],.041,spots[i][1]);shine.raycast=()=>{};object.add(shine);sparkles.push(shine);}
  // Pastel craft supplies in the middle drawer.
  necklace.userData.pickAnchor=new T.Vector3(0,.02,.066);studs.userData.pickAnchor=new T.Vector3(-.039,.025,0);pearls.userData.pickAnchor=new T.Vector3(.06,.015,0);chain.userData.pickAnchor=new T.Vector3(.061,.01,0);bangles.userData.pickAnchor=new T.Vector3(0,.01,.044);rings.userData.pickAnchor=new T.Vector3(0,.02,-.018);
  const tapes=addTo(1,'desk-tape','The washi tape rolls','Blush, lilac and mint tape for the edges of photographs, handwritten notes and scrapbook pages.',-.13,-.14);
  ['#d49bb5','#b2a0cb','#94bbb0'].forEach((color,i)=>{torus(tapes,.031,.011,(i%2)*.075-.035,.013,Math.floor(i/2)*.072,mat(color));});
  const scissors=addTo(1,'desk-scissors','The little pink scissors','A small pair of craft scissors with soft pink handles. Kept beside her notebook for paper projects.',.13,-.11);
  for(const sign of [-1,1]){torus(scissors,.025,.005,sign*.029,.01,.075,roseGold);const blade=box(.014,.005,.14,sign*.014,.011,-.015,silver,scissors,.003);blade.rotation.y=sign*.16;}sphere(.008,0,.018,.025,gold,scissors,[1,.4,1]);
  const notebook=addTo(1,'desk-notebook','Her summer notebook','A little notebook for lyrics, tiny plans, lists of favorite songs and things she did not want to forget.',-.105,.175);
  box(.22,.025,.25,0,.01,0,ivory,notebook,.006);box(.23,.006,.26,0,.027,0,mat('#9fbdb0'),notebook,.004);
  const noteMap=canvasTexture(384,512,(c,w,h)=>{c.fillStyle='#afcbbd';c.fillRect(0,0,w,h);c.strokeStyle='#e7e2c9';c.lineWidth=3;c.strokeRect(20,20,w-40,h-40);c.fillStyle='#f4e8d6';c.textAlign='center';c.font='43px DotGothic16';c.fillText('SUMMER',w/2,230);c.font='34px DotGothic16';c.fillText('NOTES',w/2,285);c.font='23px DotGothic16';c.fillText('2016',w/2,422);});
  const cover=plane(.225,.255,0,.031,0,new T.MeshStandardMaterial({map:noteMap,roughness:1}),notebook);cover.rotation.x=-Math.PI/2;
  for(let i=0;i<8;i++)torus(notebook,.008,.002,-.115,.027,-.1+i*.029,silver);
  const pencils=addTo(1,'desk-pencils','The colored pencils','A small bundle of pencils for doodles in the margins.',.16,.18);
  ['#c78ea9','#b5a1c5','#dbb975'].forEach((color,i)=>{const pencil=cylinder(.005,.005,.19,(i-1)*.019,.015,0,mat(color),pencils,8);pencil.rotation.x=Math.PI/2;const tip=cylinder(0,.005,.02,(i-1)*.019,.015,-.105,mat('#c7ac86'),pencils,8);tip.rotation.x=-Math.PI/2;});
  // Original fictional neighborhood newspapers, rather than current headlines.
  const papers=[['city','The Saturday Post','Sunny Plaza opens its doors','A new chapter for the neighborhood'],['music','The Music Pages','Music in the summer square','Songs, friends & a little more to discover'],['weekend','The Weekend Edit','A little further this Saturday','Walks, shops & afternoons around town']];
  for(const [i,[id,title,headline,section]]of papers.entries()){
    const paper=addTo(2,`desk-paper-${id}`,title,'A saved newspaper from the summer of 2016. These are little stories from the town around Mom’s room.',(i-1)*.012,i*.012);paper.position.y=-.032+i*.008;paper.rotation.y=(i-1)*.045;
    box(.46,.007,.54,0,0,0,ivory,paper,.003);const texture=newspaperTexture(title.toUpperCase(),headline,section);const sheet=plane(.455,.535,0,.0045,0,new T.MeshStandardMaterial({map:texture,roughness:1}),paper);sheet.rotation.x=-Math.PI/2;
    const articles=[
      ['Sunny Plaza welcomed its first visitors this weekend. A bright atrium, a little bookshop and a cinema gave neighbors somewhere new to spend a Saturday afternoon.', 'Friends gathered by the fountain before exploring the upper floors. Some stayed for a cold drink; others brought cameras to remember the first day.', 'There is something hopeful about a new place on a familiar street. For now, the best plan is simply to meet a friend and have a look around.'],
      ['Music drifted across the square on Saturday afternoon as local players set up beside the summer stalls. People stopped for one song and stayed for another.', 'Back at home, the same favorite tracks travel between little music players, headphones and bedroom speakers. A few songs can make an ordinary afternoon feel like a whole season.', 'This weekend, keep a little room for music. You never know which song will become the one you remember.'],
      ['The city is getting a little easier to explore. New connections and familiar walking streets are opening up more small possibilities for a day out.', 'Take the folded map, mark a meeting place and leave some time to wander. A bookshop, a photo stop or a window full of bright things might become the best part of the afternoon.', 'A camera, a notebook and a friend are enough for a little adventure. The rest of the plan can wait until you get there.']
    ];paper.userData.newspaper={texture,headline,article:articles[i]};
  }
  // The plant is replaced by a small pleated lampshade and warm bulb.
  const lamp=interactive(group(desk),'deskLamp','Desk lamp');lamp.position.set(-1,.905,-.23);lamp.userData.loose=true;lamp.userData.pickAnchor=new T.Vector3(.025,.3,0);
  cylinder(.078,.085,.028,0,.016,0,mat('#d4a2b9',{roughness:.45}),lamp);tube([[0,.025,0],[0,.23,0],[.035,.31,0]],.012,gold,lamp);
  const shadeMat=mat('#e0afc4',{roughness:.9,side:T.DoubleSide,emissive:'#ffcfa0',emissiveIntensity:0});const shade=new T.Mesh(new T.CylinderGeometry(.075,.13,.145,32,1,true),shadeMat);shade.position.set(.035,.355,0);lamp.add(shade);
  for(let i=0;i<16;i++){const a=i*Math.PI/8;tube([[.035+Math.cos(a)*.075,.4275,Math.sin(a)*.075],[.035+Math.cos(a)*.13,.2825,Math.sin(a)*.13]],.0015,ivory,lamp);}
  const bulbMat=mat('#e7d6c0',{emissive:'#ffe2a3',emissiveIntensity:0});sphere(.026,.035,.306,0,bulbMat,lamp);
  const light=new T.PointLight('#ffdbad',0,1.9,2);light.position.set(.035,.295,.02);lamp.add(light);
  let lampOn=false;
  const collision={minX:-3.335,maxX:-2.725,minZ:2.765,maxZ:3.48};OBSTACLES.push(collision);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setDrawer(id,open,viewer){
    const selected=drawers.find(d=>d.id===id);if(!selected)return null;
    let travel=.52;
    if(open&&viewer){const local=desk.worldToLocal(viewer.clone());if(Math.abs(local.x-.75)<.51)travel=T.MathUtils.clamp(local.z-.605,0,.52);}
    for(const drawer of drawers){drawer.open=drawer===selected&&open;drawer.target=drawer.open?travel:0;drawer.contents.visible=drawer.open;if(reduced)drawer.object.position.z=drawer.target;}
    return selected;
  }
  return {
    drawers,items,get lampOn(){return lampOn;},
    toggleLamp(){lampOn=!lampOn;light.intensity=lampOn?.85:0;shadeMat.emissiveIntensity=lampOn?.35:0;bulbMat.emissiveIntensity=lampOn?1:0;return lampOn;},
    toggleDrawer(id,viewer){const d=drawers.find(d=>d.id===id);return d?setDrawer(id,!d.open,viewer):null;},
    setDrawer,
    animate(time){for(const drawer of drawers){drawer.object.position.z=T.MathUtils.lerp(drawer.object.position.z,drawer.target,.16);if(Math.abs(drawer.object.position.z-drawer.target)<.001)drawer.object.position.z=drawer.target;}collision.minZ=2.765-Math.max(...drawers.map(d=>d.object.position.z));for(const [i,shine]of sparkles.entries()){shine.material.opacity=reduced?.7:.3+Math.sin(time*2+i*1.7)**8*.7;}}
  };
}
