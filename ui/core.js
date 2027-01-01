// Shared by the app and the stream pages: the live connection, the clock, time formats and default settings.
export const token=new URLSearchParams(location.search).get('k')||'';
export const bus=new EventTarget();
export const on=(e,f)=>{const g=x=>f(x.detail);bus.addEventListener(e,g);return ()=>bus.removeEventListener(e,g);};
const emit=(e,d)=>bus.dispatchEvent(new CustomEvent(e,{detail:d}));
export let state=null;export let comps={v:{},own:[]};export const cfg={};export const info={devices:[],discord:{},shell:false,port:location.port};
let ws,n=0,wait=1000;const pend=new Map();
let off=0,still=true,frozen=0,ver='';
// The engine owns the time. This page only carries it forward between messages, so the last thing shown is always the engine's own number.
const anchor=(t,s,fresh)=>{const o=t-performance.now();if(fresh||s||still!==s||o>off||off-o>25)off=o;still=s;frozen=t;};
export const now=()=>still?frozen:performance.now()+off;
// The clock you are not timing with: real time beside game time, or the other way round.
let oth=null,othAt=0;const alt=v=>{oth=v??null;othAt=performance.now();};
export const other=()=>oth==null?null:oth+(state?.tm==='igt'&&state.phase==='Running'?performance.now()-othAt:0);
// The same run held against another comparison.
let vsMemo=new Map(),vsFor=null;export const against=(s,name)=>{if(!name||name===s.cmp||!comps.v[name])return s;if(vsFor!==s){vsFor=s;vsMemo.clear();}let r=vsMemo.get(name);if(!r){const l=comps.v[name];vsMemo.set(name,r={...s,cmp:name,segs:s.segs.map((x,i)=>({...x,c:l[i]??null}))});}return r;};on('comps',()=>vsMemo.clear());
export function connect(){ws=new WebSocket(`ws://${location.host}/ws${token?'?k='+token:''}`);
 ws.onopen=()=>{wait=1000;emit('link',true);};
 ws.onclose=()=>{for(const p of pend.values())p[1](new Error('Paceline is not running.'));pend.clear();still=true;emit('link',false);setTimeout(connect,wait);wait=Math.min(wait*1.5,5000);};
 ws.onmessage=e=>{const m=JSON.parse(e.data);switch(m.op){
  case 'r':{const p=pend.get(m.id);pend.delete(m.id);if(p)m.err?p[1](new Error(m.err)):p[0](m.v);break;}
  case 'state':{const old=state;state=m;anchor(m.t,m.phase!=='Running',true);alt(m.other);emit('state',{s:m,old});break;}
  case 'tick':anchor(m.t,m.still);alt(m.o);break;
  case 'comps':comps={v:m.v,own:m.own};emit('comps');break;
  case 'ver':if(ver&&ver!==m.v&&!token)location.reload();ver=m.v;break;
  case 'cfg':Object.assign(cfg,m.v);emit('cfg',Object.keys(m.v));break;
  case 'hello':info.devices=m.devices;info.discord=m.discord;info.shell=m.shell;emit('devices');emit('discord');break;
  case 'devices':info.devices=m.v;emit('devices');break;
  case 'discord':info.discord={status:m.status,hook:m.hook,name:m.name,watch:m.watch};emit('discord');break;
  default:emit(m.op,m);}};}
export const call=(op,a={})=>new Promise((r,j)=>{if(!ws||ws.readyState!==1)return j(new Error('Paceline is not running.'));const id=++n;pend.set(id,[r,j]);ws.send(JSON.stringify({id,op,a}));});
// The files in Paceline/stream hold these pages in a frame, and show the frame only while it says Paceline is connected.
if(parent!==window){const beat=()=>parent.postMessage({paceline:!!ws&&ws.readyState===1&&!!state},'*');setInterval(beat,1000);on('state',beat);on('link',beat);}
const timers={};
export function save(k,v,soon=0){if(k==='look'&&v){v={...v};delete v.cats;delete v.hw;}cfg[k]=v;emit('cfg',[k]);clearTimeout(timers[k]);timers[k]=setTimeout(()=>call('set',{k,v}).catch(e=>emit('notice',{text:e.message})),soon);}

