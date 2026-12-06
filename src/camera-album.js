// Picture-only windows from the supplied screenshots. Every collage cell becomes
// its own photograph; the windows avoid the app chrome and overlaid captions.
export const CAMERA_MEMORIES = [
  ['donuts', [0,518,1045,553], 'Donut eyes'],
  ['bracelets', [0,518,600,599], 'Trading silly bands'],
  ['bracelets', [607,645,594,470], 'Young, wild & free'],
  ['bracelets', [0,1120,600,600], 'The whole band, on her wrist'],
  ['bracelets', [605,1120,450,600], 'Friendship bracelets'],
  ['city-scrapbook', [0,518,397,360], 'A little bag of treasures'],
  ['city-scrapbook', [400,518,392,360], 'Pink skies on the way home'],
  ['city-scrapbook', [798,518,252,360], 'Her favorite scent'],
  ['city-scrapbook', [0,950,397,362], 'Pillows, patterns & sleepovers'],
  ['city-scrapbook', [400,950,392,362], 'City lights after dark'],
  ['city-scrapbook', [798,950,408,362], 'Bikes with her friends'],
  ['city-scrapbook', [0,1318,397,403], 'Sunglasses & ice cream'],
  ['city-scrapbook', [400,1318,392,403], 'A sweet afternoon stop'],
  ['city-scrapbook', [798,1318,252,403], 'Hands up on the roller coaster'],
  ['summer-scrapbook', [0,518,397,360], 'Magazines on the table'],
  ['summer-scrapbook', [400,518,392,360], 'Drinks with little umbrellas'],
  ['summer-scrapbook', [798,645,408,235], 'Heart-shaped sunglasses'],
  ['summer-scrapbook', [0,950,397,362], 'The bluest beach day'],
  ['summer-scrapbook', [400,950,392,362], 'Windows down, music on'],
  ['summer-scrapbook', [798,950,408,362], 'Two pink drinks'],
  ['summer-scrapbook', [0,1318,397,375], 'A shopping-day keepsake'],
  ['summer-scrapbook', [400,1318,392,403], 'Sunshine through the palms'],
  ['summer-scrapbook', [798,1318,252,403], 'A little Hollywood daydream'],
  ['iced-drinks', [0,1328,1045,392], 'Cold drinks, hot days'],
];

let albumPromise;
export function loadCameraMemories() {
  if (albumPromise) return albumPromise;
  albumPromise = (async () => {
    const sources = [...new Set(CAMERA_MEMORIES.map(([source]) => source))];
    const images = new Map(await Promise.all(sources.map(source => new Promise((resolve,reject) => {
      const image = new Image(); image.onload = () => resolve([source,image]); image.onerror = () => reject(new Error('The memory card could not be read.'));
      image.src = new URL(`../references/camera-${source}.jpg`,import.meta.url).href;
    }))));
    return CAMERA_MEMORIES.map(([source,rect,caption],index) => {
      const [x,y,width,height]=rect, image=images.get(source);
      if(x+width>image.width || y+height>image.height) throw new Error('A photograph is outside its source image.');
      const scale=Math.min(1,720/Math.max(width,height)), canvas=document.createElement('canvas');
      canvas.width=Math.round(width*scale); canvas.height=Math.round(height*scale);
      canvas.getContext('2d').drawImage(image,x,y,width,height,0,0,canvas.width,canvas.height);
      return {src:canvas.toDataURL('image/jpeg',.9),caption,file:`100-${String(index+1).padStart(4,'0')}`};
    });
  })().catch(error=>{albumPromise=undefined;throw error;});
  return albumPromise;
}

const arrow = direction => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${direction==='previous'?'m14 5-7 7 7 7':'m10 5 7 7-7 7'}"/></svg>`;
export function cameraPlayback({photos,index=0,display=true,info=false,menu=false,error=false}) {
  const photo=photos?.[index], total=CAMERA_MEMORIES.length, disabled=photo?'':'disabled';
  const screen=error ? '<div class="ccd-message">The memory card could not be read.<button data-camera-action="retry">Try again</button></div>' : !photo ? '<div class="ccd-message">Reading memory card…</div>' : menu ? `<div class="ccd-card-menu"><span>MEMORY CARD</span><strong>Mom’s 2010s</strong><p>${total} little memories.<br>Ordinary days she wanted to keep.</p><button data-camera-action="menu">Back to playback</button></div>` : `<img class="ccd-photo" src="${photo.src}" alt="${photo.caption}" draggable="false">${display?`<div class="ccd-osd ccd-osd-top" aria-hidden="true"><span>▶ ${photo.file}</span><span class="ccd-battery">▰</span></div><div class="ccd-osd ccd-osd-bottom" aria-hidden="true"><span>${info?photo.caption:'MOM’S 2010s'}</span><span>${String(index+1).padStart(2,'0')} / ${total}</span></div>`:''}`;
  return `<div class="ccd-camera"><div class="ccd-top-edge" aria-hidden="true"><i></i><i></i></div><div class="ccd-brand"><strong>Canon</strong><span>PowerShot<br>DIGITAL CAMERA</span></div><div class="ccd-back"><div class="ccd-screen-bezel"><div class="ccd-display" tabindex="0" aria-label="Photo playback. Use the left and right arrow keys to browse.">${screen}</div><span class="ccd-screen-mark" aria-hidden="true">DIGITAL · CCD</span></div><div class="ccd-controls"><div class="ccd-playback-label"><i></i><span>PLAYBACK</span></div><div class="ccd-direction-pad"><button class="ccd-prev" data-camera-action="previous" aria-label="Previous photo" ${disabled}>${arrow('previous')}</button><button class="ccd-set" data-camera-action="info" aria-label="Toggle photo caption" aria-pressed="${info}" ${disabled}>SET</button><button class="ccd-next" data-camera-action="next" aria-label="Next photo" ${disabled}>${arrow('next')}</button><span class="ccd-pad-top" aria-hidden="true">+</span><span class="ccd-pad-bottom" aria-hidden="true">−</span></div><div class="ccd-small-controls"><button data-camera-action="display" aria-label="Toggle screen information" aria-pressed="${display}" ${disabled}>DISP.</button><button data-camera-action="menu" aria-label="Memory card menu" aria-pressed="${menu}" ${disabled}>MENU</button></div><div class="ccd-grip" aria-hidden="true">········<br>········<br>········</div></div></div><div class="ccd-footer"><span>Before she was Mom.</span><span class="ccd-photo-number" role="status" aria-live="polite" aria-atomic="true">${photo?`Photo ${index+1} of ${total}`:'MEMORY CARD'}</span></div></div><p class="ccd-memory-caption">${photo?photo.caption:'Little things she wanted to keep.'}</p>`;
}
