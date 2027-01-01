// Your overlay: one page for the whole stream picture, arranged by hand in the app instead of one browser source for each thing.
import {state,cfg,on,save,look,fmt,FONTS,fullCat,pbTime,pbHidden} from './core.js';
export const KINDS={
 timer:{n:'Timer',u:'timer',w:460,h:640,auto:1,o:{frame:['Frame around it',1,'frame=0'],cover:['Show my break over it',1,'cover=0']}},
 panel:{n:'Timer panel',u:'timer?panel=1',w:760,h:540,free:1,o:{video:['PB video inside',0,'video=0'],frame:['Frame around it',1,'frame=0'],cover:['Show my break over it',1,'cover=0']}},
 bar:{n:'Timer bar',u:'timer?bar=1',w:620,h:130,o:{cover:['Show my break over it',1,'cover=0']}},
 counter:{n:'Run counter',u:'counter.html',w:478,h:192,o:{show:['Show',[['','What the Stream page says'],['stars','Star counter'],['trail','Split trail'],['walk','Ghost walk'],['walk2','Runner and flags'],['pace','Pace line'],['turns','Taking turns']],'show='],socials:['Socials between runs',1,'socials=0']}},
 stats:{n:'Run stats',u:'stats.html',w:530,h:200,free:1},
 socials:{n:'Socials',u:'socials',w:420,h:100,o:{music:['The song takes a turn too',0,'','music=1'],frame:['Frame around it',1,'frame=0']}},
 spotify:{n:'Spotify',u:'spotify',w:800,h:200},
 pb:{n:'PB video',u:'pb',w:640,h:360,free:1,o:{sound:['Sound on stream',0,'','sound=1'],frame:['Frame around it',1,'frame=0'],cover:['Show my break over it',1,'cover=0']}},
 break:{n:'Break',u:'break',w:640,h:360,quiet:'Shows only during a break',o:{clear:['No background',0,'','clear=1']}},
 emotes:{n:'Emotes',u:'emotes',w:0,h:0,free:1,quiet:'Shows when an emote pops up'},
 pic:{n:'Picture',w:400,h:400},
 text:{n:'Text',w:0,h:0}};
export const url=(it,edit)=>{const K=KINDS[it.k];let u='/'+K.u;for(const [k,d] of Object.entries(K.o||{})){const v=it.o?.[k]??(Array.isArray(d[1])?'':!!d[1]);if(edit&&k==='sound')continue;const q=Array.isArray(d[1])?(v&&d[2]+encodeURIComponent(v)):v?d[3]:d[2];if(q)u+=(u.includes('?')?'&':'?')+q;}return u;};
export const scenes=()=>{const s=cfg.scenes;return s&&Object.keys(s).length?s:{main:{n:'Main',w:1920,h:1080,items:[]}};};
const words=t=>String(t||'Your text').replace(/\{(\w+)\}/g,(m,k)=>{const s=state,w=cfg.wr;if(!s)return '';const pb=pbHidden()?null:pbTime(s);return {game:s.game,category:fullCat(s),attempts:s.attempts,session:s.session,pb:pb==null?'':fmt(pb,0),wr:w?.time?fmt(w.time,0):'',split:s.segs[s.idx]?.n?.replace(/^-|^\{[^}]*\}\s*/,'')||''}[k]??m;});
export class SceneView{
 constructor(root,id,edit=false){this.root=root;this.id=id;this.edit=edit;this.m=new Map();root.classList.add('scn');this.off=[on('cfg',k=>{if(k.includes('scenes')||k.includes('look'))this.draw();}),on('state',()=>this.texts())];this.ro=new ResizeObserver(()=>this.draw());this.ro.observe(root);this.t=setInterval(()=>this.fit(),400);this.draw();}
 stop(){this.off.forEach(f=>f());this.ro.disconnect();clearInterval(this.t);this.root.textContent='';}
 get scene(){return scenes()[this.id];}
 get k(){const s=this.scene;return s?Math.min(this.root.clientWidth/s.w,this.root.clientHeight/s.h)||0:0;}
 draw(){const s=this.scene;if(!s){for(const e of this.m.values())e.remove();this.m.clear();return;}const k=this.k,seen=new Set();if(!k)return;
  s.items.forEach((it,z)=>{const K=KINDS[it.k];if(!K||(it.hide&&!this.edit))return;seen.add(it.id);let e=this.m.get(it.id);if(!e){e=document.createElement('div');e.className='sit s-'+it.k;e.dataset.id=it.id;if(it.k==='text')e.innerHTML='<span></span>';else if(it.k==='pic')e.innerHTML='<img alt="">';else{e.innerHTML='<iframe allow="autoplay" tabindex="-1" title="'+K.n+'"></iframe>'+(this.edit&&K.quiet?`<b class="quiet">${K.n}<small>${K.quiet}</small></b>`:'');}this.m.set(it.id,e);this.root.append(e);}
   const st=e.style;st.left=it.x*k+'px';st.top=it.y*k+'px';st.zIndex=z+1;st.opacity=it.hide?.22:(it.o?.fade??100)/100;
   if(it.k==='text'){const f=FONTS[it.o?.font||'']||FONTS[look().titleFont]||FONTS.shoulders;st.width=st.height='auto';st.font=`${f[2]} ${(it.size||64)*k}px/1.12 "${f[0]}",sans-serif`;st.color=it.o?.color||look().c.text;st.textAlign=it.o?.align||'left';e.classList.toggle('sh',it.o?.shadow!==false);e._t=it.o?.text;}
   else{st.width=it.w*k+'px';if(!(K.auto&&e._h))st.height=it.h*k+'px';else st.height=e._h+'px';if(it.k==='pic'){const i=e.firstChild;if(i.getAttribute('src')!==it.src)i.src=it.src;}else{const f=e.firstChild,u=url(it,this.edit);if(f.dataset.u!==u){f.dataset.u=u;f.src=u;}}}});
  for(const [id,e] of this.m)if(!seen.has(id)){e.remove();this.m.delete(id);}this.texts();this.fit();this.after?.();}
 texts(){for(const e of this.m.values())if(e.classList.contains('s-text')){const t=words(e._t),x=e.firstChild;if(x.textContent!==t)x.textContent=t;}}
 // The timer is as tall as your layout makes it, so its box follows.
 fit(){for(const e of this.m.values())if(e.classList.contains('s-timer')){let h=0;try{h=e.firstChild.contentDocument?.querySelector('.tw')?.offsetHeight||0;}catch{}if(h>20&&h!==e._h){e._h=h;e.style.height=h+'px';this.after?.();}}}
 box(id){const e=this.m.get(id),k=this.k;return e&&{x:e.offsetLeft/k,y:e.offsetTop/k,w:e.offsetWidth/k,h:e.offsetHeight/k};}
}
