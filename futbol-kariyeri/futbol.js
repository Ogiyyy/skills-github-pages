// Canlı maç motoru: görüntüden bağımsız. Takım 0 (oyuncunun takımı) -z yönüne, takım 1 +z yönüne hücum eder. Ölçü birimi metre, saniye.
const FUTBOL=(()=>{'use strict';
const R=Math.random,kis=(v,a,b)=>v<a?a:v>b?b:v,ara=(a,b)=>a+R()*(b-a),hyp=Math.hypot,gaus=()=>(R()+R()+R()+R()-2)*.87;
const ALAN={okul:{W:28,L:42,n:6,gw:4.6,gh:2.1,cw:16,cl:7,hk:.74},mahalle:{W:34,L:54,n:7,gw:5.4,gh:2.2,cw:20,cl:9,hk:.85},buyuk:{W:58,L:90,n:11,gw:7.32,gh:2.44,cw:36,cl:15,hk:1}};
const DIZI={6:[['K',0,.03],['D',-.45,.24],['D',.45,.24],['O',0,.46],['F',-.42,.68],['F',.3,.72]],7:[['K',0,.03],['D',-.48,.22],['D',.48,.22],['O',0,.43],['W',-.72,.6],['W',.72,.6],['F',0,.73]],11:[['K',0,.03],['D',-.74,.25],['D',-.26,.19],['D',.26,.19],['D',.74,.25],['O',-.36,.41],['O',.36,.41],['O',0,.54],['W',-.76,.66],['W',.76,.66],['F',0,.75]]};
const YER={forvet:{6:5,7:6,11:10},kanat:{6:4,7:5,11:9},orta:{6:3,7:3,11:7},stoper:{6:2,7:2,11:3}};
let s=null;
const yon=t=>t?1:-1,kaleZ=t=>yon(t)*s.A.L/2; // takımın hücum ettiği kale
const olay=(t,o={})=>{s.olaylar.push({t,dk:s.dk,...o})};
function kur(o){
  const A=ALAN[o.alan||'buyuk'],ort=(o.sg+o.rg)/2,q=g=>kis(.5+(g-ort)/46,.1,1.05);
  s={o,A,mod:o.mod||'mac',t:0,dk:o.gir||0,sk:[...(o.sk||[0,0])],oy:[],b:{x:0,y:.11,z:0,vx:0,vy:0,vz:0,sah:null,son:null,hedef:null,id:0,spin:0},durum:'oyun',bek:0,olaylar:[],ist:{gol:0,asist:0,sut:0,pas:0,pasIyi:0,top:0,calim:0,kayip:0,sari:0,kirmizi:0,kurt:0},not:6,gir:{x:0,z:0,dep:0},guc:null,istek:0,yari:(o.gir||0)>=45?2:1,hiz:45/(o.yariSn||65),q,bos:0};
  s.uq={};for(const n of['sut','pas','tek','hiz','guc','zek'])s.uq[n]=q(o.ben[n]);
  if(s.mod!='mac')return antKur(),s;
  for(let t=0;t<2;t++)DIZI[A.n].forEach(([rol,u,v],i)=>{const qq=kis(q(t?o.rg:o.sg)+gaus()*.1,.08,1);s.oy.push({t,i,rol,u,v,x:0,z:0,vx:0,vz:0,h:t?0:Math.PI,q:qq,sp:6.7*A.hk*(.92+.17*qq),sers:0,sogu:0,kar:0,kos:0,no:[1,2,4,5,3,8,6,10,11,7,9][i]??i+1,ad:(t?o.radlar:o.adlar)?.[i]||''})});
  s.ben=s.oy[YER[o.mevki||'forvet'][A.n]];Object.assign(s.ben,{ben:1,no:o.no||s.ben.no,ad:o.ad||'Sen',dep:1,q:(s.uq.tek+s.uq.pas+s.uq.zek)/3,sp:6.9*A.hk*(.9+.2*s.uq.hiz)*(o.yorgun?.92:1)});
  basla(R()<.5?0:1);return s}
function yerles(){for(const p of s.oy){const e=evi(p,p.t==s.tt?.5:.45,0);p.x=e[0];p.z=p.t?Math.min(-1.5,e[1]):Math.max(1.5,e[1]);p.vx=p.vz=0;p.sers=0;p.h=p.t?0:Math.PI}}
function basla(t){s.tt=t;yerles();const p=s.oy.filter(p=>p.t==t&&p.rol!='K').sort((a,b)=>hyp(a.x,a.z)-hyp(b.x,b.z))[0];p.x=.3;p.z=-yon(t)*.5;ver(p);s.b.x=s.b.z=0;s.durum='duran';s.bek=.9;s.dur={t:'santra',p}}
function evi(p,b,hucum){const A=s.A,bx=s.b.x/(A.W/2);let u=p.u,v=p.v;
  if(p.rol=='K'){const gz=-kaleZ(p.t),d=hyp(s.b.x,s.b.z-gz);return[kis(s.b.x*.13,-A.gw*.38,A.gw*.38),gz+yon(p.t)*kis(d*.09,.6,A.cl*.45)]}
  if(hucum){v=v*.66+b*.36+.06;u=u*(1.02)+bx*.06;if(p.rol=='F')v=Math.max(v,kis(b+.17,.5,.9));if(p.rol=='W')v=Math.max(v,kis(b+.08,.4,.87));if(p.rol=='D')v=Math.min(v,.56)}
  else{v=v*.56+b*.36-.03;u=u*.72+bx*.3;if(p.rol=='D')v=kis(Math.min(v,b-.06),.1,.5);if(p.rol=='F')v=Math.max(v,.36)}
  const sal=p.i*1.7+p.t;u+=Math.sin(s.t*.5+sal)*.05;v+=Math.cos(s.t*.43+sal)*.02;
  return[kis(u,-.94,.94)*A.W/2,-kaleZ(p.t)+yon(p.t)*kis(v,.05,.94)*A.L]}
const ver=p=>{const b=s.b;if(b.sah&&b.sah!=p&&b.sah.ben&&p.t!=b.sah.t)s.ist.kayip++;if(p.ben&&b.hedef==p){}b.sah=p;b.vx=b.vy=b.vz=0;b.y=.11;p.dus=ara(.25,.6);p.sah0=s.t;if(b.son&&b.son!=p&&b.son.t==p.t&&b.pasci){if(b.pasci.ben&&p!=b.pasci){s.ist.pasIyi++;s.not+=.09;olay('pasiyi',{p})}p.asistci=b.pasci}else if(!b.pasci||b.pasci.t!=p.t)p.asistci=null;if(p.ben&&b.son!=p)s.ist.top++;b.son=p;b.pasci=null;b.hedef=null;b.id++;if(p.t!=s.tt)s.gecis=s.t;s.tt=p.t};
const birak=(p,vx,vy,vz)=>{const b=s.b;b.sah=null;b.vx=vx;b.vy=vy;b.vz=vz;b.son=p;b.id++;b.kt=s.t;p.sers=Math.max(p.sers,.28);p.vurus=.3;b.denen=new Set;b.sut=null;b.pasci=null;b.hedef=null;b.spin=0};
const SUR=.62; // yer sürtünmesi
function pasAt(p,m,havali,q){const b=s.b;let d=hyp(m.x-b.x,m.z-b.z),T=havali?.55+d/23:d/(9+d*.25);let tx=m.x+m.vx*T*.8,tz=m.z+m.vz*T*.8;tx=kis(tx,-s.A.W/2+.8,s.A.W/2-.8);tz=kis(tz,-s.A.L/2+1,s.A.L/2-1);d=hyp(tx-b.x,tz-b.z);const a=Math.atan2(tx-b.x,tz-b.z)+gaus()*(1.12-q)*.15;
  if(havali){T=.55+d/23;const v=d/T*(1+gaus()*(1.1-q)*.09);birak(p,Math.sin(a)*v,9.8*T/2,Math.cos(a)*v)}else{const v=Math.min(24,4.2+d*(SUR+.32))*(1+gaus()*.05);birak(p,Math.sin(a)*v,0,Math.cos(a)*v)}
  b.pasci=p;b.hedef=m;m.alacak=s.t;if(p.ben){s.ist.pas++}olay('pas',{p})}
function sutAt(p,hx,guc,q,kafa){const b=s.b,A=s.A,gz=kaleZ(p.t);b.x=b.x||.001;const d=hyp(hx-b.x,gz-b.z),bas=Math.min(3,...s.oy.filter(r=>r.t!=p.t&&r.rol!='K').map(r=>hyp(r.x-p.x,r.z-p.z))),v=(kafa?12:15.5+9.5*guc)*(.82+.18*A.hk)*(.94+.1*q);
  const er=(1.16-q)*((p.ben?.1:.2)+(bas<1.6?.03:0)+(guc>.93?.05:0)+(kafa?.05:0)),a=Math.atan2(hx-b.x,gz-b.z)+gaus()*er;let ty=.25+guc*guc*A.gh*.86+Math.abs(gaus())*(1.1-q)*.5+(guc>.93?ara(0,1.5):0)+(d>20?gaus()*.5*(1.2-q):0);ty=Math.max(.12,ty);const T=d/v,y0=b.y;
  birak(p,Math.sin(a)*v,(ty-y0)/T+4.9*T,Math.cos(a)*v);b.sut=p;b.tepki=s.t+ara(.12,.26);if(p.ben){s.ist.sut++;s.not+=.05}olay('sut',{p})}
const kendi=(p)=>-kaleZ(p.t);
const uzTop=p=>hyp(p.x-s.b.x,p.z-s.b.z);
function kosY(p,tx,tz,hz,dt){let dx=tx-p.x,dz=tz-p.z,d=hyp(dx,dz);const v=Math.min(hz,d*3.2);let gx=d>.05?dx/d*v:0,gz=d>.05?dz/d*v:0;ivme(p,gx,gz,dt,hz)}
function ivme(p,gx,gz,dt,hz){const k=1-Math.exp(-dt*(7.5));p.vx+=(gx-p.vx)*k;p.vz+=(gz-p.vz)*k;const v=hyp(p.vx,p.vz);if(v>.3){let d=Math.atan2(p.vx,p.vz)-p.h;d=Math.atan2(Math.sin(d),Math.cos(d));p.h+=d*Math.min(1,dt*11)}}
const acikMi=(x1,z1,x2,z2,t)=>{let m=9;const dx=x2-x1,dz=z2-z1,L=dx*dx+dz*dz||1;for(const r of s.oy)if(r.t!=t){const k=kis(((r.x-x1)*dx+(r.z-z1)*dz)/L,0,1.05);if(k<.06)continue;m=Math.min(m,hyp(r.x-x1-dx*k,r.z-z1-dz*k)/(1+k*.4))}return m};
function karar(p,dt){ // topu olan yapay oyuncu
  const A=s.A,gz=kaleZ(p.t),dg=hyp(p.x,gz-p.z),rak=s.oy.filter(r=>r.t!=p.t),en=Math.min(...rak.map(r=>hyp(r.x-p.x,r.z-p.z)));p.dus-=dt;
  if(p.dus<=0){p.dus=ara(.22,.5);const sm=A.L*(A.hk==1?.29:.25),aci=Math.abs(p.x)/(Math.abs(gz-p.z)+2);
    if(p.rol!='K'&&dg<sm&&aci<1.5){const ol=(1-dg/sm)*.9+.24-aci*.2+(en<1.5?.08:0);if(R()<ol){sutAt(p,(R()<.5?-1:1)*A.gw*ara(.16,.42),ara(.35,.85),p.q);return}}
    let eniyi=null,ep=-9;const ben=s.ben&&s.ben.t==p.t&&s.ben!=p?s.ben:null;
    for(const m of s.oy)if(m.t==p.t&&m!=p&&m.rol!='K'&&m.sers<=0){const d=hyp(m.x-p.x,m.z-p.z);if(d<3.5||d>A.L*.42)continue;const il=(m.z-p.z)*yon(p.t),ac=acikMi(p.x,p.z,m.x,m.z,p.t),bosl=Math.min(6,...rak.map(r=>hyp(r.x-m.x,r.z-m.z)));let sc=kis(il/18,-1,1)*.75+kis(ac/3,0,1)*.9+bosl*.1-Math.abs(d-13)*.018+gaus()*(.55-p.q*.3);if(m==ben)sc+=(s.istek>s.t?.95:.17)*(s.o.takim??1)+(bosl>2.5?.12:0);if(m==p.geri)sc-=.35;if(hyp(m.x,gz-m.z)<A.L*.2)sc+=.35;if(sc>ep){ep=sc;eniyi=m}}
    const basi=en<2.4,ist=p.rol=='K'||p.rol=='D'?1.05:1.2;
    if(eniyi&&(ep>ist+.2||basi&&ep>.55||s.istek>s.t&&eniyi==ben&&ep>.7)&&s.t-p.sah0>(p.rol=='K'?.9:.35)){const hav=acikMi(p.x,p.z,eniyi.x,eniyi.z,p.t)<1.1||Math.abs(p.x)>A.W*.3&&dg<A.L*.3&&Math.abs(eniyi.x)<A.cw*.4;eniyi.geri=p;if(s.istek>s.t&&eniyi==ben)s.istek=0;pasAt(p,eniyi,hav,p.q);return}
    if((p.rol=='K'||p.rol=='D'&&dg>A.L*.7)&&en<2){const m=s.oy.filter(m=>m.t==p.t&&(m.rol=='F'||m.rol=='O'||m.rol=='W'))[R()*3|0]||s.oy[0];pasAt(p,m,true,p.q*.7);return}
  }
  if(p.rol=='K'){ivme(p,0,0,dt,1);p.h=p.t?0:Math.PI;return}
  let tx=Math.abs(p.z-gz)<A.L*.3||p.rol!='W'?p.x*.5:p.x*1.02,ax=tx-p.x,az=(gz-p.z);let n=hyp(ax,az)||1;ax/=n;az/=n;for(const r of rak){const dx=p.x-r.x,dz=p.z-r.z,d=hyp(dx,dz);if(d<4&&(r.z-p.z)*yon(p.t)>-.8){const w=(4-d)/4*1.25;ax+=(Math.abs(dx)<.3?(p.x>0?-1:1):Math.sign(dx))*w;az+=dz/d*w*.3}}if(Math.abs(p.x)>A.W/2-2.5)ax-=Math.sign(p.x)*.9;n=hyp(ax,az)||1;const v=p.sp*.88;ivme(p,ax/n*v,az/n*v,dt,v)}
function benOyna(p,dt){ // kumanda
  const g=s.gir,m=hyp(g.x,g.z),sahip=s.b.sah==p;p.dep=kis(p.dep+(g.dep&&m>.3?-dt/(4.2+3*s.uq.guc):dt/(8-2*s.uq.guc)),0,1);const kosu=g.dep&&p.dep>.02;
  if(p.kay>0){p.kay-=dt;const v=hyp(p.vx,p.vz);if(v>.5){p.vx*=Math.exp(-dt*1.7);p.vz*=Math.exp(-dt*1.7)}return}
  if(p.cal>0){p.cal-=dt;p.vx=p.cx;p.vz=p.cz;const h=Math.atan2(p.cx,p.cz);p.h=h;return}
  if(m<.14&&!sahip){s.bos+=dt;if(s.bos>.5||s.b.hedef==p){yapay(p,dt,1);return}}else s.bos=0;
  const v=p.sp*(kosu?1.2:.86)*(sahip?.93+.05*s.uq.tek:1);ivme(p,g.x*v,g.z*v,dt,v)}
function yapay(p,dt){
  const b=s.b,A=s.A,sahip=b.sah,bp=q=>kis(((s.b.z-(-kaleZ(q)))*yon(q))/A.L,0,1);
  if(p.rol=='K')return kaleci(p,dt);
  if(!sahip){const T=.35,bx=b.x+b.vx*T,bz=b.z+b.vz*T,ben1=s.oy.filter(r=>r.t==p.t&&r.rol!='K'&&r.sers<=0&&!r.ben).sort((u,v)=>hyp(u.x-bx,u.z-bz)-hyp(v.x-bx,v.z-bz))[0];if(b.hedef==p){const L=hyp(b.vx,b.vz);if(b.vy>1||b.y>1.5){const T2=(b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+19.6*b.y)))/9.8;kosY(p,b.x+b.vx*T2*.97,b.z+b.vz*T2*.97,p.sp,dt)}else{const k=L>1?kis(((p.x-b.x)*b.vx+(p.z-b.z)*b.vz)/(L*L),.1,1.2):0;kosY(p,b.x+b.vx*k*.85,b.z+b.vz*k*.85,p.sp*(k<.5?1:.9),dt)}return}if(ben1==p&&!(b.hedef&&b.hedef.t==p.t&&b.hedef!=p)){kosY(p,bx,bz,p.sp,dt);return}}
  if(sahip&&sahip.t!=p.t){const L=s.oy.filter(r=>r.t==p.t&&r.rol!='K'&&r.sers<=0&&!(r.ben&&!p.ben)).sort((u,v)=>uzTop(u)-uzTop(v)),sira=L.indexOf(p),gz=kendi(p);if(sira==0){const on=.5,dx=-sahip.x,dz=gz-sahip.z,n=hyp(dx,dz)||1;kosY(p,sahip.x+sahip.vx*.25+dx/n*on,sahip.z+sahip.vz*.25+dz/n*on,p.sp*(sahip.ben?.94:.97),dt);return}if(sira==1){const dx=-sahip.x*.8,dz=gz-sahip.z,n=hyp(dx,dz)||1;kosY(p,sahip.x+dx/n*4.5,sahip.z+dz/n*4.5,p.sp*.9,dt);return}
    // adam paylaşımı: kaleye yakın tehlike
    let ad=null,ek=1e9;if(p.rol=='D'||p.rol=='O')for(const r of s.oy)if(r.t!=p.t&&r!=sahip){const d=hyp(r.x-p.x,r.z-p.z),t=Math.abs(r.z-gz);if(d<9&&t<A.L*.38&&d<ek){ek=d;ad=r}}if(ad){kosY(p,ad.x*.9,ad.z+(gz-ad.z)*.1,p.sp*.88,dt);return}}
  const e=evi(p,bp(p.t),s.tt==p.t);let dx=e[0]-p.x,dz=e[1]-p.z;kosY(p,e[0],e[1],p.sp*(hyp(dx,dz)>8?.92:.62),dt)}
