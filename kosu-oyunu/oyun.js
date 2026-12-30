(()=>{'use strict';
const $=i=>document.getElementById(i), N=81, TAU=Math.PI*2;
const kis=(v,a,b)=>Math.max(a,Math.min(b,v)), no=i=>String(i+1).padStart(2,'0');
const tohum=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- kayıt ---------- */
const ANAHTAR='kosu81';
let K={acik:0,il:0,yol:0,can:3,puan:0,urun:0,rekor:0,kiyafet:0,ses:true,muzik:true,titre:true,hepsi:false,foto:null,
  yuz:{ten:1,sac:0,renk:0,sakal:0,gozluk:0}};
try{const k=JSON.parse(localStorage.getItem(ANAHTAR));if(k)K={...K,...k,yuz:{...K.yuz,...k.yuz}}}catch{}
const kaydet=()=>{try{localStorage.setItem(ANAHTAR,JSON.stringify(K))}catch{}};

/* ---------- ses ---------- */
let ac=null,mzk=null,mGain;
const sesAc=()=>{try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state=='suspended')ac.resume()}catch{}};
const ton=(f,t,s,tip='triangle',v=.12,f2=f,h)=>{if(!ac)return;const o=ac.createOscillator(),a=ac.createGain();o.type=tip;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+s);a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0008,t+s);o.connect(a).connect(h||ac.destination);o.start(t);o.stop(t+s+.02)};
const SES={zipla:t=>ton(300,t,.16,'triangle',.14,620),kay:t=>ton(260,t,.18,'sawtooth',.05,110),al:t=>{ton(880,t,.07,'square',.05);ton(1320,t+.06,.12,'square',.05)},carp:t=>{ton(170,t,.3,'sawtooth',.18,50)},can:t=>[523,659,784].forEach((f,i)=>ton(f,t+i*.08,.18,'triangle',.13)),il:t=>[392,523,659,784].forEach((f,i)=>ton(f,t+i*.11,.26,'triangle',.13)),bitti:t=>[440,370,311,262].forEach((f,i)=>ton(f,t+i*.16,.3,'triangle',.13))};
const cal=a=>{if(K.ses&&ac)SES[a](ac.currentTime)};
const titre=ms=>{if(K.titre)try{navigator.vibrate?.(ms)}catch{}};
// 9/8'lik, hicaz dizisinde kısa bir döngü (özgün ezgi)
const DIZI=[293.7,311.1,370,392,440,466.2,523.3,587.3],EZGI=[0,-1,1,-1,2,-1,3,2,1, 2,-1,3,-1,4,-1,5,4,3, 4,-1,3,-1,2,-1,3,2,1, 2,-1,1,-1,0,-1,1,0,-1, 4,-1,4,-1,7,-1,6,5,4, 5,-1,4,-1,3,-1,4,3,2, 3,-1,2,-1,1,-1,2,1,0, 1,-1,0,-1,0,-1,-1,-1,-1];
let mi=0,mt=0;
const muzikVur=()=>{if(!ac||!mGain)return;while(mt<ac.currentTime+.25){const v=mi%9,n=EZGI[mi%EZGI.length];if(n>=0)ton(DIZI[n],mt,.24,'triangle',.5,DIZI[n],mGain);if([0,2,4,6].includes(v))ton(v?120:85,mt,.12,'sine',.9,50,mGain);else if(v>6)ton(420,mt,.04,'square',.12,300,mGain);mt+=.155;mi++}};
const muzik=ac2=>{if(ac2&&K.muzik&&ac){if(mzk)return;mGain=ac.createGain();mGain.gain.value=.13;mGain.connect(ac.destination);mt=ac.currentTime+.05;mzk=setInterval(muzikVur,90)}else if(mzk){clearInterval(mzk);mzk=null;mGain.disconnect();mGain=null}};

/* ---------- karakter ---------- */
const TEN=['#f8d9bd','#eebd93','#d69c6d','#a86f45','#6f4630'],SACR=['#241a16','#5a3822','#a8713a','#d9b45f','#8d8d92','#a33a22'];
const SEC={sac:['Kısa','Dalgalı','Kıvırcık','Uzun','Saçsız'],sakal:['Yok','Kirli sakal','Sakal','Bıyık'],gozluk:['Yok','Gözlük','Güneş gözlüğü']};
const KIYAFET=[
 {ad:'Eşofman',ust:'#d8232a',kol:'#d8232a',pan:'#d8232a',ayak:'#fff',serit:'#fff'},
 {ad:'Kot ve tişört',ust:'#fdfdfd',kol:'ten',ustkol:'#fdfdfd',pan:'#3c62a0',ayak:'#e2453c'},
 {ad:'Kırmızı beyaz forma',ust:'#fff',kol:'ten',ustkol:'#d8232a',pan:'ten',sort:'#d8232a',corap:'#fff',ayak:'#22262e',bant:'#d8232a',no:'10'},
 {ad:'Takım elbise',ust:'#27324d',kol:'#27324d',pan:'#27324d',ayak:'#3a2318',kravat:'#d8232a'},
 {ad:'Efe',ust:'#7a1f2b',kol:'#f4eee0',pan:'ten',sort:'#24407a',corap:'#fff',ayak:'#5a2f1c',kusak:'#e0a021',sirma:'#e8b72c',sapka:'fes'},
 {ad:'Karadeniz',ust:'#23232b',kol:'#23232b',pan:'#23232b',ayak:'#111',kusak:'#8a1f2b',sirma:'#cfd5de',sapka:'baslik',bol:1},
 {ad:'Köylü',ust:'#6d5638',kol:'#f0e8d6',pan:'#54603f',ayak:'#22262e',sapka:'kasket',bol:1},
 {ad:'Kışlık mont',ust:'#f08a1c',kol:'#f08a1c',pan:'#39414f',ayak:'#7a4a2c',sapka:'bere',atki:'#2c7fd1',kabarik:1}];
