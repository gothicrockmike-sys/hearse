// ---- your controller: what it is and what is inside it, shown beside the console on the timer ----
import {esc} from './art.js';
const ICON={ctl:'<path d="M3 7C5 5 8 5.4 9.5 6.4h5C16 5.4 19 5 21 7c2.4 3 3 9 1.6 11.6-1 1.8-3 1.2-4-.6l-1.4-2.8h-2.4L13.6 21c-.4 1.6-2.8 1.6-3.2 0L9.2 15.2H6.8L5.4 18c-1 1.8-3 2.4-4 .6C0 16 .6 10 3 7Z"/>',
 stick:'<path fill-rule="evenodd" d="M8 1.5h8L22.5 8v8L16 22.5H8L1.5 16V8ZM9 4.2 4.2 9v6L9 19.8h6l4.8-4.8V9L15 4.2Z"/><circle cx="12" cy="12" r="4.8"/>',
 gate:'<path fill-rule="evenodd" d="M4 1h16a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3V4a3 3 0 0 1 3-3ZM9 5 5 9v6l4 4h6l4-4V9l-4-4Z"/>',
 pcb:'<path fill-rule="evenodd" d="M7 1h2v3h2V1h2v3h2V1h2v3h1a2 2 0 0 1 2 2v1h3v2h-3v2h3v2h-3v2h3v2h-3v1a2 2 0 0 1-2 2h-1v3h-2v-3h-2v3h-2v-3H9v3H7v-3H6a2 2 0 0 1-2-2v-1H1v-2h3v-2H1v-2h3V9H1V7h3V6a2 2 0 0 1 2-2h1ZM8 8v8h8V8Z"/>',
 bowl:'<path d="M12 1a3 3 0 0 1 3 3c0 1.2-.8 2.2-1.9 2.700V9h-2.200V6.700A3 3 0 0 1 12 1ZM1 10h22v2.600H1ZM2.6 14h18.800C21 19 17 22.5 12 22.500S3 19 2.6 14Z"/>',
 gears:'<path fill-rule="evenodd" d="M10 1h4l.6 3 1.7.7 2.5-1.7 2.8 2.8-1.7 2.5.7 1.7 3 .6v4l-3 .6-.7 1.7 1.7 2.5-2.8 2.8-2.5-1.7-1.7.7-.6 3h-4l-.6-3-1.7-.7-2.5 1.7-2.8-2.8 1.7-2.5-.7-1.7-3-.6v-4l3-.6.7-1.7-1.7-2.5 2.8-2.8 2.5 1.7 1.7-.7ZM12 8.200a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.600Z"/>',
 springs:'<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M5 2h14M5 22h14M6 5.500l12 3-12 3.5 12 3.5-12 3"/>',
 lube:'<path d="M12 1c4 6 7.2 9.4 7.2 14A7.2 7.2 0 0 1 4.8 15C4.8 10.4 8 7 12 1Z"/>',
 cap:'<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2.500a7.5 7.5 0 1 1 0 15 7.5 7.5 0 0 1 0-15Z"/><circle cx="12" cy="12" r="4"/>',
 note:'<path d="M3 17.500V21h3.500L17.8 9.700l-3.5-3.500ZM20.7 6.800a1 1 0 0 0 0-1.400l-2.1-2.100a1 1 0 0 0-1.4 0l-1.7 1.700L19 8.500Z"/>'};
