let apiPromise;
function loadPlayerAPI(){
  if(window.YT?.Player)return Promise.resolve(window.YT);
  if(apiPromise)return apiPromise;
  apiPromise=new Promise((resolve,reject)=>{
    const script=document.createElement('script'),timer=setTimeout(()=>{script.remove();apiPromise=null;reject(new Error('The music player could not connect.'));},15000);
    const previous=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=()=>{clearTimeout(timer);previous?.();resolve(window.YT);};
    script.src='https://www.youtube.com/iframe_api';script.async=true;script.referrerPolicy='strict-origin-when-cross-origin';
    script.onerror=()=>{clearTimeout(timer);script.remove();apiPromise=null;reject(new Error('The music player could not connect.'));};document.head.append(script);
  });return apiPromise;
}

export class MusicSystem {
  constructor(onChange){this.onChange=onChange;this.player=null;this.generation=0;this.volume=.55;this.desiredPlaying=false;this.status='Choose a song.';this.state='idle';this.song=null;}
  notify(state,text){this.state=state;this.status=text;this.onChange?.({state,text,playing:state==='playing'});}
  async mount(host,song,volume,play){
    this.destroy();const generation=++this.generation;this.song=song;this.errorCode=null;this.volume=volume;this.desiredPlaying=play;this.notify('loading','Connecting to the music…');
    try{
      const YT=await loadPlayerAPI();if(generation!==this.generation||!host.isConnected)return;
      this.player=new YT.Player(host,{host:'https://www.youtube.com',width:'100%',height:'100%',videoId:song.video,
        playerVars:{autoplay:play?1:0,hl:'en',playsinline:1,rel:0,origin:location.origin},
        events:{onReady:event=>{if(generation!==this.generation)return;event.target.setVolume(Math.round(this.volume*100));event.target.unMute();if(this.desiredPlaying)event.target.playVideo();else this.notify('paused','Ready when you are.');},
          onStateChange:event=>{if(generation!==this.generation)return;if(event.data===1){this.desiredPlaying=true;this.notify('playing','Playing through her headphones.');}else if(event.data===2){this.desiredPlaying=false;this.notify('paused','A little pause.');}else if(event.data===0){this.desiredPlaying=false;this.notify('ended','That was a little piece of her afternoon.');}else if(event.data===3)this.notify('buffering','Getting the song ready…');},
          onAutoplayBlocked:()=>{if(generation===this.generation){this.desiredPlaying=false;this.notify('blocked','Press play in the player to start the song.');}},
          onError:event=>{if(generation===this.generation){this.errorCode=event.data;this.desiredPlaying=false;this.notify('error','This song cannot play here right now. Try another song or retry.');}}
        }});
      const iframe=this.player.getIframe();iframe.setAttribute('allow','autoplay; encrypted-media; picture-in-picture; fullscreen');iframe.setAttribute('referrerpolicy','strict-origin-when-cross-origin');iframe.title=`${song.title} — ${song.artist}`;
    }catch{if(generation===this.generation){this.desiredPlaying=false;this.notify('error','The music could not connect. Choose a song to try again.');}}
  }
  setVolume(volume){this.volume=Math.max(0,Math.min(1,volume));this.player?.setVolume?.(Math.round(this.volume*100));}
  toggle(){this.desiredPlaying=!this.desiredPlaying;if(this.player){if(this.desiredPlaying){this.player.unMute?.();this.player.playVideo?.();}else this.player.pauseVideo?.();}return this.desiredPlaying;}
  destroy(){this.generation++;try{this.player?.pauseVideo?.();}catch{}try{this.player?.destroy?.();}catch{}this.player=null;this.desiredPlaying=false;}
  close(){this.destroy();this.notify('paused','Ready when you are.');}
  snapshot(){return{errorCode:this.errorCode||null,song:this.song?.id||null,state:this.state,volume:this.volume,playerVolume:this.player?.getVolume?.()??null,time:this.player?.getCurrentTime?.()??0};}
}

export function musicPanel(songs,state){
  const song=songs.find(s=>s.id===state.song);
  const list=`<div class="song-list">${songs.map((s,i)=>`<button data-explore="song" data-id="${s.id}" aria-pressed="${state.song===s.id}"><span>0${i+1}</span><span><strong>${s.title}</strong><small>${s.artist}</small></span><span>${state.song===s.id?'♫':'▷'}</span></button>`).join('')}</div>`;
  const playback=song?`<div class="headphone-controls"><button class="task-secondary" data-explore="musicToggle" aria-pressed="${state.headphonesOn}">${state.headphonesOn?'Pause music':'Play music'}</button><label class="volume-control" for="listening-volume"><span>Headphone volume <output id="volume-value">${Math.round(state.volume*100)}%</output></span><input id="listening-volume" type="range" min="0" max="1" step=".01" value="${state.volume}"></label></div><div class="music-video-frame"><div id="music-embed"></div></div><p id="music-status" class="music-status" role="status" aria-live="polite">Connecting to the music…</p>`:'<p class="music-status">Choose a song and make yourself comfortable.</p>';
  return `<div class="music-set-art" aria-hidden="true"><svg viewBox="0 0 280 100"><rect x="27" y="10" width="62" height="83" rx="10" fill="#d4a1bc" stroke="#a07892"/><rect x="35" y="20" width="46" height="27" rx="3" fill="#a9c5c5"/><circle cx="58" cy="69" r="14" fill="#f7e8d1"/><path d="M89 71c24 0 8 21 32 21s15-48 42-48" fill="none" stroke="#c596af" stroke-width="3"/><path d="M168 62V40a33 33 0 0 1 66 0v22" fill="none" stroke="#c596af" stroke-width="9"/><rect x="161" y="50" width="17" height="30" rx="7" fill="#d5a2bd"/><rect x="224" y="50" width="17" height="30" rx="7" fill="#d5a2bd"/></svg><div><small>ONE LITTLE MUSIC SET</small><strong>${song?song.title:'Mom’s afternoon mix'}</strong><span>${song?song.artist:'The player and headphones belong together.'}</span></div></div>${playback}${list}`;
}
