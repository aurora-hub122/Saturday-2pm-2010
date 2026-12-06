import * as THREE from 'three';

let seed = 21;
export function random() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
export function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function noiseTexture(base, size = 256, strength = 12) {
  return canvasTexture(size, size, (ctx, w, h) => {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    const image = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < image.data.length; i += 4) {
      const n = (random() - .5) * strength;
      image.data[i] += n; image.data[i + 1] += n; image.data[i + 2] += n;
    }
    ctx.putImageData(image, 0, 0);
  });
}

export function woodFloorTextures() {
  // A seamless oak tile with staggered board ends and grain running along each plank.
  let state = 407;
  const rand = () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
  const color = canvasTexture(1024, 1024, (c, w, h) => {
    const tones = ['#946c4c', '#9d7351', '#a17a56', '#8f6749', '#a57c57', '#99704d', '#a07955', '#926b4c'];
    for (let board = 0; board < 8; board++) {
      const x = board * 128;
      c.fillStyle = tones[board]; c.fillRect(x, 0, 128, h);
      c.save(); c.beginPath(); c.rect(x + 1, 0, 126, h); c.clip();
      for (let line = 0; line < 105; line++) {
        const start = x + rand() * 128, phase = rand() * Math.PI * 2;
        c.strokeStyle = line % 3 ? `rgba(63,35,20,${.025 + rand() * .09})` : `rgba(239,205,156,${.04 + rand() * .1})`;
        c.lineWidth = .5 + rand() * 1.5; c.beginPath();
        for (let y = -16; y <= h + 16; y += 16) {
          const offset = Math.sin(y / 145 + phase) * 2.8 + Math.sin(y / 51 + phase) * .7;
          if (y === -16) c.moveTo(start + offset, y); else c.lineTo(start + offset, y);
        }
        c.stroke();
      }
      if (board % 3 === 0) {
        const knotX = x + 40 + rand() * 48, knotY = 140 + rand() * 700;
        for (let r = 2; r < 20; r += 2) { c.strokeStyle = `rgba(74,42,24,${.13 - r * .004})`; c.lineWidth = .8; c.beginPath(); c.ellipse(knotX, knotY, r * .44, r * 3, .02, 0, Math.PI * 2); c.stroke(); }
      }
      c.restore();
      c.fillStyle = '#543c2966'; c.fillRect(x, 0, 1.4, h);
      c.fillStyle = '#e8c79855'; c.fillRect(x + 1.6, 0, 1, h);
      const end = [220, 700, 420, 900, 130, 570, 320, 810][board];
      c.fillStyle = '#50392270'; c.fillRect(x, end, 128, 1.5);
      c.fillStyle = '#e7c39344'; c.fillRect(x, end + 1.5, 128, 1);
    }
    const pixels = c.getImageData(0, 0, w, h);
    for (let i = 0; i < pixels.data.length; i += 4) { const n = (rand() - .5) * 5; pixels.data[i] += n; pixels.data[i + 1] += n; pixels.data[i + 2] += n; }
    c.putImageData(pixels, 0, 0);
  });
  const bump = canvasTexture(1024, 1024, c => {
    c.drawImage(color.image, 0, 0); const p = c.getImageData(0, 0, 1024, 1024);
    for (let i = 0; i < p.data.length; i += 4) { const value = (p.data[i] + p.data[i + 1] + p.data[i + 2]) / 3; p.data[i] = p.data[i + 1] = p.data[i + 2] = value; }
    c.putImageData(p, 0, 0);
  });
  bump.colorSpace = THREE.NoColorSpace;
  for (const texture of [color, bump]) { texture.wrapS = texture.wrapT = THREE.RepeatWrapping; texture.repeat.set(4, 3); }
  return { color, bump };
}

