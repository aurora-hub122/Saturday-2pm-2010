import * as T from 'three';
import { canvasTexture } from './textures.js';

const TEE = 'M-.055 0Q0-.06 .055 0L.11-.015 .17-.09 .13-.19 .1-.15 .105-.43Q0-.45-.105-.43L-.1-.15-.13-.19-.17-.09-.11-.015Z';
const BOOTCUT = 'M-.12 0H.12L.135-.12 .105-.41 .16-.73H.025L.018-.23 0-.17-.018-.23-.025-.73H-.16L-.105-.41-.135-.12Z';
export const CLOTHES = [
  {id:'yellow-tee',title:'The yellow graphic baby tee',type:'tee',color:'#ebc74d',x:-.54,y:2.22,shape:TEE,story:'A sunny yellow fitted tee with a dark scribble-style print. An everyday favorite from Mom’s old wardrobe.',details:[['Cut','Short sleeves and a fitted, slightly cropped shape.'],['Details','Yellow cotton-look fabric with a playful dark graphic.'],['Style with','Dark bootcut jeans and the little shoulder bag.']]},
  {id:'band-tee',title:'The charcoal band-style T-shirt',type:'band',color:'#373840',x:-.18,y:2.22,shape:TEE,story:'A washed charcoal tee with a white concert-poster graphic. The kind of shirt she reached for when music was playing.',details:[['Cut','A slim T-shirt with short sleeves and a soft round neck.'],['Details','An original Saturday Club print, inspired by old band tees.'],['Style with','Faded jeans, a brown belt and canvas sneakers.']]},
  {id:'striped-top',title:'The striped top & skinny scarf',type:'stripe',color:'#deded7',x:.18,y:2.22,shape:TEE,story:'Grey-and-cream stripes, a long skinny scarf, and a little pendant. A whole outfit could start with these small layers.',details:[['Cut','A fitted striped top with a wide round neckline.'],['Details','A cocoa-colored skinny scarf and an oval pendant.'],['Style with','Stitched bootcut denim and a slouchy bag.']]},
  {id:'cropped-jacket',title:'The black cropped jacket & cami',type:'jacket',color:'#363139',x:.54,y:2.22,shape:'M-.06 0Q0-.045 .06 0L.13-.035 .17-.12 .175-.45 .105-.46 .09-.19 .11-.47H-.11L-.09-.19-.105-.46-.175-.45-.17-.12-.13-.035Z',story:'A short dark jacket worn open over a simple ivory cami. A little dressier, but still ready for an ordinary afternoon out.',details:[['Cut','Cropped jacket, long sleeves and an open front.'],['Details','Soft lapels, silver buttons and an ivory ribbed layer.'],['Style with','Light distressed jeans and cream high-top shoes.']]},
  {id:'dark-bootcut',title:'The dark bootcut jeans',type:'dark-jeans',color:'#34475b',x:-.48,y:1.43,shape:BOOTCUT,story:'Deep blue jeans with a low waistband and gently flared hems. The little cream studded belt makes the whole pair feel like hers.',details:[['Cut','Low-rise waist, slim thighs and bootcut legs.'],['Details','Dark denim, contrast stitching and a cream studded belt.'],['Style with','The yellow graphic baby tee.']]},
  {id:'ripped-jeans',title:'The light-wash distressed jeans',type:'ripped-jeans',color:'#a3b5bd',x:0,y:1.43,shape:'M-.12 0H.12L.135-.13 .095-.42 .095-.73H.025L.018-.23 0-.17-.018-.23-.025-.73H-.095L-.095-.42-.135-.13Z',story:'Pale, worn-in denim with frayed patches running down the legs. A favorite pair to wear with a plain top and a cropped jacket.',details:[['Cut','A low-rise waist and narrow, straight legs.'],['Details','Light stonewash, soft whiskering and cream frayed patches.'],['Style with','The ivory cami and black cropped jacket.']]},
  {id:'stitched-jeans',title:'The stitched blue bootcut jeans',type:'stitched-jeans',color:'#668399',x:.48,y:1.43,shape:BOOTCUT,story:'Soft blue denim with bright pocket stitching and a slightly wider hem. She liked the tiny details as much as the clothes themselves.',details:[['Cut','Low-rise bootcut jeans with softly flared ankles.'],['Details','Faded blue panels, double seams and decorative pocket stitching.'],['Style with','The striped top, skinny scarf and pendant.']]},
];