// The ideas under each box. Anything else can be typed in too.
const OEM='OEM N64 controller';
const N64={ctl:[OEM,'Hori Mini Pad 64','Hori Commander 64','ASCII Pad 64','LodgeNet controller','SuperPad 64','SuperPad 64 Plus','MakoPad 64','SharkPad 64','Tribute 64','Tribute 64 Wireless','Brawler64','Brawler64 Wireless','8BitDo 64','8BitDo N64 Mod Kit','Hyperkin Captain','Hyperkin Admiral','Hyperkin Fleet Admiral','Intec Warrior 64','Chori (Hori-style pad)','Kiwitata Classic N64','XYAB PROTO64','Polymega RC05','Nintendo Switch Online N64 controller','GameCube controller with adapter'],
 stick:['OEM','OEM, lubed','SteelStick64','Koomba steel','Koomba titanium','Koomba brass','Koomba Delrin','Oudini steel','RockerGaming Renaissance','Brewstick','Restick','Sharpshooter','Kitsch-Bent','GameCube style (Derek stick)','Modded Derek stick','8BitDo Hall effect','8BitDo TMR','Tao V4 Pro','ProStick64','eL maN','XYAB Hall effect','Hyperkin Hall effect','Hyperkin Repair Box','Retro-Bit Hall effect'],
 gate:['OEM','RockerGaming Renaissance','RockerGaming Renaissance, clear','RockerGaming Renaissance, black','RockerGaming Renaissance, OEM gray','RockerGaming Renaissance, hand-dyed','RockerGaming Renaissance, Blue Retrowave','RockerGaming Renaissance, Sunrise Retrowave','3D printed','Custom notched'],
 pcb:['OEM','Phobri64','Phobri64 Hall effect','8BitDo Mod Kit','GmanModz controller module','Custom'],
 bowl:['OEM','OEM, lubed','SteelStick64 steel','Koomba steel','Koomba titanium','Koomba brass','Koomba Delrin','TaoStyx64 steel','RockerGaming Renaissance','Kitsch-Bent','Brass insert','eL maN brass insert'],
 gears:['OEM','Kitsch-Bent','N64Gears','RockerGaming Renaissance','Brass','TaoStyx64 bronze teeth','eL maN brass','3D printed'],
 springs:['OEM','OEM, tight','RockerGaming Renaissance'],lube:['Super Lube','Taylor Lube','Dielectric grease'],cap:['OEM','Rubber','TaoStyx64','RockerGaming Renaissance','RockerGaming Evo','RockerGaming carbon fiber','Custom'],
 note:['Zenith N64 Remapper','Raphnet GC to N64 adapter','Tactile Z button','Tactile L and R buttons','New button pads']};