function kaleci(p,dt){const b=s.b,A=s.A,gz=kendi(p);if(b.sah==p)return;
  if(b.sut&&b.sut.t!=p.t&&!b.sah&&Math.abs(b.vz)>3&&(gz-b.z)*b.vz>0){if(s.t<b.tepki)return ivme(p,0,0,dt,1);const T=(p.z-b.z)/b.vz,px0=b.x+b.vx*Math.max(0,T),px=kis(px0,-A.gw*.62,A.gw*.62),f=px-p.x,v=(3.6+2.7*p.q)*(.85+.15*A.hk);if(Math.abs(f)<A.gw*.8+2){p.vx=Math.sign(f)*Math.min(v,Math.abs(f)*9);p.vz=0;if(Math.abs(f)>.6&&T<.5&&!p.ucus){p.ucus=.7;p.uy=Math.sign(f)}return}}
  const bosta=!b.sah&&Math.abs(b.z-gz)<A.cl*.9&&Math.abs(b.x)<A.cw*.45&&b.y<2.2&&!(b.pasci&&b.pasci.t==p.t&&b.hedef&&b.hedef!=p),yakin=b.sah&&b.sah.t!=p.t&&Math.abs(b.z-gz)<A.cl*.75&&Math.abs(b.x)<A.cw*.3;
  if(bosta||yakin){kosY(p,b.x,b.z,p.sp*(yakin?.72:.86),dt);return}const e=evi(p);kosY(p,e[0],e[1],p.sp*.6,dt);p.h=Math.atan2(b.x-p.x,b.z-p.z)}