function outline(source) {
  const commands=source.match(/[MLQHZ]|-?\d*\.?\d+/g), shape=new T.Shape();let command,i=0;
  while(i<commands.length){if(/[MLQHZ]/.test(commands[i]))command=commands[i++];const n=()=>Number(commands[i++]);
    if(command==='M'){shape.moveTo(n(),n());command='L';}else if(command==='L')shape.lineTo(n(),n());else if(command==='H')shape.lineTo(n(),shape.currentPoint.y);else if(command==='Q')shape.quadraticCurveTo(n(),n(),n(),n());else{shape.closePath();command=null;}}
  return shape;
}
function fabricTexture(type,color) {
  return canvasTexture(512,1024,(c,w,h)=>{
    c.fillStyle=color;c.fillRect(0,0,w,h);
    if(type==='stripe'){for(let y=0;y<h;y+=50){c.fillStyle='#a9adb0';c.fillRect(0,y,w,24);}}
    else if(type.includes('jeans')){
      const glow=c.createLinearGradient(0,0,w,0);glow.addColorStop(0,'#fff0');glow.addColorStop(.25,'#f1e6d328');glow.addColorStop(.5,'#18233325');glow.addColorStop(.75,'#f1e6d338');glow.addColorStop(1,'#fff0');c.fillStyle=glow;c.fillRect(0,0,w,h);
      for(let y=0;y<h;y+=5){c.strokeStyle=y%10?'#dce5e61c':'#14223420';c.lineWidth=1;c.beginPath();c.moveTo(0,y);c.lineTo(w,y-70);c.stroke();}
      for(const x of [145,365])for(let i=0;i<5;i++){c.strokeStyle='#f1e7cf26';c.lineWidth=3;c.beginPath();c.ellipse(x,150+i*24,75-i*5,7,.15,0,Math.PI);c.stroke();}
    }
    for(let y=0;y<h;y+=7){c.fillStyle='#fff9ed0b';c.fillRect(0,y,w,1);}
  });
}
function graphic(type) {
  return canvasTexture(512,512,c=>{
    if(type==='band'){
      c.fillStyle='#e9e6d9';c.textAlign='center';c.font='54px DotGothic16';c.fillText('SATURDAY',256,88);c.font='25px DotGothic16';c.fillText('MUSIC CLUB',256,128);
      c.strokeStyle='#e9e6d9';c.lineWidth=5;c.beginPath();c.arc(256,300,128,0,Math.PI*2);c.stroke();c.lineWidth=2;c.beginPath();c.arc(256,300,113,0,Math.PI*2);c.stroke();
      for(let i=0;i<20;i++){const a=i*Math.PI/10;c.beginPath();c.moveTo(256+Math.cos(a)*85,300+Math.sin(a)*85);c.lineTo(256+Math.cos(a)*105,300+Math.sin(a)*105);c.stroke();}
      c.font='92px DotGothic16';c.fillText('★',256,331);c.font='22px DotGothic16';c.fillText('PLAY IT LOUD',256,474);
    }else{
      c.fillStyle='#4f4231';c.textAlign='center';c.font='52px DotGothic16';
      ['make your','own kind','of lovely','things'].forEach((line,i)=>{c.save();c.translate(256,110+i*93);c.rotate((i%2?1:-1)*.055);c.fillText(line,0,0);c.restore();});
      c.strokeStyle='#4f4231';c.lineWidth=5;c.beginPath();c.moveTo(55,402);c.bezierCurveTo(180,460,350,382,462,436);c.stroke();
    }
  });
}

