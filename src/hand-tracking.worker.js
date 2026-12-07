let recognizer;
self.onmessage=async({data})=>{
  try{
    if(data.type==='init'){
      const {FilesetResolver,GestureRecognizer}=await import('../vendor/mediapipe/vision_bundle.mjs');
      const vision=await FilesetResolver.forVisionTasks(new URL('../vendor/mediapipe/wasm',self.location.href).href);
      recognizer=await GestureRecognizer.createFromOptions(vision,{baseOptions:{modelAssetPath:new URL('../models/gesture-recognizer.task',self.location.href).href,delegate:'CPU'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.6,minHandPresenceConfidence:.6,minTrackingConfidence:.6,cannedGesturesClassifierOptions:{categoryAllowlist:['Closed_Fist','Open_Palm'],scoreThreshold:.6}});
      self.postMessage({type:'ready'});
    }else if(data.type==='frame'&&recognizer){
      let result;try{result=recognizer.recognizeForVideo(data.bitmap,data.timestamp);}finally{data.bitmap.close();}
      const gesture=result.gestures?.[0]?.[0],landmarks=result.landmarks?.[0];
      const points=landmarks?[0,5,9,13,17].map(i=>landmarks[i]):null;
      self.postMessage({type:'result',name:gesture?.categoryName||'None',score:gesture?.score||0,point:points?{x:1-points.reduce((n,p)=>n+p.x,0)/5,y:points.reduce((n,p)=>n+p.y,0)/5}:null});
    }
  }catch(error){data.bitmap?.close();self.postMessage({type:'error',message:error.message});}
};
