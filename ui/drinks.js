import {MORE} from './more.js';
// The bar. Every drink is a see-through vessel with real liquid inside, so it can empty, get sipped and be poured full again.
const O='#12151b';
const L=(d,w=3,c=O,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`,F=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,C=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
// in = the inside of the vessel, top and bot = where a full and an empty drink sit, back and front = drawn behind and over the liquid
const V={
 mug:{in:'M22 42H82V124C82 131 77 136 70 136H34C27 136 22 131 22 124Z',top:52,bot:138,back:L('M82 58C112 54 112 112 82 108',13)+L('M82 58C112 54 112 112 82 108',6,'#e9e4f2')},
 pint:{in:'M22 34H84V126C84 132 80 136 74 136H32C26 136 22 132 22 126Z',top:46,bot:138,back:L('M84 52C114 50 114 114 84 112',14)+L('M84 52C114 50 114 114 84 112',7,'#dfe9f2'),front:L('M38 52V122M53 52V122M68 52V122',2,'#fff','opacity=".22"')},
 glass:{in:'M26 34H94L86 130C86 134 83 136 79 136H41C37 136 34 134 34 130Z',top:46,bot:138},
 tall:{in:'M30 40H90L80 132C80 135 78 137 75 137H45C42 137 40 135 40 132Z',top:52,bot:139,front:F('M26 34H94V42H26Z','#f3eefb')},
 dome:{in:'M30 50H90L81 132C81 135 79 137 76 137H44C41 137 39 135 39 132Z',top:60,bot:139,back:F('M32 48C32 18 88 18 88 48Z','#ffffff30'),front:F('M27 45H93V53H27Z','#f3eefb')},
 bottle:{in:'M50 22H70V46C70 56 86 62 86 78V130C86 134 83 137 79 137H41C37 137 34 134 34 130V78C34 62 50 56 50 46Z',top:40,bot:139,back:F('M47 9H73V21H47Z','#d9dde6')+L('M53 10V20M60 10V20M67 10V20',2)},
 can:{in:'M36 34H84V122H36Z',top:38,bot:124,shell:1},
 teacup:{in:'M20 62H88C88 96 80 122 64 128H44C28 122 20 96 20 62Z',top:70,bot:130,back:L('M86 74C110 68 108 104 80 104',12)+L('M86 74C110 68 108 104 80 104',5.5,'#f6eefb'),front:F('M12 130H96C94 139 84 141 54 141S14 139 12 130Z','#f6eefb')},
 goblet:{in:'M28 24H92C94 58 84 80 60 80S26 58 28 24Z',top:34,bot:82,back:F('M55 78H65V122C65 128 80 130 86 137H34C40 130 55 128 55 122Z','#b9a7cf')+C(60,96,7,'#e84a65')},
 flask:{in:'M50 26H70V62L96 118C100 128 95 137 85 137H35C25 137 20 128 24 118L50 62Z',top:58,bot:139,back:F('M45 14H75V26H45Z','#b98a5e')},
 box:{in:'M34 58H86V122H34Z',top:62,bot:124,shell:2},
};
// Things that float ride on the surface; things that sink stay at the bottom.
const ice=(x,y,r)=>`<rect x="${x}" y="${y}" width="17" height="17" rx="3.5" transform="rotate(${r} ${x+8} ${y+8})" fill="#ffffffb0" stroke="#fff" stroke-width="1.6"/>`;
const ICE=ice(36,3,-14)+ice(58,6,18)+ice(47,20,40)+ice(68,22,-8);
const straw=(c,x=66)=>L(`M${x} 126 ${x+16} 10 ${x+30} 4`,8)+L(`M${x} 126 ${x+16} 10 ${x+30} 4`,4,c);
const steam=L('M38 32C30 22 46 18 38 6M54 32C46 22 62 18 54 6M70 32C62 22 78 18 70 6',3.4,'#ffffff','class="steam3" opacity=".75"');
const bub=(n,c='#ffffffa0')=>Array.from({length:n},(_,i)=>C(32+(i*37%58),92,1.4+i%3*.9,c,`stroke="none" class="fizz" style="animation-delay:${-i*.37}s;animation-duration:${1.7+i%4*.45}s"`)).join('');
const D=(n,v,c,o={})=>({n,v,c,...o});
export const DRINKS={
 coffee:D('Coffee','mug','#6b3f22',{foam:'#c99a6b',up:steam}),
 iced:D('Iced coffee','tall','#8a5a34',{float:ICE,mid:straw('#e84a65')}),
 cocoa:D('Hot chocolate','mug','#5a2f1f',{foam:'#8a5238',up:steam,float:[[32,-3,8],[50,-5,-10],[64,-2,14]].map(([x,y,r])=>`<rect x="${x}" y="${y}" width="13" height="10" rx="4" transform="rotate(${r} ${x} ${y})" fill="#fff" stroke="${O}" stroke-width="1.5"/>`).join('')}),
 tea:D('Tea','teacup','#c2752e',{up:`<g transform="translate(0 26)">${steam}</g>`,over:L('M34 60C34 74 26 78 26 92',1.8)+F('M19 92H33V108H19Z','#7ddc95','stroke-width="2"')+F('M26 96C30 98 29 103 26 104 23 103 22 98 26 96Z','#fff','stroke="none"')}),
 matcha:D('Matcha','teacup','#7fae4a',{foam:'#b5d67c',up:`<g transform="translate(0 26)">${steam}</g>`}),
 water:D('Water','glass','#7cc6e8',{float:ICE}),
 lemonwater:D('Lemon water','glass','#d8ecb4',{float:ice(40,4,-12)+ice(60,20,16),over:`<g transform="translate(88 32) rotate(16)">${C(0,0,15,'#ffe14d')}${C(0,0,11,'#fff6b8','stroke="none"')}${L('M0-10V10M-9-5 9 5M-9 5 9-5',2,'#ffd21f')}</g>`}),
 cola:D('Cola','glass','#3d1a12',{float:ICE,foam:'#c58d62',fizz:12,mid:straw('#ff5a4d')}),
 lemonlime:D('Lemon lime soda','bottle','#c9ef7d',{fizz:12,tag:['#2f9a56','#ffe14d']}),
 orange:D('Orange soda','bottle','#ff8f2b',{fizz:12,tag:['#c94a12','#ffd95c']}),
 grape:D('Grape soda','bottle','#7a3fb8',{fizz:12,tag:['#3d1a6b','#e6b8ff']}),
 rootbeer:D('Root beer float','pint','#4a2413',{foam:'#fff3dd',thick:1,fizz:8,float:`<g>${C(40,-2,12,'#fff8ea')}${C(60,-4,13,'#fff8ea')}</g>`,mid:straw('#ffc83d',60)}),
 energy:D('Energy drink','can','#6dff8a',{fizz:9,shell:['#1b1b26','#6dff8a']}),
 boba:D('Boba milk tea','dome','#c89a72',{sink:[[46,130],[56,133],[66,131],[75,129],[51,122],[61,123],[71,121],[56,113],[66,113]].map(p=>C(p[0],p[1],5,'#2b1620','stroke-width="1"')).join(''),mid:straw('#b79bff',60)}),
 shake:D('Strawberry shake','tall','#ff9fbd',{foam:'#ffe3ec',mid:straw('#fff',62),over:F('M32 34C28 22 42 20 44 14 50 4 66 6 70 14 80 14 92 22 88 34Z','#fff7f0')+L('M60 6C62-1 68-2 72-4',2.4)+C(58,8,6.5,'#e0263a')}),
 slush:D('Blue slushie','dome','#3f9ff0',{foam:'#a5d8ff',grain:1,mid:straw('#ff5a4d')}),
 juice:D('Juice box','box','#ffb02e',{shell:['#e84a65','#ffd95c'],mid:''}),
 milk:D('Milk','glass','#f8f4ea',{foam:'#ffffff'}),
 potion:D('Health potion','flask','#7dff9a',{fizz:12,foam:'#c8ffd4'}),
 punch:D('Victory punch','goblet','#ff6a3d',{foam:'#ffb08a',fizz:8}),
};
const SHELL={can:c=>F('M32 22H88L94 32V126L88 136H32L26 126V32Z',c[0])+F('M32 22H88L91 27H29Z','#c9d0e0')+F('M32 136H88L91 131H29Z','#c9d0e0')+F('M66 40 44 82H57L50 118 78 72H63L72 40Z',c[1],'opacity=".95"')+L('M34 36V122',3,'#ffffff40'),
 box:c=>F('M26 34H94V137H26Z',c[0])+F('M26 34H94V52H26Z',c[1])+L('M70 34V12L84 4',7)+L('M70 34V12L84 4',3.4,'#fff')};
let uid=0;
export function drinkSvg(id){const d=DRINKS[id]||DRINKS.coffee,v=V[d.v],k='dk'+(++uid);const wave=y=>`M-60 ${y}q15-5 30 0t30 0t30 0t30 0t30 0t30 0t30 0V170H-60Z`;
 const liquid=`<g class="lv"><g class="wv">${F(wave(0),d.c,'stroke="none"')}${F(wave(5),'#000','stroke="none" opacity=".12"')}${d.foam?`<path d="M-60 0q15-5 30 0t30 0t30 0t30 0t30 0t30 0t30 0v${d.thick?14:7}q-15 5-30 0t-30 0t-30 0t-30 0t-30 0t-30 0t-30 0Z" fill="${d.foam}" stroke="none"/>`:''}</g>${d.float?`<g class="fl2">${d.float}</g>`:''}${d.grain?Array.from({length:26},(_,i)=>C(30+i*29%62,10+i*17%84,1.8,'#ffffff70','stroke="none"')).join(''):''}${d.fizz?`<g class="fz">${bub(d.fizz)}</g>`:''}</g>`;
 const win=d.shell?{can:'M40 44H80V120H40Z',box:'M36 64H84V126H36Z'}[d.v]:v.in;
 return `<svg class="drk" viewBox="0 -8 120 154" stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><defs><clipPath id="${k}"><path d="${d.shell?(d.v==='can'?'M66 40 44 82H57L50 118 78 72H63L72 40Z':win):v.in}"/></clipPath></defs>
 <g class="pourg"><path class="pour" d="M54-10H66V140H54Z" fill="${d.c}" stroke="none" clip-path="url(#${k})"/><path class="pour" d="M54-12H66V${v.top}H54Z" fill="${d.c}" stroke="none"/></g>
 <g class="cup">${d.up?`<g class="upx">${d.up}</g>`:''}${v.back||''}${d.shell?SHELL[d.v](d.shell):''}${F(d.shell?(d.v==='can'?'M66 40 44 82H57L50 118 78 72H63L72 40Z':win):v.in,d.shell?'#0b0b12':'#ffffff26')}
 <g clip-path="url(#${k})">${liquid}${d.sink||''}</g>${d.mid||''}${d.tag?F('M34 84H86V112H34Z',d.tag[0],'stroke-width="2.2"')+F('M60 88 64 95 72 96 66 101 68 109 60 105 52 109 54 101 48 96 56 95Z',d.tag[1],'stroke="none"'):''}
 ${L(d.shell?(d.v==='can'?'M66 40 44 82H57L50 118 78 72H63L72 40Z':win):v.in,3.4)}${v.front||''}${d.over||''}${d.shell||d.v==='goblet'?'':L(`M${d.v==='bottle'?42:d.v==='flask'?38:d.v==='teacup'?29:d.v==='mug'||d.v==='pint'?31:d.v==='glass'?37:42} ${v.top+(d.v==='bottle'||d.v==='flask'?46:10)}V${v.bot-26}`,4,'#fff','opacity=".5"')}</g></svg>`;}
export class Drink{
 constructor(el,id){this.el=el;this.show(id);}
 show(id){if(this.id===id)return;this.id=id;this.el.innerHTML=drinkSvg(id);this.v=V[(DRINKS[id]||DRINKS.coffee).v];this.lv=this.el.querySelector('.lv');this.cup=this.el.querySelector('.cup');this.last=null;if(this.level!=null){const l=this.level;this.level=null;this.set(l);}}
 // level goes from 1 (full) to 0 (empty)
 set(l,{pour=false,sip=false}={}){l=Math.max(0,Math.min(1,l));if(l!==this.level){this.level=l;this.lv.style.transform=`translateY(${(this.v.top+(1-l)*(this.v.bot-this.v.top)).toFixed(1)}px)`;this.el.classList.toggle('mt',l<.04);}this.el.classList.toggle('pouring',pour);if(sip){this.cup.classList.remove('sip');void this.cup.getBoundingClientRect();this.cup.classList.add('sip');}}
}
Object.assign(DRINKS,MORE.DRINKS);