function faul(y,k,sert){ // y: faulü yapan, k: uğrayan
  const A=s.A,ceza=Math.abs(s.b.z-kaleZ(k.t))<A.cl&&Math.abs(s.b.x)<A.cw/2;olay('faul',{p:y,k,ceza});if(y.ben){s.not-=.15;if(sert&&R()<.4){s.ist.sari++;olay(s.ist.sari>1?'kirmizi':'sari',{p:y});if(s.ist.sari>1){s.ist.kirmizi=1;s.not-=1.2;s.atildi=1}}}else if(R()<.22)olay('sari',{p:y});if(k.ben)s.not+=.1;
  const x=ceza?0:s.b.x,z=ceza?kaleZ(k.t)-yon(k.t)*A.cl*.68:s.b.z,uz=Math.abs(z-kaleZ(k.t));duran(ceza?'penalti':uz<A.L*.34&&Math.abs(x)<A.W*.34?'frikik':'serbest',k.t,x,z)}
function duran(t,tk,x,z){const b=s.b,A=s.A;b.sah=null;b.vx=b.vy=b.vz=0;b.x=x;b.z=z;b.y=.11;b.sut=b.hedef=b.pasci=null;s.tt=tk;let p;const gz=kaleZ(tk),y=yon(tk);
  const ad=s.oy.filter(p=>p.t==tk&&p.rol!='K');if(t=='aut')p=s.oy.find(p=>p.t==tk&&p.rol=='K');else if((t=='penalti'||t=='frikik')&&tk==0&&s.o.duran)p=s.ben;else if(t=='korner')p=ad.filter(p=>!p.ben&&p.rol!='D').sort((u,v)=>hyp(u.x-x,u.z-z)-hyp(v.x-x,v.z-z))[0];else if(t=='penalti'||t=='frikik')p=ad.filter(p=>!p.ben).sort((u,v)=>v.q-u.q)[0];else p=ad.filter(p=>!p.ben).sort((u,v)=>hyp(u.x-x,u.z-z)-hyp(v.x-x,v.z-z))[0];
  p.sers=0;p.x=x+(t=='korner'?Math.sign(x)*.3:0);p.z=z-y*.55;p.vx=p.vz=0;p.h=Math.atan2(-p.x*(t=='tac'||t=='korner'?1:.2),gz-z);
  if(t=='korner'){let n=0;for(const q of ad)if(q!=p&&q.rol!='D'||q!=p&&q.i%3==0){q.x=ara(-A.cw*.24,A.cw*.24);q.z=gz-y*ara(3,A.cl*.85);n++}for(const q of s.oy)if(q.t!=tk&&q.rol!='K'&&q.rol!='F'){q.x=ara(-A.cw*.25,A.cw*.25);q.z=gz-y*ara(1.6,A.cl*.7)}}
  if(t=='penalti')for(const q of s.oy)if(q!=p){if(q.rol=='K'&&q.t!=tk){q.x=0;q.z=gz-y*.3}else if(Math.abs(q.z-gz)<A.cl+2)q.z=gz-y*(A.cl+ara(1,5))}
  if(t=='frikik'){let n=0;for(const q of s.oy.filter(q=>q.t!=tk).sort((u,v)=>hyp(u.x-x,u.z-z)-hyp(v.x-x,v.z-z)))if(q.rol=='K'){q.x=-Math.sign(x||1)*.7;q.z=gz-y*.7}else if(n<4){const a=Math.atan2(-x,gz-z),d=Math.min(8.5,Math.abs(gz-z)*.55);q.x=x+Math.sin(a)*d+Math.cos(a)*(n-1.5)*.62;q.z=z+Math.cos(a)*d-Math.sin(a)*(n-1.5)*.62;q.baraj=1;q.vx=q.vz=0;n++}}
  s.durum='duran';s.dur={t,p};s.nis={x:0,guc:0};s.bek=p.ben?99:t=='tac'?.7:t=='aut'?1:1.5;if(p.ben)olay('senin',{tip:t});else olay('duran',{tip:t,p})}
