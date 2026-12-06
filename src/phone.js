import * as T from 'three';
import { canvasTexture } from './textures.js';

export function addIPhone5({phone,box,sphere,plane,mat,silver,dark,trim}) {
  phone.name='iphone-5';
  box(.17,.36,.019,0,0,0,silver,phone,.013);
  box(.162,.352,.003,0,0,.011,mat('#f5f1e9',{roughness:.24}),phone,.011);
  box(.157,.245,.003,0,0,-.011,mat('#c8c9cb',{metalness:.7,roughness:.3}),phone,.004);
  for(const y of [-.15,.15])box(.157,.049,.003,0,y,-.011,trim,phone,.007);
  const wallpaper=canvasTexture(360,640,(c,w,h)=>{
    const gradient=c.createLinearGradient(0,0,w,h);gradient.addColorStop(0,'#b9c6df');gradient.addColorStop(.6,'#e0b9cf');gradient.addColorStop(1,'#edddbb');c.fillStyle=gradient;c.fillRect(0,0,w,h);
    c.fillStyle='#fff9ef';c.font='19px DotGothic16';c.fillText('•••••   3G',15,28);c.textAlign='right';c.fillText('87% ▰',345,28);c.textAlign='center';c.font='77px DotGothic16';c.fillText('14:00',w/2,154);c.font='23px DotGothic16';c.fillText('Saturday / Summer 2016',w/2,196);
    c.fillStyle='#fff7efcc';c.fillRect(17,279,w-34,122);c.textAlign='left';c.fillStyle='#6c617b';c.font='27px DotGothic16';c.fillText('Sarah',36,317);c.font='23px DotGothic16';c.fillText('Meet at three?',36,355);c.font='17px DotGothic16';c.fillText('SAVED CONVERSATION',36,384);
    c.fillStyle='#fff9ef';c.textAlign='center';c.font='22px DotGothic16';c.fillText('slide to unlock  ›',w/2,592);
  });
  const screen=plane(.145,.257,0,.006,.014,new T.MeshBasicMaterial({map:wallpaper,toneMapped:false}),phone);screen.name='iphone-5-screen';
  sphere(.0125,0,-.152,.014,mat('#e7e5df',{roughness:.2}),phone,[1,1,.15]);
  const ring=new T.Mesh(new T.TorusGeometry(.012,.0009,6,24),silver);ring.position.set(0,-.152,.017);phone.add(ring);
  const square=box(.007,.007,.001,0,-.152,.018,trim,phone,.0015);square.name='iphone-home-button';
  box(.035,.004,.002,0,.153,.015,dark,phone,.002);sphere(.0034,-.03,.153,.015,dark,phone,[1,1,.25]);sphere(.0022,0,.166,.015,dark,phone,[1,1,.25]);
  for(const y of [.056,.019])box(.003,.014,.008,-.086,y,0,silver,phone,.002);box(.027,.003,.009,.042,.181,0,silver,phone,.002);
}

export function iphoneMessages() {
  return `<div class="iphone5"><div class="iphone5-speaker" aria-hidden="true"></div><div class="iphone5-screen"><div class="iphone5-status" aria-hidden="true"><span>••••• 3G</span><span>14:00</span><span>87% ▰</span></div><div class="phone-chat"><div class="chat-header"><span class="friend-avatar">S</span><div><strong>Sarah & Mom</strong><small>Saved messages / summer 2016</small></div></div><div class="chat-bubble">The new mall opens today. Meet at three?<time>13:58</time></div><div class="chat-bubble mine">Just grabbing my camera. See you there!<time>13:59</time></div><div class="chat-bubble">We need a photo for our bedroom walls ♡<time>14:00</time></div></div></div><span class="iphone5-home" aria-hidden="true"><i></i></span></div><p>Before she was your mom, she made little Saturday plans, too.</p>`;
}
