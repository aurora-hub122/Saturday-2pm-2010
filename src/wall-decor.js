import * as T from 'three';
import { canvasTexture, fitPrint } from './textures.js';

// Magazine-style lettering is drawn directly into a transparent texture.
function cutoutWords(lines, photos) {
  return canvasTexture(1200, 760, (c, w, h) => {
    const colors = ['#e86a9d', '#72bfc9', '#c6b95d', '#a77bcb', '#e6a153'];
    lines.forEach((line, row) => {
      const step = (w - 60) / line.length;
      [...line].forEach((letter, i) => {
        if (letter === ' ') return;
        c.save(); c.translate(30 + step * (i + .5), (row + .57) * h / lines.length); c.rotate(Math.sin(i * 7 + row) * .055);
        c.font = `bold ${Math.min(step * 1.6, h / lines.length * .91)}px DotGothic16`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineJoin = 'round'; c.strokeStyle = '#fff4dc'; c.lineWidth = 9; c.strokeText(letter, 0, 0);
        c.fillStyle = colors[(i + row * 2) % colors.length]; c.fillText(letter, 0, 0);
        // Little photograph fragments, clipped inside each letter, resemble magazine paper.
        c.globalCompositeOperation = 'source-atop'; c.globalAlpha = .36;
        c.drawImage(photos[(i + row) % photos.length].image, -step * .5, -h / lines.length * .45, step, h / lines.length * .9);
        c.restore();
      });
    });
  });
}

export function createWallDecor(api, refs) {
  const { scene, group, box, sphere, plane, tube, picture, interactive } = api;
  const lights = group(); lights.name = 'rainbow-perimeter-string-lights';
  const colors = ['#ff9ab6', '#ffd882', '#a1e0cf', '#a8c5ff', '#c8a5f2', '#ffeac2'];
  const wire = new T.MeshStandardMaterial({ color: '#786476', roughness: 1 });
  const glow = canvasTexture(64, 64, c => { const g = c.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'#fff'); g.addColorStop(.23,'#ffffff80'); g.addColorStop(1,'#ffffff00'); c.fillStyle=g; c.fillRect(0,0,64,64); });
  const bulbGeometry = new T.SphereGeometry(.026, 10, 8);
  const bulbMaterials = colors.map(color => new T.MeshBasicMaterial({ color, toneMapped: false }));
  const glowMaterials = colors.map(color => new T.SpriteMaterial({ map: glow, color, transparent: true, opacity: .43, depthWrite: false, toneMapped: false }));
  const corners = [[-3.61,-3.48],[3.61,-3.48],[3.61,3.48],[-3.61,3.48],[-3.61,-3.48]];
  for (let wall=0;wall<4;wall++) {
    const [ax,az]=corners[wall], [bx,bz]=corners[wall+1];
    const at = t => [ax+(bx-ax)*t, 3.38-Math.abs(Math.sin(t*Math.PI*3))*.15, az+(bz-az)*t];
    tube(Array.from({length:73},(_,i)=>at(i/72)),.006,wire,lights);
    for(let i=0;i<28;i++) {
      const point=at((i+.5)/28), shade=(i+wall*2)%colors.length;
      const bulb=new T.Mesh(bulbGeometry,bulbMaterials[shade]); bulb.position.set(...point); lights.add(bulb);
      const halo=new T.Sprite(glowMaterials[shade]); halo.position.copy(bulb.position); halo.scale.set(.135,.135,1); halo.raycast=()=>{}; lights.add(halo);
    }
  }
  // The bulbs supply their own color; no extra shadow-casting lights are needed.
  lights.traverse(object=>{object.raycast=()=>{};});

  let index=0;
  function print(texture,w,h,x,y,z,ry,caption,tilt=0) {
    const size=fitPrint(texture,w,h);w=size.width;h=size.height;
    const p=picture(texture,w,h,x,y,z,ry,scene,true); p.rotation.z=tilt;p.userData.printSize=size;
    const tape = new T.MeshStandardMaterial({ color: ['#f8d5bd','#c1dcd6','#e8c6df'][index%3], transparent:true, opacity:.8, roughness:1 });
    const tab=box(w*.33,.045,.003,0,h/2+.007,.018,tape,p); tab.rotation.z=.1;
    p.userData.wall=true; p.userData.wallAxis=Math.abs(ry)===Math.PI?'z':'x'; p.userData.decorPhoto={texture,caption};
    interactive(p,`memory-photo-${index++}`,caption); return p;
  }
  // The south wall faces the window: a loose, balanced mix of both artists.
  const south = [
    [0,-3.2,2.78,.57,.64,-.05],[4,-2.43,2.86,.65,.79,.045],
    [1,-1.64,2.77,.58,.76,-.035],[7,-.84,2.91,.61,.8,.045],
    [2,-3.02,1.82,.63,.66,.035],[6,-2.17,1.82,.64,.83,-.04],
    [3,-1.32,1.82,.65,.66,.04],[5,-.49,2.05,.52,.69,-.055],
  ];
  for(const [i,x,y,w,h,tilt] of south) print(refs.popPhotos[i],w,h,x,y,3.595,Math.PI,i<4?'A Justin Bieber magazine clipping':'A Selena Gomez magazine clipping',tilt);
  // Smaller repeats carry the same scrapbook feeling around the other corners.
  print(refs.popPhotos[5],.39,.51,1.39,2.82,-3.595,0,'Selena on the photo wall',-.035).userData.wallAxis='z';
  print(refs.popPhotos[3],.4,.41,1.39,2.18,-3.595,0,'A favorite Justin Bieber photo',.04).userData.wallAxis='z';
  for(const [i,z] of [[0,-1.55],[1,-.78],[2,.0],[3,.77]]) print(refs.tumblrPhotos[i],.52,.52,3.695,2.98,z,-Math.PI/2,['Donut days','A Tumblr afternoon','Snapbacks and selfies','Forever young'][i],i%2?.04:-.04);
  print(refs.popPhotos[0],.45,.45,3.695,2.24,1.17,-Math.PI/2,'A music-magazine keepsake',-.04);
  print(refs.popPhotos[4],.47,.62,-3.695,1.94,2.14,Math.PI/2,'Selena in the sunshine',.025);
  print(refs.tumblrPhotos[0],.39,.39,-3.695,1.76,2.86,Math.PI/2,'A sweet little summer memory',-.045);

  function words(lines,w,h,x,y,z,ry) {
    const p=group(); p.position.set(x,y,z); p.rotation.y=ry;
    plane(w,h,0,0,0,new T.MeshBasicMaterial({map:cutoutWords(lines,refs.popPhotos),transparent:true,depthWrite:false,toneMapped:false}),p);
    // Cutout letters are decoration; transparent gaps must not block room interaction.
    p.traverse(object=>{object.raycast=()=>{};});
  }
  words(['GOOD','THINGS','AHEAD'],1.55,1.0,2.55,2.35,3.595,Math.PI);
  words(['DREAM','A LITTLE'],1.2,.68,-3.695,2.74,2.58,Math.PI/2);
}
