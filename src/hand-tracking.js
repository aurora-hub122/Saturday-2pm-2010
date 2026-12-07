import {GestureGate} from './gesture-state.js';

export class HandTracking {
  constructor({video,onStatus,onResult}){Object.assign(this,{video,onStatus,onResult});this.generation=0;this.gate=new GestureGate();this.state='off';}
  status(state,message){this.state=state;this.onStatus(state,message);}
  async start(){
    this.stop();const generation=this.generation;this.gate.reset();
    if(!globalThis.isSecureContext||!navigator.mediaDevices?.getUserMedia){this.status('error','Camera gestures are unavailable here. You can still use the buttons.');return;}
    this.status('loading','Allow the camera, then hold one hand in view.');
    try{
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:20,max:24}},audio:false});
      if(generation!==this.generation){stream.getTracks().forEach(t=>t.stop());return;}
      this.stream=stream;this.video.srcObject=stream;await this.video.play();
      if(generation!==this.generation)return;
      this.status('loading','Preparing hand tracking. The first start may take a moment.');
      this.worker=new Worker(new URL('./hand-tracking.worker.js',import.meta.url));
      this.readyTimer=setTimeout(()=>this.fail(generation,'Hand tracking took too long to load. Try again or use the buttons.'),30000);
      this.worker.onerror=()=>this.fail(generation,'Hand tracking could not start. Try again or use the buttons.');
      this.worker.onmessage=({data})=>{
        if(generation!==this.generation)return;
        if(data.type==='ready'){clearTimeout(this.readyTimer);this.status('running','Move your hand to a piece. Hold a fist to pick it up.');this.busy=false;this.lastFrame=-1;this.lastSent=0;this.loop(generation);}
        else if(data.type==='result'){this.busy=false;const action=this.gate.update(data.name,data.score,performance.now());this.onResult({...data,action});}
        else if(data.type==='error'){console.warn('Hand tracking:',data.message);this.fail(generation,'Hand tracking stopped. Try again or use the buttons.');}
      };
      this.worker.postMessage({type:'init'});
      for(const track of stream.getVideoTracks())track.addEventListener('ended',()=>{if(generation===this.generation)this.fail(generation,'The camera was disconnected. You can still use the buttons.');});
    }catch(error){
      if(generation!==this.generation)return;
      const text=error.name==='NotAllowedError'?'Camera permission was denied. You can still click the pieces.':error.name==='NotFoundError'?'No camera was found. You can still click the pieces.':'The camera is unavailable or busy. Try again or use the buttons.';
      this.fail(generation,text);
    }
  }
  loop(generation){
    if(generation!==this.generation)return;
    this.raf=requestAnimationFrame(()=>this.loop(generation));
    const now=performance.now();if(this.busy||now-this.lastSent<83||this.video.readyState<2||this.video.currentTime===this.lastFrame)return;
    this.busy=true;this.lastSent=now;this.lastFrame=this.video.currentTime;
    const height=Math.round(320*this.video.videoHeight/this.video.videoWidth);
    createImageBitmap(this.video,{resizeWidth:320,resizeHeight:height,resizeQuality:'low'}).then(bitmap=>{if(generation!==this.generation){bitmap.close();return;}this.worker.postMessage({type:'frame',bitmap,timestamp:now},[bitmap]);}).catch(()=>this.fail(generation,'The camera frame could not be read. Try again or use the buttons.'));
  }
  fail(generation,message){if(generation!==this.generation)return;this.stop();this.status('error',message);}
  stop(){
    this.generation++;cancelAnimationFrame(this.raf);clearTimeout(this.readyTimer);this.worker?.terminate();this.worker=null;
    this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.video.pause();this.video.srcObject=null;this.busy=false;this.gate.reset();this.state='off';
  }
}