function duranBitir(){const{t,p}=s.dur,A=s.A;s.durum='oyun';s.dur=null;for(const q of s.oy)q.baraj&&(q.baraj=2);s.b.sah=p;s.b.son=p;p.sah0=s.t;p.dus=.1;
  if(t=='korner'){const m=s.oy.filter(q=>q.t==p.t&&q!=p&&q.rol!='K').sort((u,v)=>Math.abs(u.z-kaleZ(p.t))-Math.abs(v.z-kaleZ(p.t))),hd=s.ben.t==p.t&&R()<.4?s.ben:m[R()*4|0]||m[0];pasAt(p,hd,true,p.q)}
  else if(t=='penalti')sutAt(p,(R()<.5?-1:1)*A.gw*ara(.22,.42),ara(.4,.8),Math.min(.95,p.q+.3));
  else if(t=='frikik'){if(R()<.55)sutAt(p,(R()<.5?-1:1)*A.gw*.34,ara(.72,.9),p.q);else{const m=s.oy.filter(q=>q.t==p.t&&q!=p&&q.rol!='K').sort((u,v)=>Math.abs(u.z-kaleZ(p.t))-Math.abs(v.z-kaleZ(p.t)))[R()*3|0];pasAt(p,m,true,p.q)}}
  else if(t=='aut'){const m=s.oy.filter(q=>q.t==p.t&&q!=p),k=m[R()*m.length|0];pasAt(p,k,hyp(k.x-p.x,k.z-p.z)>14,p.q)}
  else if(t=='tac'||t=='serbest'){const m=s.oy.filter(q=>q.t==p.t&&q!=p&&q.rol!='K').sort((u,v)=>hyp(u.x-p.x,u.z-p.z)-hyp(v.x-p.x,v.z-p.z)),k=s.istek>s.t&&s.ben.t==p.t&&s.ben!=p?s.ben:m[R()*3|0];pasAt(p,k,false,.9)}
  else if(t=='santra'&&p.ben)p.sah0=s.t}
/* düğmeler */
function sutBas(){if(s.durum=='duran'&&s.dur.p==s.ben||s.b.sah==s.ben||kafaYakin())s.guc=0;else if(s.durum=='oyun')kay()}
const kafaYakin=()=>!s.b.sah&&s.b.son&&uzTop(s.ben)<6&&Math.abs(s.ben.z-kaleZ(0))<s.A.L*.3;
function sutBirak(){const p=s.ben;if(s.guc==null)return;const g=Math.max(.12,s.guc);s.guc=null;const A=s.A;
  if(s.durum=='duran'&&s.dur?.p==p){const t=s.dur.t;s.durum='oyun';s.dur=null;for(const q of s.oy)if(q.baraj)q.baraj=2;s.b.sah=p;sutAt(p,s.nis.x*A.gw*.62,g,Math.min(1.05,s.uq.sut+(t=='penalti'?.3:.12)));s.b.duran=t;return}
  if(s.b.sah==p){const gx=s.gir.x,hx=Math.abs(gx)>.15?kis(gx,-1,1)*A.gw*.42:(s.oy.find(r=>r.t==1&&r.rol=='K')?.x>0?-1:1)*A.gw*.36;sutAt(p,hx,g,s.uq.sut)}else p.kafaHazir=s.t+.9}