// ---- times ----
export function fmt(ms,dec=2,o={}){if(ms==null)return o.none??'—';const neg=ms<0,u=[1000,100,10,1][dec];let x=Math.floor(Math.abs(ms)/u+1e-6);const f=dec?x%10**dec:0;x=Math.floor(x/10**dec);const h=Math.floor(x/3600),m=Math.floor(x/60)%60,s=x%60;const p=v=>String(v).padStart(2,'0');return (neg?'−':o.plus?'+':'')+(h?h+':'+p(m)+':'+p(s):m||!o.short?m+':'+p(s):String(s))+(dec?'.'+String(f).padStart(dec,'0'):'');}
export const delta=(ms,dec=1)=>ms==null?'':fmt(ms,Math.abs(ms)>=60000?0:dec,{plus:true,short:true});
export function parse(s){s=String(s).trim().replace('−','-');if(!s||s==='—')return null;const neg=s[0]==='-';const p=s.replace(/^[-+]/,'').split(':').map(Number);if(p.some(isNaN)||p.length>3)return undefined;let v=0;for(const x of p)v=v*60+x;return Math.round(v*1e7)/1e4*(neg?-1:1);}

// ---- figures worked out from the state ----
export function figures(s,t){const g=s.segs,i=s.idx,run=s.phase==='Running'||s.phase==='Paused';const f={};
 const prevS=k=>{for(let j=k-1;j>=0;j--)if(g[j].s!=null)return g[j].s;return 0;};
 f.segStart=run?prevS(i):0;f.d=g.map((x,k)=>x.s!=null&&x.c!=null?x.s-x.c:null);
 f.last=null;for(let k=Math.min(i,g.length)-1;k>=0;k--)if(f.d[k]!=null){f.last=f.d[k];break;}
 const seg=(k,key)=>{if(k<0||g[k]?.[key]==null)return null;if(!k)return g[k][key];return g[k-1][key]==null?null:g[k][key]-g[k-1][key];};f.seg=seg;
 f.live=null;if(run&&i>=0&&i<g.length&&g[i].c!=null){const d=t-g[i].c,cs=seg(i,'c'),sd=cs==null?null:(t-f.segStart)-cs;const slow=g[i].best!=null&&(i===0||g[i-1].s!=null)&&t-f.segStart>g[i].best;if(d>0||(slow&&sd!=null&&d>(f.last??-1e15)))f.live=d;}
 f.prev=null;const k=i-1;if(k>=0&&g[k]?.s!=null&&(k===0||g[k-1].s!=null)){const c=seg(k,'c');if(c!=null)f.prev=g[k].s-(k?g[k-1].s:0)-c;}
 f.prevGold=k>=0&&g[k]?.g;
 const e=g.at(-1)?.bs;f.bpt=s.phase==='Ended'?g.at(-1).s:!run||e==null?s.sob:(()=>{let b=e;if(i>0&&g[i-1].bs!=null)b=prevS(i)+(e-g[i-1].bs);if(g[i]?.best!=null&&t-f.segStart>g[i].best)b+=t-f.segStart-g[i].best;return b;})();
 const c=run?seg(i,'c'):null;f.pts=c!=null&&g[i].best!=null?Math.max(0,c-g[i].best):null;return f;}
// ahead/behind colour names: gaining or losing on top of being ahead or behind
export const tone=(d,was)=>d==null?'':d<0?(was!=null&&d>was?'al':'ag'):(was!=null&&d<was?'bg':'bl');