export function addClothes({wardrobe,group,box,sphere,tube,interactive,mat,silver,wood}) {
  const stitch=mat('#d7c5a2',{roughness:1}), darkStitch=mat('#54677b'), cream=mat('#e8dfc9',{roughness:1});
  for(const item of CLOTHES){
    const garment=interactive(group(wardrobe),`wardrobe-${item.id}`,item.title);garment.position.set(item.x,item.y,.08);garment.userData.fixed=true;
    const jeans=item.type.includes('jeans');garment.userData.pickAnchor=new T.Vector3(jeans?-.065:0,jeans?-.34:-.23,.075);
    garment.userData.exhibit={title:item.title,story:item.story,details:item.details};
    const geometry=new T.ExtrudeGeometry(outline(item.shape),{depth:.035,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.006,bevelThickness:.006});
    const fabric=fabricTexture(item.type,item.color);
    // Shape extrusion has world-sized UVs; map its bounding rectangle once.
    const uv=geometry.attributes.uv, xs=geometry.attributes.position;let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    for(let i=0;i<xs.count;i++){minX=Math.min(minX,xs.getX(i));maxX=Math.max(maxX,xs.getX(i));minY=Math.min(minY,xs.getY(i));maxY=Math.max(maxY,xs.getY(i));}
    for(let i=0;i<uv.count;i++)uv.setXY(i,(xs.getX(i)-minX)/(maxX-minX),(xs.getY(i)-minY)/(maxY-minY));
    garment.add(new T.Mesh(geometry,mat('#fff',{map:fabric,roughness:jeans?.96:1})));
    const hookY=item.y+.13;
    tube([[item.x,hookY,.08],[item.x-.105,item.y-.035,.08],[item.x+.105,item.y-.035,.08],[item.x,hookY,.08]],.005,wood,wardrobe);
    if(item.type==='tee'||item.type==='band'){
      const print=new T.Mesh(new T.PlaneGeometry(.175,.25),new T.MeshStandardMaterial({map:graphic(item.type),transparent:true,depthWrite:false,roughness:1}));print.position.set(0,-.245,.043);garment.add(print);
    }
    if(item.type==='stripe'){
      const scarf=mat('#76675f',{roughness:1});
      for(const sign of [-1,1]){const end=box(.042,.37,.018,sign*.082,-.225,.058,scarf,garment,.006);end.rotation.z=sign*.1;for(let i=0;i<4;i++)tube([[sign*.082-.014+i*.009,-.405,.061],[sign*.082-.015+i*.009,-.438,.061]],.0015,scarf,garment);}
      tube([[-.045,-.065,.055],[0,-.25,.064],[.045,-.065,.055]],.0025,silver,garment);sphere(.026,0,-.25,.067,mat('#b6a27b'),garment,[.7,1,.22]);sphere(.017,0,-.25,.074,mat('#dad0ba'),garment,[.7,1,.2]);
    }
    if(item.type==='jacket'){
      box(.145,.36,.012,0,-.245,.045,mat('#eee6d9',{roughness:1}),garment,.012);
      const lapels=[[-1,'M-.07-.02-.11-.08-.055-.29-.035-.16Z'],[1,'M.07-.02 .11-.08 .055-.29 .035-.16Z']];
      for(const [sign,path]of lapels){const flap=new T.Mesh(new T.ShapeGeometry(outline(path)),mat('#53505a'));flap.position.z=.059;garment.add(flap);sphere(.007,sign*.09,-.33,.062,silver,garment,[1,1,.35]);}
      for(const x of [-.04,0,.04])tube([[x,-.11,.054],[x,-.42,.054]],.0015,cream,garment);
    }
    if(jeans){
      box(.245,.026,.045,0,-.018,.021,mat(item.color),garment,.004);sphere(.007,0,-.019,.051,silver,garment,[1,1,.3]);
      tube([[0,-.035,.048],[.008,-.085,.048],[0,-.145,.048]],.002,stitch,garment);
      for(const sign of [-1,1]){
        tube([[sign*.113,-.045,.046],[sign*.095,-.105,.046],[sign*.055,-.115,.046]],.002,stitch,garment);
        tube([[sign*.122,-.15,.047],[sign*.096,-.41,.047],[sign*(item.type==='ripped-jeans'?.087:.146),-.71,.047]],.0018,stitch,garment);
        box(.014,.045,.008,sign*.075,-.024,.05,mat(item.color),garment);
      }
      if(item.type==='dark-jeans'){
        box(.245,.031,.012,0,-.015,.053,cream,garment,.003);box(.033,.037,.012,0,-.015,.065,silver,garment,.003);box(.018,.022,.006,0,-.015,.074,mat('#766958'),garment);
        for(const sign of [-1,1])for(let i=0;i<4;i++)sphere(.0035,sign*(.03+i*.023),-.015,.062,silver,garment,[1,1,.4]);
      }else if(item.type==='ripped-jeans'){
        for(const sign of [-1,1])for(let i=0;i<5;i++){
          const x=sign*(.068+(i<2?.01:0)),y=-.2-i*.087+(sign<0?.02:0),patch=box(.064,.026,.005,x,y,.043,cream,garment,.004);patch.rotation.z=sign*(i%2?.09:-.06);
          for(let thread=0;thread<4;thread++)tube([[x-.033,y-.012+thread*.008,.049],[x+.033,y-.009+thread*.008,.049]],.0013,mat('#f5ebd8'),garment);
        }
      }else{
        for(const sign of [-1,1]){
          tube([[sign*.11,-.049,.052],[sign*.08,-.08,.052],[sign*.052,-.055,.052],[sign*.075,-.12,.052],[sign*.115,-.08,.052]],.003,cream,garment);
          tube([[sign*.1,-.18,.049],[sign*.074,-.4,.049],[sign*.12,-.7,.049]],.0015,darkStitch,garment);
        }
      }
      for(const sign of [-1,1])tube([[sign*.03,-.71,.048],[sign*(item.type==='ripped-jeans'?.09:.15),-.71,.048]],.002,stitch,garment);
    }
  }
}
