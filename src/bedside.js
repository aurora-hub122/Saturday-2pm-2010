import * as T from 'three';
import { OBSTACLES } from './navigation.js';
import { flowerTexture, knitTexture } from './textures.js';

export function createBedside({group,box,sphere,cylinder,tube,interactive,mat,barbie,silver,quiltMap}) {
  const cabinet=group();cabinet.position.set(-3.03,0,1.04);cabinet.rotation.y=Math.PI/2;
  const cream=mat('#efe1ca',{roughness:1}),pink=mat('#d6a2bd',{roughness:1});
  for(const x of [-.335,.335])box(.03,.65,.65,x,.335,0,barbie,cabinet,.012);
  for(const y of [.025,.665])box(.7,.035,.65,0,y,0,barbie,cabinet,.014);
  box(.66,.64,.025,0,.335,-.31,barbie,cabinet);
  const items=new Map(),drawers=[];
  function plush(parent,id,type,color,x,y,z,scale=1,loose=false){
    const toy=interactive(group(parent),id,`${type} plush`);toy.position.set(x,y,z);toy.scale.setScalar(scale);toy.userData.loose=loose;toy.userData.fixed=!loose;toy.userData.pickAnchor=new T.Vector3(0,.27,.015);
    const fur=mat(color,{roughness:1}),face=mat('#f1e4d2',{roughness:1}),eye=mat('#66505c');
    sphere(.082,0,.125,0,fur,toy,[1,1.15,.8]);sphere(.073,0,.27,0,fur,toy);
    for(const sign of [-1,1]){
      sphere(.042,sign*.062,.04,.05,fur,toy,[1,.7,1.2]);sphere(.032,sign*.075,.15,0,fur,toy,[.7,1.4,.8]);
      sphere(.007,sign*.025,.279,.064,eye,toy);
      if(type==='Bunny'){sphere(.025,sign*.037,.371,0,fur,toy,[.85,2.8,.65]);sphere(.017,sign*.037,.374,.015,pink,toy,[.7,2.7,.35]);}
      else if(type==='Kitten'){const ear=new T.Mesh(new T.ConeGeometry(.032,.06,3),fur);ear.position.set(sign*.05,.331,0);toy.add(ear);}
      else if(type==='Puppy')sphere(.032,sign*.071,.25,0,fur,toy,[.75,1.9,.6]);
      else if(type!=='Duck')sphere(.029,sign*.055,.323,0,fur,toy,[1,1,.65]);
      sphere(.018,sign*.019,.205,.062,pink,toy,[1,.65,.4]);
    }
    sphere(.034,0,.253,.06,face,toy,[1,.7,.4]);sphere(type==='Duck'?.022:.008,0,.26,.078,type==='Duck'?mat('#d3a563'):eye,toy,type==='Duck'?[1.3,.4,.8]:[1,.7,.6]);
    sphere(.008,0,.204,.07,pink,toy);
    toy.userData.exhibit={title:type==='Teddy'?'A soft little teddy bear':`The ${type.toLowerCase()} plush`,story:loose?'A soft friend for quiet afternoons. Mom kept this little companion beside her bed.':'A pocket-sized plush from her collection, tucked away until the next make-believe adventure.'};
    items.set(id,toy);return toy;
  }
  plush(cabinet,'bedside-teddy','Teddy','#bc9574',-.17,.69,.02,.85,true);
  plush(cabinet,'bedside-bunny','Bunny','#e6d8bf',.16,.69,-.02,.83,true);
  const specs=[['bedside-drawer-plush','A drawer of tiny soft friends.','Little bears, bunnies and other pocket-sized companions, all tucked away together.'],['bedside-drawer-blankets','Small blankets for slow afternoons.','Folded colors and soft patterns, just like the bedding she chose for her room.']];
  for(const [i,[id,title,description]]of specs.entries()){
    const object=interactive(group(cabinet),id,title);object.position.y=.48-i*.29;object.userData.fixed=true;object.userData.pickAnchor=new T.Vector3(0,0,.37);
    box(.62,.018,.58,0,-.105,.015,cream,object,.004);box(.61,.006,.55,0,-.092,.015,mat('#e5bacd'),object);
    for(const x of [-.315,.315])box(.018,.2,.59,x,-.006,.015,barbie,object,.005);
    box(.63,.2,.018,0,-.006,-.277,barbie,object);box(.645,.25,.025,0,0,.325,barbie,object,.012);sphere(.023,0,0,.352,silver,object,[1,1,.6]);
    const contents=group(object);contents.visible=false;drawers.push({id,title,description,object,contents,itemIds:[],open:false,target:0});
  }
  const mini=[['Teddy','#d1a9a0',-.19,-.14],['Bunny','#b4c9bf',0,-.14],['Kitten','#bba7cb',.19,-.14],['Puppy','#ddd3bf',-.12,.14],['Duck','#e0c681',.12,.14]];
  for(const [i,[type,color,x,z]]of mini.entries()){const id=`bedside-mini-${i}`;plush(drawers[0].contents,id,type,color,x,-.087,z,.48);drawers[0].itemIds.push(id);}
  const maps=[quiltMap,flowerTexture(),knitTexture()];
  for(const [i,title]of ['The golden-circle quilt','The little flower blanket','The pink knitted throw'].entries()){
    const id=`bedside-blanket-${i}`,blanket=interactive(group(drawers[1].contents),id,title);blanket.position.set(i===2?0:i? .15:-.15,-.055,i===2?.17:-.1);blanket.rotation.y=(i-1)*.06;blanket.userData.fixed=true;
    const map=maps[i].clone();map.needsUpdate=true;map.wrapS=map.wrapT=T.RepeatWrapping;if(i===0)map.repeat.set(.3,.25);
    box(.255,.06,.22,0,0,0,mat('#fff',{map,roughness:1}),blanket,.014);box(.247,.009,.214,0,-.033,0,cream,blanket,.008);
    tube([[-.112,.012,.113],[0,.01,.115],[.112,.012,.113]],.003,cream,blanket);
    blanket.userData.exhibit={title,story:'A small folded blanket in the colors of her bed. Soft edges, familiar patterns, and something cozy for a quiet afternoon.',previewAbove:true};items.set(id,blanket);drawers[1].itemIds.push(id);
  }
  const collision={minX:-3.36,maxX:-2.7,minZ:.69,maxZ:1.39};OBSTACLES[6]=collision;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setDrawer(id,open,viewer){const selected=drawers.find(d=>d.id===id);if(!selected)return null;let travel=.43;if(open&&viewer){const p=cabinet.worldToLocal(viewer.clone());if(Math.abs(p.x)<.55)travel=T.MathUtils.clamp(p.z-.58,0,.43);}for(const d of drawers){d.open=d===selected&&open;d.target=d.open?travel:0;d.contents.visible=d.open;if(reduced)d.object.position.z=d.target;}return selected;}
  return {drawers,items,setDrawer,toggleDrawer(id,viewer){const d=drawers.find(d=>d.id===id);return d?setDrawer(id,!d.open,viewer):null;},animate(){for(const d of drawers){d.object.position.z=T.MathUtils.lerp(d.object.position.z,d.target,.16);if(Math.abs(d.object.position.z-d.target)<.001)d.object.position.z=d.target;}collision.maxX=-2.7+Math.max(...drawers.map(d=>d.object.position.z));}};
}