function pasBas(){const p=s.ben;if(s.durum!='oyun')return;if(s.b.sah!=p){s.istek=s.t+2.2;olay('iste');return}
  const g=s.gir,m=hyp(g.x,g.z),a=m>.2?Math.atan2(g.x,g.z):p.h;let e=null,ep=-9;for(const q of s.oy)if(q.t==p.t&&q!=p){const d=hyp(q.x-p.x,q.z-p.z);if(d<2.2||d>s.A.L*.55)continue;let f=Math.atan2(q.x-p.x,q.z-p.z)-a;f=Math.abs(Math.atan2(Math.sin(f),Math.cos(f)));const sc=-f*1.9-d*.022+Math.min(3,acikMi(p.x,p.z,q.x,q.z,0))*.18-(q.rol=='K'?.8:0);if(sc>ep){ep=sc;e=q}}
  if(!e)return;const ac=acikMi(p.x,p.z,e.x,e.z,0),d=hyp(e.x-p.x,e.z-p.z),orta=Math.abs(p.x)>s.A.W*.27&&Math.abs(p.z-kaleZ(0))<s.A.L*.3&&Math.abs(e.x)<s.A.cw*.45;pasAt(p,e,orta||ac<.9&&d>8||d>26,s.uq.pas)}
function calim(){const p=s.ben;if(s.b.sah!=p||p.calS>s.t||s.durum!='oyun')return kay();const g=s.gir,m=hyp(g.x,g.z);let a=m>.2?Math.atan2(g.x,g.z):p.h;const r=s.oy.filter(r=>r.t!=0).sort((u,v)=>hyp(u.x-p.x,u.z-p.z)-hyp(v.x-p.x,v.z-p.z))[0];if(r&&hyp(r.x-p.x,r.z-p.z)<4){const q=Math.atan2(r.x-p.x,r.z-p.z);let f=Math.atan2(Math.sin(a-q),Math.cos(a-q));if(Math.abs(f)<.8)a=q+(f>=0?1:-1)*.95;if(hyp(r.x-p.x,r.z-p.z)<2.6&&R()<.35+.5*s.uq.tek){r.sers=.75+.35*s.uq.tek;s.ist.calim++;s.not+=.13;olay('calim',{k:r})}}
  const v=p.sp*(1.15+.3*s.uq.tek);p.cx=Math.sin(a)*v;p.cz=Math.cos(a)*v;p.cal=.3;p.calS=s.t+1.3;p.guv=s.t+.38+.15*s.uq.tek}