// The colors each one came in, with a swatch for the timer. A color of your own can be typed in too.
const PLAIN=[['Black','#26262b'],['Gray','#a7a9ae'],['White','#f1f1ee'],['Red','#c8202f'],['Blue','#2350b8'],['Green','#1d8a4e'],['Yellow','#f0c21b'],['Orange','#f07a1d'],['Purple','#6a3fb0'],['Pink','#ee7fb0'],['Clear','#dfe8ee'],['Gold','#c9a24a'],['Silver','#c3c8cf']];
const COLORS=[[/^oem n64|^n64 controller|lodgenet/i,[['Gray','#a7a9ae'],['Black','#26262b'],['Red','#c8202f'],['Blue','#2350b8'],['Green','#1d8a4e'],['Yellow','#f0c21b'],['Atomic Purple','#7d5fc4'],['Grape Purple','#5b3a9e'],['Jungle Green','#2ea866'],['Extreme Green','#a5d62a'],['Ice Blue','#3fb7d6'],['Fire Orange','#f26a21'],['Watermelon Red','#e63a55'],['Smoke Black','#55565c'],['Clear Blue and White','#6fb4e6'],['Clear Red and White','#f08a98'],['Gold','#c9a24a'],['Banana Yellow','#f6d33c'],['Pikachu Blue and Yellow','#3b6fd0'],['Pikachu Light Blue and Yellow','#7cc4ea'],['Pikachu Orange and Yellow','#f39a2e'],['Millennium 2000','#c3c8cf'],['Nintendo Power Gold','#d8b04c'],['Ocean Blue','#2f9fd8'],['Clear White','#e8eef2'],['Deep Red','#a01526'],['Grass Green','#6fbf4a'],['Milky Blue','#a9c9ea']]],
 [/hori mini|horipad|hori pad/i,[['Black','#26262b'],['Blue','#2350b8'],['Red','#c8202f'],['Green','#1d8a4e'],['Yellow','#f0c21b'],['Orange','#f07a1d'],['Gold','#c9a24a'],['Ocean Blue','#3aa7dc'],['Tropical Red','#ef5266'],['Sweet Purple','#9a6fd0'],['Snow White','#f1f1ee']]],
 [/ascii/i,[['Silver','#c3c8cf'],['Mauve','#a98bb8'],['Black','#26262b'],['Clear Blue','#6fb4e6'],['Clear Red','#f08a98'],['Clear Black','#55565c']]],
 [/hori commander/i,[['Clear','#dfe8ee'],['Clear Blue','#6fb4e6'],['Clear Gray','#a7a9ae'],['Clear Purple','#9a7fd0'],['Clear Green','#6fcf9a']]],
 [/switch online/i,[['Gray','#a7a9ae']]],
 [/gamecube|wavebird|phobgcc|gcultimate/i,[['Indigo','#5a55a3'],['Jet Black','#26262b'],['Platinum','#b9bdc4'],['Spice Orange','#f28a2b'],['Emerald Blue','#2aa6a0'],['Pearl White','#f1f1ee'],['Indigo and Clear','#7d79c4'],['Mario Red and Blue','#c8202f'],['Luigi Green and Blue','#1d8a4e'],['Smash Black','#26262b'],['Smash White','#f1f1ee']]],
 [/joy-?con/i,[['Neon Blue and Red','#1fb6e0'],['Gray','#828282'],['Neon Pink and Green','#ff4f8b'],['Neon Purple and Orange','#b04ad6'],['Neon Yellow','#e8f02a'],['Pastel Pink and Yellow','#f7b6cf'],['White','#f1f1ee'],['Red','#e2322d']]],
 [/dualshock ?4|dualsense|scuf/i,[['Black','#26262b'],['White','#f1f1ee'],['Red','#c8202f'],['Blue','#2350b8'],['Midnight Blue','#1f2a52'],['Cosmic Red','#a8132f'],['Starlight Blue','#7fb2e5'],['Nova Pink','#e6508f'],['Galactic Purple','#6a4bb0'],['Gray Camo','#8d9299'],['Gold','#c9a24a'],['Silver','#c3c8cf']]],
 [/dualshock|playstation|analog/i,[['Gray','#b4b4b8'],['Black','#26262b'],['White','#f1f1ee'],['Emerald','#1c9c6b'],['Island Blue','#3f8fd6'],['Smoke Gray','#66686e'],['Clear','#dfe8ee'],['Crimson Red','#b3202c'],['Ocean Blue','#2f78c4'],['Satin Silver','#c3c8cf']]],
 [/xbox/i,[['Black','#26262b'],['White','#f1f1ee'],['Carbon Black','#2d2d30'],['Shock Blue','#1f62d0'],['Pulse Red','#d0202e'],['Electric Volt','#d8f02c'],['Deep Pink','#ee3f86'],['Clear Green','#7fc25a'],['Translucent Black','#4a4a50']]]];