let fotoImg=null;
const fotoYukle=()=>{if(!K.foto){fotoImg=null;return}const i=new Image;i.onload=()=>{fotoImg=i;yuzCiz();if(!$('kiyafet').hidden)kiyafetCiz()};i.src=K.foto};
const kose=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()};
const uzuv=(c,p,r,w)=>{c.strokeStyle=r;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()};
// kafa: merkez 0,0; yarıçap ~26; sağa bakar
function kafa(c,o,goz=1){
  const y=K.yuz,ten=TEN[y.ten],sac=SACR[y.renk],el=(x,yy,a,b,r)=>{c.fillStyle=r;c.beginPath();c.ellipse(x,yy,a,b,0,0,TAU);c.fill()};
  if(fotoImg){c.save();el(0,0,26.5,31.5,'#fff');c.beginPath();c.ellipse(0,0,24.5,29.5,0,0,TAU);c.clip();c.drawImage(fotoImg,-24.5,-29.5,49,59);c.restore()}
  else{
    if(y.sac==3){c.fillStyle=sac;kose(c,-27,-14,30,46,12)}
    if(y.sac==2)for(let i=0;i<9;i++){const a=2.4+i*.42;el(Math.cos(a)*23,Math.sin(a)*24-3,10,10,sac)}
    el(0,0,24,27,ten);el(-7,3,5,7,ten);
    c.save();c.beginPath();c.ellipse(0,0,24,27,0,0,TAU);c.clip();
    c.fillStyle='rgba(60,20,30,.13)';c.fillRect(-26,-30,13,60);
    if(y.sakal==1||y.sakal==2){c.globalAlpha=y.sakal==1?.35:1;c.fillStyle=sac;c.beginPath();c.moveTo(-26,0);c.lineTo(-12,2);c.quadraticCurveTo(-6,12,8,9);c.quadraticCurveTo(18,8,26,4);c.lineTo(26,30);c.lineTo(-26,30);c.fill();c.globalAlpha=1}
    if(y.sac!=4){c.fillStyle=sac;c.beginPath();c.moveTo(-26,6);c.lineTo(-15,4);c.lineTo(-13,-8);if(y.sac==1)c.bezierCurveTo(-4,-20,6,-4,14,-14);else c.quadraticCurveTo(4,-13,19,-15);c.lineTo(28,-20);c.lineTo(20,-32);c.lineTo(-28,-32);c.fill()}
    c.restore();
    if(y.sac==1)for(const a of[-16,-5,7,16])el(a,-23,8,7,sac);
    el(-13,4,4.5,6,ten);el(-13,4,2,3,'rgba(120,50,40,.3)');
    for(const x of[4,16]){if(goz){el(x,0,4,5,'#fff');el(x+1.3,.5,2.3,3,'#2a1a14')}else uzuv(c,[x-3,1,x+3,1],'#2a1a14',2);uzuv(c,[x-4,-8,x+4,-9],y.sac==4&&y.renk==4?'#777':sac,2.4)}
    uzuv(c,[11,3,14,8,10,9],'rgba(120,50,40,.45)',2);
    if(y.sakal>1){c.fillStyle=sac;c.beginPath();c.moveTo(0,14);c.quadraticCurveTo(10,7,21,13);c.quadraticCurveTo(10,15,0,14);c.fill()}
    c.strokeStyle='#8e2f2c';c.lineWidth=2.4;c.beginPath();c.arc(10,13,6,.3,2.6);c.stroke();
    if(y.gozluk){c.lineWidth=2.2;c.strokeStyle='#1c1c22';for(const x of[4,17]){c.beginPath();c.ellipse(x,0,6.5,6.5,0,0,TAU);if(y.gozluk==2){c.fillStyle='#1c1c22';c.fill()}c.stroke()}uzuv(c,[-2,-1,-13,0],'#1c1c22',2)}
  }
  const u=fotoImg?-5:0;c.save();c.translate(0,u);
  if(o.sapka=='kasket'){c.fillStyle='#4d4a44';c.beginPath();c.ellipse(-2,-19,28,13,-.06,0,TAU);c.fill();c.fillStyle='#35332f';c.beginPath();c.ellipse(20,-14,15,4.5,.12,0,TAU);c.fill()}
  if(o.sapka=='bere'){c.fillStyle='#d8232a';c.beginPath();c.ellipse(0,-13,26.5,21,0,Math.PI,0);c.fill();c.fillStyle='#fff';kose(c,-27.5,-18,55,8,4);el(0,-36,7,7,'#fff')}
  if(o.sapka=='fes'){c.fillStyle='#b01f2c';c.beginPath();c.moveTo(-22,-15);c.lineTo(-17,-40);c.lineTo(17,-40);c.lineTo(22,-15);c.fill();c.fillStyle='#e0a021';kose(c,-25,-21,50,8,4);for(let i=0;i<6;i++)el(-20+i*8,-13,3,3,['#fff','#2c7fd1','#ffcb1f'][i%3]);uzuv(c,[0,-40,-20,-36,-25,-20],'#222',2.5)}
  if(o.sapka=='baslik'){c.fillStyle='#23232b';c.beginPath();c.ellipse(-1,-12,27.5,23,0,Math.PI,0);c.fill();kose(c,-28,-17,56,8,4);uzuv(c,[-24,-14,-36,-4,-34,12],'#23232b',7);uzuv(c,[-25,-12,-32,4],'#cfd5de',1.6)}
  if(o.bant){c.fillStyle=o.bant;kose(c,-25,-19,50,6,2)}
  c.restore();
}
// ayak 0,0'da; sağa koşar
function kosucu(c,o,faz,durum='kos',goz=1){
  const ten=TEN[K.yuz.ten],r=x=>x=='ten'?ten:x,otur=durum=='kay',hav=durum=='hava';
  const zip=durum=='kos'?-Math.abs(Math.cos(faz))*5:0;
  const kx=otur?-4:0,ky=otur?-15:-46+zip,gx=otur?-26:7,gy=otur?-40:-86+zip;
  const bacak=(p,koyu)=>{let a=.12+.85*Math.sin(p),d=.15+1.25*Math.max(0,Math.cos(p));if(hav){a=koyu?-.5:.95;d=koyu?.9:1.2}if(otur){a=koyu?1.75:1.45;d=koyu?.5:-.05}if(durum=='dur'){a=koyu?-.1:.12;d=.04}
    const L=24,dx=kx+Math.sin(a)*L,dy=ky+Math.cos(a)*L,ax=dx+Math.sin(a-d)*L,ay=dy+Math.cos(a-d)*(L-2),w=o.bol?17:13;
    uzuv(c,[kx,ky,dx,dy,ax,ay],r(o.pan),o.pan=='ten'?10:w-1);
    if(o.sort)uzuv(c,[kx,ky,kx+(dx-kx)*.8,ky+(dy-ky)*.8],o.sort,17);
    if(o.corap)uzuv(c,[dx+(ax-dx)*.35,dy+(ay-dy)*.35,ax,ay],o.corap,11);
    if(o.serit)uzuv(c,[kx-3,ky,dx-3,dy,ax-3,ay],o.serit,2.5);
    c.save();c.translate(ax,ay);c.rotate(kis(-(a-d)*.8,-1.1,1.3)*(otur?1:1));c.fillStyle=o.ayak;kose(c,-6,-3,19,9,4);c.fillStyle='rgba(20,10,30,.35)';c.fillRect(-5,4,17,2.5);c.restore();
    if(koyu){/* arka uzuv gölgesi */uzuv(c,[kx,ky,dx,dy,ax,ay],'rgba(20,10,45,.2)',o.pan=='ten'?10:w-1)}};
  const kol=(p,koyu)=>{let a=.95*Math.sin(p),d=1.35;if(hav){a=koyu?-1.5:2.1;d=.6}if(otur){a=koyu?-.9:1.1;d=.4}if(durum=='dur'){a=koyu?.25:-.2;d=.25}const L=19,sx=gx+(koyu?3:-2),sy=gy+5,dx=sx+Math.sin(a)*L,dy=sy+Math.cos(a)*L,ex=dx+Math.sin(a+d)*L,ey=dy+Math.cos(a+d)*L,w=o.kabarik?15:o.bol?13:11;
    uzuv(c,[sx,sy,dx,dy,ex,ey],r(o.kol),o.kol=='ten'?9:w);if(o.ustkol)uzuv(c,[sx,sy,sx+(dx-sx)*.6,sy+(dy-sy)*.6],o.ustkol,13);if(o.serit)uzuv(c,[sx,sy,dx,dy,ex,ey],o.serit,2);
    if(koyu)uzuv(c,[sx,sy,dx,dy,ex,ey],'rgba(20,10,45,.2)',o.kol=='ten'?9:w);
    c.fillStyle=ten;c.beginPath();c.arc(ex+Math.sin(a+d)*4,ey+Math.cos(a+d)*4,5.6,0,TAU);c.fill()};
  kol(faz,1);bacak(faz+Math.PI,1);bacak(faz,0);
  // gövde
  const acı=Math.atan2(gx-kx,ky-gy);c.save();c.translate(kx,ky);c.rotate(acı);const h=Math.hypot(gx-kx,gy-ky)+4,gw=o.kabarik?38:30;
  c.fillStyle=ten;c.fillRect(-5,-h-8,11,12);
  c.fillStyle=o.ust;kose(c,-gw/2,-h,gw,h+8,[13,13,6,6]);c.fillStyle='rgba(20,10,45,.16)';kose(c,-gw/2,-h,9,h+8,[13,0,0,6]);
  if(o.sirma){c.fillStyle='#f4eee0';c.fillRect(3,-h+2,8,h-4);uzuv(c,[1,-h+3,1,-4],o.sirma,2.5);uzuv(c,[12,-h+5,12,-4],o.sirma,2.5);for(let i=0;i<3;i++)uzuv(c,[-9,-h+11+i*9,-3,-h+11+i*9],o.sirma,2)}
  if(o.kravat){c.fillStyle='#fff';c.beginPath();c.moveTo(1,-h);c.lineTo(14,-h+1);c.lineTo(9,-h+25);c.fill();uzuv(c,[8,-h+4,9,-h+21],o.kravat,4)}
  if(o.serit){uzuv(c,[4,-h+3,4,4],o.serit,2.5);uzuv(c,[-6,-h-1,9,-h-1],o.serit,4)}
  if(o.no){c.fillStyle='#d8232a';c.fillRect(-gw/2,-h+13,gw,9);c.font='900 15px Overpass,sans-serif';c.textAlign='center';c.fillText(o.no,1,1)}
  if(o.sapka=='kasket')uzuv(c,[7,-h+4,8,2],'#3f301d',2);
  if(o.kabarik)for(let i=1;i<4;i++)uzuv(c,[-16,-h+i*11,16,-h+i*11],'rgba(120,50,0,.3)',2);
  if(o.kusak){c.fillStyle=o.kusak;kose(c,-gw/2-1,-4,gw+2,11,3)}
  c.restore();
  kol(faz+Math.PI,0);
  if(o.atki){uzuv(c,[gx-9,gy-3,gx+11,gy-3],o.atki,9);const s=Math.sin(faz*1.3)*5;uzuv(c,[gx-9,gy-2,gx-25,gy-3+s,gx-38,gy+5-s],o.atki,8)}
  c.save();c.translate(gx+(otur?-6:4),gy-(otur?4:32)-(fotoImg&&!otur?2:0));c.rotate(otur?-.35:durum=='kos'?Math.sin(faz*2)*.03:0);if(otur)c.scale(.8,.8);kafa(c,o,goz);c.restore();
}