function kay(){const p=s.ben;if(p.kay>0||p.sers>0||s.b.sah==p||p.kayS>s.t||s.durum!='oyun')return;const b=s.b,d=uzTop(p),v=p.sp*1.35,a=d<4?Math.atan2(b.x+b.vx*.15-p.x,b.z+b.vz*.15-p.z):p.h;p.vx=Math.sin(a)*v;p.vz=Math.cos(a)*v;p.h=a;p.kay=.55;p.kayS=s.t+1.4;p.kayD=0}
function gol(t){const b=s.b;s.sk[t]++;const p=b.son,kk=p&&p.t!=t,atan=kk?b.sut&&b.sut.t==t?b.sut:null:b.sut||p;const as=atan?.asistci&&atan.asistci!=atan?atan.asistci:null;if(atan?.ben){s.ist.gol++;s.not+=1.15}if(as?.ben){s.ist.asist++;s.not+=.85}if(t==1)s.not-=s.ben?.rol=='D'?.28:.1;else s.not+=.12;olay('gol',{takim:t,p:atan,as,duran:b.duran,x:b.x});s.durum='gol';s.bek=3;s.golT=t;s.golP=atan}
function topAdim(dt){const b=s.b,A=s.A,p=b.sah;
  if(p){const r=.62+Math.sin(p.kos*2)*.16+(hyp(p.vx,p.vz)>6?.25:0);const k=1-Math.exp(-dt*22);b.x+=(p.x+Math.sin(p.h)*r-b.x)*k;b.z+=(p.z+Math.cos(p.h)*r-b.z)*k;b.y=.11;b.don=hyp(p.vx,p.vz);if(p.rol=='K'&&p!=s.ben){b.y=p.elde>s.t?1:.11}}
  else{const y0=b.y;if(b.y>.12||b.vy>.5){b.vy-=9.8*dt;b.y+=b.vy*dt;if(b.y<.11){b.y=.11;b.vy=b.vy<-1.4?-b.vy*.5:0;b.vx*=.8;b.vz*=.8}const k=Math.exp(-dt*.1);b.vx*=k;b.vz*=k}else{const k=Math.exp(-dt*SUR);b.vx*=k;b.vz*=k;const v=hyp(b.vx,b.vz);if(v>0){const q=Math.max(0,v-1.1*dt)/v;b.vx*=q;b.vz*=q}}b.x+=b.vx*dt;b.z+=b.vz*dt;b.don=hyp(b.vx,b.vz)}
  if(s.durum!='oyun')return;
  // direk ve kale
  const gz=A.L/2;if(Math.abs(b.z)>gz){const t=b.z<0?0:1,once=Math.abs(b.z)-Math.abs(b.vz)*dt<=gz+.6;if(Math.abs(b.x)<A.gw/2&&b.y<A.gh&&once)return gol(t);if(!b.sah&&once&&Math.abs(Math.abs(b.x)-A.gw/2)<.16&&b.y<A.gh+.1||!b.sah&&once&&Math.abs(b.x)<A.gw/2+.1&&Math.abs(b.y-A.gh)<.16){olay('direk',{p:b.sut});b.vz*=-.55;b.z=Math.sign(b.z)*(gz-.1);b.vx=b.vx*.5+gaus()*3;b.sut=null;b.hedef=null;b.id++;return}
    if(b.sut)olay('aut',{p:b.sut});const sonT=b.son?.t??0;if(sonT==t){duran('aut',1-t,ara(-3,3),Math.sign(b.z)*(gz-A.cl*.36))}else duran('korner',t,Math.sign(b.x||1)*(A.W/2-.4),Math.sign(b.z)*(gz-.4));return}
  if(Math.abs(b.x)>A.W/2+.1){const t=1-(b.son?.t??0);duran('tac',t,Math.sign(b.x)*(A.W/2-.15),kis(b.z,-gz+2,gz-2));return}
  if(!b.sah)for(const p of s.oy.slice().sort((u,v)=>uzTop(u)-uzTop(v))){const d=uzTop(p);if(d>2.3)break;if(p.sers>0)continue;const kl=p.rol=='K'&&Math.abs(p.z-kendi(p))<A.cl,hv=hyp(b.vx,b.vz),sutv=b.sut&&b.sut.t!=p.t;
    if(kl&&sutv){const gx=b.x+b.vx*Math.max(0,(kendi(p)-b.z)/(b.vz||1));if(Math.abs(gx)>A.gw/2+.35)continue;const e=.8+.42*p.q+(Math.abs(p.vx)>1?.35:0);if(d<e&&b.y<2.3&&!b.denen.has(p)){b.denen.add(p);const zor=Math.max(0,hv-17)*.03+(Math.abs(b.x-p.x)>.7?.2:0)+(b.y>1.6?.08:0);if(R()<(A.hk==1?.8:.86)-zor+(p.q-.5)*.3-(b.duran=='penalti'?.05:0)){olay('kurtaris',{p,k:b.sut});if(b.sut.ben)s.not+=.06;if(hv>19||R()<.34){b.vx=Math.sign(b.x-p.x||1)*ara(4,9);b.vz=yon(p.t)*ara(-2,6);b.vy=ara(1,4);b.son=p;b.sut=null;b.id++;p.sers=.5}else{ver(p);p.elde=s.t+1;p.dus=1}}}continue}
    if(kl&&d<1.15&&b.y<2.4){ver(p);p.elde=s.t+1;p.dus=.9;olay('tuttu',{p});return}
    if(p.rol=='K'&&p!=b.hedef&&b.pasci?.t==p.t)continue;
    const r=p.ben?1.05:.85;if(b.y>1&&b.y<2.35&&d<r+.15&&!b.denen.has(p)){const hg=Math.abs(p.z-kaleZ(p.t))<A.L*.2&&Math.abs(p.x)<A.cw*.45;b.denen.add(p);if(hg&&(b.pasci?.t==p.t||p.ben)&&p!=b.son){const q=p.ben?(s.uq.guc+s.uq.sut)/2:p.q;if(R()<.5+.4*q){b.son=p;if(b.pasci&&b.pasci!=p)p.asistci=b.pasci;const as=p.asistci;sutAt(p,(Math.abs(s.gir.x)>.2&&p.ben?Math.sign(s.gir.x):R()<.5?-1:1)*A.gw*ara(.15,.4),ara(.2,.55),q*.8,1);b.son=p;p.asistci=as;olay('kafa',{p});return}}else if(Math.abs(p.z-kendi(p))<A.L*.25&&b.pasci?.t!=p.t&&R()<.6){birak(p,gaus()*6,4,yon(p.t)*ara(8,14));olay('uzaklastir',{p});if(p.ben)s.not+=.25;return}continue}
    if(b.y<1.05&&d<r){if(p==b.son&&s.t-b.kt<.45)continue;if(p!=b.hedef&&hv>8&&!p.baraj){if(b.denen.has(p))continue;b.denen.add(p);const q=p.ben?s.uq.zek+.2:p.q;if(b.hedef&&b.hedef.t==p.t&&!p.ben)continue;if(R()>.3+.4*q-(hv-8)*.02){continue}}
      if(p.baraj&&b.sut&&b.y<1.05){b.vx=gaus()*5;b.vz*=-.3;b.son=p;b.sut=null;olay('baraj');return}
      const qk=p.ben?s.uq.tek:p.q;if(p==b.hedef&&hv>9&&R()<(.24-.22*qk)){b.vx=p.vx+gaus()*3;b.vz=p.vz+gaus()*3;b.son=p;b.hedef=null;b.id++;p.sers=.15;if(p.ben)olay('kontrol');return}
      const es=b.son&&b.son.t!=p.t&&(b.pasci||b.sut);ver(p);if(es&&p.ben){s.not+=.28;s.ist.kurt++;olay('kestin')}return}
    if(p.baraj&&b.sut&&d<.5&&b.y<2){b.vx=gaus()*5;b.vz*=-.3;b.son=p;b.sut=null;olay('baraj');return}}}
function mudahale(dt){const b=s.b,h=b.sah;if(!h||s.durum!='oyun')return;const ben=s.ben;
  if(ben&&ben.kay>0&&h.t!=ben.t&&!ben.kayD&&hyp(ben.x-h.x,ben.z-h.z)<1.35){ben.kayD=1;const arka=Math.cos(ben.h-h.h)>.6,p=.5+.45*(s.uq.zek*.5+s.uq.guc*.5)-.3*h.q-(arka?.18:0);if(R()<p){h.sers=.6;birak(ben,Math.sin(ben.h)*4,0,Math.cos(ben.h)*4);ben.sers=0;b.hedef=ben;b.denen=new Set;s.ist.kurt++;s.not+=.34;olay('kaptin');return}if(R()<(arka?.75:.4)){faul(ben,h,arka);return}h.dus=.1}
  for(const p of s.oy){if(p.t==h.t||p.sers>0||p.sogu>s.t||p.rol=='K'&&h.ben&&hyp(p.x-h.x,p.z-h.z)>1.1)continue;const d=hyp(p.x-b.x,p.z-b.z);if(d>1)continue;if(p.ben){if(h.rol=='K')continue;p.sogu=s.t+.5;if(R()<.2+.3*s.uq.zek+.1*s.uq.guc-h.q*.15){h.sers=.5;ver(p);s.ist.kurt++;s.not+=.3;olay('kaptin');return}continue}
    if(h.rol=='K')continue;p.sogu=s.t+ara(.55,.85);const hq=h.ben?s.uq.tek*.6+s.uq.guc*.4:h.q;if(h.ben&&h.guv>s.t)continue;let c=.33+(p.q-hq)*.36+(h.ben&&s.gir.dep?.07:0)-(h.ben&&s.t-h.sah0<.5?.18:0);if(R()<c){h.sers=.4;if(h.ben){s.not-=.07;olay('kaptirdin',{p})}ver(p);return}if(R()<.085){faul(p,h);return}p.sers=ara(.35,.6)}}
