// Emotes that pop up on stream. One light element each, moved by the graphics card, and removed when done.
import {cfg,on} from './core.js';
import {emoteSrc,EMOTES} from './art.js';
export const DEFEMO={size:22,style:'float',many:1,where:'full',list:['hype','love','cry','rage','sleepy','coffee','again','gg','trophy','zoom','clock','gold','choke','cheers','vinyl','thirsty','spooked','onfire'].map(id=>({id,n:EMOTES[id].n,src:id})),on:{gold:'gold',pb:'love',finish:'gg',reset:'',start:''}};
export const emo=()=>({...DEFEMO,...cfg.emotes,on:{...DEFEMO.on,...cfg.emotes?.on}});
export const STYLES={float:'Float up',pop:'Pop in place',rain:'Rain down',dash:'Dash across',slam:'Big slam'};
const pre=new Map();export const preload=()=>{for(const e of emo().list)if(!pre.has(e.src)){const i=new Image();i.src=emoteSrc(e.src);pre.set(e.src,i);}};
export class Stage{constructor(el){this.el=el;el.classList.add('stage');preload();this.o=[on('emote',m=>this.show(m.e)),on('cfg',k=>k.includes('emotes')&&preload())];}
 stop(){this.o.forEach(f=>f());}
 show(id){const c=emo(),e=c.list.find(x=>x.id===id);if(!e)return;const st=e.style||c.style,n=st==='slam'?1:st==='rain'?Math.max(8,c.many*8):c.many;for(let i=0;i<n;i++)setTimeout(()=>this.one(e,st,c),i*(st==='rain'?70:130));}
 one(e,st,c){if(this.el.childElementCount>48)this.el.firstChild.remove();const W=this.el.clientWidth,H=this.el.clientHeight;if(!W)return;const s=Math.min(W,H)*(st==='slam'?.62:c.size/100)*(st==='rain'?.55+Math.random()*.3:1)*(e.size||1);const im=new Image();im.src=emoteSrc(e.src);im.alt='';im.style.cssText=`height:${s}px;width:${s}px`;this.el.append(im);
  const x=Math.random()*(W-s),r=(Math.random()-.5)*22,T=(x,y,k=1,a=0)=>`translate3d(${x}px,${y}px,0) scale(${k}) rotate(${a}deg)`;let k,t;
  if(st==='float'){k=[{transform:T(x,H,.7,-r),opacity:0},{transform:T(x+20*Math.sign(r),H-s*1.15,1,r),opacity:1,offset:.14},{transform:T(x-24*Math.sign(r),H*.38,1,-r),opacity:1,offset:.72},{transform:T(x,H*.16,.9,r),opacity:0}];t=3600;}
  else if(st==='pop'){const y=Math.random()*(H-s);k=[{transform:T(x,y,0,-r)},{transform:T(x,y,1.18,r),offset:.1},{transform:T(x,y,1,r/2),offset:.17},{transform:T(x,y,1,r/2),opacity:1,offset:.82},{transform:T(x,y,0,0),opacity:0}];t=2200;}
  else if(st==='rain'){k=[{transform:T(x,-s,1,-r*3)},{transform:T(x+r,H+s,1,r*4)}];t=1800+Math.random()*900;}
  else if(st==='dash'){const y=H-s*(1+Math.random()*.4),hop=[];for(let i=0;i<=8;i++)hop.push({transform:T(-s+(W+2*s)*i/8,y-(i%2?s*.28:0),1,i%2?-6:6)});k=hop;t=3000;}
  else{const X=(W-s)/2,Y=(H-s)/2;k=[{transform:T(X,Y,3,-14),opacity:0},{transform:T(X,Y,.92,3),opacity:1,offset:.09},{transform:T(X,Y,1,0),offset:.14},{transform:T(X,Y,1.02,0),opacity:1,offset:.8},{transform:T(X,Y,.6,8),opacity:0}];t=2100;}
  const a=im.animate(k,{duration:t,easing:st==='rain'?'linear':'ease-in-out',fill:'both'});a.onfinish=()=>im.remove();}}