// ---- looks ----
export const THEMES={
 Standard:{bg:'#1b1f27',bg2:'#101318',text:'#ffffff',dim:'#b6bfcd',accent:'#3b8cff',sep:'#8fb4e8',row:'#1f4f9e',row2:'#173a73',line:'#5b9bff',gold:'#ffc83d',ahead:'#5fe08a',behind:'#ff6b70'},
 Crimson:{bg:'#2a070d',bg2:'#0d0406',text:'#fff6ec',dim:'#d6c4b8',accent:'#e0263a',sep:'#e8cdb4',row:'#6b1220',row2:'#350810',line:'#ffffff',gold:'#ffc83d',ahead:'#7ddc95',behind:'#ff8a80'},
 Mono:{bg:'#101012',bg2:'#050506',text:'#f4f2ee',dim:'#a9a6a0',accent:'#f4f2ee',sep:'#f4f2ee',row:'#2d2d31',row2:'#1a1a1d',line:'#f4f2ee',gold:'#f1c550',ahead:'#8fdca2',behind:'#f58585'},
 'Blue Hour':{bg:'#0d1c33',bg2:'#060d1a',text:'#eef5ff',dim:'#a9bdd8',accent:'#7cc6e8',sep:'#a8d3ee',row:'#1d4468',row2:'#102a45',line:'#7cc6e8',gold:'#ffd35c',ahead:'#6fe3b0',behind:'#ff8f92'},
 Lime:{bg:'#0f2119',bg2:'#07100c',text:'#f1f7ea',dim:'#b2c4b0',accent:'#b6d943',sep:'#b6d943',row:'#2a5236',row2:'#173021',line:'#d8f06a',gold:'#ffcf4a',ahead:'#79e0c0',behind:'#ff8d7a'},
 Paper:{bg:'#ece5d8',bg2:'#ddd3c1',text:'#1c1518',dim:'#5f5257',accent:'#a3182b',sep:'#1c1518',row:'#c9bca6',row2:'#d9cdb9',line:'#a3182b',gold:'#94620a',ahead:'#16693a',behind:'#a3182b'},
 Redline:{bg:'#0e0b0b',bg2:'#030202',text:'#f8eee4',dim:'#bfb0a5',accent:'#d3131f',sep:'#e9dbcd',row:'#8c0f18',row2:'#3a070b',line:'#e9dbcd',gold:'#ffc83d',ahead:'#8bdc98',behind:'#ff7d74'},
 Nightshade:{bg:'#1d1130',bg2:'#130a22',text:'#ffffff',dim:'#c8bfd2',accent:'#e84a65',sep:'#f9a8c4',row:'#4a1d6b',row2:'#2a0e44',line:'#f43f7f',gold:'#ffc83d',ahead:'#5fe08a',behind:'#ff6b70'},
 // made for a job
 'High Contrast':{bg:'#000000',bg2:'#000000',text:'#ffffff',dim:'#d9d9d9',accent:'#ffe600',sep:'#ffffff',row:'#00307a',row2:'#00307a',line:'#ffe600',gold:'#ffe600',ahead:'#4dff7c',behind:'#ff8080'},
 'Color Blind Safe':{bg:'#12151f',bg2:'#090b12',text:'#ffffff',dim:'#bcc4d6',accent:'#56b4e9',sep:'#9fd2f2',row:'#22395c',row2:'#16263f',line:'#56b4e9',gold:'#f0e442',ahead:'#56b4e9',behind:'#ff9a3d'},
 'Late Night':{bg:'#171009',bg2:'#0c0804',text:'#f3d9b1',dim:'#b89a74',accent:'#d9822b',sep:'#c98d4e',row:'#3d2811',row2:'#281a0a',line:'#d9822b',gold:'#ffc04d',ahead:'#a9c46c',behind:'#ee8a5e'},
 Daylight:{bg:'#ffffff',bg2:'#eef1f6',text:'#14171f',dim:'#525a6b',accent:'#1f5fd0',sep:'#27324a',row:'#dce8ff',row2:'#e9f0ff',line:'#1f5fd0',gold:'#8a5a00',ahead:'#0f7038',behind:'#b81f33'},
 // made for a mood
 Espresso:{bg:'#2b1a12',bg2:'#150c07',text:'#fbeedd',dim:'#cdb49c',accent:'#e0a15c',sep:'#e8c9a0',row:'#5a3822',row2:'#382214',line:'#e8c9a0',gold:'#ffd15c',ahead:'#93d68b',behind:'#ff8f7a'},
 Ember:{bg:'#1a0505',bg2:'#050101',text:'#ffece6',dim:'#cfa39a',accent:'#ff3b2f',sep:'#ff6a4d',row:'#5c0f0c',row2:'#300706',line:'#ff6a4d',gold:'#ffc44d',ahead:'#86dba0',behind:'#ff8d85'},
 'Castle Grounds':{bg:'#12316b',bg2:'#081a3d',text:'#ffffff',dim:'#b9cdf0',accent:'#ff5a4d',sep:'#ffd23d',row:'#1c4c97',row2:'#143a75',line:'#ffd23d',gold:'#ffd23d',ahead:'#7ff09a',behind:'#ffb3ae'},
 'Neon Arcade':{bg:'#0a0618',bg2:'#04020c',text:'#f4f0ff',dim:'#b3a9d6',accent:'#ff3fb4',sep:'#35e8ff',row:'#3a1670',row2:'#220c45',line:'#ff3fb4',gold:'#ffe14d',ahead:'#4dffb0',behind:'#ff7da0'},
 Wisteria:{bg:'#2c2546',bg2:'#1a1530',text:'#fbf7ff',dim:'#c6bbe4',accent:'#b79bff',sep:'#d3c0ff',row:'#493b7d',row2:'#362c60',line:'#d3c0ff',gold:'#ffd76a',ahead:'#8fe6b4',behind:'#ff9bb0'},
 Forest:{bg:'#1d2621',bg2:'#0f1512',text:'#eef5ea',dim:'#adbfae',accent:'#8fbf6a',sep:'#a9c9a0',row:'#324738',row2:'#233429',line:'#a9c9a0',gold:'#f2cc5a',ahead:'#8be39a',behind:'#ff9580'},
 Frost:{bg:'#1b2531',bg2:'#0d131a',text:'#f2f8ff',dim:'#afc0d2',accent:'#8fd0ff',sep:'#d6e8f7',row:'#2d465f',row2:'#1f3244',line:'#d6e8f7',gold:'#ffd977',ahead:'#84e0b8',behind:'#ff9d9d'},
 Blush:{bg:'#f4e6e4',bg2:'#ecdad8',text:'#2a1218',dim:'#6b4a50',accent:'#b0264a',sep:'#8f2543',row:'#e9cfd0',row2:'#efdadb',line:'#b0264a',gold:'#754700',ahead:'#0f5a32',behind:'#9c1029'},
 'Cherry Cola':{bg:'#2a0c10',bg2:'#120406',text:'#fff3ee',dim:'#d8b3ab',accent:'#ff4d5e',sep:'#ff9a8a',row:'#5e1a22',row2:'#3a1016',line:'#ff9a8a',gold:'#ffcf5a',ahead:'#8be0a0',behind:'#ffa39a'},
 'Lemon Lime':{bg:'#13301c',bg2:'#08170d',text:'#f8ffe8',dim:'#b8d1ae',accent:'#e8f04a',sep:'#c6ee5c',row:'#225232',row2:'#183a24',line:'#e8f04a',gold:'#ffe04a',ahead:'#7ff0b8',behind:'#ffa08a'},
 'Boba Shop':{bg:'#f3e3d3',bg2:'#e9d3bf',text:'#2b1913',dim:'#6b4a3a',accent:'#8a4fb0',sep:'#5a3a86',row:'#dcc4ee',row2:'#e6d4ec',line:'#8a4fb0',gold:'#7a4600',ahead:'#0f5a32',behind:'#9c1029'},
 'Record Store':{bg:'#1c1c1f',bg2:'#0c0c0e',text:'#f6f1e6',dim:'#b8b0a2',accent:'#f0852f',sep:'#f2b34a',row:'#443019',row2:'#2b2013',line:'#f2b34a',gold:'#ffd65a',ahead:'#8fdc9c',behind:'#ff9484'},
 Amber:{bg:'#241306',bg2:'#0f0702',text:'#ffeccb',dim:'#d0ab7c',accent:'#ff9d2e',sep:'#ffc36b',row:'#532c0c',row2:'#351c08',line:'#ffc36b',gold:'#ffd447',ahead:'#a6d980',behind:'#ff9f7d'},
 'Midnight Dive':{bg:'#062a38',bg2:'#02121a',text:'#ebfbff',dim:'#a0c6d2',accent:'#25d0e0',sep:'#6fe3ea',row:'#0d4c60',row2:'#093645',line:'#6fe3ea',gold:'#ffd866',ahead:'#74f0b0',behind:'#ffa1a1'}};
