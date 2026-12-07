import * as T from 'three';
import {canvasTexture,labelTexture} from './textures.js';
import {OBSTACLES} from './navigation.js';

function roundCrochet(){
  const color=canvasTexture(1024,1024,(c,w,h)=>{
    const shades=['#f1e3cf','#a6c6ba','#5f9b98','#f1e3cf','#cf8da6','#bd587a','#f1e3cf'];
    c.fillStyle='#f1e3cf';c.fillRect(0,0,w,h);
    for(let i=0;i<7;i++){c.strokeStyle=shades[i];c.lineWidth=20;c.beginPath();c.arc(w/2,h/2,490-i*24,0,Math.PI*2);c.stroke();}
    // Rosettes and scalloped crochet rows, using the bedside rug's yarn colors.
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9,x=512+Math.cos(a)*265,y=512+Math.sin(a)*265;
      for(let petal=0;petal<6;petal++){const b=petal*Math.PI/3;c.fillStyle=i%2?'#ce8da5':'#7daa9e';c.beginPath();c.ellipse(x+Math.cos(b)*18,y+Math.sin(b)*18,16,8,b,0,Math.PI*2);c.fill();}
      c.fillStyle='#f5e8d6';c.beginPath();c.arc(x,y,9,0,Math.PI*2);c.fill();
    }
    for(const r of [340,410,466]){
      c.strokeStyle='#f7eddc';c.lineWidth=3;
      for(let i=0;i<100;i++){const a=i*Math.PI/50;c.beginPath();c.arc(512+Math.cos(a)*r,512+Math.sin(a)*r,8,a,a+Math.PI);c.stroke();}
    }
    for(let y=3;y<h;y+=8)for(let x=3;x<w;x+=8){c.strokeStyle='#fff4e84d';c.lineWidth=1.5;c.beginPath();c.moveTo(x-2,y-2);c.lineTo(x,y+2);c.lineTo(x+3,y-2);c.stroke();c.fillStyle='#6a56651c';c.fillRect(x,y+3,1,2);}
  });
  const bump=canvasTexture(512,512,(c,w,h)=>{c.fillStyle='#777';c.fillRect(0,0,w,h);c.strokeStyle='#ccc';c.lineWidth=1.3;for(let y=0;y<h;y+=5)for(let x=0;x<w;x+=5){c.beginPath();c.moveTo(x,y);c.lineTo(x+2,y+3);c.lineTo(x+4,y);c.stroke();}});bump.colorSpace=T.NoColorSpace;
  return{color,bump};
}