/* ---------- ürünler ---------- */
const urunCiz={};{const el=(c,x,y,a,b,r)=>{c.fillStyle=r;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()},po=(c,p,r)=>{c.fillStyle=r;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()};
const U=urunCiz;
U.meyve=(c,r)=>{el(c,0,1,11,11,r);el(c,-4,-3,3,4,'rgba(255,255,255,.45)');uzuv(c,[0,-9,1,-14],'#6b4226',2.5);el(c,6,-12,6,3,'#4a9a3f')};
U.uzum=(c,r)=>{for(const[x,y]of[[-8,-6],[0,-7],[8,-6],[-4,0],[4,0],[0,7]]){el(c,x,y,5.4,5.4,r);el(c,x-1.5,y-1.5,1.6,1.6,'rgba(255,255,255,.5)')}el(c,4,-13,7,3.5,'#4a9a3f')};
U.findik=(c,r)=>{el(c,-5,3,8,9,r);el(c,6,2,8,9,r);el(c,-7,0,2.5,3,'rgba(255,255,255,.4)');el(c,0,-8,11,4,'#7fae4a')};
U.sis=(c,r)=>{uzuv(c,[-15,12,15,-13],'#ddd',2.5);for(let i=0;i<4;i++){c.save();c.translate(-8+i*5.6,6.5-i*4.6);c.rotate(-.7);c.fillStyle=i%2?'#e2453c':r;kose(c,-4,-6,6,12,2);c.restore()}};
U.top=(c,r)=>{el(c,0,9,15,4,'#fff');for(const[x,y]of[[-7,4],[7,4],[0,-4]]){el(c,x,y,7,7,r);el(c,x-2,y-2,2,2,'rgba(255,255,255,.35)')}};
U.peynir=(c,r)=>{po(c,[-14,8,14,8,14,-3,-8,-9],r);po(c,[-14,8,14,8,14,2,-14,1],'rgba(160,90,0,.18)');for(const[x,y]of[[-3,3],[6,-1],[8,5]])el(c,x,y,2.4,2,'rgba(150,90,0,.4)')};
U.simit=(c,r)=>{c.strokeStyle=r;c.lineWidth=8;c.beginPath();c.arc(0,0,9.5,0,TAU);c.stroke();for(let i=0;i<12;i++)el(c,Math.cos(i*.52)*9.5,Math.sin(i*.52)*9.5+(i%2),1.4,1.1,'#ffe9b8')};
U.kavanoz=(c,r)=>{c.fillStyle='rgba(255,255,255,.75)';kose(c,-10,-9,20,22,4);c.fillStyle=r;kose(c,-8,-4,16,15,3);c.fillStyle='#d8232a';kose(c,-10,-14,20,7,2)};
U.mantar=(c,r)=>{c.fillStyle='#f7ecd8';kose(c,-4,-1,8,13,4);c.fillStyle=r;c.beginPath();c.ellipse(0,0,14,13,0,Math.PI,0);c.fill();for(const[x,y]of[[-6,-4],[2,-8],[8,-3]])el(c,x,y,2.3,2,'#fff')};
U.kristal=(c,r)=>{po(c,[-11,10,-13,-3,-6,-10,-1,0,0,10],r);po(c,[-2,11,-3,-7,4,-14,10,-4,9,11],'#fff');po(c,[4,11,4,-14,10,-4,9,11],'#c9c0e6')};
U.seker=(c,r)=>{uzuv(c,[0,2,0,14],'#fff',3);el(c,0,-1,8,8,r);po(c,[5,-3,15,-9,12,3],r);el(c,-7,-7,5,5,r);el(c,-7,-13,3,3,'#ffcb1f');po(c,[-11,-8,-16,-5,-11,-5],'#ffcb1f')};
U.karpuz=(c,r)=>{c.save();c.rotate(-.25);c.fillStyle=r;c.beginPath();c.arc(0,-6,16,0,Math.PI);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(0,-6,13,0,Math.PI);c.fill();c.fillStyle='#e8394a';c.beginPath();c.arc(0,-6,11.5,0,Math.PI);c.fill();for(const x of[-6,0,6])el(c,x,-1+(x?0:2),1.2,2,'#222');c.restore()};
U.borek=(c,r)=>{c.fillStyle=r;c.beginPath();c.arc(0,5,15,Math.PI,0);c.fill();for(let i=0;i<6;i++)el(c,-13+i*5.2,6,3,3,'#c9832c')};
U.baklava=(c,r)=>{po(c,[0,-11,15,0,0,11,-15,0],r);po(c,[-15,0,0,11,15,0,15,5,0,16,-15,5],'#a86a1c');el(c,0,0,6,3.5,'#6fae3a')};
U.lale=(c,r)=>{uzuv(c,[0,4,0,15],'#3f8a3a',3);po(c,[-10,-12,-4,-5,0,-13,4,-5,10,-12,8,4,0,8,-8,4],r)};
U.gul=(c,r)=>{uzuv(c,[0,5,0,15],'#3f8a3a',3);el(c,0,-2,11,11,r);el(c,2,-3,7,7,'#c92f6c');el(c,0,-4,4,4,'#ffc0d6')};
U.safran=(c,r)=>{for(let i=0;i<5;i++){c.save();c.rotate(i*1.256);el(c,0,-8,5,9,r);c.restore()}uzuv(c,[0,0,-4,-8],'#e2342b',2);uzuv(c,[0,0,5,-7],'#e2342b',2);el(c,0,0,3,3,'#ffcb1f')};
U.sarimsak=(c,r)=>{el(c,-5,4,8,9,r);el(c,5,4,8,9,r);el(c,0,3,6,10,'#fff');uzuv(c,[0,-5,2,-14],'#e6d9bf',5)};
U.ekmek=(c,r)=>{c.save();c.rotate(-.4);el(c,0,0,17,8,r);el(c,0,0,12,4.5,'#b5432c');for(const x of[-6,0,6])el(c,x,0,2,1.6,'#ffd98a');c.restore()};
U.cini=(c,r)=>{po(c,[-5,-13,5,-13,4,-7,11,1,7,13,-7,13,-11,1,-4,-7],r);uzuv(c,[-9,2,-4,-1,0,2,4,-1,9,2],'#fff',2)};
U.dondurma=(c,r)=>{po(c,[-7,0,7,0,0,16],'#d9963f');el(c,-4,-4,7,7,r);el(c,5,-4,7,7,'#f7a8b8');el(c,0,-10,7,7,'#fff')};
U.balik=(c,r)=>{el(c,-1,0,13,7,r);po(c,[9,0,18,-8,18,8],r);el(c,-3,3,9,3,'rgba(255,255,255,.6)');el(c,-9,-2,1.8,1.8,'#111')};
U.cay=(c,r)=>{el(c,0,13,13,3,'#fff');po(c,[-7,-12,7,-12,5,-2,8,10,-8,10,-5,-2],'rgba(255,255,255,.6)');po(c,[-6,-7,6,-7,4.5,-2,7,9,-7,9,-4.5,-2],r)};
U.kabak=(c,r)=>{for(const x of[-8,8,0])el(c,x,2,7.5,10,r);uzuv(c,[0,-8,3,-14],'#4a7a30',4)};
U.aycicek=(c,r)=>{for(let i=0;i<10;i++)el(c,Math.cos(i*.63)*10,Math.sin(i*.63)*10,4.5,4.5,r);el(c,0,0,7,7,'#5b3516')};
U.biber=(c,r)=>{c.fillStyle=r;c.beginPath();c.moveTo(-8,-9);c.quadraticCurveTo(12,-10,8,14);c.quadraticCurveTo(-6,8,-8,-9);c.fill();uzuv(c,[-3,-9,-6,-15],'#3f8a3a',4)};
U.kedi=(c,r)=>{po(c,[-11,-14,-3,-9,-12,-2],r);po(c,[11,-14,3,-9,12,-2],r);el(c,0,1,12,11,r);el(c,-5,0,3,3.4,'#2c8fd8');el(c,5,0,3,3.4,'#e6a21c');el(c,-5,0,1,2.6,'#111');el(c,5,0,1,2.6,'#111');po(c,[-2,5,2,5,0,7],'#e58a94')};
U.komur=(c,r)=>{po(c,[-13,4,-8,-8,3,-11,13,-2,10,9,-6,11],r);po(c,[-8,-8,3,-11,0,-1],'#5a5a68');po(c,[0,-1,13,-2,10,9],'#17171d')}}

