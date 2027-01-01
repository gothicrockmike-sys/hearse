// One small player that works the same for a video file and for YouTube, and the part that keeps it in step with the timer.
import {state,now,cfg,on} from './core.js';
let yt;const ytApi=()=>yt??=new Promise((r,j)=>{window.onYouTubeIframeAPIReady=()=>r(window.YT);const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{yt=null;j(new Error('YouTube could not be reached.'));};document.head.append(s);});
export const ytId=u=>{const m=String(u).match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|live|shorts)\/)([\w-]{11})/)||String(u).trim().match(/^([\w-]{11})$/);return m?.[1]||null;};
export class Player extends EventTarget{
 constructor(host,{controls=false,muted=true}={}){super();this.host=host;this.controls=controls;this.muted=muted;this.kind=null;this.ready=false;}
 fire(e,d){this.dispatchEvent(new CustomEvent(e,{detail:d}));}
 clear(){this.ready=false;try{this.y?.destroy?.();}catch{}this.y=null;if(this.v){this.v.removeAttribute('src');this.v.load();}this.v=null;this.host.textContent='';this.src=null;clearInterval(this.poll);}
 async open(src){if(!src){this.clear();return;}const key=src.yt||src.id;if(this.key===key&&(this.v||this.y))return;this.clear();this.key=key;this.src=src;
  if(src.yt){this.kind='yt';const d=document.createElement('div');this.host.append(d);const YT=await ytApi();if(this.key!==key)return;await new Promise((r,j)=>{this.y=new YT.Player(d,{width:'100%',height:'100%',videoId:src.yt,playerVars:{controls:this.controls?1:0,disablekb:1,fs:0,playsinline:1,rel:0,iv_load_policy:3,origin:location.origin},events:{onReady:()=>{this.ready=true;if(this.muted)this.y.mute();this.fire('ready');r();},onStateChange:()=>this.fire('change'),onError:e=>{const t=[101,150,153].includes(e.data)?'The owner of this video has turned off playing it outside YouTube. Download it from YouTube Studio and use the file.':'YouTube could not play this video.';this.fire('fail',t);j(new Error(t));}}});});
  }else{this.kind='file';const v=this.v=document.createElement('video');v.src='/media/'+src.id;v.preload='auto';v.playsInline=true;v.muted=this.muted;v.controls=this.controls;this.host.append(v);for(const e of ['play','pause','seeked','timeupdate'])v.addEventListener(e,()=>this.fire('change'));await new Promise((r,j)=>{v.addEventListener('loadeddata',()=>{this.ready=true;this.fire('ready');r();},{once:true});v.addEventListener('error',()=>{const t='This video did not open. MP4 (H.264) and WebM files work best. OBS can turn an MKV into an MP4 with File, Remux Recordings.';this.fire('fail',t);j(new Error(t));},{once:true});});}}
 get time(){return this.v?this.v.currentTime:this.y?.getCurrentTime?.()||0;}get length(){return this.v?this.v.duration||0:this.y?.getDuration?.()||0;}
 get playing(){return this.v?!this.v.paused:this.y?.getPlayerState?.()===1;}
 seek(t){t=Math.max(0,t);if(this.v){if(Number.isFinite(t))this.v.currentTime=t;}else this.y?.seekTo?.(t,true);}
 play(){this.v?this.v.play().catch(()=>{}):this.y?.playVideo?.();}pause(){this.v?this.v.pause():this.y?.pauseVideo?.();}
 rate(r){if(this.v)this.v.playbackRate=r;else this.y?.setPlaybackRate?.(r);}
 volume(x){this.muted=!x;if(this.v){this.v.muted=!x;this.v.volume=x/100;}else if(this.ready){x?this.y.unMute():this.y.mute();this.y.setVolume(x);}}
}
// Show only part of a video, for a recording of a whole stream where the game is just one corner of it. Amounts are percent cut from each side.
export const cropOf=(v=vid())=>{const c={l:0,r:0,t:0,b:0,...v.crop};return c.l+c.r>95||c.t+c.b>95?{l:0,r:0,t:0,b:0}:c;};
export const shapeOf=(p,c=cropOf())=>{const w=p?.v?.videoWidth||16,h=p?.v?.videoHeight||9;return w*(100-c.l-c.r)/(h*(100-c.t-c.b));};
export function cropTo(host,p){host.style.overflow='hidden';const f=()=>{const e=host.firstElementChild,W=host.clientWidth,H=host.clientHeight;if(!e||!W||!H)return;const c=cropOf(),a=shapeOf(p,c),w=Math.min(W,H*a),h=w/a,fw=w*100/(100-c.l-c.r),fh=h*100/(100-c.t-c.b);e.style.cssText=`position:absolute;object-fit:fill;max-width:none;width:${fw}px;height:${fh}px;left:${(W-w)/2-fw*c.l/100}px;top:${(H-h)/2-fh*c.t/100}px;clip-path:inset(${c.t}% ${c.r}% ${c.b}% ${c.l}%)`;};
 new ResizeObserver(f).observe(host);new MutationObserver(f).observe(host,{childList:true});p.addEventListener('ready',f);on('cfg',k=>k.includes('video')&&f());f();return f;}
export const DEFVID={src:null,start:0,mode:'time',vol:0,big:true,frame:true};
export const vid=()=>({...DEFVID,...cfg.video});
// Where the PB video should be right now, in seconds. hold = the PB had already split here, so wait for you.
export function target(s,t,v){const st=v.start||0;if(s.phase==='NotRunning')return {t:st,go:false};const g=s.segs;if(v.mode==='split'&&s.phase!=='Ended'){const i=s.idx;let mine=0,pb=0;for(let j=i-1;j>=0;j--)if(g[j].s!=null&&g[j].pb!=null){mine=g[j].s;pb=g[j].pb;break;}const end=g[i]?.pb??Infinity,at=pb+(t-mine);return at>=end?{t:st+end/1000,go:false,hold:true}:{t:st+at/1000,go:s.phase==='Running'};}return {t:st+t/1000,go:s.phase==='Running'};}
export class Sync{
 constructor(p){this.p=p;this.busy=0;this.o=[on('state',()=>this.step(true)),on('cfg',k=>k.includes('video')&&this.load())];this.iv=setInterval(()=>this.step(),200);this.load();}
 stop(){clearInterval(this.iv);this.o.forEach(f=>f());this.p.clear();}
 async load(){const v=vid();try{await this.p.open(v.src);this.p.volume(this.mute?0:v.vol);this.step(true);}catch(e){}}
 step(hard){const p=this.p,s=state;if(!p.ready||!s||this.off)return;const v=vid(),g=target(s,now(),v),d=g.t-p.time;this.drift=d;if(!g.go){if(p.playing)p.pause();if(Math.abs(d)>.03&&(hard||performance.now()>this.busy)){p.seek(g.t);this.busy=performance.now()+400;}if(p.v)p.rate(1);return;}
  if(!p.playing)p.play();if(Math.abs(d)>.35){if(performance.now()>this.busy){p.seek(g.t+(p.kind==='yt'?.15:.03));this.busy=performance.now()+900;}if(p.v)p.rate(1);}else if(p.v)p.rate(Math.abs(d)<.012?1:1+Math.max(-.08,Math.min(.08,d*.8)));}
}
