export class MusicSystem {
  constructor(onChange) {
    this.onChange=onChange;this.player=null;this.generation=0;this.playAttempt=0;
    this.volume=.55;this.desiredPlaying=false;this.status='Choose a song.';this.state='idle';this.song=null;
  }
  notify(state,text) {
    this.state=state;this.status=text;
    this.onChange?.({state,text,time:this.player?.currentTime||0,duration:this.duration});
  }
  get duration(){return Number.isFinite(this.player?.duration)?this.player.duration:0;}
  mount(host,song,volume,play) {
    this.destroy();const generation=this.generation;
    this.song=song;this.errorCode=null;this.volume=volume;
    const audio=document.createElement('audio');this.player=audio;
    audio.preload='metadata';audio.volume=volume;audio.hidden=true;audio.setAttribute('aria-label',`${song.title} — ${song.artist}`);
    const listen=(name,callback)=>audio.addEventListener(name,()=>{if(generation===this.generation&&audio===this.player)callback();});
    listen('playing',()=>{this.desiredPlaying=true;this.notify('playing','Playing through her headphones.');});
    listen('pause',()=>{if(!audio.ended&&this.state!=='error'){this.desiredPlaying=false;this.notify('paused','A little pause.');}});
    listen('ended',()=>{this.desiredPlaying=false;this.notify('ended','That was a little piece of her afternoon.');});
    listen('waiting',()=>{if(this.desiredPlaying)this.notify('buffering','Getting the song ready…');});
    for(const name of ['loadedmetadata','durationchange','timeupdate','seeked'])listen(name,()=>this.notify(this.state,this.status));
    listen('error',()=>{this.errorCode=audio.error?.code;this.desiredPlaying=false;this.notify('error','The audio could not load. Please retry this song.');});
    host.replaceChildren(audio);audio.src=new URL(song.src,document.baseURI).href;
    if(play)this.play();else{audio.load();this.notify('paused','Ready when you are.');}
  }
  async play() {
    const audio=this.player;if(!audio)return;
    const generation=this.generation,attempt=++this.playAttempt;
    this.desiredPlaying=true;this.notify('buffering','Starting the song…');
    try{await audio.play();}
    catch(error){
      if(generation!==this.generation||attempt!==this.playAttempt||!this.desiredPlaying)return;
      this.desiredPlaying=false;
      this.notify(error.name==='NotAllowedError'?'blocked':'error',error.name==='NotAllowedError'?'Press play to start the song.':'The audio could not play. Please retry this song.');
    }
  }
  pause(){this.desiredPlaying=false;this.playAttempt++;this.player?.pause();this.notify('paused','A little pause.');}
  toggle(){if(this.desiredPlaying)this.pause();else this.play();return this.desiredPlaying;}
  setVolume(volume){this.volume=Math.max(0,Math.min(1,volume));if(this.player)this.player.volume=this.volume;}
  seek(time){if(this.player&&this.duration){this.player.currentTime=Math.max(0,Math.min(this.duration,Number(time)));this.notify(this.state,this.status);}}
  destroy(){
    this.generation++;this.playAttempt++;const audio=this.player;this.player=null;this.desiredPlaying=false;
    if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio.remove();}
  }
  close(){this.destroy();this.notify('paused','Ready when you are.');}
  snapshot(){return{errorCode:this.errorCode||null,song:this.song?.id||null,state:this.state,volume:this.volume,playerVolume:this.player?Math.round(this.player.volume*100):null,time:this.player?.currentTime||0,duration:this.duration,src:this.player?.currentSrc||null,paused:this.player?.paused??true};}
}

export function musicTime(seconds){const value=Math.max(0,Math.floor(seconds||0));return `${Math.floor(value/60)}:${String(value%60).padStart(2,'0')}`;}

export function musicPanel(songs,state){
  const song=songs.find(s=>s.id===state.song);
  const list=`<div class="song-list">${songs.map((s,i)=>`<button data-explore="song" data-id="${s.id}" aria-pressed="${state.song===s.id}"><span>0${i+1}</span><span><strong>${s.title}</strong><small>${s.artist}</small></span><span>${state.song===s.id?'♫':'▷'}</span></button>`).join('')}</div>`;
  const playback=song?`<div class="audio-playback"><div id="music-audio"></div><div class="headphone-controls"><button class="task-secondary" data-explore="musicToggle" aria-pressed="${state.headphonesOn}">${state.headphonesOn?'Pause music':'Play music'}</button><label class="volume-control" for="listening-volume"><span>Headphone volume <output id="volume-value">${Math.round(state.volume*100)}%</output></span><input id="listening-volume" type="range" min="0" max="1" step=".01" value="${state.volume}"></label></div><label class="music-progress" for="music-position"><span>Now playing <output><span id="music-time">0:00</span> / <span id="music-duration">0:00</span></output></span><input id="music-position" aria-label="Playback position" type="range" min="0" max="1" step=".1" value="0" disabled></label><p id="music-status" class="music-status" role="status" aria-live="polite">Getting the song ready…</p></div>`:'<p class="music-status">Choose a song and make yourself comfortable.</p>';
  return `<div class="music-set-art" aria-hidden="true"><svg viewBox="0 0 280 100"><rect x="27" y="10" width="62" height="83" rx="10" fill="#d4a1bc" stroke="#a07892"/><rect x="35" y="20" width="46" height="27" rx="3" fill="#a9c5c5"/><circle cx="58" cy="69" r="14" fill="#f7e8d1"/><path d="M89 71c24 0 8 21 32 21s15-48 42-48" fill="none" stroke="#c596af" stroke-width="3"/><path d="M168 62V40a33 33 0 0 1 66 0v22" fill="none" stroke="#c596af" stroke-width="9"/><rect x="161" y="50" width="17" height="30" rx="7" fill="#d5a2bd"/><rect x="224" y="50" width="17" height="30" rx="7" fill="#d5a2bd"/></svg><div><small>ONE LITTLE MUSIC SET</small><strong>${song?song.title:'Mom’s afternoon mix'}</strong><span>${song?song.artist:'The player and headphones belong together.'}</span></div></div>${playback}${list}`;
}
