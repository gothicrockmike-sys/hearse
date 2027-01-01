// ---- SM64 Icons: neon line drawings on black, kept apart from the other split icons (48 by 48) ----
// To add one: I('Name','words|that|match','Group', ...shapes). Shapes are drawn in order. s = outline with a black middle, l = line, f = solid.
const B='#050407',R='#ff2b2b',O='#ff8a1c',Y='#ffe11a',G='#36e64a',C='#22d3ff',U='#3b7bff',P='#c05cff',M='#ff3fd0',W='#ffffff',S_='#b9bdc9',T='#c98a3a';
const s=(d,c,w=3,b=B)=>[`<path d="${d}" fill="${B}" stroke="${B}" stroke-width="${w+2.4}"/>`,`<path d="${d}" fill="${b}" stroke="${c}" stroke-width="${w}"/>`];
const l=(d,c,w=3)=>[`<path d="${d}" fill="none" stroke="${B}" stroke-width="${w+2.4}"/>`,`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`];
const f=(d,c)=>[`<path d="${d}" fill="${c}" stroke="${B}" stroke-width="2.4"/>`,`<path d="${d}" fill="${c}" stroke="none"/>`];
const ci=(x,y,r)=>`M${x-r} ${y}A${r} ${r} 0 1 0 ${x+r} ${y}A${r} ${r} 0 1 0 ${x-r} ${y}Z`;
const st=(x,y,r,q=.5)=>'M'+Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,k=i%2?r*q:r;return (x+k*Math.cos(a)).toFixed(1)+' '+(y+k*Math.sin(a)).toFixed(1);}).join('L')+'Z';
const D=['M5 0C1 0 0 4 0 9S1 18 5 18 10 14 10 9 9 0 5 0Z','M2 4 6.5 0V18','M0 5C0 1 3 0 5 0 8 0 10 2 10 5 10 9 3 12 0 18H10','M0 2C4 -1 10 0 9.4 5 9 8 6 9 4 9 8 9 10 11 10 13.5 10 18 3 19 0 16','M7.5 18V0L0 12.5H10.5','M9 0H1V8C5 6 10 7 10 12.5 10 18 3 19 0 16','M9 1C4 -1 0 4 0 12 0 16 2 18 5 18S10 16 10 12.5 8 7.5 5 7.5 0 9 0 12','M0 0H10L4 18','M5 8.5C2 8.5 .8 6.5 .8 4.5S2 0 5 0 9.2 2.5 9.2 4.5 8 8.5 5 8.5C2 8.5 0 10.5 0 13S2 18 5 18 10 15.5 10 13 8 8.5 5 8.5Z','M1 17C6 19 10 14 10 6 10 2 8 0 5 0S0 2 0 5.5 2 10.5 5 10.5 10 9 10 6'];
const num=(t,y,z,c=W,w=3.4,x=24)=>{const n=String(t),g=4.6,tw=(n.length*10+(n.length-1)*g)*z;return [0,1].map(k=>[...n].map((d,i)=>`<path transform="translate(${(x-tw/2+i*(10+g)*z).toFixed(2)} ${y}) scale(${z})" d="${D[+d]}" fill="none" stroke="${k?c:B}" stroke-width="${((w+(k?0:2.4))/z).toFixed(2)}"/>`).join(''));};
const I=(n,k,g,...p)=>({n,k,g,d:p.map(x=>x[0]).join('')+p.map(x=>x[1]).join('')});
const count=(n,c,g,k)=>I(n+' Star',k||`${n} star|${n}star`,g,s(st(24,13,12.5),c,3),num(n,String(n).length>2?27:25,String(n).length>2?1:1.12));
const bar=(a,b,c=R)=>l(`M${a}L${b}`,c,4.2);
const keyhole='M24 16C17 16 15 24 20 27L17 36H31L28 27C33 24 31 16 24 16Z';
const rainbow=(y,w=3)=>[R,O,Y,G,C,P].map((c,i)=>l(`M${3+i*.2} ${y+i*w}Q24 ${y-19+i*w} ${45-i*.2} ${y+i*w}`,c,w));
const cloud=(x,y,z=1)=>`M${x-15*z} ${y}C${x-20*z} ${y-8*z} ${x-13*z} ${y-12*z} ${x-9*z} ${y-10*z}C${x-6*z} ${y-20*z} ${x+6*z} ${y-20*z} ${x+8*z} ${y-10*z}C${x+15*z} ${y-12*z} ${x+19*z} ${y-6*z} ${x+15*z} ${y}Z`;
const button=(c)=>[s('M4 43V35H44V43Z',S_),s('M11 35C11 23 37 23 37 35Z',c,3)];
const A='Categories',X='Category extensions',L='Courses',H='Castle and secrets';