/* ---------- dünya ---------- */
const IKLIM={
 akdeniz:{uzak:'#8fb3c9',orta:'#7fa56a',yakin:'#8fb35a',yer:'#c9a56b',bitki:['palmiye','portakal','palmiye'],ev:['#fff6e2','#f7dcae'],cati:'#c65b35'},
 ege:{uzak:'#a3b9c9',orta:'#a8b26a',yakin:'#b9b45f',yer:'#cdb27a',bitki:['zeytin','servi','zeytin'],ev:['#fff','#f4f7fa'],cati:'#2c6fb5',duz:1},
 marmara:{uzak:'#9db4c4',orta:'#8fae72',yakin:'#7fa75a',yer:'#b59f76',bitki:['cinar','cinar','servi'],ev:['#f2ddb8','#e6b8a0','#cfdde4'],cati:'#a94a30',kat:1},
 karadeniz:{uzak:'#7fa8a0',orta:'#4f9060',yakin:'#5ca04e',yer:'#7f7452',bitki:['ladin','ladin','cinar'],ev:['#e8d3ae','#c79a68'],cati:'#8a4632',ahsap:1},
 bozkir:{uzak:'#b3b6c0',orta:'#cdb675',yakin:'#d6bd6c',yer:'#bd9a5c',bitki:['kavak','cali','kavak'],ev:['#e6d2a8','#f0e2c6'],cati:'#b05a38'},
 dogu:{uzak:'#a3b4cc',orta:'#a3ae7c',yakin:'#a9b06a',yer:'#a08a66',bitki:['kavak','cali','cali'],ev:['#c9b08a','#a8937a'],cati:'#7d6a58',duz:1},
 guneydogu:{uzak:'#ccb597',orta:'#cda86c',yakin:'#d9b36c',yer:'#c08f50',bitki:['zeytin','cali','fistik'],ev:['#e6c88f','#d8b478'],cati:'#c49a5c',duz:1}};