function carpisma(){const o=s.oy;for(let i=0;i<o.length;i++)for(let j=i+1;j<o.length;j++){const a=o[i],b=o[j],dx=b.x-a.x,dz=b.z-a.z,d=hyp(dx,dz);if(d<.72&&d>.001){const k=(.72-d)/2/d;a.x-=dx*k;a.z-=dz*k;b.x+=dx*k;b.z+=dz*k}}}
function adim(dt){if(!s||s.durum=='bitti')return;s.t+=dt;if(s.guc!=null)s.guc=Math.min(1,s.guc+dt*1.15);const A=s.A;
  if(s.mod!='mac')return antAdim(dt);
  if(s.durum=='gol'){s.bek-=dt;topAdim(dt);for(const p of s.oy){const g=s.golP;if(g&&p.t==s.golT&&p.rol!='K'){const kx=Math.sign(s.b.x||1)*A.W*.38,kz=kaleZ(s.golT)*.6;if(p==g)kosY(p,kx,kz,p.sp*.8,dt);else kosY(p,g.x+Math.cos(p.i)*1.6,g.z+Math.sin(p.i)*1.6,p.sp*.8,dt)}else ivme(p,0,0,dt,1);yuru(p,dt)}if(s.bek<=0){if(s.bitir){return bitis()}basla(1-s.golT)}return}
  if(s.durum=='duran'){s.bek-=dt;if(s.dur.p==s.ben&&s.dur.t!='santra'){s.nis.x=kis(s.nis.x+s.gir.x*dt*1.9,-1,1);s.sureDur=(s.sureDur||0)+dt;if(s.sureDur>14){s.guc=.6;s.sureDur=0;sutBirak();return}}for(const p of s.oy)if(p!=s.dur.p&&!p.baraj&&s.dur.t!='santra'&&s.dur.t!='penalti'){if(p.ben&&hyp(s.gir.x,s.gir.z)>.14)benOyna(p,dt);else if(s.dur.t!='korner')yapay(p,dt);else ivme(p,0,0,dt,1);yuru(p,dt)}else ivme(p,0,0,dt,1);if(s.bek<=0){s.sureDur=0;duranBitir()}return}
  s.dk+=dt*s.hiz/60*60;if(s.yari==1&&s.dk>=45){s.dk=45;s.yari=1.5;s.durum='devre';olay('devre');return}
  if(s.dk>=90&&!(s.b.sut&&!s.b.sah)){s.dk=90;return bitis()}if(s.atildi)return bitis();
  for(const p of s.oy){if(p.ucus>0)p.ucus-=dt;if(p.vurus>0)p.vurus-=dt;if(p.sers>0){p.sers-=dt;p.vx*=Math.exp(-dt*6);p.vz*=Math.exp(-dt*6);if(p.ben&&p.kay>0)p.kay-=dt}else if(p.baraj==1)ivme(p,0,0,dt,1);else{if(p.baraj==2&&s.t-s.b.kt>.5)p.baraj=0;if(p.ben&&!s.oto)benOyna(p,dt);else if(s.b.sah==p)karar(p,dt);else yapay(p,dt)}yuru(p,dt)}
  carpisma();mudahale(dt);topAdim(dt);
  if(s.b.sah&&s.b.sah.rol=='K'&&s.t-s.b.sah.sah0>3.5){const p=s.b.sah,m=s.oy.filter(q=>q.t==p.t&&q!=p);pasAt(p,m[R()*m.length|0],true,p.q)}}
function yuru(p,dt){p.x+=p.vx*dt;p.z+=p.vz*dt;const A=s.A;p.x=kis(p.x,-A.W/2-2,A.W/2+2);p.z=kis(p.z,-A.L/2-1.5,A.L/2+1.5);p.kos+=hyp(p.vx,p.vz)*dt*1.45}
function bitis(){s.durum='bitti';s.not=kis(6+(s.not-6)*.78,3,10);olay('bitti')}
function devam(){ // ikinci yarı
  s.yari=2;s.durum='oyun';basla(R()<.5?0:1)}
/* ---------- antrenman ---------- */
const kukla=(t,x,z,o={})=>{const p={t,i:s.oy.length,rol:'O',u:0,v:.5,x,z,vx:0,vz:0,h:t?0:Math.PI,q:.5,sp:6*s.A.hk,sers:0,sogu:0,kos:0,no:s.oy.length+2,ad:'',...o};s.oy.push(p);return p};
function antKur(){const A=s.A,m=s.mod;s.ben=kukla(0,0,0,{ben:1,rol:'F',no:s.o.no||10,ad:s.o.ad,dep:1,sp:6.9*A.hk*(.9+.2*s.uq.hiz)});s.puan=0;s.tur=0;s.turN=5;s.sure=0;s.ant={};antTur()}
const al_=A=>A.hk>.95;
function antTur(){const A=s.A,m=s.mod,p=s.ben,b=s.b;if(s.tur>=s.turN)return antBit();s.tur++;s.durum='oyun';s.guc=null;p.sers=p.cal=p.kay=0;p.vx=p.vz=0;s.oy=s.oy.filter(x=>x==p);b.sut=b.hedef=b.pasci=null;b.vx=b.vy=b.vz=0;b.y=.11;s.bekT=0;const gz=-A.L/2;
  if(m=='sut'){p.x=ara(-1,1)*A.cw*.33;p.z=gz+A.cl*(al_(A)?ara(.62,.92):ara(.85,1.2));kukla(1,0,gz+.8,{rol:'K',q:.25+s.tur*.08});s.ant.hx=(R()<.5?-1:1)*A.gw*.34;s.ant.hy=ara(.5,A.gh*.7);s.sure=8;ver(p)}
  if(m=='pas'){p.x=0;p.z=8;for(let i=0;i<4;i++)kukla(0,(i-1.5)*A.W*.19+ara(-1,1),-6-ara(0,9),{git:ara(-1,1)*2.4});for(let i=0;i<3;i++)kukla(1,(i-1)*A.W*.2+ara(-2,2),1-ara(0,3),{dur:1});s.ant.he=s.oy[1+(R()*4|0)];s.sure=7;ver(p)}
  if(m=='tek'){s.turN=1;p.x=0;p.z=A.L*.24;s.kapi=[...Array(7)].map((_,i)=>({x:(i%2?1:-1)*ara(2,A.W*.14),z:p.z-5-i*5.2*A.hk}));s.ki=0;s.sure=s.sure0=16;ver(p)}
  if(m=='hiz'){s.turN=1;p.x=0;p.z=A.L*.34;s.kapi=[...Array(9)].map((_,i)=>({x:ara(-1,1)*A.W*.2,z:p.z-6-i*6.2*A.hk}));s.ki=0;s.sure=s.sure0=13.5;b.z=99}
  if(m=='guc'){s.turN=1;p.x=0;p.z=0;for(let i=0;i<2;i++)kukla(1,(i?1:-1)*6,-7,{q:.42,rol:'D',sp:5.6*A.hk});s.sure=s.sure0=15;ver(p)}
  if(m=='zek'){s.turN=1;p.x=0;p.z=0;const r=6.5;for(let i=0;i<5;i++)kukla(1,Math.sin(i*1.257)*r,Math.cos(i*1.257)*r,{ev:[Math.sin(i*1.257)*r,Math.cos(i*1.257)*r],q:.6});s.sure=s.sure0=24;ver(s.oy[1]);b.sah.dus=1.2}}