// GameCube controllers get their gates and boards swapped too.
const GC={gate:['OEM','OEM, notched','Removable gate','Custom notched'],pcb:['OEM','PhobGCC 2.0','PhobGCC 1.2','GCUltimate','Custom']};
// Controllers for the other consoles, with what people swap in them.
const PADS=[
 [/nintendo entertainment|^nes$|famicom(?! ?disk)/i,['OEM NES controller','NES Advantage','NES Max','NES dog bone controller','Famicom controller','8BitDo N30','Retro-Bit NES'],['New membranes','New D-pad']],
 [/super nintendo|^snes$|super famicom/i,['OEM SNES controller','Super Famicom controller','Hori Pad SNES','8BitDo SN30','asciiPad SNES','Super NES Classic controller'],['New membranes','Low latency cable']],
 [/gamecube|^gcn?$/i,['OEM GameCube controller','WaveBird','Smash Bros. GameCube controller','PhobGCC','GCUltimate','Hori Battle Pad','PowerA GameCube style pad'],['Hall effect board','Notches','Snapback fix','Trigger plugs','Mouse click Z','OEM stickbox T3']],
 [/wii ?u/i,['Wii U GamePad','Wii U Pro Controller','Wii Remote and Nunchuk','GameCube controller with adapter'],['Stick replacement']],
 [/wii/i,['Wii Remote and Nunchuk','Wii Classic Controller Pro','Wii Classic Controller','GameCube controller'],['MotionPlus','Notched Nunchuk']],
 [/switch ?2/i,['Joy-Con 2','Switch 2 Pro Controller','GameCube controller for Switch 2','Joy-Con','Switch Pro Controller','8BitDo Ultimate 2'],['Hall effect sticks','Grip','Stick caps']],
 [/switch/i,['Joy-Con','Switch Pro Controller','GameCube controller with adapter','Hori Split Pad Pro','Horipad','8BitDo Ultimate','8BitDo Pro 2','PowerA wired pad'],['Hall effect sticks','Grip','Stick caps']],
 [/playstation ?5|^ps5/i,['DualSense','DualSense Edge','DualShock 4','Hori Fighting Commander'],['Hall effect sticks','Back buttons','Hair triggers']],
 [/playstation ?4|^ps4/i,['DualShock 4','Scuf Impact','Hori Onyx','Razer Raiju','Nacon Revolution'],['Hall effect sticks','Back buttons','Hair triggers']],
 [/playstation ?3|^ps3/i,['DualShock 3','Sixaxis','Hori Pad 3'],['Stick caps']],
 [/playstation ?2|^ps2/i,['DualShock 2','DualShock','Hori Analog 2'],['New rubber pads']],
 [/playstation|^ps1?$|^psx/i,['PlayStation controller (digital)','DualShock','Dual Analog','Hori digital pad','NeGcon','Jogcon'],['New rubber pads']],
 [/xbox ?360/i,['Xbox 360 controller','Xbox 360 wireless controller','Hori Pad EX','Razer Sabertooth'],['Stick caps']],
 [/xbox (one|series)|^x(b?one|sx)/i,['Xbox Wireless Controller','Xbox Elite Series 2','Xbox Elite Controller','GameSir G7','PowerA wired pad','Xbox 360 controller'],['Hall effect sticks','Back buttons','Hair triggers']],
 [/xbox/i,['Xbox Controller S','Xbox Duke'],['New sticks']],
 [/dreamcast/i,['OEM Dreamcast controller','Dreamcast arcade stick','Retro Fighters StrikerDC'],['New triggers']],
 [/saturn/i,['Sega Saturn controller','Saturn 3D Control Pad','Retro-Bit Saturn'],['New membranes']],
 [/genesis|mega ?drive|32x|sega cd/i,['Genesis 3 button controller','Genesis 6 button controller','Arcade Power Stick','8BitDo M30','Retro-Bit Genesis'],['New membranes']],
 [/game ?boy|gba|gbc|^gb$/i,['Game Boy Advance','Game Boy Advance SP','Game Boy Player with GameCube controller','Game Boy Color','Game Boy','Analogue Pocket','DS Lite'],['Backlit screen','New buttons']],
 [/3ds|^n?ds|nintendo ds/i,['Nintendo DS Lite','Nintendo DS','Nintendo DSi','Nintendo 3DS','New Nintendo 3DS XL','Nintendo 2DS'],['Stylus','Circle Pad Pro']],
 [/arcade|neo ?geo/i,['Arcade stick','Arcade cabinet','Neo Geo CD pad','Leverless controller'],['Sanwa JLF','Seimitsu LS-32','Sanwa buttons']],
 [/android|ios|iphone|mobile/i,['Touchscreen','Tablet','Backbone One','Emulator with keyboard'],['High refresh screen','Finger sleeves']],
 [/quest|vr\b/i,['Quest Touch controllers','Valve Index controllers','PS VR2 Sense controllers'],['Grips']],
 [/pc|windows|mac|linux|web|browser|steam|computer|roblox/i,['Keyboard and mouse','Keyboard','Mouse','Xbox Wireless Controller','DualSense','DualShock 4','Switch Pro Controller','Steam Deck','8BitDo Ultimate','Leverless controller'],['Hall effect keyboard','Rapid trigger','Analog keyboard','Scroll wheel jump','High polling mouse','Low friction mouse pad']],
];
const padSet=s=>PADS.find(p=>p[0].test(s.platform||''))||null;
export const colorsOf=c=>{c=String(c||OEM);return COLORS.find(([q])=>q.test(c))?.[1]||PLAIN;};
export const hexOf=(name,ctl)=>{const n=String(name||'').trim().toLowerCase();if(!n)return '';if(/^#[0-9a-f]{6}$/.test(n))return n;const all=[...colorsOf(ctl),...COLORS.flatMap(x=>x[1]),...PLAIN];return (all.find(x=>x[0].toLowerCase()===n)||[...all].sort((a,b)=>b[0].length-a[0].length).find(x=>n.includes(x[0].toLowerCase()))||[])[1]||'';};
export const padFields=(s,o={})=>Object.entries(FIELDS).filter(([k])=>is64(s)?k!=='mods'||o.mods:['ctl','color','mods','note'].includes(k)||o[k]||isGC(s)&&GC[k]);
export const FIELDS={ctl:['Controller','',''],color:['Color','','The color of the controller'],stick:['Stick','stick','What the stick is made of or who made it'],gate:['Gate','gate','The ring around the stick, with the notches'],bowl:['Bowl','bowl','The cup the stick sits in'],gears:['Gears','gears','The two gears the stick turns'],springs:['Springs','springs','What pulls it back to the middle'],lube:['Lube','',''],cap:['Stick cap','cap','The part your thumb touches'],pcb:['PCB','PCB','The circuit board inside, if you swapped it'],mods:['Mods','','What you changed in it'],note:['Anything else','','Say it your way']};
const is64=s=>/64/.test(s.platform||'')||!s.platform&&/mario\s*64|sm64/i.test(s.game||'');
const isGC=s=>padSet(s)?.[1][0]==='OEM GameCube controller';
export const padIdeas=(s,k,o={})=>k==='color'?(is64(s)||o.ctl?colorsOf(o.ctl||(is64(s)?OEM:'-')):colorsOf(padSet(s)?.[1][0]||'-')).map(x=>x[0]):is64(s)?N64[k]||[]:isGC(s)&&GC[k]?GC[k]:(p=>!p?[]:k==='ctl'?p[1]:k==='mods'?p[2]:[])(padSet(s));
// Each console has its own controller. With no console set, the game stands in for it.
export const padKey=s=>s.platform||s.game||'';
export const padOf=(s,cfg)=>({on:true,mode:'turns',secs:5,...cfg.pads?.[padKey(s)]});
export const padParts=o=>Object.entries(FIELDS).map(([k,[,noun]])=>{let v=String(o[k]||'').trim();if(k==='color')return null;if(k==='ctl'){const c=String(o.color||'').trim();if(c&&!/^#/.test(c)&&!v.toLowerCase().includes(c.toLowerCase()))v=`${c} ${v||'controller'}`;}return v&&{k,t:noun&&!new RegExp(`${noun.replace(/s$/,'')}`,'i').test(v)?`${v} ${noun}`:v,hex:k==='ctl'?hexOf(o.color,o.ctl):''};}).filter(Boolean);
export const padText=(s,cfg)=>padParts(padOf(s,cfg)).map(x=>x.t).join(', ');
// A controller with a color is drawn in it, with a thin outline so a black one still shows on a dark timer.
const pic=(k,hex)=>`<svg viewBox="0 0 24 24" fill="${hex||'currentColor'}" ${hex?'class="tint"':''} aria-hidden="true">${ICON[k]}</svg>`;
export const padBadge=(s,cfg,color)=>{const o=padOf(s,cfg),l=padParts(o);if(!o.on||!l.length)return '';const one=x=>`${pic(x.k,x.hex)}<b>${esc(x.t)}</b>`,c=`style="--c:${color||'#d0c2e8'}"`,all=esc(l.map(x=>x.t).join(', '));
 if(o.mode==='icon')return `<span class="bdg pad" ${c} title="${all}">${l[0].k==='ctl'?pic('ctl',l[0].hex):pic('stick')}</span>`;
 if(o.mode==='all'||l.length===1)return l.map(x=>`<span class="bdg pad" ${c}>${one(x)}</span>`).join('');
 return `<span class="bdg pad turns" ${c} data-secs="${Math.min(60,Math.max(2,+o.secs||5))}" title="${all}">${l.map(x=>`<i>${one(x)}</i>`).join('')}</span>`;};
// Taking turns: every timer and stream page shows the same part at the same moment.
const turn=()=>{for(const e of document.querySelectorAll('.pad.turns')){const n=e.children.length,at=Math.floor(Date.now()/1000/e.dataset.secs)%n;if(e.dataset.at===String(at))continue;e.dataset.at=at;[...e.children].forEach((x,i)=>x.classList.toggle('on',i===at));}};
setInterval(turn,250);export const padTurn=turn;