const VAKIT=[['#ffd9c2','#8ecdf0','#fff3cf',0],['#cdeefb','#3fa3e0','#fff6c9',0],['#ffcf80','#e5708a','#fff0b0','rgba(255,110,60,.12)'],['#ffe3b8','#86b6ec','#fff0c0',0],['#3b4a8c','#0f1540','#f4f1dc','rgba(14,18,70,.5)']];
const SIRA=[1,1,3,1,2,1,0,1,4];
const KW=1200,KH=460,LW=600,LH=360;
let W=0,H=0,dpr=1,olc=1,VW=520,VH=900,YER=700,PX=120,dik=true;
const tuval=$('tuval'),c=tuval.getContext('2d');
const yeni=(w,h,f,s=1)=>{const t=document.createElement('canvas'),q=Math.min(2,olc*dpr*s);t.width=Math.ceil(w*q);t.height=Math.ceil(h*q);const x=t.getContext('2d');x.scale(q,q);f(x);return t};
let sahne=null;
function sahneKur(i){
  const s=SEHIRLER[i],k=IKLIM[s.iklim],v=VAKIT[s.v??SIRA[i%SIRA.length]],gece=(s.v??SIRA[i%SIRA.length])==4,r=tohum(i*977+5);
  const kar=s.kar,bk=x=>x;
  const dalga=(x,taban,oyn,renk,f,ust)=>{x.fillStyle=renk;x.beginPath();x.moveTo(0,KH);for(let a=0;a<=KW;a+=8){const t=a/KW*TAU;x.lineTo(a,KH-taban-oyn*(Math.sin(t*f[0]+i)+.5*Math.sin(t*f[1]+i*2)+.3*Math.sin(t*f[2]+1)))}x.lineTo(KW,KH);x.fill()};
  const uzak=yeni(KW,KH,x=>{const f=s.iklim=='dogu'||s.iklim=='karadeniz'?[3,7,13]:[2,5,9],o=s.iklim=='dogu'?60:s.iklim=='karadeniz'?50:28;dalga(x,130,o,k.uzak,f);x.globalAlpha=.55;dalga(x,90,o*.6,kar?'#eef4fa':k.uzak,[f[0]+1,f[1]+2,f[2]])},.6);
  const orta=yeni(KW,KH,x=>{if(s.deniz){x.fillStyle='#3aa0cc';x.fillRect(0,KH-70,KW,70);x.fillStyle='rgba(255,255,255,.4)';for(let a=0;a<40;a++)x.fillRect(r()*KW-20,KH-66+r()*60,30,2)}else dalga(x,46,14,kar?'#e3ebf2':k.orta,[2,5,8])},.6);
  const L=dik?1.0:.86;
  const simge=yeni(LW,LH,x=>{x.save();x.translate(LW/2,LH-6);g=x;s.ciz();x.restore();
    // kenarları yumuşat
    x.globalCompositeOperation='destination-out';for(const[a,b]of[[0,50],[LW,LW-50]]){const gr=x.createLinearGradient(a,0,b,0);gr.addColorStop(0,'#000');gr.addColorStop(1,'transparent');x.fillStyle=gr;x.fillRect(Math.min(a,b),0,50,LH)}
    if(gece){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(20,20,80,.22)';x.fillRect(0,0,LW,LH)}},dik?1.25:1);
  const yakin=yeni(KW,KH,x=>{g=x;x.save();x.translate(0,KH);dalgaYakin();x.restore();
    function dalgaYakin(){x.fillStyle=kar?'#f3f7fb':k.yakin;x.beginPath();x.moveTo(0,0);for(let a=0;a<=KW;a+=10)x.lineTo(a,-17-5*Math.sin(a/KW*TAU*3));x.lineTo(KW,0);x.fill();
      const bitki=(t,a,b)=>{if(t=='palmiye')palmiye(a,-8,b*1.15);else if(t=='portakal'){agac(a,-8,b*.8,'#4f8f3f');for(const[p,q]of[[-9,50],[8,54],[0,64],[4,44]])E(a+p,-8-q*b/90,3.6,3.6,'#ff8a1c')}else if(t=='zeytin')agac(a,-8,b*.75,'#8c9f63');else if(t=='servi')kavak(a,-8,b*1.2,'#3f6b45');else if(t=='kavak')kavak(a,-8,b*1.35,kar?'#a8b59a':'#7ba24c');else if(t=='cinar')agac(a,-8,b*1.1,'#5a9446');else if(t=='ladin'){cam(a,-8,b*1.25,'#2f6f4b')}else if(t=='fistik')agac(a,-8,b*.7,'#8fae4a');else{E(a,-14,16,11,kar?'#dde6ec':'#a3a052');E(a+12,-12,10,8,kar?'#fff':'#8f9148')}if(kar&&t!='cali')E(a,-8-b*.95,b*.16,b*.06,'#fff')};
      for(let a=40;a<KW-60;){const z=r();if(z<.3){const w=52+r()*26,h=54+r()*30,rn=k.ev[r()*k.ev.length|0];
          if(k.duz){B(a,-8,w,h*.8,rn);D(a-2,-8-h*.8,w+4,5,k.cati);for(let q=0;q<2;q++)kemer(a+w*(.3+q*.4),-8-h*.36,9,15,k.cati=='#2c6fb5'?'#2c6fb5':'#5b4030');if(kar)D(a-2,-12-h*.8,w+4,5,'#fff')}
          else if(k.kat){const hh=h*1.5;B(a,-8,w,hh,rn);D(a-3,-8-hh,w+6,7,k.cati);for(let y=0;y<4;y++)for(let q=0;q<3;q++)D(a+8+q*(w-16)/2.6,-20-y*hh*.22,9,12,gece&&(y+q)%2?'#ffd76a':'#53657a')}
          else{ev(a+w/2,-8,w,h*1.15,rn,kar?'#eef3f8':k.cati,k.ahsap?'#5b3820':'#7a5a40')}
          a+=w+26}
        else{bitki(k.bitki[r()*k.bitki.length|0],a+18,54+r()*26);a+=48+r()*70}}}},1);
  sahne={i,s,k,v,gece,kar,uzak,orta,simge,yakin,L,yildiz:[...Array(40)].map(()=>[r(),r(),r()]),bulut:[...Array(5)].map(()=>[r(),r(),.6+r()*.8])};
}
const kat=(t,w,h,hiz,y,kaydir=0)=>{let x=-((yol*hiz+kaydir)%w);if(x>0)x-=w;for(;x<VW;x+=w)c.drawImage(t,x,y-h,w+.6,h)};
const el2=(x,y,a,b,r)=>{c.fillStyle=r;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
function levhaCiz(x,y,ust,alt,renk,yazi='#fff'){c.font='900 21px Overpass,sans-serif';const w1=c.measureText(ust).width;c.font='800 14px Overpass,sans-serif';const w=Math.max(w1,alt?c.measureText(alt).width:0)+30,h=alt?58:40;
  c.fillStyle='#8a939c';c.fillRect(x+16,y-30,6,YER-y+30);c.fillRect(x+w-22,y-30,6,YER-y+30);c.fillStyle='#fff';kose(c,x,y-h,w,h,8);c.fillStyle=renk;kose(c,x+3,y-h+3,w-6,h-6,6);c.fillStyle=yazi;c.textAlign='center';c.font='900 21px Overpass,sans-serif';c.fillText(ust,x+w/2,y-h+27);if(alt){c.font='800 14px Overpass,sans-serif';c.fillText(alt,x+w/2,y-h+46)}}
function arkaCiz(){
  const {s,v,k,gece,kar}=sahne,gr=c.createLinearGradient(0,0,0,YER);gr.addColorStop(0,v[1]);gr.addColorStop(1,v[0]);c.fillStyle=gr;c.fillRect(0,0,VW,VH);
  if(gece)for(const[a,b,d]of sahne.yildiz){c.globalAlpha=.4+.6*d;c.fillStyle='#fff';c.fillRect(a*VW,b*YER*.7,2+d,2+d)}c.globalAlpha=1;
  const gx=VW*.76,gy=YER-(dik?560:285);if(!gece){c.globalAlpha=.25;el2(gx,gy,52,52,v[2]);c.globalAlpha=1;el2(gx,gy,34,34,v[2])}
  const ay=()=>{c.globalAlpha=.18;el2(gx,gy,52,52,v[2]);c.globalAlpha=1;c.fillStyle=v[2];c.beginPath();c.arc(gx,gy,34,.6,3.9);c.quadraticCurveTo(gx-6,gy+12,gx+28,gy+19);c.fill()};
  c.globalAlpha=gece?.16:durum=='menu'?.3:.85;for(const[a,b,d]of sahne.bulut){const w=VW+260,x=((a*w-yol*.03*d-saat0*6*d)%w+w)%w-130,y=YER*(dik?.12:.06)+b*YER*.36;for(const[p,q,m]of[[-30,4,22],[0,-6,30],[32,4,24]])el2(x+p*d,y+q*d,m*d*1.25,m*d*.72,'#fff')}c.globalAlpha=1;
  kat(sahne.uzak,KW,KH*(dik?1.35:.8),.045,YER+10);
  if(v[3]){c.fillStyle=v[3];c.fillRect(0,0,VW,YER)}if(gece)ay();
  kat(sahne.orta,KW,KH,.11,YER+6);
  const o=dik?1.3:sahne.L,lw=LW*o,lh=LH*o,ara=Math.max(lw*1.12,VW*.92);let x=((-yol*.16+VW/2-lw/2)%ara+ara)%ara-ara;for(;x<VW;x+=ara)if(x>-lw)c.drawImage(sahne.simge,x,YER-26-lh+8,lw,lh);
  if(s.sis){for(let j=0;j<3;j++){c.globalAlpha=.22;el2(((j*300-yol*.1)%(VW+500)+VW+500)%(VW+500)-200,YER-150-j*50,220,20,'#fff')}c.globalAlpha=1}
  kat(sahne.yakin,KW,KH,.42,YER+2);
  // yol
  c.fillStyle=kar?'#e8eff5':'#d8d2c4';c.fillRect(0,YER-4,VW,12);c.fillStyle='rgba(30,20,50,.25)';c.fillRect(0,YER+8,VW,4);
  c.fillStyle=gece?'#30323f':'#4b4e58';c.fillRect(0,YER+12,VW,70);c.fillStyle='#fff';for(let q=-(yol%90);q<VW;q+=90)c.fillRect(q,YER+44,46,5);
  c.fillStyle=kar?'#f3f7fb':k.yer;c.fillRect(0,YER+82,VW,VH);c.fillStyle=kar?'#fff':k.yakin;c.fillRect(0,YER+82,VW,14);
  c.fillStyle='rgba(60,30,20,.13)';for(let q=0;q<26;q++){const xx=((q*151-yol)%(VW+80)+VW+80)%(VW+80)-40;c.beginPath();c.ellipse(xx,YER+118+(q*67)%Math.max(30,VH-YER-110),9+q%4*5,5+q%3*2,0,0,TAU);c.fill()}
}

/* ---------- oyun ---------- */
const PM=20; // 1 metre = 20 birim
const uzunluk=i=>1200+i*10, hizi=i=>360+i*2.7; // il uzunluğu (m), hız (birim/sn)
let durum='menu',yol=0,saat0=0,basY=0,vy=0,zipla=0,kayT=0,dokunmaz=0,faz=0,engel=[],urun=[],parca=[],sonraki=0,yavas=0,gecis=null,gecisT=0,kayitT=0,rg=Math.random,izT=0;
const ilYol=()=>uzunluk(K.il)*PM;
const bildir=(a,b,ms=2600)=>{const e=$('bildirim');e.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;e.append(s)}e.classList.add('gor');clearTimeout(bildir.t);bildir.t=setTimeout(()=>e.classList.remove('gor'),ms)};
const ALCAK=[['kasa',44,40],['tas',46,34],['koni',30,42],['kutuk',58,32],['bariyer',56,46]];
const yerel=()=>{const s=SEHIRLER[K.il];return s.kar?['kardan',42,56]:s.deniz?['fici',36,46]:{bozkir:['koyun',56,42],dogu:['koyun',56,42],guneydogu:['kupler',44,44],akdeniz:['karpuzlar',56,38],karadeniz:['kutuk',58,32],ege:['fici',36,46],marmara:['kutu',44,48]}[s.iklim]};
function ureT(x){ // x konumunda bir engel grubu ve ürünler
  const z=rg(),i=K.il;
  const koy=(t,w,h,o={})=>engel.push({t,x,w,h,...o});
  if(z<.2){koy('levha',46,0,{yuk:1});for(let q=-1;q<4;q++)urun.push({x:x-20+q*34,y:26})}
  else if(z<.32){koy('dolmus',150,70,{plat:1});for(let q=0;q<5;q++)urun.push({x:x+8+q*34,y:100+Math.sin(q/4*Math.PI)*22})}
  else if(z<.42&&i>5){koy('top',36,36,{v:-90-i*.6})}
  else{const a=rg()<.42?yerel():ALCAK[rg()*ALCAK.length|0];koy(...a);if(i>14&&rg()<.3+i*.003){const w=a[1];x+=w+4;koy(...(a[1]<50?a:ALCAK[2]))}if(rg()<.65)for(let q=0;q<5;q++)urun.push({x:x-62+q*40,y:62+Math.sin(q/4*Math.PI)*78})}
}
function basla(i,sifir){if(sifir){K.can=3;K.yol=0}K.il=i;yol=K.yol;engel=[];urun=[];parca=[];basY=vy=zipla=kayT=0;dokunmaz=1.5;yavas=0;sonraki=yol+VW+420;sahneKur(i);hud();durum='oyna';goster(null);sesAc();muzik(true);tabela();kaydet()}
const tabela=()=>{const s=SEHIRLER[K.il];bildir(no(K.il)+' '+s.ad,s.simge+' · Topla: '+s.urun[2])};
function ilBitti(){
  if(K.il>=N-1){K.puan+=1000;K.rekor=Math.max(K.rekor,K.puan);K.acik=N-1;durum='bitti';muzik(false);cal('il');$('bBaslik').textContent='81 ili tamamladın!';$('bBilgi').textContent='01 Adana’dan 81 Düzce’ye koştun. Puanın '+K.puan+'.';$('bTekrar').textContent='Adana’dan yeniden başla';$('bTekrar').onclick=()=>{K.puan=K.urun=0;basla(0,true)};K.il=0;K.yol=0;K.can=3;kaydet();goster('bitti');return}
  gecis=document.createElement('canvas');gecis.width=tuval.width;gecis.height=tuval.height;gecis.getContext('2d').drawImage(tuval,0,0);gecisT=1;
  K.il++;if(K.il==K.acik+1)K.acik=K.il;K.yol=0;K.puan+=100;const kay=yol;yol=0;engel=[];urun=[];sonraki=VW+500;parca=[];sahneKur(K.il);cal('il');hud();tabela();kaydet();
}
const patla=(x,y,r,n=8)=>{for(let q=0;q<n;q++)parca.push({x,y,vx:(Math.random()-.5)*260,vy:Math.random()*260,o:.55,r})};
function carp(){K.can--;dokunmaz=1.8;yavas=1;cal('carp');titre(120);patla(yol+PX,basY+50,'#fff',12);hud();
  if(K.can<=0){durum='bitti';muzik(false);cal('bitti');K.rekor=Math.max(K.rekor,K.puan);const s=SEHIRLER[K.il];$('bBaslik').textContent=s.ad+': nefesin kesildi';$('bBilgi').textContent='Puan '+K.puan+' · En yüksek '+K.rekor;$('bTekrar').textContent=s.ad+' başından devam et';const il=K.il;$('bTekrar').onclick=()=>basla(il,true);K.can=3;K.yol=0;kaydet();goster('bitti')}}
const ziplat=()=>{if(durum!='oyna')return;if(zipla<2){vy=zipla?740:830;kayT=0;patla(yol+PX-6,basY+4,'rgba(255,255,255,.8)',4);zipla++;cal('zipla')}};
const kaydir=()=>{if(durum!='oyna')return;if(basY>0&&zipla)vy=Math.min(vy,-900);if(kayT<=0)cal('kay');kayT=.72};
let sKay=false;
function adim(dt){
  saat0+=dt;
  if(durum!='oyna'){if(durum=='menu'){yol+=230*dt;faz+=11*dt}return}
  const ilerleme=yol/ilYol();yavas=Math.max(0,yavas-dt*.9);
  const hiz=(hizi(K.il)+ilerleme*45)*(1-.45*yavas);yol+=hiz*dt;faz+=hiz*dt/31;
  dokunmaz=Math.max(0,dokunmaz-dt);if(kayT>0&&!(sKay&&basY<=0))kayT-=dt;
  // düşey hareket
  const eski=basY;vy-=2450*dt;basY+=vy*dt;let zemin=0;const px=yol+PX;
  for(const e of engel)if(e.plat&&px+12>e.x&&px-12<e.x+e.w&&eski>=e.h-16)zemin=Math.max(zemin,e.h);
  if(basY<=zemin&&vy<=0){basY=zemin;vy=0;zipla=0}else if(zipla==0&&basY>zemin+2)zipla=1;
  const boy=kayT>0&&basY<=zemin+30?50:104;
  if(ilYol()-yol>VW+350)while(sonraki<yol+VW+160){ureT(sonraki);sonraki+=hiz*(1.2+rg()*1.05)*(1-K.il*.0022)+150}
  for(const e of engel){if(e.v)e.x+=e.v*dt*(e.x<yol+VW+20?1:0);
    if(e.gec)continue;const ic=px+13>e.x+5&&px-13<e.x+e.w-5;
    if(ic&&!dokunmaz){const vur=e.yuk?basY+boy>66&&basY<190:basY<e.h-(e.plat?18:7);if(vur){e.gec=1;carp();if(durum!='oyna')return}}
    if(e.x+e.w<px-20)e.gec=1}
  for(const u of urun)if(!u.al&&Math.abs(u.x-px)<33&&u.y>basY-14&&u.y<basY+boy+20){u.al=1;K.urun++;K.puan+=10;cal('al');patla(u.x,u.y,'#ffcb1f',5);if(K.urun%30==0){if(K.can<5)K.can++;hud();cal('can');bildir('+1 can','30 ürün topladın',1300)}}
  engel=engel.filter(e=>e.x+e.w>yol-60);urun=urun.filter(u=>!u.al&&u.x>yol-40);
  for(const p of parca){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=700*dt;p.o-=dt}parca=parca.filter(p=>p.o>0);
  kayitT+=dt;if(kayitT>1.5){kayitT=0;K.yol=yol;kaydet()}
  if(yol>=ilYol())ilBitti();
}
function engelCiz(e){
  const x=e.x-yol;c.save();c.translate(x,YER);g=c;const w=e.w,h=e.h;el2(w/2,2,w*.6,5,'rgba(20,10,40,.28)');
  ({kasa(){B(0,0,w,h,'#b9803f');cizgi([[4,-4],[w-4,-h+4]],'#7a4f22',4);D(0,0,w,5,'#7a4f22');D(0,-h+5,w,5,'#7a4f22')},
    kutu(){B(0,0,w,h,'#c99a5e');D(w*.4,0,w*.2,h,'#e6cf9a')},
    tas(){P([[0,0],[5,-h*.7],[17,-h],[34,-h*.9],[w,-h*.3],[w,0]],'#8d8f98');P([[24,0],[28,-h*.9],[34,-h*.9],[w,-h*.3],[w,0]],koyu);P([[5,-h*.7],[17,-h],[25,-h*.93],[14,-h*.6]],isik)},
    koni(){D(-4,0,w+8,6,'#d85a1c');P([[2,-6],[w/2-3,-h],[w/2+3,-h],[w-2,-6]],'#ff7a2c');P([[6,-17],[10,-28],[w-10,-28],[w-6,-17]],'#fff')},
    kutuk(){g.fillStyle='#7a4f2c';kose(g,0,-h,w,h,14);D(10,-h+7,w-26,3,'#5b3820');D(16,-h+17,w-34,3,'#5b3820');E(w-9,-h/2,10,h/2,'#d6a566');E(w-9,-h/2,5,h/4,'#b07f42')},
    bariyer(){D(6,0,5,h,'#888');D(w-11,0,5,h,'#888');for(let q=0;q<2;q++){D(0,-h+15+q*17,w,13,'#fff');for(let a=0;a<3;a++)P([[a*20+2,-h+15+q*17],[a*20+12,-h+15+q*17],[a*20+17,-h+2+q*17],[a*20+7,-h+2+q*17]],'#d8232a')}},
    fici(){g.fillStyle='#2c7fb5';kose(g,0,-h,w,h,6);D(w*.68,0,w*.3,h,koyu);D(0,-12,w,3,'#1c5680');D(0,-h+14,w,3,'#1c5680')},
    koyun(){for(const a of[14,22,38,46])D(a,0,4,14,'#3a2f2c');for(const[a,b,r]of[[18,24,13],[30,28,14],[42,24,13],[30,18,14]])E(a,-b,r,r,'#fbf7ee');E(6,-30,9,8,'#3a2f2c');E(4,-32,1.8,1.8,'#fff');E(13,-36,5,3,'#3a2f2c')},
    kupler(){for(const[a,b]of[[12,h-6],[32,h]]){E(a,-b*.42,11,b*.42,'#bf6a3c');D(a-5,-b*.75,10,b*.25,'#bf6a3c');E(a,-b,7,2.6,'#8a4424');E(a+5,-b*.4,4,b*.32,koyu)}},
    karpuzlar(){for(const[a,b]of[[12,11],[30,11],[46,10],[21,27],[38,26]]){E(a,-b,11,11,'#2f8f43');cizgi([[a-5,-b-8],[a-7,-b],[a-5,-b+8]],'#1c5e2b',2.5);cizgi([[a+3,-b-9],[a+4,-b],[a+3,-b+9]],'#1c5e2b',2.5)}},
    kardan(){E(w/2,-15,19,16,'#fff');E(w/2,-38,14,13,'#fff');E(w/2+8,-30,8,18,'rgba(90,120,170,.15)');E(w/2-7,-41,2,2,'#222');E(w/2+1,-41,2,2,'#222');P([[w/2-4,-37],[w/2-17,-35],[w/2-4,-33]],'#f08a24');D(w/2-11,-49,22,4,'#22262e');D(w/2-7,-52,14,9,'#22262e');D(w/2-13,-24,26,5,'#d8232a')},
    top(){g.save();g.translate(w/2,-18);g.rotate(e.x/18);E(0,0,18,18,'#fff');for(let q=0;q<5;q++){const a=q*1.256;E(Math.cos(a)*12,Math.sin(a)*12,4.5,4.5,'#22262e')}E(0,0,5,5,'#22262e');g.restore();E(w/2+7,-12,8,10,'rgba(20,10,40,.13)')},
    dolmus(){g.fillStyle='#f2f4f6';kose(g,0,-h+4,w,h-14,[14,8,6,6]);D(0,-26,w,9,'#2c6fd0');for(let q=0;q<4;q++){g.fillStyle='#46627c';kose(g,24+q*30,-h+12,25,19,3)}P([[0,-32],[4,-56],[18,-58],[18,-34]],'#46627c');g.fillStyle='#ffcb1f';kose(g,46,-h,56,9,2);g.fillStyle='#111';g.font='900 8px Overpass,sans-serif';g.textAlign='center';g.fillText('DOLMUŞ',74,-h+7.5);D(0,-14,w,4,'#c3c9d0');E(4,-22,4,5,'#ffe9a0');for(const a of[30,w-30]){E(a,-11,13,11,'#1c1c22');E(a,-11,6,5,'#c3c9d0')}D(0,-h+6,w,2,'#fff')},
    levha(){const a=w/2;D(a-3,0,0,0,'#000');D(-24,-150,5,0,'#000');for(const q of[-26,w+20])D(q,0,6,196,'#7f8892');D(-30,-186,w+62,7,'#7f8892');D(-8,-140,2,46,'#555');D(w+4,-140,2,46,'#555');g.fillStyle='#111';kose(g,-20,-146,w+40,80,8);g.fillStyle='#ffcb1f';kose(g,-17,-143,w+34,74,6);g.fillStyle='#111';g.font='900 19px Overpass,sans-serif';g.textAlign='center';g.fillText('EĞİL',a,-113);P([[a-11,-103],[a+11,-103],[a,-84]],'#111');for(let q=0;q<5;q++)D(-17+q*17,-68,9,7,'#d8232a')}
  })[e.t]();c.restore()}
let kare=0;
function ciz(){
  const oyun=durum!='menu',s=sahne.s,kal=!oyun&&dik?Math.max(0,YER+34-(VH-262/olc)):0;c.setTransform(olc*dpr,0,0,olc*dpr,0,-kal*olc*dpr);arkaCiz();
  if(oyun){const x=260-yol;if(x>-400)levhaCiz(x,YER-150,no(K.il)+' '+s.ad.toLocaleUpperCase('tr'),'Uzunluk '+(uzunluk(K.il)/1000).toLocaleString('tr',{minimumFractionDigits:1,maximumFractionDigits:1})+' km','#0a4da2');
    const o=ilYol()*.5+300-yol;if(o<VW&&o>-400)levhaCiz(o,YER-130,s.simge,null,'#7a4522');
    const f=ilYol()+PX-yol-20;if(f<VW+60){for(let q=0;q<14;q++)for(let m=0;m<2;m++){c.fillStyle=(q+m)%2?'#111':'#fff';c.fillRect(f+m*9,YER-140+q*10,9,10)}if(K.il<N-1)levhaCiz(f+30,YER-150,no(K.il+1)+' '+SEHIRLER[K.il+1].ad.toLocaleUpperCase('tr'),null,'#0a4da2')}
    for(const e of engel)engelCiz(e);
    for(const u of urun){c.save();c.translate(u.x-yol,YER-u.y+Math.sin(saat0*5+u.x*.02)*3);el2(0,0,20,20,'rgba(255,255,255,.55)');c.scale(1.05,1.05);urunCiz[s.urun[0]](c,s.urun[1]);c.restore()}}
  // koşucu
  const yy=YER-basY,zemin=basY>1?.5:1;el2(PX,YER+3,26*zemin,5,'rgba(20,10,40,.3)');
  if(!(durum=='oyna'&&dokunmaz&&Math.floor(dokunmaz*12)%2)||yavas<=0&&dokunmaz>1.4){c.save();const m=oyun?0:VW/2-PX,b=oyun?1:dik?1.75:1.15;c.translate(PX+m*(dik?1:1.35),yy);c.scale(b,b);kosucu(c,KIYAFET[K.kiyafet],faz,oyun?(kayT>0?'kay':zipla?'hava':'kos'):'kos',saat0%3.4>.13);c.restore()}
  for(const p of parca){c.globalAlpha=kis(p.o*2,0,1);el2(p.x-yol,YER-p.y,4,4,p.r)}c.globalAlpha=1;
  if(s.kar){c.fillStyle='#fff';for(let q=0;q<50;q++){const x=((q*97-yol*.6-saat0*20*(1+q%3))%VW+VW)%VW,y=(q*131+saat0*(60+q%4*22))%YER;c.fillRect(x,y,3+q%2,3+q%2)}}
  if(gecis){c.setTransform(1,0,0,1,0,0);c.globalAlpha=kis(gecisT,0,1);c.drawImage(gecis,0,0,tuval.width,tuval.height);c.globalAlpha=1}
  if(oyun&&++kare%6==0){$('hYol').style.transform='scaleX('+kis(yol/ilYol(),0,1)+')';$('hKalan').textContent=Math.max(0,Math.ceil((ilYol()-yol)/PM))+' m kaldı';$('hPuan').textContent=K.puan+' puan'}
}
const hud=()=>{const s=SEHIRLER[K.il];$('hPlaka').textContent=no(K.il)+' '+s.ad.toLocaleUpperCase('tr');$('kalpler').innerHTML=[...Array(Math.max(3,K.can))].map((_,i)=>`<svg viewBox="0 0 24 24" class="${i<K.can?'':'bos'}"><path d="M12 21C4 15 1.5 11 1.5 7.300A5.500 5.500 0 0 1 12 5a5.500 5.500 0 0 1 10.500 2.300C22.500 11 20 15 12 21z"/></svg>`).join('')};
let son=0,bir=0;
function dongu(t){const d=Math.min(.1,(t-son)/1000||0);son=t;if(durum!='durak'){bir+=d;while(bir>=1/120){adim(1/120);bir-=1/120}}if(gecis&&(gecisT-=d*1.4)<=0)gecis=null;if(!document.hidden&&$('kiyafet').hidden&&$('yuz').hidden&&$('harita').hidden)ciz();requestAnimationFrame(dongu)}

/* ---------- ekranlar ---------- */
const EKR=['menu','kiyafet','yuz','harita','ayar','durak','bitti'];
function goster(id){EKR.forEach(e=>$(e).hidden=e!=id);const o=durum=='oyna';$('hud').hidden=!(o||durum=='durak'||durum=='bitti');$('tuslar').hidden=!o||tusGizli>6;if(id=='menu')menuCiz();if(id)$('bildirim').classList.remove('gor')}
let tusGizli=0;
function menuCiz(){const suren=K.yol>0||K.il>0,s=SEHIRLER[K.il];$('bOyna').textContent=suren?'Devam et: '+no(K.il)+' '+s.ad:'Koşmaya başla';$('mBilgi').textContent=suren?'En yüksek puan '+K.rekor+' · '+(K.acik+1)+' il açık':'01 Adana’dan 81 Düzce’ye koş.'}
function anaMenu(){if(durum=='durak')K.yol=yol;K.rekor=Math.max(K.rekor,K.puan);durum='menu';muzik(false);basY=0;kayT=zipla=0;engel=[];urun=[];parca=[];kaydet();sahneKur(K.il);goster('menu')}
function durakla(){if(durum!='oyna')return;durum='durak';K.yol=yol;kaydet();muzik(false);$('dBilgi').textContent=no(K.il)+' '+SEHIRLER[K.il].ad+' · '+Math.ceil((ilYol()-yol)/PM)+' m kaldı · '+K.puan+' puan';goster('durak')}
function devam(){if(durum!='durak')return;durum='oyna';dokunmaz=Math.max(dokunmaz,1.2);sKay=false;sesAc();muzik(true);goster(null)}
$('bOyna').onclick=()=>basla(K.il,false);$('dur').onclick=durakla;$('bDevam').onclick=devam;$('bBastan').onclick=()=>basla(K.il,true);$('bMenu').onclick=anaMenu;$('bMenu2').onclick=anaMenu;
$('bKiyafet').onclick=()=>{goster('kiyafet');kiyafetCiz()};$('bYuz').onclick=()=>{goster('yuz');yuzKur()};$('bHarita').onclick=()=>{goster('harita');haritaCiz()};$('bAyar').onclick=()=>goster('ayar');
document.querySelectorAll('.geri').forEach(b=>b.onclick=()=>{ham=null;kaydet();goster('menu')});
for(const[a,k]of[['aSes','ses'],['aMuzik','muzik'],['aTitre','titre']]){$(a).checked=K[k];$(a).onchange=e=>{K[k]=e.target.checked;kaydet()}}
function onizle(t,o,sadeceKafa){const x=t.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,t.width,t.height);if(sadeceKafa){x.translate(t.width/2,t.height*.55);x.scale(t.width/88,t.width/88);kafa(x,o)}else{const q=t.width/170;x.translate(t.width*.48,t.height*.95);x.scale(q,q);kosucu(x,o,.9,'kos')}}
function kiyafetCiz(){$('kListe').innerHTML=KIYAFET.map((k,i)=>`<button id="k${i}" aria-pressed="${i==K.kiyafet}"><canvas width="300" height="315"></canvas>${k.ad}</button>`).join('');KIYAFET.forEach((k,i)=>{const b=$('k'+i);onizle(b.firstChild,k);b.onclick=()=>{K.kiyafet=i;kaydet();KIYAFET.forEach((_,j)=>$('k'+j).setAttribute('aria-pressed',j==i))}})}
/* yüz */
let ham=null,fx=0,fy=0;const yt=$('yTuval');
function yuzCiz(){if($('yuz').hidden)return;const x=yt.getContext('2d');if(!ham){onizle(yt,{},true);return}
  x.setTransform(1,0,0,1,0,0);x.fillStyle='#062f66';x.fillRect(0,0,520,520);hamCiz(x,260,260);x.fillStyle='rgba(6,47,102,.62)';x.beginPath();x.rect(0,0,520,520);x.ellipse(260,260,180,217,0,0,TAU,true);x.fill();x.strokeStyle='#ffcb1f';x.lineWidth=6;x.beginPath();x.ellipse(260,260,180,217,0,0,TAU);x.stroke()}
function hamCiz(x,ox,oy,k=1){const t=Math.max(360/ham.width,434/ham.height)*Math.pow(6,$('fZoom').value/100);x.save();x.translate(ox+fx*k,oy+fy*k);x.rotate($('fDon').value*Math.PI/180);x.scale(t*k,t*k);x.drawImage(ham,-ham.width/2,-ham.height/2);x.restore()}
const secenek=(ad,k,l,renk)=>`<div class="secim"><b>${ad}</b>${l.map((t,i)=>`<button data-k="${k}" data-i="${i}" aria-pressed="${K.yuz[k]==i}"${renk?` aria-label="${ad} ${i+1}" style="background:${t}"`:''}>${renk?'':t}</button>`).join('')}</div>`;
function yuzKur(){$('fotoAyar').hidden=!ham;$('fSil').hidden=!K.foto||!!ham;$('cizim').hidden=!!ham||!!K.foto;$('cizim').innerHTML='<p class="not">Fotoğraf eklemek istemezsen kendine benzer bir yüz çiz:</p>'+secenek('Ten','ten',TEN,1)+secenek('Saç','sac',SEC.sac)+secenek('Saç rengi','renk',SACR,1)+secenek('Sakal','sakal',SEC.sakal)+secenek('Gözlük','gozluk',SEC.gozluk);yuzCiz()}
$('cizim').onclick=e=>{const b=e.target.closest('button');if(!b)return;K.yuz[b.dataset.k]=+b.dataset.i;kaydet();b.parentNode.querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q==b));yuzCiz()};
$('foto').onchange=e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),i=new Image;i.onload=()=>{const m=Math.min(1,1400/Math.max(i.naturalWidth,i.naturalHeight));ham=document.createElement('canvas');ham.width=i.naturalWidth*m;ham.height=i.naturalHeight*m;ham.getContext('2d').drawImage(i,0,0,ham.width,ham.height);URL.revokeObjectURL(u);fx=fy=0;$('fZoom').value=0;$('fDon').value=0;yuzKur()};i.onerror=()=>bildir('Fotoğraf açılamadı','JPG ya da PNG bir fotoğraf dene');i.src=u;e.target.value=''};
$('fZoom').oninput=$('fDon').oninput=yuzCiz;
{let s=null;yt.onpointerdown=e=>{if(ham){s=[e.clientX-fx*yt.clientWidth/520,e.clientY-fy*yt.clientWidth/520];yt.setPointerCapture(e.pointerId)}};yt.onpointermove=e=>{if(s&&ham){const k=520/yt.clientWidth;fx=kis((e.clientX-s[0])*k,-900,900);fy=kis((e.clientY-s[1])*k,-900,900);yuzCiz()}};yt.onpointerup=yt.onpointercancel=()=>s=null}
$('fTamam').onclick=()=>{const t=document.createElement('canvas');t.width=240;t.height=289;hamCiz(t.getContext('2d'),120,144.5,240/360);K.foto=t.toDataURL('image/jpeg',.88);ham=null;kaydet();fotoYukle();yuzKur()};
$('fSil').onclick=()=>{K.foto=null;fotoImg=null;kaydet();yuzKur()};
/* harita */
function haritaCiz(){const acik=i=>K.hepsi||i<=K.acik;$('hepsi').checked=K.hepsi;
  $('svg').innerHTML=HARITA.map((d,i)=>`<path d="${d}" data-i="${i}" class="${i==K.il?'simdi':i<=K.acik?'gecti':''} ${acik(i)?'acik':''}"><title>${no(i)} ${SEHIRLER[i].ad}</title></path>`).join('');const q=$('svg').getBBox();$('svg').setAttribute('viewBox',[q.x-12,q.y-12,q.width+24,q.height+24].join(' '));
  $('iller').innerHTML=SEHIRLER.map((s,i)=>`<button data-i="${i}" ${acik(i)?'':'disabled'}><b>${no(i)}</b>${s.ad}</button>`).join('');
  $('hOzet').textContent=no(K.il)+' '+SEHIRLER[K.il].ad+' kırmızı. Ulaştığın iller beyaz: '+(K.acik+1)+' / 81. Açık bir ile dokunursan oradan başlarsın.'}