export function crochetRugTextures() {
  // The reference is a crocheted throw: reinterpret its concentric borders,
  // granny squares, peppermint motifs and raised cream stitches as a floor rug.
  const colors = { cream: '#f3e4ce', pink: '#d48ca9', rose: '#bc3f68', teal: '#5d9b9b', green: '#2e736b', aqua: '#a7c9bf' };
  const color = canvasTexture(1536, 2048, (c, w, h) => {
    c.fillStyle = colors.cream; c.fillRect(0, 0, w, h);
    const bands = [[12, 22, 'rose'], [34, 18, 'cream'], [52, 30, 'pink'], [82, 15, 'cream'], [97, 36, 'green'], [133, 17, 'aqua'], [150, 30, 'teal'], [180, 20, 'cream'], [200, 33, 'rose'], [233, 18, 'pink'], [251, 30, 'cream'], [281, 34, 'green'], [315, 20, 'aqua'], [335, 31, 'teal'], [366, 23, 'cream']];
    for (const [inset, width, key] of bands) { c.strokeStyle = colors[key]; c.lineWidth = width; c.strokeRect(inset + width / 2, inset + width / 2, w - inset * 2 - width, h - inset * 2 - width); }
    // Small scalloped rows read as connected crochet rather than printed stripes.
    for (const inset of [48, 124, 171, 227, 303, 357]) {
      c.strokeStyle = colors.cream; c.lineWidth = 3;
      for (let x = inset; x < w - inset; x += 17) for (const y of [inset, h - inset]) { c.beginPath(); c.arc(x + 8, y, 7, 0, Math.PI); c.stroke(); }
      for (let y = inset; y < h - inset; y += 17) for (const x of [inset, w - inset]) { c.beginPath(); c.arc(x, y + 8, 7, -.5 * Math.PI, .5 * Math.PI); c.stroke(); }
    }
    const pinwheel = (x, y, size, shade) => {
      c.save(); c.translate(x, y); c.fillStyle = colors[shade]; c.fillRect(-size / 2, -size / 2, size, size);
      c.strokeStyle = colors.cream; c.lineWidth = 10; c.strokeRect(-size / 2 + 11, -size / 2 + 11, size - 22, size - 22);
      const r = size * .38;
      c.fillStyle = colors.cream; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = colors[shade];
      for (let i = 0; i < 8; i += 2) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a + .5) * r * .6, Math.sin(a + .5) * r * .6, Math.cos(a) * r, Math.sin(a) * r); c.arc(0, 0, r, a, a + Math.PI / 4); c.quadraticCurveTo(Math.cos(a + .85) * r * .5, Math.sin(a + .85) * r * .5, 0, 0); c.fill(); }
      c.fillStyle = colors.pink; c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fill(); c.restore();
    };
    for (const x of [235, w - 235]) for (const y of [235, h - 235]) pinwheel(x, y, 250, y < h / 2 ? 'pink' : 'rose');
    // A center panel of floral granny squares.
    for (let row = 0; row < 6; row++) for (let col = 0; col < 3; col++) {
      const x = 488 + col * 280, y = 485 + row * 215;
      c.fillStyle = (row + col) % 2 ? '#e6b6c5' : colors.cream; c.fillRect(x - 90, y - 88, 180, 176);
      c.strokeStyle = (row + col) % 2 ? colors.cream : colors.teal; c.lineWidth = 12; c.strokeRect(x - 83, y - 81, 166, 162);
      c.fillStyle = (row + col) % 2 ? colors.rose : colors.green;
      for (let p = 0; p < 8; p++) { const a = p * Math.PI / 4; c.beginPath(); c.ellipse(x + Math.cos(a) * 30, y + Math.sin(a) * 30, 24, 11, a, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = colors.cream; c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.fill();
    }
    // Fine V-shaped yarn loops, shaded on one side, across the entire textile.
    for (let y = 3; y < h; y += 9) for (let x = 3; x < w; x += 9) {
      const offset = (y % 18) ? 0 : 4;
      c.lineWidth = 1.7; c.strokeStyle = '#fff4e746'; c.beginPath(); c.moveTo(x + offset - 2, y - 2); c.lineTo(x + offset, y + 2); c.lineTo(x + offset + 3, y - 2); c.stroke();
      c.strokeStyle = '#422b3b2e'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + offset, y + 2); c.lineTo(x + offset, y + 5); c.stroke();
    }
    for (const inset of [112, 323]) {
      for (let x = inset + 20; x < w - inset; x += 47) for (const y of [inset, h - inset]) { c.fillStyle = '#d4ceba'; c.beginPath(); c.ellipse(x + 1, y + 2, 6, 7, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#f8edd9'; c.beginPath(); c.ellipse(x, y, 5, 6, 0, 0, Math.PI * 2); c.fill(); }
      for (let y = inset + 20; y < h - inset; y += 47) for (const x of [inset, w - inset]) { c.fillStyle = '#f8edd9'; c.beginPath(); c.ellipse(x, y, 5, 6, 0, 0, Math.PI * 2); c.fill(); }
    }
  });
  const bump = canvasTexture(768, 1024, (c, w, h) => {
    c.fillStyle = '#777'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 5) for (let x = 0; x < w; x += 5) {
      const dx = y % 10 ? 0 : 2; c.strokeStyle = '#d0d0d0'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + dx, y); c.lineTo(x + dx + 2, y + 3); c.lineTo(x + dx + 4, y); c.stroke();
      c.fillStyle = '#444'; c.fillRect(x + dx + 2, y + 3, 1, 2);
    }
  });
  bump.colorSpace = THREE.NoColorSpace;
  return { color, bump };
}