export function createLegoCorner({group,box,cylinder,tube,plane,mat,interactive}){
  const center=[.72,0,-2.12],textile=roundCrochet(),cream=mat('#eadcc7',{roughness:1});
  const rug=group();rug.name='round-window-crochet-rug';rug.position.set(...center);
  const rugMesh=new T.Mesh(new T.CylinderGeometry(.97,.97,.022,96),[cream,mat('#fff',{map:textile.color,bumpMap:textile.bump,bumpScale:.006,roughness:1}),cream]);
  rugMesh.position.y=.004;rugMesh.receiveShadow=true;rug.add(rugMesh);
  const hem=[];for(let i=0;i<=256;i++){const a=i*Math.PI/128,r=.971+Math.sin(a*64)*.009;hem.push([Math.cos(a)*r,.016,Math.sin(a)*r]);}tube(hem,.006,cream,rug);
  rug.traverse(object=>{object.raycast=()=>{};});

  const build=interactive(group(),'starWarsLego','Star Wars LEGO · A work in progress');build.position.set(...center);build.userData.fixed=true;
  build.userData.pickAnchor=new T.Vector3(-.08,.19,.02);
  build.userData.exhibit={title:'A Star Wars LEGO build, still in progress.',story:'Mom was building the Millennium Falcon from Star Wars. The twin front sections and cockpit are taking shape, but some of the top panels are still waiting to be fitted. Loose bricks and an open instruction booklet show where she paused for the afternoon.',previewAbove:true,wide:true,details:[['The build','A LEGO Millennium Falcon, not quite finished.'],['Still to do','Fit the remaining hull panels and finish the little details.'],['Beside the ship','Gray, cream and dark-red pieces, sorted for the next step.']]};
  const ship=group(build);ship.name='unfinished-millennium-falcon';ship.position.set(-.08,.025,-.12);ship.rotation.y=-.16;
  const gray=mat('#b5b9b8',{roughness:.68}),light=mat('#d7d8cf',{roughness:.7}),mid=mat('#929b9d',{roughness:.7}),dark=mat('#434b50'),red=mat('#914858'),tan=mat('#cfbda2');
  const studMatrices=[],matrix=new T.Matrix4();
  function brick(parent,w,d,x,y,z,material=light,h=.026){
    const piece=box(w*.048,h,d*.048,x,y+h/2,z,material,parent);
    const target=parent===ship?studMatrices:null;
    for(let i=0;i<w;i++)for(let j=0;j<d;j++){
      const px=x+(i-(w-1)/2)*.048,pz=z+(j-(d-1)/2)*.048;
      if(target){matrix.makeTranslation(px,y+h+.004,pz);target.push(matrix.clone());}
      else cylinder(.013,.013,.009,px,y+h+.004,pz,material,parent,10);
    }
    return piece;
  }
  function outline(points,y,h,material){
    const shape=new T.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
    const mesh=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}),material);mesh.rotation.x=-Math.PI/2;mesh.position.y=y;mesh.castShadow=mesh.receiveShadow=true;ship.add(mesh);return mesh;
  }
  // Low round hull, an open quarter exposing the frame, and a pair of front mandibles.
  cylinder(.47,.47,.065,0,.065,-.09,dark,ship,48);
  for(let i=0;i<8;i++){
    if(i===1||i===2)continue;
    const panel=new T.Mesh(new T.CylinderGeometry(.465,.465,.027,12,1,false,i*Math.PI/4+.018,Math.PI/4-.036),i%2?gray:light);panel.position.set(0,.109,-.09);panel.castShadow=panel.receiveShadow=true;ship.add(panel);
  }
  for(const x of [.13,.26,.39])box(.023,.048,.42,x,.096,-.06,mid,ship);
  for(const z of [-.23,-.06,.11])box(.38,.026,.022,.23,.118,z,light,ship);
  for(const sign of [-1,1]){
    outline([[sign*.075,.17],[sign*.34,.13],[sign*.29,.73],[sign*.09,.78]],.064,.048,gray);
    brick(ship,4,3,sign*.18,.116,.34,light);
    brick(ship,3,3,sign*.175,.116,.49,sign<0?light:mid);
    if(sign<0)brick(ship,3,2,sign*.17,.116,.64,light);else brick(ship,1,3,sign*.245,.116,.62,light);
    box(.027,.009,.45,sign*.29,.135,.42,dark,ship);
  }
  for(let row=-8;row<=5;row++)for(let col=-8;col<=8;col++){
    const x=col*.048,z=row*.048-.09;
    if(x*x+(z+.09)**2>.435**2||x*x+(z+.09)**2<.17**2||(x>.035&&z>-.29&&z<.26))continue;
    matrix.makeTranslation(x,.131,z);studMatrices.push(matrix.clone());
  }
  cylinder(.155,.17,.045,0,.153,-.07,gray,ship,24);cylinder(.105,.12,.027,0,.187,-.07,light,ship,16);
  brick(ship,2,2,0,.202,-.07,gray,.018);
  for(const x of [-.025,.025])for(const y of [.205,.229]){const gun=cylinder(.006,.006,.19,x,y,.06,dark,ship,8);gun.rotation.x=Math.PI/2;}
  for(const x of [-.23,0,.23])for(const z of [-.24,-.38]){
    if(x*x+(z+.09)**2>.39**2)continue;
    cylinder(.064,.064,.012,x,.139,z,gray,ship,20);cylinder(.051,.051,.014,x,.148,z,dark,ship,20);
    for(let i=-2;i<=2;i++)box(.005,.006,.077,x+i*.015,.158,z,mid,ship);
  }
  brick(ship,1,4,-.34,.13,-.04,mid);brick(ship,1,3,-.34,.158,-.04,light);
  brick(ship,2,1,-.24,.13,.17,red);brick(ship,1,2,.05,.132,-.37,red);brick(ship,1,2,-.17,.13,-.35,tan);
  // Offset cockpit pod and the small tilted radar dish are recognizable from the reference.
  const cockpit=group(ship);cockpit.position.set(.39,.15,.13);cockpit.rotation.y=.55;
  const neck=cylinder(.052,.052,.23,0,0,0,gray,cockpit,12);neck.rotation.x=Math.PI/2;
  const pod=cylinder(.06,.069,.15,0,0,.15,light,cockpit,12);pod.rotation.x=Math.PI/2;
  const glass=cylinder(.05,.05,.006,0,0,.228,dark,cockpit,10);glass.rotation.x=Math.PI/2;
  for(const x of [-.022,.022])box(.006,.078,.008,x,0,.234,gray,cockpit);
  box(.094,.006,.008,0,0,.234,gray,cockpit);
  cylinder(.012,.018,.09,-.26,.19,.055,mid,ship,10);
  const dish=cylinder(.081,.035,.026,-.26,.245,.055,light,ship,24);dish.rotation.z=.27;
  cylinder(.016,.016,.013,-.26,.267,.055,gray,ship,12);
  const studs=new T.InstancedMesh(new T.CylinderGeometry(.013,.013,.009,10),light,studMatrices.length);
  studMatrices.forEach((m,i)=>studs.setMatrixAt(i,m));studs.castShadow=studs.receiveShadow=true;studs.name='individual-brick-studs';ship.add(studs);

  const loose=[[-.66,-.29,2,3,light,.3],[-.69,-.06,2,2,mid,-.2],[-.61,.14,1,4,red,.15],[-.53,.36,2,3,gray,-.4],[-.43,.64,2,2,tan,.1],[.43,.58,2,3,light,.45],[.61,.35,1,4,gray,-.2],[.64,.06,2,2,red,.6],[.45,-.57,2,3,mid,.2],[.2,-.69,1,4,light,-.15],[-.16,-.74,2,2,gray,.25],[-.43,-.6,2,2,light,-.3]];
  const pieces=[];
  const slots=[[.11,-.2],[.23,-.2],[.35,-.12],[.11,-.04],[.23,-.04],[.35,.04],[.11,.12],[.23,.12],[.18,.63],[-.18,.65],[-.25,-.25],[.21,-.34]];
  build.updateWorldMatrix(true,true);
  for(const [i,[x,z,w,d,material,angle]]of loose.entries()){
    const part=group(build);part.name=`loose-lego-piece-${i}`;part.position.set(x,.022,z);part.rotation.y=angle;brick(part,w,d,0,0,0,material);
    const slot=build.worldToLocal(ship.localToWorld(new T.Vector3(slots[i][0],.145,slots[i][1])));
    pieces.push({part,home:part.position.clone(),angle,target:part.position.clone(),slot,placed:false});
  }
  let held=null;
  function release(){if(held===null)return;const piece=pieces[held];piece.target.copy(piece.home);piece.part.rotation.y=piece.angle;held=null;}
  const actions={
    grab(index){if(held!==null||!pieces[index]||pieces[index].placed)return false;held=index;pieces[index].target.copy(pieces[index].part.position).add(new T.Vector3(0,.28,0));return true;},
    move(point){if(held!==null)pieces[held].target.set(T.MathUtils.clamp(point.x,-.85,.85),.35,T.MathUtils.clamp(point.z,-.85,.85));},
    place(){if(held===null)return false;const piece=pieces[held];piece.target.copy(piece.slot);piece.part.rotation.y=ship.rotation.y;piece.placed=true;held=null;return true;},
    release,
    reset(){release();for(const p of pieces){p.placed=false;p.target.copy(p.home);p.part.rotation.y=p.angle;}},
    snapshot(){return{held,pieces:pieces.map((p,id)=>({id,placed:p.placed,position:p.part.position.toArray(),rotation:p.part.rotation.y}))};}
  };
  const instructions=group(build);instructions.position.set(.57,.026,-.37);instructions.rotation.y=-.3;
  box(.28,.009,.22,0,0,0,cream,instructions);const page=plane(.275,.215,0,.007,0,mat('#fff',{map:labelTexture('STAR WARS','BUILD IN PROGRESS','#d9dcca')}),instructions);page.rotation.x=-Math.PI/2;
  box(.002,.003,.21,0,.012,0,mid,instructions);
  OBSTACLES.push({minX:.18,maxX:1.2,minZ:-2.73,maxZ:-1.36});
  return{rug,build,ship,actions,studCount:studMatrices.length,looseCount:loose.length,animate(){for(const p of pieces)p.part.position.lerp(p.target,.2);}};
}
