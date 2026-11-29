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
    c.font = 'bold 54px Georgia'; title.split('\n').forEach((line, i) => c.fillText(line, w / 2, h * .42 + i * 63, w - 45));
    c.font = '17px monospace'; c.fillText(subtitle, w / 2, h * .87, w - 36);
  });
}

export async function loadReferenceTextures() {
  const load = (name) => new Promise((resolve, reject) => {
    const image = new Image(); image.onload = () => resolve(image); image.onerror = () => reject(new Error(`Could not load reference asset ${name}`));
    image.src = new URL(`../references/${name}.jpg`, import.meta.url).href;
  });
  const [room, collection, tv, summer] = await Promise.all(['room', 'collection', 'tv', 'summer'].map(load));
  const crop = (image, x, y, w, h) => canvasTexture(512, Math.round(512 * h / w), (ctx, cw, ch) => ctx.drawImage(image, x, y, w, h, 0, 0, cw, ch));
  // Only the photographed artwork is projected into the room, not the surrounding phone UI.
  const posters = [
    crop(room, 158, 390, 90, 170), crop(room, 262, 400, 114, 245),
    crop(room, 400, 480, 122, 213), crop(room, 147, 585, 112, 202),
    crop(room, 87, 811, 102, 183), crop(room, 208, 995, 57, 101),
    crop(room, 444, 737, 72, 189), crop(room, 264, 658, 88, 133),
    crop(collection, 379, 602, 239, 374),
  ];
  return { posters, summer: crop(summer, 0, 518, 1040, 1198), tv: crop(tv, 785, 414, 255, 355),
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
