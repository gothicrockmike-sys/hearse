// Breaks. A drink empties while you rest and is poured full again just before you come back.
// The engine only keeps when the break began and how long it is, so every window and stream page shows the same thing.
import {cfg,state,on,look,FONTS} from './core.js';
import {Drink,DRINKS} from './drinks.js';
import {esc} from './art.js';
export const DEFBRK={drink:'coffee',mins:5,label:'Be right back',cover:true,follow:'run',every:60,autoEnd:true,stay:false,start:0,dur:0,last:0,now:''};
export const brk=()=>({...DEFBRK,...cfg.brk});
export const drinkOf=(c=brk())=>c.drink==='surprise'?(DRINKS[c.now]?c.now:'coffee'):DRINKS[c.drink]?c.drink:'coffee';
export const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600);return (h?h+':'+String(Math.floor(s/60)%60).padStart(2,'0'):Math.floor(s/60))+':'+String(s%60).padStart(2,'0');};
// Where the break is now: how full, how long left, and whether it is being poured.
export function where(t=Date.now()){const c=brk();if(!c.start)return null;const gone=Math.max(0,t-c.start),left=c.dur-gone,fill=Math.min(12000,Math.max(4000,c.dur*.08)),drain=Math.max(1,c.dur-fill);if(left<=0)return {level:1,left:0,over:true};if(gone>=drain)return {level:(gone-drain)/fill,left,pour:true};const sips=Math.max(5,Math.min(24,Math.round(c.dur/20000)));return {level:1-Math.floor(gone/drain*(sips+1))/sips,left};}
export const since=()=>Math.max(brk().last||0,state?.sessionStart||0);
export function resting(t=Date.now()){const c=brk(),s=state;if(!s||c.follow==='full')return 1;if(c.follow==='time')return Math.max(0,1-(t-since())/(Math.max(1,c.every||60)*60000));if(s.phase==='NotRunning')return 1;return s.phase==='Ended'?0:1-Math.max(0,s.idx)/s.segs.length;}
// A drink that looks after itself. It sips when the level drops and pours when it goes back up.
export class Sipper{
 constructor(el,after){this.el=el;this.after=after;el.classList.add('sipper');this.d=new Drink(el,drinkOf());this.o=[on('cfg',k=>(k.includes('brk')||k.includes('look'))&&this.tick()),on('state',()=>this.tick())];this.iv=setInterval(()=>this.tick(),250);this.tick();}
 stop(){clearInterval(this.iv);this.o.forEach(f=>f());}
 tick(){const c=brk(),w=where(),l=w?w.level:resting(),was=this.d.level;this.el.classList.toggle('alive',look().move);this.d.show(drinkOf(c));const pour=!!w?.pour;if(!pour&&was!=null&&l>was+.04&&!w?.over){this.el.classList.add('refill');clearTimeout(this.rt);this.rt=setTimeout(()=>this.el.classList.remove('refill'),1300);}
  this.d.set(l,{pour,sip:was!=null&&!pour&&l<was-.012&&was-l<.6});this.after?.(w,c,l);}
}
export const paint=(el,l=look())=>{for(const [k,x] of Object.entries({bg:l.c.bg,bg2:l.c.bg2,tx:l.c.text,dim:l.c.dim,sep:l.c.sep,ac:l.c.accent,gold:l.c.gold,bf:`"${(FONTS[l.titleFont]||FONTS.condensed)[0]}"`,bw:(FONTS[l.titleFont]||FONTS.condensed)[2]}))el.style.setProperty('--'+k,x);};
// The whole break screen, sized from whatever box it is put in.
export class BreakCard{
 constructor(host){this.host=host;const e=this.el=document.createElement('div');e.className='bcard';e.innerHTML='<div class="bin"><div class="bcup"></div><div class="btx"><div class="blab"></div><div class="btm"></div><div class="bsub"></div></div></div>';host.append(e);const $=s=>e.querySelector(s);
  this.s=new Sipper($('.bcup'),(w,c,l)=>{paint(e);const n=DRINKS[drinkOf(c)].n,put=(s,t)=>{const x=$(s);if(x.textContent!==t)x.textContent=t;};put('.blab',w?.over?'And we’re back!':c.label);put('.btm',w?clock(w.left):'');put('.bsub',!w?n:w.over?'Freshly poured':w.pour?'Pouring a fresh one':l<=0?'Last drop':n);this.shown?.(w,c);});}
 stop(){this.s.stop();this.el.remove();}
}
// The small one that sits in a timer layout.
export const drinkRow='<div class="drow"><div class="dmug"></div><div class="dtx"><b></b><span></span></div></div>';
export const wireRow=e=>{const [a,b]=e.querySelectorAll('.dtx>*');return new Sipper(e.querySelector('.dmug'),(w,c,l)=>{const n=DRINKS[drinkOf(c)].n;const x=w?(w.over?'And we’re back!':c.label):n,m=Math.ceil((since()+Math.max(1,c.every||60)*60000-Date.now())/60000);const y=w?(w.over?'Freshly poured':clock(w.left)):c.follow==='time'?(m>0?`Break in ${m} min`:'Time for a break'):c.follow==='run'?(state.phase==='NotRunning'?'Full and ready':state.phase==='Ended'?'All gone':'A sip every split'):'';if(a.textContent!==x)a.textContent=x;if(b.textContent!==y)b.textContent=y;});};
