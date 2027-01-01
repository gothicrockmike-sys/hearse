// Sounds for the timer. They play from the Paceline window itself, so they are never doubled by the stream pages.
import {cfg,on,call} from './core.js';
export const KITS={clean:['Clean','crisp clicks and bright chimes'],midnight:['Guitar','clean strings with chorus and echo'],typewriter:['Typewriter','keys, bells and the carriage'],arcade:['Arcade','square waves and big jingles'],musicbox:['Music box','small, bright tines'],drums:['Drum kit','kicks, toms and crashes'],graveyard:['Graveyard','coffin knocks, church bells and an organ']};
export const EVENTS=[['start','Start'],['split','Split'],['behind','Split while behind'],['gold','Gold split'],['undo','Undo split'],['skip','Skip split'],['pause','Pause'],['resume','Resume'],['reset','Reset'],['finish','Finish without a PB'],['pb','New personal best'],['break','A break starts'],['back','The break is over']];
export const DEFSFX={on:true,vol:55,kit:'clean',own:{},off:{}};
export const sfx=()=>({...DEFSFX,...cfg.sfx,own:{...cfg.sfx?.own},off:{...cfg.sfx?.off}});
let ctx,gain,playing;const cache=new Map();
export const srcOf=(ev,c=sfx())=>c.own[ev]?.url||`/s/${ev==='break'||ev==='back'?'common':c.kit}-${ev}.wav`;
const audio=()=>{if(!ctx){ctx=new AudioContext({latencyHint:'interactive'});gain=ctx.createGain();gain.connect(ctx.destination);}if(ctx.state!=='running')ctx.resume();return ctx;};
const load=url=>{let p=cache.get(url);if(!p){p=fetch(url).then(r=>{if(!r.ok)throw new Error('That sound file is missing.');return r.arrayBuffer();}).then(b=>audio().decodeAudioData(b));p.catch(()=>cache.delete(url));cache.set(url,p);}return p;};
// Everything is read ahead of time, so a split is heard the moment it happens.
export const warm=()=>{const c=sfx();if(c.on)for(const [e] of EVENTS)if(!c.off[e])load(srcOf(e,c)).catch(()=>{});};
export async function play(ev,test){const c=sfx();if(!test&&(!c.on||c.off[ev]))return;const b=await load(srcOf(ev,c));const x=audio(),t=x.currentTime;gain.gain.value=(c.vol/100)**1.5*1.2;if(playing){playing.g.gain.setTargetAtTime(0,t,.03);playing.s.stop(t+.2);}const s=x.createBufferSource(),g=x.createGain();s.buffer=b;s.connect(g);g.connect(gain);s.start();playing={s,g};s.onended=()=>{if(playing?.s===s)playing=null;};}
// Which sound belongs to what just happened.
export function soundFor(s,old){if(!old||s.evn===old.evn)return null;const i=s.idx-1,g=s.segs[i];switch(s.ev){
 case 'start':case 'skip':case 'undo':case 'pause':case 'resume':return s.ev;case 'reset':return old.phase==='Ended'||old.phase==='NotRunning'?null:'reset';
 case 'split':return g?.g?'gold':g?.s!=null&&g.c!=null&&g.s>g.c?'behind':'split';
 case 'finish':return g?.s!=null&&(g.pb==null||g.s<g.pb)?'pb':'finish';}return null;}
export function startSfx(){warm();on('cfg',k=>k.includes('sfx')&&warm());on('state',({s,old})=>{const e=soundFor(s,old);if(e)play(e).catch(()=>{});});}
