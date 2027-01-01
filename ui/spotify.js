// What Spotify is playing, sent here by the Paceline extension that runs inside Spotify through Spicetify.
import {cfg,on,look} from './core.js';
import {esc} from './art.js';
import {paint} from './break.js';
export let music=null;let at=0;const subs=new Set();
on('music',m=>{music=m.v;at=performance.now();subs.forEach(f=>f());});on('cfg',k=>(k.includes('spot')||k.includes('look'))&&subs.forEach(f=>f()));on('link',v=>{if(!v){music=null;subs.forEach(f=>f());}});
export const DEFSPOT={style:'card',hide:true,bar:true};export const spot=()=>({...DEFSPOT,...cfg.spot});
export const STYLES={card:'Card',vinyl:'Record',cassette:'Cassette'};
export const place=()=>!music?0:Math.min(music.dur||0,(music.pos||0)+(music.playing?performance.now()-at:0));
const mmss=x=>{const s=Math.floor(x/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const art=m=>m.cover?`<img src="${esc(m.cover)}" alt="" onerror="this.remove()">`:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 2 21 5V9L12 6.7V17.5C12 23 2.5 23 2.5 18.5 2.5 15 6.5 14 9 15.5Z"/></svg>';
const reel='<svg class="reel2" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#fff"/><path d="M12 2V8M12 16V22M2 12H8M16 12H22M5 5 9.2 9.2M14.8 14.8 19 19M19 5 14.8 9.2M9.2 14.8 5 19" stroke="#12151b" stroke-width="2.6"/><circle cx="12" cy="12" r="4.5" fill="#12151b"/></svg>';
const LOOKS={
 card:m=>`<div class="nart">${art(m)}</div><div class="ntx"><b>${esc(m.title)}</b><span>${esc(m.artist)}</span><div class="nbar"><i></i></div><small></small></div><div class="neq"><i></i><i></i><i></i><i></i></div>`,
 vinyl:m=>`<div class="nrec"><div class="nlab">${art(m)}</div></div><div class="ntx"><b>${esc(m.title)}</b><span>${esc(m.artist)}</span><div class="nbar"><i></i></div><small></small></div>`,
 cassette:m=>`<div class="ntape"><div class="nlbl"><b>${esc(m.title)}</b><span>${esc(m.artist)}</span></div><div class="nwin">${reel}<div class="nbar"><i></i></div>${reel}</div><small></small></div>`,
 row:m=>`<div class="nart">${art(m)}</div><div class="ntx"><b>${esc(m.title)}</b><span>${esc(m.artist)}</span></div>`};
export class NowPlaying{
 constructor(host,{row=false,demo=null}={}){this.host=host;this.row=row;this.demo=demo;this.el=document.createElement('div');host.append(this.el);this.f=()=>this.draw();subs.add(this.f);this.iv=setInterval(()=>this.step(),500);this.draw();}
 stop(){subs.delete(this.f);clearInterval(this.iv);this.el.remove();}
 draw(){const c=spot(),m=music||this.demo,e=this.el,st=this.row?'row':LOOKS[c.style]?c.style:'card';paint(e);const show=m&&(m.playing||!c.hide||this.demo||this.row);const key=show?[st,m.title,m.artist,m.cover].join('|'):'';if(key!==this.key){this.key=key;e.innerHTML=show?LOOKS[st](m):this.row?'<div class="ntx"><span>Nothing playing</span></div>':'';}e.className=`np np-${st} ${m?.playing?'going':''} ${look().move?'':'calm'} ${c.bar?'':'nobar'}`;e.dataset.border=look().border;e.style.display=show||this.row?'':'none';this.step();}
 step(){const m=music||this.demo;if(!m||this.row)return;const p=music?place():m.pos,i=this.el.querySelector('.nbar i'),t=this.el.querySelector('small');if(i)i.style.width=(m.dur?p/m.dur*100:0).toFixed(1)+'%';if(t){const x=m.dur?`${mmss(p)} / ${mmss(m.dur)}`:'';if(t.textContent!==x)t.textContent=x;}}
}