export function duvetTexture() {
  return canvasTexture(1024, 1024, (c, w, h) => {
    c.fillStyle = '#f4d5ca'; c.fillRect(0, 0, w, h);
    const colors = ['#c9487c', '#e88399', '#eeb95d', '#aebd66', '#e57b76', '#f8ece0'];
    for (let row = -1; row < 9; row++) for (let col = -1; col < 9; col++) {
      const x = col * 137 + (row % 2) * 59 + random() * 23;
      const y = row * 132 + random() * 20;
      c.save(); c.translate(x, y); c.rotate(random() * 2);
      const rx = 35 + random() * 23, ry = 36 + random() * 23;
      c.fillStyle = colors[Math.floor(random() * 5)];
      c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#f4dfc6'; c.beginPath(); c.ellipse(2, 0, rx * .63, ry * .63, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = colors[Math.floor(random() * 5)]; c.beginPath(); c.ellipse(-2, 1, rx * .39, ry * .39, 0, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    c.globalAlpha = .1;
    for (let y = 0; y < h; y += 3) { c.fillStyle = y % 2 ? '#fff' : '#5b2840'; c.fillRect(0, y, w, 1); }
    c.globalAlpha = 1;
  });
}

export function knitTexture() {
  return canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#c74f86'; c.fillRect(0, 0, w, h);
    c.lineWidth = 2;
    for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) {
      c.strokeStyle = '#dd6c9b'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 4, y + 6); c.lineTo(x + 7, y); c.stroke();
      c.strokeStyle = '#a6356a'; c.beginPath(); c.moveTo(x + 4, y + 5); c.lineTo(x + 4, y + 8); c.stroke();
    }
  });
}

export function flowerTexture() {
  return canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = '#dd7a9e'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 15; i++) {
      const x = random() * w, y = random() * h, r = 18 + random() * 20;
      c.fillStyle = i % 2 ? '#f2d89a' : '#a7b85d';
      for (let j = 0; j < 5; j++) { const a = j * Math.PI * .4; c.beginPath(); c.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, r * .7, r * .45, a, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#edb8b0'; c.beginPath(); c.arc(x, y, r * .35, 0, Math.PI * 2); c.fill();
    }
  });
}