// Said under the name on the Look page, for the ones made for a job.
export const THEMENOTE={'High Contrast':'easy to read on a small stream','Color Blind Safe':'blue ahead, orange behind','Late Night':'dim, low blue light',Daylight:'for bright rooms',Paper:'light, easy on the eyes',Standard:'the LiveSplit blue',Redline:'black and red'};
export const FONTS={condensed:['Barlow Condensed',.51,700],shoulders:['Big Shoulders Display',.55,800],tech:['Chakra Petch',.64,700],pixel:['VT323',.42,400],typewriter:['Special Elite',.6,400],strike:['Protest Strike',.6,400],mono:['JetBrains Mono',.6,700],gothic:['Grenze Gotisch',.52,700],pirate:['Pirata One',.5,400],marker:['Permanent Marker',.62,400]};
export const FONTNAMES={condensed:'Condensed',shoulders:'Tall poster',tech:'Tech',pixel:'Pixel',typewriter:'Typewriter',strike:'Heavy strike',mono:'Mono',gothic:'Gothic',pirate:'Blackletter',marker:'Marker'};
export const DEFLOOK={theme:'Standard',c:THEMES.Standard,timeFont:'shoulders',textFont:'Barlow',titleFont:'condensed',corner:'none',back:'none',mark:'arrow',border:'line',round:0,alpha:100,move:true,flash:true,fx:true,badge:{console:true,region:true,labels:true},pics:{},
 parts:[{t:'title'},{t:'sep',s:'plain'},{t:'splits',rows:8,last:true,icons:true,dec:0,ddec:1},{t:'sep',s:'plain'},{t:'timer',dec:2,size:100,seg:false},{t:'prev'}]};