export const SM64={
 // ---- main categories ----
 m120:count(120,Y,A,'120 star|120star|120'),m70:count(70,R,A,'70 star|70star|70'),m16:count(16,C,A,'16 star|16star|16'),m1:count(1,G,A,'1 star|one star'),m0:count(0,P,A,'0 star|zero star'),
 // ---- category extensions ----
 m90:count(90,O,X),m50:count(50,M,X),m45:count(45,U,X),m31:count(31,G,X),m30:count(30,C,X),m15:count(15,R,X),m9:count(9,Y,X),
 mcam:I('Mario-Cam RTA','mario-cam|mario cam|mariocam|camera',X,s('M3 14H30V37H3Z',C),s('M30 22 45 14V37L30 29Z',C),l('M8 8H20',C),f(st(16.5,26,8.5),Y)),
 mnon:I('Nonstop','nonstop|non-stop|non stop',X,s('M3 9 21 24 3 39Z',G),s('M21 9 39 24 21 39Z',G),l('M44 9V39',Y,3.6)),
 mbox:I('All ! Boxes','all ! boxes|! box|boxes|item box',X,s('M24 3 43 12V35L24 45 5 35V12Z',U),l('M5 12 24 21 43 12M24 21V45',U,2.6),l('M14.5 23V31M14.5 37V37.2',W,3.8)),
 mred:I('All Red Coin Stars','red coin|red coins|all red|reds',X,s(ci(19,27,15),R,3.4),l('M19 20V34',R,4),f(st(36,12,11),Y)),
 mboss:I('All Bosses','all bosses|bosses|boss rush|boss',X,s('M11 23C2 20 2 9 7 3 9 10 14 13 18 14H30C34 13 39 10 41 3 46 9 46 20 37 23L36 33 30 37V44H18V37L12 33Z',R),f('M16 23 22 26 17 30ZM32 23 26 26 31 30Z',Y),l('M22 39V43M26 39V43',R,2)),
 menemy:I('All Enemies','all enemies|enemies|enemy',X,l('M24 2V10M24 38V46M2 24H10M38 24H46',R,3.4),s(ci(24,24,16),R),f('M13 18 22 22 15 27ZM35 18 26 22 33 27Z',Y),l('M17 33 20 30.5 24 33 28 30.5 31 33',W,2.4)),
 mstomp:I('All Goombas','all goombas|goomba|stomp',X,s('M14 2H28V15C36 16 42 18 42 25H14Z',U),l('M14 19H40',U,2.4),s('M5 41C5 30 43 30 43 41Z',T),l('M18 41V45H30V41',W,2.8),l('M4 27 8 30M46 28 42 31',Y,2.6)),
 mwarp:I('All Warps','all warps|warps|warp|teleport',X,s(ci(24,24,20),P),l('M24 24C28 20 32 26 27 30 20 35 12 27 16 19 21 10 36 12 38 24',M,3.2),f(ci(24,24,2.4),W)),
 mnolblj:I('No LBLJ','no lblj|no blj|without blj',X,s('M5 42V34H14V26H23V18H32V10H42V42Z',S_,2.8),l('M14 34H36M23 26H36',S_,2),bar('6 6','43 43')),
 mblj:I('LBLJ','lblj|blj|sblj|backwards long jump',X,s('M5 43V35H14V27H23V19H32V11H43V43Z',R),l('M5 22 24 4M24 4H14M24 4V13',Y,3.4)),
 mblind:I('Blindfolded','blindfold|blindfolded|blind',X,s('M2 24C11 9 37 9 46 24 37 39 11 39 2 24Z',W),s(ci(24,24,7.5),C),bar('7 42','41 6')),
 msign:I('All Signs','all signs|signs|sign',X,l('M24 30V45',T,4.4),s('M4 6H44V31H4Z',T),l('M11 14H37M11 22H29',W,2.8)),
 mcaps:I('All Cap Switches','cap switch|cap switches|switches|caps',X,s('M15 20C15 8 33 8 33 20Z',R),l('M12 20H36',S_,3.4),s('M3 40C3 28 21 28 21 40Z',G),s('M27 40C27 28 45 28 45 40Z',U),l('M2 41H22M26 41H46',S_,3.4)),
 m100c:I('100 Coins','100 coin|100 coins|100c|coins',X,s(ci(24,24,21),Y,3.2),num(100,16,.78,Y,3.2)),
 mcoop:I('Co-op','co-op|coop|multiplayer|relay|two player|2 player',X,s(ci(15,14,8.5),R),s(ci(33,14,8.5),G),s('M2 43C2 24 28 24 28 43Z',R),s('M20 43C20 24 46 24 46 43Z',G)),
 mstars3:I('3D All-Stars','3d all-stars|all-stars|all stars|collection',X,s(st(24,13,12),Y,2.8),s(st(12,34,11.5),C,2.8),s(st(36,34,11.5),M,2.8)),
 mrand:I('Randomizer','random|randomizer|rando',X,s('M24 3 43 13V35L24 45 5 35V13Z',M),l('M5 13 24 23 43 13M24 23V45',M,2.6),f(ci(24,13,2.6),W),f(ci(11,23,2.4),W),f(ci(18,35,2.4),W),f(ci(33.5,29,2.8),W)),
 mil:I('Stage RTA','stage rta|individual|single stage|stage',X,s('M4 6H44V42H4Z',Y),s('M11 13H37V35H11Z',O,2.4),f(st(24,25,9),Y)),
 mkeys:I('All Keys','all keys|both keys|keys',X,s(ci(12,13,8.5),O),l('M18 19 39 40M32 33 37 28M37 38 42 33',O,3.2),s(ci(36,13,8.5),R),l('M30 19 9 40M16 33 11 28M11 38 6 33',R,3.2)),
 // ---- the fifteen courses, plus the three towers ----
 mbob:I('Bob-omb Battlefield','bob-omb battlefield|battlefield|bobomb|bob|bomb',L,s(ci(21,29,15),S_),s('M27 13 35 18 32 23 23 17Z',S_,2.6),l('M33 14C35 7 40 8 41 11',T,2.8),f(st(42,8,6,.45),O),l('M12 28C13 22 17 20 20 20',W,2.6)),
 mwf:I("Whomp's Fortress",'whomp|fortress|wf|tower',L,s('M3 45V31H45V45Z',S_),s('M10 31V18H38V31Z',S_),s('M17 18V5H31V18Z',S_),l('M3 38H45M17 31V25M30 31V25M14 38V45M26 38V45M36 31V38',S_,2),l('M31 5 40 2V9L31 11',R,2.6)),
 mjrb:I('Jolly Roger Bay','jolly roger|jolly|jrb|bay',L,l('M22 26V3',T,3),s('M22 5C33 6 37 14 35 21H22Z',W),s('M5 26H43C41 35 35 38 30 38H16C10 38 6 34 5 26Z',T),l('M2 43C7 38 11 47 16 43S25 38 30 43 40 47 46 42',C,3)),
 mccm:I('Cool, Cool Mountain','cool cool|cool, cool|cool mountain|ccm|chill',L,s('M2 44 24 4 46 44Z',C),l('M13 24 18 29 24 23 30 29 35 24',W,3),l('M24 33V43M19.5 35.5 28.5 40.5M28.5 35.5 19.5 40.5',W,2.4)),
 mbbh:I("Big Boo's Haunt",'big boo|haunt|bbh|haunted',L,s('M7 45V21L24 8 41 21V45Z',P),l('M2 24 24 5 46 24',P,3.2),s('M20 45V34C20 29 28 29 28 34V45Z',P,2.4),f('M12 25H18V31H12ZM30 25H36V31H30Z',Y),l('M35 13V6',P,3)),
 mhmc:I('Hazy Maze Cave','hazy maze|maze cave|hazy|hmc|maze',L,s('M4 4H44V44H4Z',G),l('M12 44V12H36V36H20V20H28V28',G,3),f(ci(28,28,2.4),Y)),
 mlll:I('Lethal Lava Land','lethal lava|lava land|lethal|lll|lava',L,s('M3 44 17 20H31L45 44Z',R),l('M17 20C19 28 22 20 24 27S29 21 31 20',O,3),l('M24 13V4M15 13 10 7M33 13 38 7',O,3.2),l('M22 33C26 35 22 39 26 43',O,2.6)),
 mssl:I('Shifting Sand Land','shifting sand|sand land|ssl|sand|pyramid',L,s('M2 42 24 7 46 42Z',Y),l('M24 7 31 42',Y,2.6),l('M12 27H27M7 35H29',O,2.4),f(ci(40,9,4.6),O)),
 mddd:I('Dire, Dire Docks','dire dire|dire, dire|dire docks|ddd|docks',L,s('M3 28C3 18 12 17 24 17S45 19 45 28 36 38 24 38 3 37 3 28Z',S_),s('M17 17V8H28V17Z',S_),l('M23 8V3H30',S_,2.8),s(ci(13,28,3.2),C,2.4),s(ci(24,28,3.2),C,2.4),s(ci(35,28,3.2),C,2.4),l('M4 44H44',U,3)),
 msl:I("Snowman's Land",'snowman|sl|snow',L,s(ci(24,33,12.5),W),s(ci(24,13,9),W),f(ci(21,11.5,1.7),W),f(ci(27.5,11.5,1.7),W),f('M24 14 35 17 24 18Z',O),l('M12 29 4 22M36 29 44 22',T,2.8),l('M16 21C21 25 27 25 32 21',R,3.2)),
 mwdw:I('Wet-Dry World','wet-dry|wet dry|wdw|wet',L,l('M4 4V44H44V4',S_,3.2),l('M6 26C11 21 15 30 20 26S29 21 34 26 40 28 42 25',C,3),l('M13 35H35',U,3),l('M24 18V4M18 9 24 3 30 9',Y,3)),
 mttm:I('Tall, Tall Mountain','tall tall|tall, tall|tall mountain|ttm|tall',L,s('M9 45 18 12C20 5 28 5 30 12L39 45Z',T),l('M14 27C20 31 28 23 34 27M11 37C19 41 30 33 37 37',G,2.8),s('M14 13C14 -1 34 -1 34 13Z',G),f(ci(24,7.5,2.4),W)),
 mthi:I('Tiny-Huge Island','tiny-huge|tiny huge|thi|tiny|huge|island',L,s('M3 38C6 14 27 14 30 38Z',G),s('M33 38C34 29 44 29 45 38Z',G,2.6),l('M2 42H46',C,3),l('M10 9H24M20 4.5 25 9 20 13.5',Y,2.8),l('M38 23V16M34.5 19.5H41.5',W,2.4)),
 mttc:I('Tick Tock Clock','tick tock|ttc|tick|clock',L,s(ci(24,24,20.5),O,3.2),l('M24 24V11M24 24 34 30',W,3.4),l('M24 6V7M24 41V42M6 24H7M41 24H42',Y,3.4),f(ci(24,24,2.6),R)),
 mrr:I('Rainbow Ride','rainbow ride|rainbow|rr|ride',L,...rainbow(20),s('M7 33H41C39 41 33 44 28 44H20C14 44 9 41 7 33Z',T),l('M24 33V26',T,3)),
 mdw:I('Dark World','dark world|bitdw|dw|bowser 1',L,s('M4 45V24H11V17H18V24H30V17H37V24H44V45Z',P),s('M19 45V36C19 30 29 30 29 36V45Z',P,2.6),l('M17 3C10 5 10 13 18 13 14 11 14 6 17 3Z',Y,2.4),f(ci(32,7,1.8),W)),
 mfs:I('Fire Sea','fire sea|bitfs|fs|bowser 2',L,s('M25 3C28 13 40 17 39 29 38 38 32 42 24 42S10 37 10 29C10 22 15 20 15 14 20 16 21 20 21 23 24 18 26 11 25 3Z',O),l('M24 26C26 31 31 32 29 37',Y,3),l('M2 45C7 41 11 48 16 45S25 41 30 45 40 48 46 44',R,3)),
 mbits:I('In the Sky','bits|sky|bowser 3|final bowser',L,s('M8 26V9H14V14H20V9H28V14H34V9H40V26Z',R),l('M24 26V21',R,3),s(cloud(24,43,1.28),W)),
 // ---- castle, caps and secrets ----
 mcastle:I('Castle','castle|courtyard|grounds|outside',H,s('M5 45V22H15V45ZM33 45V22H43V45Z',W),s('M15 45V27H33V45Z',W),l('M3 22 10 8 17 22M31 22 38 8 45 22',R,3),l('M21 45V37C21 32 27 32 27 37V45',T,2.8),f(st(24,16,7),Y)),
 mlobby:I('Lobby','lobby|first floor',H,s('M8 45V17C8 -1 40 -1 40 17V45Z',O),l('M24 6V45',O,2.6),f(st(16,25,5.6),Y),f(st(32,25,5.6),Y)),
 mbase:I('Basement','basement|downstairs',H,l('M4 8H15V19H26V30H37V41H46',U,3.4),l('M31 5V19M25 13.5 31 20 37 13.5',C,3.2)),
 mup:I('Upstairs','upstairs|up rta|second floor|keyhole',H,s('M4 4H44V44H4Z',O,4),s(keyhole,Y,2.8)),
 mtip:I('Tippy','tippy|third floor|top floor',H,l('M6 45V38H15V31H24V24H33V17H42V10',P,3.4),l('M17 21V6M11 12 17 5 23 12',Y,3.2)),
 mkey:I('Boss key','key|bowser key',H,s(ci(16,16,11),O,3.4),l('M24 24 42 42M33 33 39 27M39 39 45 33',O,3.4)),
 mgrand:I('Grand Star','grand star|final|finish|the end',H,l('M24 1V4M4 12 7 14M44 12 41 14M6 42 9 40M42 42 39 40',W,2.6),s(st(24,26,19,.52),Y,3.4)),
 mstar:I('Star','star',H,s(st(24,26,21,.52),Y,3.4)),
 msecret:I('Secret star','secret star|secret stars|secret|15 secrets',H,s(st(24,26,22,.6),M,3),l('M20 21C20 16 29 16 28.5 21 28 24 24.5 24 24.5 28M24.5 33V33.2',W,3)),
 mpss:I('Secret Slide','princess slide|secret slide|pss|slide',H,l('M5 5C6 26 18 38 44 39',M,3.2),l('M17 4C18 18 26 26 45 27',M,3.2),l('M8 18 18 13M15 29 23 22M27 36 31 26',M,2.2),f(st(37,12,8.5),Y)),
 maqua:I('Secret Aquarium','aquarium|secret aquarium|fish',H,s('M4 6H44V42H4Z',C),s('M37 17 29 24 37 31ZM10 24C14 15 26 15 30 24 26 33 14 33 10 24Z',O,2.6),f(ci(16,23,1.8),W),f(ci(36,12,1.8),C),l('M8 37H40',Y,2.4)),
 mrabbit:I('Rabbit chase','mips|rabbit|bunny',H,s('M16 22C8 7 13 2 17 4 22 7 22 15 22 20H26C26 15 26 7 31 4 35 2 40 7 32 22 40 28 39 44 24 44S8 28 16 22Z',Y),f(ci(18.5,30,2),W),f(ci(29.5,30,2),W),l('M21 36 24 38 27 36',M,2.4)),
 mvc:I('Vanish Cap','vanish cap|vcutm|vc|vanish|moat',H,...button(U),l('M10 15C10 9 16 9 16 15M21 10C21 4 27 4 27 10M32 15C32 9 38 9 38 15',C,2.8)),
 mmc:I('Metal Cap','metal cap|cotmc|mc|metal',H,...button(G),s('M24 3 32 8V16L24 21 16 16V8Z',S_,2.8)),
 mwc:I('Wing Cap','wing cap|totwc|wc|tower of the wing|wing',H,...button(R),l('M22 18C14 19 6 15 4 5 9 10 15 9 22 14M26 18C34 19 42 15 44 5 39 10 33 9 26 14',W,2.8)),
 mclouds:I('Over the Rainbow','over the rainbow|wing mario over|wmotr|cloud',H,...rainbow(20),s(cloud(24,45,1.05),W)),
 mcannon:I('Cannon','cannon|cannonless|carpetless',H,s('M10 25 32 5 43 17 22 37Z',S_),l('M29 8 40 20',S_,2.6),s(ci(15,34,10),T),f(ci(15,34,2.6),Y)),
};
export const SM64_GROUPS=[A,X,L,H];
// The best match for a split name. Longer words win, icons already used in the run are passed over, and short names like SL must stand alone.
export const sm64For=(name,used=new Set())=>{const n=String(name).toLowerCase().replace(/[\u2019`]/g,"'");let best=null,len=0;for(const [id,x] of Object.entries(SM64))for(const w of x.k.split('|')){const v=w.length-(used.has(id)?30:0);if(v>len&&new RegExp('(^|[^a-z0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(w.length<4||/^\d/.test(w)?'s?($|[^a-z0-9])':'')).test(n)){best=id;len=v;}}return best;};
export const isSM64=g=>/mario\s*64|sm\s*64/i.test(g||'')&&!/dark matter/i.test(g);
// The drawing tools, for the other games' icons.
export {s,l,f,ci,st,num,cloud,rainbow,R,O,Y,G,C,U,P,M,W,S_,T};