export function labelTexture(title, subtitle, background = '#d88fa9', foreground = '#fff8ea') {
  return canvasTexture(512, 512, (c, w, h) => {
    c.fillStyle = background; c.fillRect(0, 0, w, h);
    c.strokeStyle = foreground; c.globalAlpha = .25;
    for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(w * .5, h * .47, 45 + i * 26, 0, Math.PI * 2); c.stroke(); }
    c.globalAlpha = 1; c.textAlign = 'center'; c.fillStyle = foreground;
    c.font = '48px DotGothic16'; title.split('\n').forEach((line, i) => c.fillText(line, w / 2, h * .42 + i * 63, w - 45));
    c.font = '17px DotGothic16'; c.fillText(subtitle, w / 2, h * .87, w - 36);
  });
}

export async function loadReferenceTextures() {
  const load = (name) => new Promise((resolve, reject) => {
    const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error(`Could not load reference asset ${name}`));
    image.src = new URL(`../references/${name}.jpg`, import.meta.url).href;
  });
  const [room, collection, tv, summer, loveStory, tvStage] = await Promise.all(['room', 'collection', 'tv', 'summer', 'love-story', 'tv-stage'].map(load));
  const crop = (image, x, y, w, h) => canvasTexture(512, Math.round(512 * h / w), (ctx, cw, ch) => ctx.drawImage(image, x, y, w, h, 0, 0, cw, ch));
  // Only the photographed artwork is projected into the room, not the surrounding phone UI.
  const posters = [
    crop(room, 158, 390, 90, 170), crop(room, 262, 400, 114, 245),
    crop(room, 400, 480, 122, 213), crop(room, 147, 585, 112, 202),
    crop(room, 87, 811, 102, 183), crop(room, 208, 995, 57, 101),
    crop(room, 444, 737, 72, 189), crop(room, 264, 658, 88, 133),
    crop(collection, 379, 602, 239, 374),
  ];
  // The supplied MV still has pillarboxing; sample only its picture area.
  const musicVideo = canvasTexture(1024, 576, (ctx, w, h) => ctx.drawImage(loveStory, 198, 0, loveStory.width - 396, loveStory.height - 4, 0, 0, w, h));
  const laptopVideo = canvasTexture(1024, 606, (ctx, w, h) => {
    ctx.drawImage(musicVideo.image, 0, 0, w, 576);
    ctx.fillStyle = '#edc9d9'; ctx.fillRect(0, 576, w, 30);
    ctx.fillStyle = '#755169'; ctx.font = '16px DotGothic16'; ctx.fillText('▶  Taylor Swift · Love Story', 22, 597);
    ctx.fillStyle = '#b27093'; ctx.fillRect(440, 589, 540, 3);
  });
  return { posters, musicVideo, laptopVideo, tvStage: canvasTexture(1024,576,(ctx,w,h)=>ctx.drawImage(tvStage,0,0,w,h)), summer: crop(summer, 0, 518, 1040, 1198), tv: crop(tv, 785, 414, 255, 355),
    cd: crop(collection, 535, 919, 110, 111), room, collection };
}

export function outsideTexture() {
  return canvasTexture(1024, 1024, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#67c6ed'); sky.addColorStop(.6, '#c4e9ef'); sky.addColorStop(1, '#f3e9cd');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffffff9c';
    for (const [x, y, sx] of [[140, 200, 160], [730, 110, 220], [450, 390, 150]]) { c.beginPath(); c.ellipse(x, y, sx, 22, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 20; i++) {
      const x = i * 58 - 20, bh = 90 + random() * 150;
      c.fillStyle = ['#b7c7c5', '#c4ceca', '#d2d6cf', '#aabfc4'][i % 4]; c.fillRect(x, h * .88 - bh, 45, bh + 100);
      c.fillStyle = '#819d9e6b';
      for (let yy = h * .88 - bh + 12; yy < h; yy += 22) for (let xx = x + 7; xx < x + 40; xx += 13) c.fillRect(xx, yy, 6, 10);
    }
    for (let i = 0; i < 12; i++) { c.fillStyle = ['#8da87c', '#739e82', '#a7b98b'][i % 3]; c.beginPath(); c.arc(i * 100, h + 10, 90 + random() * 25, 0, 7); c.fill(); }
  });
}
