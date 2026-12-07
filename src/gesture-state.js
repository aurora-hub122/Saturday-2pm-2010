// Require a confident, held gesture and emit once per transition, not once per frame.
export class GestureGate {
  constructor(holdMs=280){this.holdMs=holdMs;this.reset();}
  reset(){this.candidate='None';this.since=0;this.committed='None';}
  update(name,score,now){
    const threshold=name==='Open_Palm'?.6:.7;
    const next=score>=threshold&&['Closed_Fist','Open_Palm'].includes(name)?name:'None';
    if(next!==this.candidate){this.candidate=next;this.since=now;return null;}
    if(now-this.since<this.holdMs||next===this.committed)return null;
    this.committed=next;return next==='None'?null:next;
  }
}