$('hepsi').onchange=e=>{K.hepsi=e.target.checked;kaydet();haritaCiz()};
$('svg').onclick=$('iller').onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;const i=+b.dataset.i;if(!(K.hepsi||i<=K.acik))return;K.puan=0;basla(i,true)};
/* girişler */
let dok=null;
tuval.addEventListener('pointerdown',e=>{if(durum!='oyna')return;e.preventDefault();const sag=e.clientX>W*.4;dok={y:e.clientY,id:e.pointerId,ok:false};if(sag)ziplat();else{sKay=true;kaydir()}if(++tusGizli==7)$('tuslar').hidden=true});
tuval.addEventListener('pointermove',e=>{if(!dok||dok.id!=e.pointerId||dok.ok)return;const d=e.clientY-dok.y;if(d>34){dok.ok=true;sKay=true;kaydir()}});
for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{dok=null;sKay=false});
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;const k=e.key;if(durum=='oyna'){if(k=='ArrowUp'||k==' '||k=='w'){e.preventDefault();if(!e.repeat)ziplat()}else if(k=='ArrowDown'||k=='s'){e.preventDefault();sKay=true;if(!e.repeat)kaydir()}else if(k=='p'||k=='P'||k=='Escape')durakla()}else if(durum=='durak'&&(k=='p'||k=='P'||k=='Escape'))devam()});
addEventListener('keyup',e=>{if(e.key=='ArrowDown'||e.key=='s')sKay=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden)durakla()});addEventListener('blur',durakla);
document.addEventListener('contextmenu',e=>e.preventDefault());
/* ölçü */
function olcu(){W=innerWidth;H=innerHeight;dpr=Math.min(2,devicePixelRatio||1);dik=H>W*1.05;olc=dik?Math.min(W/480,H/760):Math.min(W/760,H/420);VW=W/olc;VH=H/olc;YER=Math.round(dik?VH-Math.min(250,VH*.26):VH-92);PX=dik?VW*.24:VW*.2;tuval.width=Math.round(W*dpr);tuval.height=Math.round(H*dpr);gecis=null;sahneKur(K.il);if(durum!='oyna'&&durum!='menu')ciz()}
let oT;addEventListener('resize',()=>{clearTimeout(oT);oT=setTimeout(olcu,120)});
fotoYukle();olcu();goster('menu');requestAnimationFrame(dongu);
// deneme ve hata ayıklama için
window.kosu={K,adim,ciz,basla,ziplat,kaydir,durakla,sahneKur,rasgele:f=>rg=f,al:()=>({durum,yol,basY,vy,zipla,kayT,engel,PX,VW,YER,il:K.il,uz:ilYol(),hiz:hizi(K.il),dokunmaz}),goster:i=>{K.il=i;sahneKur(i)}};
})();