const antSonuc=(ok,t)=>{if(s.bekT)return;s.puan+=ok;olay(ok>.9?'tam':ok>0?'yarim':'iska',{yazi:t});s.bekT=s.t+1.1};
function antBit(){s.durum='bitti';const n=s.mod=='sut'||s.mod=='pas'?s.turN:1;s.oran=kis(s.puan/n,0,1);olay('bitti')}
function antAdim(dt){const p=s.ben,b=s.b,A=s.A,m=s.mod,gz=-A.L/2;if(s.bekT){b.sah?0:topHam(dt);if(s.t>s.bekT)antTur();for(const q of s.oy){ivme(q,0,0,dt,1);yuru(q,dt)}return}s.sure-=dt;
  for(const q of s.oy){if(q.ucus>0)q.ucus-=dt;if(q.vurus>0)q.vurus-=dt;if(q.sers>0){q.sers-=dt;q.vx*=.85;q.vz*=.85}else if(q==p)m=='sut'&&b.sah==p?ivme(p,s.gir.x*2,s.gir.z*2,dt,2):benOyna2(p,dt);else if(q.rol=='K')b.sut&&(s.t-b.kt<.3-.02*s.tur||R()<(al_(A)?.5:.2)-.04*s.tur)?ivme(q,0,0,dt,3):kaleci(q,dt);else if(q.git!=null){if(Math.abs(q.x)>A.W*.38)q.git*=-1;if(b.hedef==q)yapay(q,dt);else ivme(q,q.git,0,dt,3)}else if(m=='guc')yapay(q,dt);else if(q.ev){if(b.sah==q){q.dus-=dt;ivme(q,0,0,dt,1);if(q.dus<0){const o=s.oy.filter(x=>x.ev&&x!=q),h=o.sort((u,v)=>acikMi(q.x,q.z,v.x,v.z,1)-acikMi(q.x,q.z,u.x,u.z,1))[R()*2|0];const d=hyp(h.x-q.x,h.z-q.z);const a=Math.atan2(h.x-q.x,h.z-q.z)+gaus()*.05,v=5+d*.6;birak(q,Math.sin(a)*v,0,Math.cos(a)*v);b.hedef=h;b.pasci=q}}else if(b.hedef==q)yapay(q,dt);else kosY(q,q.ev[0],q.ev[1],3,dt)}else ivme(q,0,0,dt,1);yuru(q,dt)}
  if(m=='sut'){topHam(dt);const k=s.oy.find(q=>q.rol=='K');if(b.sut&&k&&!b.denen.has(k)&&uzTop(k)<.62+.05*s.tur&&b.y<2){b.denen.add(k);b.vz*=-.3;b.vx=gaus()*6;return antSonuc(0,'Kaleci kurtardı')}if(b.z<gz){const ic=Math.abs(b.x)<A.gw/2&&b.y<A.gh,d=hyp(b.x-s.ant.hx,b.y-s.ant.hy);return antSonuc(ic?(d<.85?1:.6):0,ic?(d<.85?'Tam köşe!':'Gol'):'Dışarı')}if(s.sure<0)antSonuc(0,'Süre doldu')}
  if(m=='pas'){topHam(dt);if(!b.sah)for(const q of s.oy){if(q==p&&s.t-b.kt<.5)continue;if(uzTop(q)<.95&&b.y<1.2){if(q.t&&R()<.6||!q.t){ver(q);return antSonuc(q==s.ant.he?1:q.t?0:.4,q==s.ant.he?'Tam ayağına':q.t?'Kesildi':'Yanlış arkadaş')}}}if(s.sure<0||Math.abs(b.x)>A.W/2)antSonuc(0,'Olmadı')}
  if(m=='tek'||m=='hiz'){if(m=='tek'){topHam(dt);if(!b.sah&&uzTop(p)<1&&s.t-b.kt>.3)ver(p)}const k=s.kapi[s.ki];if(k&&p.z<k.z+.4&&p.z>k.z-1.2&&Math.abs(p.x-k.x)<1.35){s.ki++;olay('kapi')}else if(k&&p.z<k.z-1.2){s.ki++;olay('kacti');s.kac=(s.kac||0)+1}if(s.ki>=s.kapi.length||s.sure<0){const ge=s.ki-(s.kac||0);s.puan=kis(ge/s.kapi.length*.8+Math.max(0,s.sure)/s.sure0*.7,0,1);s.tur=9;return antSonuc(0.0001,ge+'/'+s.kapi.length+' kapı')}}
  if(m=='guc'){topHam(dt);const d0=s.oy.filter(q=>q.t);if(b.sah==p)for(const q of d0)if(q.sers<=0&&q.sogu<s.t&&hyp(q.x-b.x,q.z-b.z)<1){q.sogu=s.t+.7;if(p.guv>s.t)continue;if(R()<.34-.25*s.uq.guc){s.puan=1-Math.max(0,s.sure)/s.sure0;s.tur=9;ver(q);return antSonuc(.0001,'Top gitti')}q.sers=.5}if(Math.abs(p.x)>A.W/2||s.sure<0||!b.sah&&s.t-b.kt>1.5){s.puan=s.sure<0?1:1-s.sure/s.sure0;s.tur=9;return antSonuc(.0001,s.sure<0?'Topu sakladın':'Top gitti')}}
  if(m=='zek'){topHam(dt);if(!b.sah){for(const q of s.oy)if(uzTop(q)<(q==p?1.15:.9)&&!(q==b.son&&s.t-b.kt<.4)){if(q==p){s.puan+=.34;olay('kestin');const k=s.oy[1+(R()*5|0)];ver(k);k.dus=1;return}ver(q);q.dus=ara(.35,.8)-s.puan*.15;break}if(hyp(b.x,b.z)>10){const k=s.oy[1+(R()*5|0)];b.x=k.x;b.z=k.z;ver(k)}}else if(b.sah!=p&&uzTop(p)<.8&&p.sogu<s.t){p.sogu=s.t+.8;if(R()<.45){s.puan+=.34;olay('kestin');const k=s.oy[1+(R()*5|0)];ver(k);k.dus=1}}if(s.sure<0||s.puan>=1){s.tur=9;antSonuc(.0001,s.puan>=1?'Oyunu okudun':'Süre doldu')}}}
const benOyna2=(p,dt)=>{const g=s.gir;if(hyp(g.x,g.z)<.14&&s.b.sah!=p&&!(p.kay>0)&&!(p.cal>0))return ivme(p,0,0,dt,1);benOyna(p,dt)};
function topHam(dt){const d=s.durum;s.durum='ham';topAdim(dt);s.durum=d}
return{kur,adim,devam,sutBas,sutBirak,pasBas,calim,kay,get s(){return s},kaleZ,ALAN}})();
