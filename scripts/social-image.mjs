import {deflateSync} from 'node:zlib';

const W=1200,H=630;
const FONT={
A:'01110 10001 10001 11111 10001 10001 10001',
B:'11110 10001 10001 11110 10001 10001 11110',
C:'01111 10000 10000 10000 10000 10000 01111',
D:'11110 10001 10001 10001 10001 10001 11110',
E:'11111 10000 10000 11110 10000 10000 11111',
F:'11111 10000 10000 11110 10000 10000 10000',
G:'01111 10000 10000 10111 10001 10001 01111',
H:'10001 10001 10001 11111 10001 10001 10001',
I:'11111 00100 00100 00100 00100 00100 11111',
J:'00111 00010 00010 00010 10010 10010 01100',
K:'10001 10010 10100 11000 10100 10010 10001',
L:'10000 10000 10000 10000 10000 10000 11111',
M:'10001 11011 10101 10101 10001 10001 10001',
N:'10001 11001 10101 10011 10001 10001 10001',
O:'01110 10001 10001 10001 10001 10001 01110',
P:'11110 10001 10001 11110 10000 10000 10000',
Q:'01110 10001 10001 10001 10101 10010 01101',
R:'11110 10001 10001 11110 10100 10010 10001',
S:'01111 10000 10000 01110 00001 00001 11110',
T:'11111 00100 00100 00100 00100 00100 00100',
U:'10001 10001 10001 10001 10001 10001 01110',
V:'10001 10001 10001 10001 10001 01010 00100',
W:'10001 10001 10001 10101 10101 10101 01010',
X:'10001 10001 01010 00100 01010 10001 10001',
Y:'10001 10001 01010 00100 00100 00100 00100',
Z:'11111 00001 00010 00100 01000 10000 11111',
0:'01110 10001 10011 10101 11001 10001 01110',
1:'00100 01100 00100 00100 00100 00100 01110',
2:'01110 10001 00001 00010 00100 01000 11111',
3:'11110 00001 00001 00110 00001 00001 11110',
4:'00010 00110 01010 10010 11111 00010 00010',
5:'11111 10000 11110 00001 00001 10001 01110',
6:'00110 01000 10000 11110 10001 10001 01110',
7:'11111 00001 00010 00100 01000 01000 01000',
8:'01110 10001 10001 01110 10001 10001 01110',
9:'01110 10001 10001 01111 00001 00010 01100',
'.':'00000 00000 00000 00000 00000 01100 01100',
'-':'00000 00000 00000 11111 00000 00000 00000',
'/':'00001 00001 00010 00100 01000 10000 10000',
'&':'01100 10010 10100 01000 10101 10010 01101',
'%':'11001 11010 00100 01011 10011 00000 00000',
' ':'00000 00000 00000 00000 00000 00000 00000'
};
const PALETTES=[
 {bg:[19,34,49],fg:[246,248,244],muted:[194,207,215]},
 {bg:[20,52,52],fg:[248,249,246],muted:[199,220,213]},
 {bg:[56,43,37],fg:[249,247,238],muted:[224,213,197]}
];
const crcTable=Array.from({length:256},(_,i)=>{let c=i;for(let n=0;n<8;n++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function crc(bytes){let c=0xffffffff;for(const v of bytes)c=crcTable[(c^v)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function chunk(type,bytes){const tag=Buffer.from(type,'ascii'),size=Buffer.alloc(4),check=Buffer.alloc(4);size.writeUInt32BE(bytes.length);check.writeUInt32BE(crc(Buffer.concat([tag,bytes])));return Buffer.concat([size,tag,bytes,check]);}
function rgb(hex){return [1,3,5].map(x=>parseInt(hex.slice(x,x+2),16));}

export function renderCampaignImage(chapter){
 const {campaign:c,position}=chapter;
 const {bg,fg,muted}=PALETTES[(position-1)%PALETTES.length];
 const accent=rgb(c.accent),data=Buffer.alloc(W*H*3);
 function fillRect(x,y,w,h,color){
  for(let yy=Math.max(0,Math.floor(y));yy<Math.min(H,Math.floor(y+h));yy++)
   for(let xx=Math.max(0,Math.floor(x));xx<Math.min(W,Math.floor(x+w));xx++){
    const at=(yy*W+xx)*3;data[at]=color[0];data[at+1]=color[1];data[at+2]=color[2];
   }
 }
 for(let y=0;y<H;y++){
  const dim=Math.floor(y/H*10);
  fillRect(0,y,W,1,bg.map(c=>Math.min(255,c+dim)));
 }
 const letters=str=>str.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'SS');
 function text(line,x,y,requested,color){
  const value=letters(line);
  const scale=Math.min(requested,Math.floor(1040/(Math.max(1,value.length)*6)));
  if(scale<1)throw new Error('Image text too wide: '+value);
  for(let n=0;n<value.length;n++){
   const glyph=(FONT[value[n]]||FONT[' ']).split(' ');
   for(let gy=0;gy<7;gy++)for(let gx=0;gx<5;gx++)
    if(glyph[gy][gx]==='1')fillRect(x+(n*6+gx)*scale,y+gy*scale,scale,scale,color);
  }
 }

 // Recipe card for the admin's Friday meal. Deterministic, self-contained PNG;
 // no remote image services or social-platform-specific HTML needed.

 // Familienkalender motif: a smiling pixel dinosaur and a readable calendar.
 // No external asset, font or network request; social crawlers receive one 1200x630 PNG.
 // Self-contained fictional bakery and chocolate-cake visuals, generated as PNG.
 if(c.coffee_card===true){
  const cream=[247,234,211],ink=[67,43,30],wood=[153,104,72],light=[255,247,232],coffee=[85,45,24];
  fillRect(0,0,W,H,cream);
  fillRect(700,0,500,H,wood);
  for(let y=0;y<H;y+=64)fillRect(700,y,500,2,[139,91,62]);
  function oval(cx,cy,rx,ry,color){for(let dy=-ry;dy<=ry;dy++){const dx=rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry)));fillRect(cx-dx,cy+dy,dx*2+1,1,color);}}
  oval(938,343,209,196,[112,74,51]);oval(938,328,202,192,light);oval(938,328,175,166,[228,210,182]);
  oval(1085,326,51,43,light);oval(1085,326,30,22,wood);
  oval(938,328,140,140,light);oval(938,328,119,119,coffee);oval(938,328,111,111,[128,72,37]);oval(920,307,80,73,[145,84,43]);
  text('GUTER KAFFEE',55,86,8,ink);
  text('BRAUCHT KEINEN',55,170,7,ink);
  text('BESONDEREN ANLASS.',55,235,5,ink);
  fillRect(55,320,565,3,wood);
  text('NUR EINE EINGESCHALTETE',55,365,4,ink);
  text('KAFFEEMASCHINE.',55,414,5,ink);
  fillRect(0,580,W,50,ink);
  text('FIKTIVE KAFFEEWERBUNG - ROMANFOLGE '+String(position).padStart(2,'0'),35,595,3,cream);
 } else if(c.union_strike_card===true){
  // Original, deterministic strike-poster alternative. No real organisation or event.
  const ink=[27,26,24],paper=[248,231,188],red=[186,28,35],bright=[220,42,43],shade=[116,24,29];
  fillRect(0,0,W,H,paper);
  function poly(points,color){
   const min=Math.floor(Math.min(...points.map(p=>p[1]))),max=Math.ceil(Math.max(...points.map(p=>p[1])));
   for(let y=min;y<=max;y++){const xs=[];for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[i],[d,e]=points[j];if((b>y)!==(e>y))xs.push(a+(d-a)*(y-b)/(e-b));
   }xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)fillRect(xs[i],y,xs[i+1]-xs[i]+1,1,color);}
  }
  function disk(x,y,r,color){for(let dy=-r;dy<=r;dy++){const dx=Math.sqrt(Math.max(0,r*r-dy*dy));fillRect(x-dx,y+dy,dx*2+1,1,color);}}
  // Screenprint-style diagonal sunburst and many red flags.
  for(let i=0;i<13;i++){const x=-300+i*155;poly([[600,610],[x,-20],[x+35,-20]], [232,206,163]);}
  for(let i=0;i<13;i++){const x=35+i*94,y=285+(i*43)%115;poly([[x,y],[x+8,y],[x-20,590],[x-28,590]],ink);
   poly([[x,y],[x+75,y-24],[x+110,y+5],[x+103,y+72],[x+55,y+45],[x-4,y+68]],i%3===0?shade:i%3===1?bright:red);}
  // Foreground marchers: faces, shoulders and raised flag poles.
  for(let i=0;i<14;i++){const x=12+i*91,y=470+(i*29)%47;
   disk(x,y,23,ink);poly([[x-23,y+18],[x+23,y+18],[x+52,590],[x-51,590]],ink);
   if(i%3===0)poly([[x+22,y+45],[x+66,y-14],[x+75,y-5],[x+42,y+68]],ink);}
  fillRect(0,0,W,57,ink);text('FIKTIVE GEWERKSCHAFT',52,17,4,paper);
  poly([[0,60],[1200,60],[1200,255],[0,284]],red);
  text('HEUTE STREIKT DIE',48,82,9,paper);
  text('KREATIVARBEIT.',48,167,12,paper);
  fillRect(0,268,W,51,paper);text('NICHT GEGEN TECHNIK. GEGEN AUSTAUSCHBARKEIT.',48,282,4,ink);
  fillRect(0,539,W,48,red);text('MENSCHEN SIND KEINE KOSTENSTELLE.',49,550,4,paper);
  fillRect(0,587,W,43,ink);text('FIKTIVE ANZEIGE / FOLGENREICH / ROMANFOLGE 20',48,601,3,paper);
 } else if(c.ki_beratung_essay_card===true){
  const ink=[21,21,21],paper=[244,241,232],neon=[232,255,0];
  fillRect(0,0,W,H,paper);fillRect(0,0,W,110,ink);
  text('WHITE TRASH & WHITEPAPERS',48,22,5,paper);
  text('THE 2027 ISSUE / ESSAY',48,72,3,neon);
  text('DIE ZUKUNFT',48,160,11,ink);
  fillRect(36,263,1128,112,neon);
  text('IST BEREITS VERKAUFT.',49,289,9,ink);
  text('MONTAG NACH DEM WORKSHOP.',49,436,5,ink);
  fillRect(0,570,W,60,ink);
  text('FIKTIVES MAGAZIN / REDAKTIONELLER ESSAY',48,590,3,paper);
 } else if(c.seo_dossier_card===true){
  // Editorial illustration: the classic search results disappear behind an AI answer.
  const ink=[21,21,21],paper=[244,241,232],neon=[232,255,0],gray=[130,130,120],blue=[44,73,170];
  fillRect(0,0,W,H,ink);
  fillRect(0,0,W,100,paper);
  text('WHITE TRASH & WHITEPAPERS',48,22,5,ink);
  text('THE 2027 ISSUE',870,31,3,ink);
  fillRect(0,100,W,8,neon);
  text('DAS WEB',47,151,14,paper);
  text('NACH DEM',47,260,12,paper);
  fillRect(38,360,659,139,neon);
  text('KLICK.',51,372,16,ink);
  text('SEO / GEO / KI-AGENTEN',48,532,4,paper);
  // A stylised search interface: its link list is interrupted by the answer overlay.
  fillRect(730,137,426,407,paper);
  fillRect(746,153,394,50,ink);
  text('SUCHE',761,166,3,paper);
  fillRect(880,170,196,7,gray);fillRect(880,184,140,5,gray);
  for(let i=0;i<4;i++){
   const y=224+i*72;
   fillRect(759,y,295-i*22,10,blue);
   fillRect(759,y+21,337,5,gray);
   fillRect(759,y+33,268-i*15,5,gray);
  }
  fillRect(785,259,350,230,ink);
  fillRect(774,248,350,230,neon);
  text('KI-ANTWORT',791,269,5,ink);
  fillRect(794,322,307,8,ink);fillRect(794,341,278,8,ink);
  fillRect(794,360,297,8,ink);fillRect(794,379,214,8,ink);
  fillRect(794,408,307,2,ink);
  text('0 KLICKS',794,426,5,ink);
  // A cursor outside the answer, unable to reach the covered link.
  const cursor=[[1091,458],[1091,522],[1108,507],[1123,533],[1135,526],[1120,500],[1141,500]];
  function poly(points,color){for(let y=Math.min(...points.map(p=>p[1]));y<=Math.max(...points.map(p=>p[1]));y++){let xs=[];for(let i=0,j=points.length-1;i<points.length;j=i++){const [a,b]=points[i],[c,d]=points[j];if((b>y)!==(d>y))xs.push(a+(c-a)*(y-b)/(d-b));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)fillRect(xs[i],y,xs[i+1]-xs[i]+1,1,color);}}
  poly(cursor,ink);poly([[1095,468],[1095,514],[1109,501],[1124,527],[1129,524],[1114,497],[1132,497]],paper);
  fillRect(0,590,W,40,paper);
  text('FIKTIVES MAGAZIN / REALE FACHRECHERCHE / FOLGENREICH',48,602,3,ink);
 } else if(c.context_editorial_card===true){
  const ink=[21,21,21],paper=[244,241,232],neon=[232,255,0],gray=[87,87,81];
  fillRect(0,0,W,H,paper);fillRect(0,0,W,112,ink);fillRect(0,112,W,9,neon);
  text('WHITE TRASH & WHITEPAPERS',50,24,5,paper);
  text('THE 2027 ISSUE / 12 2026',50,72,3,neon);
  text('KI-LESBAR.',49,177,13,ink);
  fillRect(41,290,1118,110,neon);text('ABER LIEST DIE KI AUCH?',59,315,8,ink);
  text('SEO / GEO / CONTEXT VERIFICATION',50,440,4,gray);
  fillRect(50,507,1100,3,ink);text('ZUGRIFF IST KEIN KONTEXTNACHWEIS.',50,532,4,ink);
  fillRect(0,590,W,40,ink);text('FIKTIVES MAGAZIN / REALE FACHRECHERCHE / FOLGENREICH',45,604,3,paper);
 } else if(c.easter_offer_card===true){
  const cream=[255,249,229],green=[33,79,61],mint=[219,239,214],pink=[239,155,174],yellow=[246,202,91],blue=[124,181,205],white=[255,255,248];
  fillRect(0,0,W,H,mint);fillRect(0,0,19,H,green);fillRect(45,45,1110,540,cream);
  fillRect(45,45,1110,8,green);
  function egg(cx,cy,rx,ry,color,stripe){
   for(let dy=-ry;dy<=ry;dy++){const taper=0.88+0.12*dy/ry;const dx=rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry)))*taper;fillRect(cx-dx,cy+dy,2*dx+1,1,Math.abs(dy)<10||Math.abs(dy+32)<5?stripe:color);}
  }
  egg(875,251,83,121,pink,white);egg(1015,319,79,112,yellow,green);egg(820,399,72,101,blue,white);
  for(let i=0;i<6;i++){const x=760+i*61;fillRect(x,515,3,26,green);fillRect(x-8,510,19,8,i%2?pink:yellow);}
  text('FRUEHLINGSANGEBOTE',90,112,4,green);
  text('OSTERN',90,195,11,green);text('KANN KOMMEN.',90,286,8,green);
  fillRect(90,374,525,3,green);text('GESCHENKE FUERS NEST',90,411,4,green);
  fillRect(0,585,W,45,green);text('FIKTIVES OSTERANGEBOT / FOLGENREICH',65,599,3,white);
 } else if(c.christmas_invitation_card===true){
  // Self-contained festive corporate invitation: no real venue, date or booking.
  const forest=[18,55,45],deep=[11,36,31],paper=[251,244,227],ink=[27,62,51],gold=[184,142,70],lightGold=[234,203,139],pine=[47,89,66];
  fillRect(0,0,W,H,forest);fillRect(29,24,1142,582,lightGold);fillRect(31,26,1138,578,deep);
  fillRect(100,65,1008,518,[7,28,23]);fillRect(90,53,1020,518,paper);
  fillRect(104,67,992,2,gold);fillRect(104,555,992,2,gold);
  fillRect(104,67,2,490,gold);fillRect(1094,67,2,490,gold);
  function centered(line,y,scale,color){const n=letters(line).length,s=Math.min(scale,Math.floor(1040/(Math.max(1,n)*6)));text(line,Math.floor((W-n*6*s+s)/2),y,s,color);}
  function star(x,y,r,color){fillRect(x-1,y-r,3,r*2+1,color);fillRect(x-r,y-1,r*2+1,3,color);for(let k=1;k<=Math.floor(r/2);k++){fillRect(x+k,y+k,2,2,color);fillRect(x-k,y+k,2,2,color);fillRect(x+k,y-k,2,2,color);fillRect(x-k,y-k,2,2,color);}}
  // Stylised pine branches and small gold stars, away from text.
  for(let side of [-1,1]){const ox=600+side*444;for(let i=0;i<48;i++){const y=78+i*2,x=ox-side*i*.83;fillRect(x,y,3,3,pine);if(i%4===0){for(let k=0;k<19;k++){fillRect(x+side*k,y+Math.floor(k*.52),2,2,pine);fillRect(x-side*k,y+Math.floor(k*.73),2,2,forest);}}}}
  for(const [x,y,r] of [[600,104,16],[550,103,5],[650,103,5],[180,507,10],[1020,507,10],[147,474,6],[1053,474,6]])star(x,y,r,gold);
  centered('EINLADUNG ZUR',144,4,ink);
  centered('WEIHNACHTSFEIER',187,7,ink);
  fillRect(413,260,374,2,gold);
  centered('EIN GEMEINSAMES JAHR.',291,5,ink);
  centered('EINE GEMEINSAME ZUKUNFT.',342,5,ink);
  centered('EIN ABEND FUER UNS.',412,3,ink);
  centered('MIT ANSPRACHE DER GESCHAEFTSFUEHRUNG',452,3,ink);
  centered('F0LG3NR31CH',514,3,gold);
  centered('FIKTIVE EINLADUNG / ROMANFOLGE 15',591,2,lightGold);
 } else if(c.robot_advent_card===true){
  const pine=[15,54,47],deep=[9,37,34],cream=[255,244,217],gold=[233,188,103],red=[166,49,53],metal=[177,198,190],dark=[42,68,65],light=[224,235,217];
  fillRect(0,0,W,H,pine);fillRect(0,0,W,14,gold);
  for(let i=0;i<50;i++){let x=(i*137+13)%W,y=30+(i*83)%545;fillRect(x,y,2+i%4,2+i%4,gold);}
  fillRect(45,50,8,35,gold);text('ADVENTSKALENDER',70,55,4,cream);
  text('24 TUERCHEN.',45,137,9,cream);text('EIN ROBOTER.',45,235,9,gold);
  fillRect(45,330,610,3,gold);text('JEDEN TAG EIN BAUTEIL',45,361,4,cream);
  text('AN HEILIGABEND FERTIG.',45,405,4,cream);
  // 24 numbered doors on a cardboard box.
  fillRect(690,90,462,440,deep);fillRect(676,74,462,440,red);fillRect(693,91,428,406,cream);
  for(let i=0;i<24;i++){let x=705+(i%6)*68,y=103+Math.floor(i/6)*96;fillRect(x,y,62,86,i%2?pine:red);text(String(i+1),x+9,y+8,2,cream);fillRect(x+51,y+39,5,8,gold);}
  // Assembled toy robot in front of the package. Mechanical joints and screws.
  fillRect(873,203,126,98,deep);fillRect(883,193,126,98,metal);fillRect(895,207,102,67,dark);
  fillRect(908,224,24,19,gold);fillRect(960,224,24,19,gold);fillRect(929,257,31,4,light);
  fillRect(938,172,8,21,metal);fillRect(930,165,24,10,gold);
  fillRect(926,291,38,18,dark);fillRect(869,307,148,105,deep);fillRect(879,297,128,105,metal);
  fillRect(893,313,99,65,pine);fillRect(905,328,75,5,gold);fillRect(905,348,37,8,light);
  fillRect(849,310,27,80,metal);fillRect(1010,310,27,80,metal);fillRect(840,378,36,18,dark);fillRect(1010,378,36,18,dark);
  fillRect(891,402,33,67,metal);fillRect(962,402,33,67,metal);fillRect(881,459,52,19,dark);fillRect(953,459,52,19,dark);
  fillRect(0,583,W,47,deep);text('FIKTIVE WERBUNG - ROMANFOLGE 14 - KEIN KAUFANGEBOT',45,597,3,cream);
 } else if(c.echt_jetzt_card===true){
  // Original satirical vector-like raster artwork, generated without external assets.
  const dark=[17,46,38],cream=[255,246,222],gold=[255,205,91],pink=[223,98,91],red=[158,44,54],green=[40,114,76],white=[255,255,248];
  fillRect(0,0,W,H,dark);
  fillRect(0,0,W,12,gold);
  // A completely implausible Christmas dinner: an octopus chef balancing
  // eight festive puddings, rendered as intentionally artificial illustration.
  function oval(cx,cy,rx,ry,color){for(let dy=-ry;dy<=ry;dy++){const dx=rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry)));fillRect(cx-dx,cy+dy,2*dx+1,1,color);}}
  function arm(x0,y0,x1,y1,bend){for(let t=0;t<=1;t+=.009){const x=x0+(x1-x0)*t+Math.sin(Math.PI*t)*bend,y=y0+(y1-y0)*t;oval(x,y,13-4*t,13-4*t,pink);}}
  for(let i=0;i<36;i++){const x=805+(i*131)%360,y=30+(i*71)%510;oval(x,y,2+i%4,2+i%4,gold);}
  oval(978,493,197,38,[12,27,24]);oval(978,485,179,28,cream);oval(978,482,145,16,[204,190,155]);
  for(let i=0;i<8;i++){
   const x=822+(i%4)*104,y=i<4?266:400;
   arm(976,332,x,y+18,i%2?18:-18);
   oval(x,y+17,38,8,cream);oval(x,y,21,22,red);oval(x,y-10,24,8,white);oval(x,y-21,5,5,gold);
  }
  oval(976,308,72,69,pink);
  oval(951,300,11,13,white);oval(1002,300,11,13,white);
  oval(951,302,5,7,dark);oval(1002,302,5,7,dark);
  oval(977,327,18,9,red);
  fillRect(930,219,92,39,cream);
  oval(922,212,30,29,white);oval(975,197,37,39,white);oval(1029,211,30,30,white);
  fillRect(936,245,78,5,[196,181,147]);
  // A festive wreath atop the chef's hat.
  for(let i=0;i<14;i++){const a=i*Math.PI/7;oval(976+Math.cos(a)*27,154+Math.sin(a)*11,8,6,green);}
  oval(976,153,5,5,red);
  fillRect(778,525,400,48,gold);text('GARANTIERT MENSCHLICH',793,541,3,dark);
  // Add a literal question mark even though the legacy bitmap font has none.
  fillRect(1150,537,14,4,dark);fillRect(1160,541,4,10,dark);fillRect(1155,550,9,4,dark);fillRect(1155,554,4,5,dark);fillRect(1155,564,4,4,dark);
  fillRect(50,52,8,40,gold);text('ECHT JETZT',75,57,5,cream);
  text('AGENTUR FUER',50,112,4,gold);text('MENSCHLICHE BILDGESTALTUNG',50,148,4,gold);
  text('DIESES BILD',48,218,10,cream);text('IST KI.',48,307,13,gold);
  text('DIE ANDEREN',49,432,7,cream);text('VIELLEICHT NICHT.',49,493,7,cream);
  fillRect(0,590,W,40,[10,30,25]);text('KI-UNTERSTUETZT ERSTELLTE GRAFIK / FIKTIVE AGENTUR / FOLGENREICH',45,600,3,cream);
 } else if(c.bingo_card===true) {
  // Deterministic author-approved social teaser. Built in the Reader; no additional AI image asset.
  const navy=[23,39,54], cream=[255,248,236], ink=[27,48,62],
    gold=[255,183,108], orange=[235,109,65], paper=[249,241,226], line=[58,80,95];
  fillRect(0,0,W,H,navy);
  fillRect(0,0,W,19,orange);
  fillRect(40,29,12,38,gold);
  text('F0LG3NR31CH',68,38,5,cream);
  text('BUZZWORD BINGO',51,98,6,gold);
  const cells=[
   ['NEXT','GEN'],['AI','PROMPTING'],['AGENTIC','WORKFLOW'],['TECH','DEBT'],['VALUE','STREAM'],
   ['RUBBER','DUCK'],['ZERO','FRICTION'],['CLOUD','SYNERGY'],['HIGH','IMPACT'],['YAK','SHAVING'],
   ['PROMPT','MASTER'],['LOW','HANGING'],['FREIFELD','BINGO'],['SKILLSET','LEVEL'],['HEISEN','BUG'],
   ['HUMAN','IN LOOP'],['DEEP','DIVE'],['BIG','PICTURE'],['END TO','END'],['META','VERSE'],
   ['DIGITAL','NATIVE'],['QUICK','WIN'],['AI','GOVERNANCE'],['PROD','DEPLOY'],['ANALOG','VETERAN']
  ];
  for(let i=0;i<25;i++){
   const col=i%5,row=Math.floor(i/5),x=50+col*115,y=160+row*80;
   fillRect(x,y,115,80,line);
   fillRect(x+2,y+2,111,76,i===12?gold:paper);
   const lines=cells[i];
   for(let j=0;j<lines.length;j++)
    text(lines[j],x+7,y+17+j*24,2,ink);
   if([1,7,19,23].includes(i)){
    // Crossed-out fields deliberately resemble a partly played Bingo card.
    for(let k=0;k<43;k++){
      fillRect(x+33+k,y+17+k,3,3,orange);
      fillRect(x+77-k,y+17+k,3,3,orange);
    }
   }
  }
  fillRect(683,156,8,382,orange);
  text('DIE FEHLENDE',722,183,5,cream);
  text('UEBERSETZUNGS',722,241,5,cream);
  text('FUNKTION',722,307,7,gold);
  text('WAS LERNEN',721,408,4,cream);
  text('WIR HIER',721,449,5,cream);
  fillRect(719,523,440,3,gold);
  text('100% BUZZWORD-FREE',721,545,3,gold);
  fillRect(0,589,W,41,navy);
  text('FIKTIVE BINGO-KARTE - ROMANFOLGE 13',52,599,3,cream);
 } else if(c.transit_card===true) {
  // Self-contained, clearly fictional commuter monthly pass. Not a real transit ticket.
  const navy=[17,43,54],teal=[35,108,108],light=[229,240,219],
   paper=[255,250,236],yellow=[238,203,105],white=[250,252,244],muted=[147,185,178];
  fillRect(0,0,W,H,navy);
  fillRect(566,0,634,H,light);
  // Abstract transit lines behind the ticket; no real operator logo, barcode or QR code.
  for(let i=0;i<7;i++){
   fillRect(600+i*83,0,3,H,[197,217,198]);
   fillRect(566,58+i*78,634,3,[197,217,198]);
  }
  fillRect(38,55,9,43,yellow);
  text('F0LG3NR31CH',70,61,5,white);
  text('JEDEN TAG.',39,174,9,white);
  text('SCHON DA.',39,271,9,yellow);
  fillRect(40,397,460,3,muted);
  text('FUER BERUFSPENDLER',40,423,5,light);
  text('DEIN WEG ZUR ARBEIT',40,467,4,light);
  // Ticket on the right: readable product-first presentation.
  fillRect(629,99,527,418,[56,106,99]);
  fillRect(617,85,527,418,paper);
  fillRect(617,85,527,100,teal);
  text('MONATSKARTE',655,112,7,white);
  fillRect(655,209,445,3,[172,194,178]);
  text('BERUFSPENDLER',657,235,6,navy);
  text('NOV 2026',657,313,8,teal);
  fillRect(654,411,420,2,[172,194,178]);
  text('EINSTEIGEN. ANKOMMEN.',655,431,3,navy);
  // Distinct non-machine-readable decorative stripes.
  for(let i=0;i<9;i++)fillRect(1005+i*10,358,4,31,i%2?teal:yellow);
  fillRect(0,582,W,48,navy);
  text('FIKTIVE MONATSKARTE - KEIN GUELTIGER FAHRSCHEIN - FOLGE 11',37,597,3,white);
 } else if(c.bakery_card===true){
  const cream=[251,232,197],espresso=[55,34,27],wood=[138,78,44],gold=[233,174,74],
    dark=[83,49,31],crust=[194,113,50],bread=[240,179,97],cheese=[249,207,103];
  fillRect(0,0,W,H,espresso);fillRect(675,0,525,H,cream);
  for(let y=0;y<H;y+=53)fillRect(675,y,525,2,[236,204,156]);
  fillRect(706,170,463,352,wood);fillRect(722,193,431,311,[90,58,40]);
  fillRect(703,476,473,31,[67,37,24]);
  function oval(cx,cy,rx,ry,color){for(let dy=-ry;dy<=ry;dy++){const dx=rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry)));fillRect(cx-dx,cy+dy,2*dx+1,1,color);}}
  for(const [cx,cy,rx,ry] of [[807,306,75,63],[963,306,77,62],[1097,307,70,60],[877,423,76,57],[1036,425,83,55]]){
   oval(cx,cy+6,rx+4,ry+3,[69,43,30]);oval(cx,cy,rx,ry,crust);oval(cx-4,cy-7,rx-12,ry-14,bread);
   for(let j=0;j<9;j++){const xx=cx-36+((j*19)%77),yy=cy-23+((j*29)%48);oval(xx,yy,15,7,cheese);}
  }
  fillRect(0,0,675,615,espresso);fillRect(35,48,9,41,gold);
  text('F0LG3NR31CH',65,56,5,cream);text('BAECKEREI',55,138,6,gold);
  text('WIR HABEN',55,226,10,cream);text('NOCH KAESE.',55,316,10,gold);
  fillRect(54,406,570,4,gold);
  text('ZWOELF AUF DER KARTE',55,438,4,cream);
  text('FUENF IN DER AUSLAGE',55,480,4,cream);
  fillRect(0,588,W,42,dark);text('FIKTIVE BAECKEREIANZEIGE - ROMANFOLGE 07',50,599,3,cream);
 } else if(c.chocolate_card===true){
  const cream=[253,235,213],dark=[47,25,26],choco=[105,54,40],
   cake=[143,83,51],icing=[67,34,30],gold=[232,178,106],plate=[241,221,192];
  fillRect(0,0,W,H,dark);fillRect(734,0,466,H,[235,205,174]);
  function oval(cx,cy,rx,ry,color){for(let dy=-ry;dy<=ry;dy++){const dx=rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry)));fillRect(cx-dx,cy+dy,2*dx+1,1,color);}}
  oval(957,454,204,97,plate);oval(957,450,175,65,[218,185,148]);
  for(let y=230;y<455;y++){const spread=(y-230)/225;fillRect(812+spread*10,y,280-spread*75,1,cake);}
  for(let y=210;y<250;y++){const spread=(y-210)/40;fillRect(804+spread*8,y,288-spread*4,1,icing);}
  for(let y=261;y<274;y++)fillRect(818,y,259,1,icing);
  for(let y=348;y<361;y++)fillRect(827,y,226,1,icing);
  for(let i=0;i<26;i++){const x=823+(i*53)%240,y=275+(i*43)%155;fillRect(x,y,2+i%3,3,choco);}
  oval(917,212,25,10,[156,96,71]);oval(978,203,23,9,[184,117,82]);
  fillRect(0,0,750,630,dark);fillRect(40,52,8,38,gold);
  text('F0LG3NR31CH',72,58,5,cream);
  text('SCHOKO-',49,126,11,cream);text('KUCHEN',49,219,11,cream);
  text('FERTIG?',49,325,8,gold);
  fillRect(48,405,632,3,gold);
  text('200 G SCHOKOLADE / 150 G BUTTER',50,429,3,cream);
  text('140 G ZUCKER / 3 EIER',50,456,3,cream);
  text('120 G MEHL / 1 TL BACKPULVER',50,483,3,cream);
  text('175 C  /  25-30 MIN',50,523,4,gold);
  text('STAEBCHENPROBE',50,561,4,cream);
  fillRect(0,608,W,22,[76,45,37]);
  text('FIKTIVE REZEPTKARTE - ROMANFOLGE 08',46,613,2,cream);
 } else
 if(c.calendar_card===true) {
  const cream=[250,247,236],ink=[30,48,62],mint=[210,238,223],
   green=[57,151,112],dark=[28,100,80],orange=[247,180,66],
   paper=[255,254,249],grid=[195,205,196],white=[255,255,255];
  fillRect(0,0,W,H,cream); fillRect(0,0,542,H,mint);
  fillRect(58,57,7,43,dark);
  text('F0LG3NR31CH',85,67,4,ink);
  text('FAMILIEN-',58,134,9,ink);
  text('KALENDER',58,211,9,ink);
  function oval(cx,cy,rx,ry,color) {
   for(let dy=-ry;dy<=ry;dy++){
    const dx=rx*Math.sqrt(Math.max(0,1-(dy*dy)/(ry*ry)));
    fillRect(cx-dx,cy+dy,2*dx+1,1,color);
   }
  }
  // A friendly, slightly blocky cartoon dinosaur with tail, feet and back plates.
  for(let x=107;x<266;x++){
    const t=(x-107)/159,half=8+37*t;
    fillRect(x,421-half,1,2*half,green);
  }
  oval(278,416,136,86,green);
  fillRect(340,336,53,93,green);
  oval(390,338,92,64,green);
  oval(425,369,71,25,green);
  oval(333,481,25,43,dark);oval(240,478,25,45,dark);
  fillRect(306,509,66,16,dark);fillRect(214,512,65,15,dark);
  for(let i=0;i<5;i++){
   const x=187+i*37,y=344+(i%2)*3;
   for(let yy=0;yy<29;yy++)fillRect(x+Math.floor(yy/3),y+yy,26-Math.floor(yy/3),1,dark);
  }
  oval(411,316,15,20,white);oval(416,316,5,8,ink);
  fillRect(453,347,8,7,dark);fillRect(409,375,56,4,dark);
  // Sale sticker is a fictional visual joke, not a real checkout offer.
  fillRect(59,532,444,57,orange); fillRect(64,537,434,47,orange);
  text('100% RABATT',78,548,6,ink);
  // Right-hand paper calendar with actual ruled entries.
  fillRect(578,87,567,475,[191,205,197]);fillRect(565,75,567,475,paper);
  fillRect(565,75,567,78,dark);
  text('FREITAG',600,100,6,white);
  text('07 12',598,183,4,dark);text('FRUEHSTUECK',768,183,4,ink);
  fillRect(597,238,500,2,grid);
  text('15 05',598,255,4,dark);text('SCHULE',768,255,4,ink);
  fillRect(597,309,500,2,grid);
  text('15 45',598,329,4,dark);text('KITA',768,329,4,ink);
  fillRect(597,381,500,2,grid);
  fillRect(596,400,503,94,[235,245,229]);
  fillRect(596,400,8,94,green);
  text('RESTAURANT',626,425,6,ink);
  fillRect(597,509,502,2,grid);
  fillRect(0,596,W,34,ink);
  text('FIKTIVE KALENDERWERBUNG - ROMANFOLGE 06',39,604,3,white);
 } else if(c.recipe_card===true) {
  const wood=[198,166,124],paper=[247,239,217],ink=[55,69,43],
   olive=[113,130,82],red=[157,78,54],cream=[228,212,167];
  fillRect(0,0,W,H,wood);
  for(let y=0;y<H;y+=54)fillRect(0,y,W,2,[180,143,106]);
  for(let x=35;x<480;x+=114)fillRect(x,0,2,H,[190,154,115]);
  function oval(cx,cy,rx,ry,color){
   for(let dy=-ry;dy<=ry;dy++){
    const dx=rx*Math.sqrt(Math.max(0,1-(dy*dy)/(ry*ry)));
    fillRect(cx-dx,cy+dy,2*dx+1,1,color);
   }
  }
  // Meal-prepped bowl: golden rice, roasted aubergine, chickpeas and garnish.
  oval(275,303,228,228,[119,92,69]);
  oval(275,294,218,213,[238,224,192]);
  oval(275,294,193,186,[234,174,51]);
  for(let i=0;i<600;i++){
   const a=i*2.39996,r=182*Math.sqrt(((i*97)%601)/601);
   fillRect(275+Math.cos(a)*r,294+Math.sin(a)*r,3+(i%3),2,[245,203,86]);
  }
  for(const [x,y,rx,ry] of [[189,223,55,31],[306,241,71,37],[247,358,78,33],[351,338,53,32]]){
   oval(x,y,rx+5,ry+5,[70,57,50]);
   oval(x,y,rx,ry,[78,45,75]);
   oval(x,y,rx-11,ry-9,[142,83,54]);
   oval(x-8,y-5,rx-23,ry-18,[183,120,68]);
  }
  for(let i=0;i<38;i++){
   const a=i*2.76, r=158*Math.sqrt(((i*67)%41)/41),
    x=275+Math.cos(a)*r,y=294+Math.sin(a)*r;
   oval(x,y,7,6,i%2?[196,141,70]:[227,176,89]);
  }
  for(let i=0;i<43;i++){
   const a=i*2.47, r=159*Math.sqrt(((i*23)%47)/47);
   const col=i%3===0?[134,38,43]:i%3===1?[42,112,61]:[60,132,77];
   oval(275+Math.cos(a)*r,294+Math.sin(a)*r,5+i%3,3+i%2,col);
  }
  // Off-white recipe card, deliberately independent of the standard campaign.
  fillRect(533,39,624,555,[124,101,74]);
  fillRect(522,28,624,555,paper);
  fillRect(542,49,584,510,olive);
  fillRect(545,52,578,504,paper);
  fillRect(557,85,10,24,red);
  text('AUS DER ADMIN-KUECHE',580,83,4,ink);
  fillRect(565,134,535,3,olive);
  text('AUBERGINE.',568,173,8,ink);
  text('REIS. REST.',568,249,8,ink);
  text('ZUTATEN',568,347,4,red);
  fillRect(568,380,517,2,[180,171,139]);
  text('REIS / AUBERGINE',568,402,4,ink);
  text('KICHERERBSEN / KRAEUTER',568,439,3,ink);
  text('PISTAZIEN / GRANATAPFEL',568,470,3,ink);
  fillRect(557,508,557,35,red);
  text('REZEPT FUER EINEN FREITAG',573,516,3,paper);
  // Obvious fiction disclosure while retaining a playful food-first teaser.
  fillRect(0,577,W,53,ink);
  text('F0LG3NR31CH',38,591,4,paper);
  text('FIKTIVES REZEPT - ROMANFOLGE '+String(position).padStart(2,'0'),620,592,3,paper);
 } else {
 // Design is deterministic: a brand strip, campaign message, and conspicuous fiction disclosure.
 fillRect(72,54,12,72,accent);
 text('f0lg3nr31ch',110,63,8,fg);
 text('NINE TO FIVE. AND BEYOND.',110,127,3,muted);
 const category=c.category.split('·')[0].trim();
 text(category,72,179,4,accent);
 for(let i=0;i<c.image_lines.length;i++)text(c.image_lines[i],72,237+i*95,13,fg);
 fillRect(72,440,1060,2,accent);
 for(let i=0;i<c.image_detail.length;i++)text(c.image_detail[i],72,472+i*39,5,muted);
 fillRect(72,579,1056,1,muted);
 text('FIKTIVE AGENTURKAMPAGNE - ROMANFOLGE '+String(position).padStart(2,'0'),72,594,3,accent);
 }

 const stride=W*3,raw=Buffer.alloc((stride+1)*H);
 for(let y=0;y<H;y++)data.copy(raw,y*(stride+1)+1,y*stride,(y+1)*stride);
 const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(W,0);ihdr.writeUInt32BE(H,4);ihdr[8]=8;ihdr[9]=2;
 return Buffer.concat([
  Buffer.from([137,80,78,71,13,10,26,10]),
  chunk('IHDR',ihdr),
  chunk('IDAT',deflateSync(raw,{level:9})),
  chunk('IEND',Buffer.alloc(0))
 ]);
}