// Yours, whatever layout is open: category icons, what each game was played on, and your controllers.
export const look=()=>({...DEFLOOK,...cfg.look,cats:cfg.cats||cfg.look?.cats||{},hw:cfg.hw||cfg.look?.hw||{},c:{...THEMES.Standard,...cfg.look?.c},badge:{...DEFLOOK.badge,...cfg.look?.badge}});
// ---- subcategories, such as 16 Star under Mario-Cam RTA ----
export const subs=s=>(s?.vars||[]).map(x=>x[1]).filter(v=>v&&!String(s.cat||'').toLowerCase().includes(String(v).toLowerCase()));
export const fullCat=s=>[s.cat,...subs(s)].filter(Boolean).join(', ');
export const runKey=s=>[s.game,s.cat,...subs(s)].join('|');
export const readTime=v=>{const m=/^(?:(\d+):)?(?:(\d+):)?(\d+(?:\.\d+)?)$/.exec(String(v).trim());if(!m)return null;const [h,n]=m[2]!=null?[+m[1],+m[2]]:[0,+(m[1]||0)];return Math.round((h*3600+n*60+ +m[3])*1000)||null;};
// What the Current splits part is called. A derust PB is your best since coming back, kept apart from your real one.
export const curName=p=>p.label||(p.as==='derust'?'Derust PB':'Current splits');
// Your personal best: the time you typed in, the world record when it is yours, or the best of these splits, whichever is fastest.
export const pbTime=s=>{const mine=cfg.pbs?.[runKey(s)],own=s.segs.at(-1)?.pb,pb=mine&&own!=null?Math.min(mine,own):mine||own,w=cfg.wr,me=Object.values(cfg.links?.names||{}).map(x=>String(x).replace(/^@/,'').toLowerCase()).filter(Boolean);return pb==null?null:w?.time&&w.time<pb&&me.includes((w.who||'').toLowerCase())?w.time:pb;};
// The Personal best part can be kept off the stream. The other stream pages that show the time then leave it out too.
export const pbHidden=()=>look().parts.some(p=>p.t==='pb'&&p.mine);
