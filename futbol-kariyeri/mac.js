// Maç anları: kamera topun arkasında, kaleye bakar. x yan, y kale çizgisine uzaklık, z yükseklik (metre).
const SAHA=(()=>{
const kis=(v,a,b)=>Math.max(a,Math.min(b,v)),R=Math.random,ara=(a,b)=>a+R()*(b-a);
let cv,c,W=0,H=0,F=300,kam={},s=null,son=0,bagli=false;
const kamera=(bx,by,uz=10,yk=6.5,ileri=12)=>{const C=[bx*.8,by+uz,yk],T=[bx*.35,by-ileri,.6],f=T.map((v,i)=>v-C[i]),n=Math.hypot(...f);f.forEach((v,i)=>f[i]=v/n);const rx=-f[1],ry=f[0],m=Math.hypot(rx,ry),r=[rx/m,ry/m,0],u=[r[2]*f[1]-r[1]*f[2],r[0]*f[2]-r[2]*f[0],r[1]*f[0]-r[0]*f[1]];return{C,f,r,u}};
const iz=(x,y,z=0)=>{const d=[x-kam.C[0],y-kam.C[1],z-kam.C[2]],k=v=>d[0]*v[0]+d[1]*v[1]+d[2]*v[2],q=Math.max(.5,k(kam.f));return[W/2+F*k(kam.r)/q,H*.47-F*k(kam.u)/q,F/q,k(kam.f)]};
const yere=(sx,sy)=>{const a=(sx-W/2)/F,b=-(sy-H*.47)/F,d=[0,1,2].map(i=>kam.f[i]+a*kam.r[i]+b*kam.u[i]);if(d[2]>-.02)d[2]=-.02;const t=-kam.C[2]/d[2];return[kam.C[0]+d[0]*t,kam.C[1]+d[1]*t]};
const KW=3.66,KH=2.44;

/* ---- topun yolu önceden hesaplanır ---- */
function yolHesap(x,y,ang,hiz,yuk,egri,z0=.11){let vx=Math.sin(ang)*hiz*Math.cos(yuk),vy=-Math.cos(ang)*hiz*Math.cos(yuk),vz=Math.sin(yuk)*hiz,z=z0;const p=[[x,y,z,hiz]],dt=1/60;
  for(let i=0;i<260;i++){const v=Math.hypot(vx,vy)||1e-3,e=egri*Math.exp(-i*dt*.7)*(v/18);vx+=(-vy/v)*e*dt;vy+=(vx/v)*e*dt;const s=1-.16*dt*(z>.2?1:0);vx*=s;vy*=s;if(z<=.12&&Math.abs(vz)<.6){const yv=Math.max(0,v-3.2*dt)/v;vx*=yv;vy*=yv;z=.11;vz=0}else{vz-=9.8*dt;z+=vz*dt;if(z<.11){z=.11;vz=-vz*.5;vx*=.82;vy*=.82}}x+=vx*dt;y+=vy*dt;p.push([x,y,z,Math.hypot(vx,vy)]);if(v<.5||y<-4||y>70||Math.abs(x)>36)break}return p}
const bulus=(o,p,hiz,gec,yar,zmax,bas=8)=>{for(let i=bas;i<p.length;i++){const[x,y,z]=p[i],t=i/60;if(y<.3)return null;if(z>zmax)continue;const d=Math.hypot(x-o.x,y-o.y);if(d<=yar+Math.max(0,t-gec)*hiz)return{i,x,y,z}}return null};
// vuruşun sonucunu bulur
function cozumle(p,{pas}){
  const gr=s.rg,ol=[];
  for(const d of s.rakip){const hizli=p[0][3]>15,b=d.koni?bulus(d,p,0,9,.42,1.6,3):d.baraj?bulus(d,p,.4,.1,.36,2.05,3):bulus(d,p,1.9+gr*.03,hizli?.36:.34,hizli?.33:.55,1.9,3);if(b)ol.push({...b,t:'kes',o:d})}
  if(pas)for(const a of s.ark){const b=bulus(a,p,3.6+s.sg*.018,.3,.85,2.3,14);if(b)ol.push({...b,t:'al',o:a})}
  const k=s.kal;if(k){const b=bulus(k,p,4,.35,.7,2.5,6);if(b&&b.y<9&&Math.abs(b.x)<12&&p[b.i][3]<15)ol.push({...b,t:'kal',o:k})}
  for(let i=1;i<p.length;i++)if(p[i][1]<=0){const[x,,z]=p[i],t=i/60;
    if(Math.abs(x)<KW-.06&&z<KH-.06){let kurt=false;if(k){const gz=gr/100,pn=k.pen?(R()<.34?1:-1):0,tep=.34-.15*gz,hz=pn?pn>0?3.2+gz:0:1.9+2.2*gz,uz=pn>0?2.15+gz*.4:.5+.72*gz,ulas=Math.max(0,t-tep)*hz+uz,dx=Math.abs(x-k.x),yks=z>1.3+gz*.9?(z-1.3-gz*.9)*.9:0;kurt=dx+yks<ulas&&R()<.94}
      ol.push({i,x,y:0,z,t:kurt?'kurtar':'gol',o:k})}
    else if(Math.abs(Math.abs(x)-KW)<.17&&z<KH+.1||Math.abs(z-KH)<.14&&Math.abs(x)<KW+.1)ol.push({i,x,y:0,z,t:'direk'});else ol.push({i,x,y:0,z,t:'aut'});break}
  ol.sort((a,b)=>a.i-b.i);return ol[0]||{i:p.length-1,x:p.at(-1)[0],y:p.at(-1)[1],z:.1,t:'bos'}}

/* ---- sahneler ---- */
function kur(tip,o){ // o: {sut,pas,tek,hiz,guc,zek (1-99), rg rakip gücü, sg takım gücü, r1,r2,d, q1,q2, zemin, mek, il, cocuk}
  const yon=R()<.5?-1:1;s={tip,...o,ark:[],rakip:[],kal:{x:0,y:.6},durum:'nisan',t:0,sure:7+o.tek*.05,cek:null,temas:null,yazi:'',son:null,kx:0,sut2:false};
  const k=s.cocuk?.8:1;
  if(tip=='sut'){const x=ara(2,9)*yon,y=ara(11,20)*k;s.top=[x,y];const n=o.rg>75?3:o.rg>45?2:1;for(let i=0;i<n;i++)s.rakip.push({x:x*(.35+i*.25)+ara(-2.2,2.2),y:y*(.42+.16*i)+ara(-1,1)});s.ark.push({x:-yon*ara(3.5,7),y:ara(6,10)});s.yazi='Şut ya da pas: karar senin'}
  else if(tip=='pas'){const x=ara(0,6)*yon,y=ara(25,32)*k;s.top=[x,y];s.ark=[{x:-yon*ara(5,8),y:y-ara(9,13)},{x:yon*ara(4,8),y:y-ara(11,15)}];if(o.rg>40)s.ark.push({x:ara(-2,2),y:y-ara(7,9)});for(const a of s.ark.slice(0,2))s.rakip.push({x:a.x*.62+ara(-1,1),y:a.y+ara(.5,2.2)});s.rakip.push({x:x*.5+ara(-1.5,1.5),y:y-ara(5,6.5)});if(o.rg>65)s.rakip.push({x:ara(-3,3),y:ara(9,12)});s.yazi='Arkadaşını gör, pası at'}
  else if(tip=='orta'){const x=yon*ara(13,16),y=ara(5,10);s.top=[x,y];s.ark=[{x:-yon*ara(0,2.5),y:ara(6.5,9)},{x:-yon*ara(4,6.5),y:ara(6,10)},{x:yon*ara(2.5,5),y:ara(9,12)}];s.rakip=[{x:yon*ara(6,8),y:ara(5,7)},{x:-yon*ara(.5,3),y:ara(3.5,5)}];if(o.rg>60)s.rakip.push({x:-yon*ara(4,7),y:ara(4,6)});s.yazi='Ortayı kes: topun altına vurursan havalanır'}
  else if(tip=='frikik'){const x=ara(0,8)*yon,y=ara(18,25)*k;s.top=[x,y];const a=Math.atan2(x-Math.sign(x||1)*1.6,y),bx=x-Math.sin(a)*8,by=y-Math.cos(a)*8,n=o.rg>55?4:3;for(let i=0;i<n;i++)s.rakip.push({x:bx+(i-(n-1)/2)*.62*Math.cos(a),y:by-(i-(n-1)/2)*.62*Math.sin(a),baraj:1});s.kal.x=-Math.sign(x||1)*.9;s.sure+=4;s.yazi='Barajın üstünden ya da yanından dolaştır'}
  else if(tip=='penalti'){s.top=[0,11];s.sure+=3;s.kal.pen=1;s.yazi='Penaltı. Köşeyi seç'}
  else if(tip=='hedef'){const x=ara(-7,7),y=ara(14,19)*k;s.top=[x,y];s.hdf={x:(R()<.5?-1:1)*ara(1.9,2.9),z:ara(.5,1.8),r:.85};s.kal=null;s.sure=12;s.yazi='Hedefi vur'}
  else if(tip=='hedefpas'){const x=ara(-3,3);s.top=[x,26];s.ark=[{x:ara(3,7)*yon,y:ara(10,15)}];const a=s.ark[0];s.rakip=[{x:(x+a.x)/2+ara(-.4,.4),y:(26+a.y)/2,koni:1},{x:(x+a.x)/2+yon*2.6,y:(26+a.y)/2,koni:1}];s.kal=null;s.sure=12;s.yazi='Engelin etrafından arkadaşına ulaştır'}
  else if(tip=='calim'||tip=='slalom'){s.top=[ara(-3,3),38];s.durum='kos';const n=tip=='slalom'?4:o.rg>70?3:2;for(let i=0;i<n;i++)s.rakip.push({x:s.top[0],y:31-i*(tip=='slalom'?6.5:7.5),yon:R()<.5?-1:1,sira:i});s.px=s.top[0];s.hedefx=s.px;s.sira=0;s.yazi='Rakip hangi yana yatarsa öbür yana kaydır'}
  else if(tip=='savun'){s.top=[ara(-3,3),12];s.durum='halka';s.halka=1;s.hz=.55+o.rg*.004;s.yazi='Halka topa oturunca dokun';s.kal=null}
  else if(tip=='depar'){s.top=[0,40];s.durum='depar';s.v=0;s.yol=0;s.sure=7;s.sol=null;s.yazi='Sol ve sağa sırayla, hızlı hızlı dokun'}
  else if(tip=='guc'){s.top=[0,20];s.durum='guc';s.tk=0;s.puan=0;s.fz=0;s.yazi='İbre yeşildeyken dokun'}
  kam=tip=='orta'?kamera(s.top[0]*.95,s.top[1]+5,12,8.5,9):kamera(s.top[0],s.top[1],tip=='pas'||tip=='hedefpas'?11:tip=='penalti'?9:10,tip=='pas'||tip=='hedefpas'?9.5:6.5,tip=='pas'?13:11);
  s.ark.forEach(a=>a.f=R()*6);s.rakip.forEach(a=>a.f=R()*6);return s}
const bitir=(t,ek={})=>{if(!s||s.son)return;s.son={t,...ek};s.durum='bitti';s.bt=0};
function vur(){const[dx,dy]=s.cek,uz=Math.min(1,Math.hypot(dx,dy)/(Math.min(W,H)*.36)),b=iz(...s.top,.1),h=yere(b[0]-dx,b[1]-dy);let ang=Math.atan2(h[0]-s.top[0],-(h[1]-s.top[1]));
  const[u,v]=s.temas||[0,0],mp=s.tip=='pas'||s.tip=='orta'||s.tip=='hedefpas',st=mp?s.pas:s.sut,pen=s.tip=='penalti'?s.zek:st,he=(R()+R()-1)*(1-pen/110)*.085*(.6+uz*.6)*(s.yorgun?1.35:1);ang+=he;
  const hiz=8+uz*(mp?13+s.pas*.05:13.5+(s.tip=='frikik'?s.sut*.018+2.6:s.sut*.085+s.guc*.03)),yuk=Math.max(0,.12+v*.36)+(R()-.5)*(1-st/110)*.05,eg=-u*(5+st*.075);
  s.p=yolHesap(s.top[0],s.top[1],ang,hiz,yuk,eg);s.o=cozumle(s.p,{pas:s.tip!='penalti'&&s.tip!='frikik'&&s.tip!='hedef'});
  if(s.hdf){const i=s.p.findIndex(q=>q[1]<=0),q=s.p[i];s.isabet=q&&Math.hypot(q[0]-s.hdf.x,q[2]-s.hdf.z)<s.hdf.r;s.o={i:i<0?s.p.length-1:i,x:0,y:0,z:0,t:'hedef'}}
  s.durum='ucus';s.ti=0;ses('vur')}
function arkSut(a){ // takım arkadaşı son vuruşu yapar
  const o=s.o,mes=Math.hypot(o.x,o.y),kf=o.z>1.1||s.tip=='orta',hz=(kf?13:19)+s.sg*.1,hed=(R()<.5?-1:1)*ara(1.9,3.25)+(R()-.5)*((1-s.sg/120)*2.6+(kf?4.6:0)),ang=Math.atan2(hed-o.x,o.y),zh=ara(.2,1.9)+(R()-.5)*(1-s.sg/120)*2,t=mes/hz,yuk=Math.atan2(zh-o.z+4.9*t*t,mes);
  s.top=[o.x,o.y];s.sut2=true;if(s.kal)s.kal.x=kis(o.x*.1+(R()-.5)*1.6,-2.2,2.2);s.rakip.forEach(q=>{const d=Math.hypot(q.x-o.x,q.y-o.y);if(d<1.6){q.x+=(q.x-o.x||.5)/(d||1)*1.2;q.y+=1}});s.p=yolHesap(o.x,o.y,ang,hz,Math.max(.01,yuk),0,o.z);s.o=cozumle(s.p,{});s.durum='ucus';s.ti=0;ses('vur')}
let ses=()=>{};
function guncelle(dt){if(!s)return;s.t+=dt;
  for(const a of[...s.ark,...s.rakip])a.f+=dt*6;
  if(s.durum=='nisan'){s.sure-=dt;if(!s.cek&&s.tip!='penalti'&&s.tip!='frikik')for(const r of s.rakip){if(r.koni)continue;const d=Math.hypot(r.x-s.top[0],r.y-s.top[1]);if(d>2.4){r.x+=(s.top[0]-r.x)/d*dt*.28;r.y+=(s.top[1]-r.y)/d*dt*.28}}if(s.tip=='pas')for(const a of s.ark)a.y=Math.max(7,a.y-dt*.55);if(s.sure<=0){if(s.cek)vur();else bitir('kapti')}}
  else if(s.durum=='temas'){s.tsure-=dt;if(s.tsure<=0)vur()}
  else if(s.durum=='ucus'){s.ti+=dt*60;const i=Math.min(s.o.i,s.ti|0),q=s.p[i];s.b=q;const oran=s.o.i?i/s.o.i:1;
    if(s.o.o&&!s.o.o._b)s.o.o._b=[s.o.o.x,s.o.o.y];if(s.o.o){const b=s.o.o._b,hx=s.o.t=='gol'?b[0]+kis(s.o.x-b[0],-1.5,1.5):s.o.x,e=Math.max(0,oran-.25)/.75;s.o.o.x=b[0]+(hx-b[0])*e;if(s.o.t!='gol'&&s.o.t!='kurtar')s.o.o.y=b[1]+(s.o.y-b[1])*e;if((s.o.t=='gol'||s.o.t=='kurtar')&&oran>.4)s.o.o.dal=Math.sign(s.o.x-b[0])*Math.min(1,(oran-.4)*2.2)}
    if(i>=s.o.i){const t=s.o.t;if(t=='al'){if(s.o.o)delete s.o.o._b;if(s.tip=='hedefpas')return bitir('isabet');if(s.o.y<24&&Math.abs(s.o.x)<17){if(s.kal)delete s.kal._b;s.durum='bekle';s.bk=.28;s.verilen=true}else bitir('iyipas')}
      else if(t=='hedef')bitir(s.isabet?'isabet':'iska');else if(s.sut2)bitir(t=='gol'?'asist':'sanspas');else if(t=='gol'){bitir('gol',{x:s.o.x,z:s.o.z})}else bitir({kes:'kapti',kal:'kaleci',kurtar:'kurtardi',direk:'direk',aut:'aut',bos:'bosa'}[t])}}
  else if(s.durum=='bekle'){s.bk-=dt;if(s.bk<=0)arkSut()}
  else if(s.durum=='kos'){const yav=s.aktif?.34:1;const v=6.2*yav;s.top[1]-=v*dt;s.px+=(s.hedefx-s.px)*Math.min(1,dt*9);s.top[0]=s.px;s.fz=(s.fz||0)+dt*11*yav;const r=s.rakip[s.sira];
    if(r){r.x+=(s.px-r.x)*(r.gec?0:Math.min(1,dt*2));const d=s.top[1]-r.y;if(!s.aktif&&d<4.6&&!r.gec){s.aktif=true;s.ak=.62+s.tek*.0085-(s.rg||0)*.0028;s.ak=Math.max(.5,s.ak);s.ak0=s.ak}if(s.aktif){s.ak-=dt;r.yat=r.yon;if(s.ak<=0){s.aktif=false;r.gec=1;bitir('kapti',{gecen:s.sira})}}if(r.gec&&d<-1.2){s.sira++}}
    else if(s.tip=='slalom')bitir('isabet',{gecen:s.sira});else if(s.top[1]<15){const t=[s.px,s.top[1]],x=s.rakip.length;const o=s;kur('sut',o);s.top=[kis(t[0],-7,7),t[1]];s.rakip=s.rg>60?[{x:s.top[0]*.4+1.5,y:7.5,f:0}]:[];s.ark=[];s.gecti=x;s.yazi='Karşı karşıyasın, bitir!';kam=kamera(s.top[0],s.top[1]);return}
    kam=kamera(s.px,s.top[1],9,5.6,12)}
  else if(s.durum=='halka'){s.halka-=dt*s.hz;if(s.halka<-.12)bitir('gecti')}
  else if(s.durum=='depar'){s.sure-=dt;s.v=Math.max(0,s.v-dt*5.5);s.yol+=s.v*dt;s.fz=(s.fz||0)+s.v*dt*1.6;s.top[1]=40-s.yol%18;if(s.sure<=0)bitir('isabet',{oran:kis(s.yol/(46),0,1)})}
  else if(s.durum=='guc'){s.fz+=dt*(2.3+s.tk*.75)}
  else if(s.durum=='bitti'){s.bt+=dt;if(s.p&&s.son.t=='gol'||s.son.t=='asist')s.ag=Math.min(1,(s.ag||0)+dt*5);if(s.bt>1.15){const r=s.son,f=s.cb;r.verilen=s.verilen;r.gecti=s.gecti;s.donuk=true;s.durum='kapali';f(r)}}}

/* ---- giriş ---- */
const yer=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
let bas=null;
function giris(){if(bagli)return;bagli=true;
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(!s)return;bas=yer(e);try{cv.setPointerCapture(e.pointerId)}catch{}
    if(s.durum=='temas'){const r=topR(),d=[(bas[0]-r.x)/r.r,(bas[1]-r.y)/r.r],n=Math.hypot(...d);if(n<1.35){const k=n>1?1/n:1;s.temas=[d[0]*k,d[1]*k];vur();bas=null}}
    else if(s.durum=='halka'){const f=Math.abs(s.halka-.18),tol=.07+s.guc*.0011+s.zek*.0004;bitir(f<tol?'kaptin':'gecti')}
    else if(s.durum=='depar'){const y=bas[0]<W/2?0:1;if(y!==s.sol){s.v=Math.min(9.5,s.v+1.15+s.hiz*.003);s.sol=y}else s.v*=.8}
    else if(s.durum=='guc'){const v=Math.abs(Math.sin(s.fz));s.puan+=v>.86?1:v>.6?.5:0;s.pr=v>.86?'Tam!':v>.6?'İdare eder':'Kaçtı';if(++s.tk>=5)bitir('isabet',{oran:s.puan/5})}});
  cv.addEventListener('pointermove',e=>{if(!bas||!s)return;const p=yer(e),d=[p[0]-bas[0],p[1]-bas[1]];if(s.durum=='nisan')s.cek=Math.hypot(...d)>14?d:null;else if(s.durum=='kos'&&s.aktif&&Math.abs(d[0])>26){const r=s.rakip[s.sira],y=Math.sign(d[0]);s.aktif=false;r.gec=1;bas=null;if(y==r.yon)bitir('kapti',{gecen:s.sira});else{s.hedefx=s.px+y*2.1;r.yat=r.yon*2;ses('calim')}}});
  const birak=()=>{if(s&&s.durum=='nisan'&&s.cek&&bas){if(Math.hypot(...s.cek)<26)s.cek=null;else{s.durum='temas';s.tsure=3.6}}bas=null};cv.addEventListener('pointerup',birak);cv.addEventListener('pointercancel',()=>{bas=null;if(s&&s.durum=='nisan')s.cek=null});
  addEventListener('keydown',e=>{if(!s||s.durum!='kos'||!s.aktif)return;const y=e.key=='ArrowLeft'?-1:e.key=='ArrowRight'?1:0;if(!y)return;const r=s.rakip[s.sira];s.aktif=false;r.gec=1;if(y==r.yon)bitir('kapti',{gecen:s.sira});else s.hedefx=s.px+y*2.1})}
const topR=()=>({x:W/2,y:H-Math.min(130,H*.2),r:Math.min(74,W*.19)});

/* ---- çizim ---- */
const ci=(p,r,w)=>{c.strokeStyle=r;c.lineWidth=w;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()};
const yc=(x1,y1,x2,y2)=>{const p=[];for(let i=0;i<=12;i++){const t=i/12,q=iz(x1+(x2-x1)*t,y1+(y2-y1)*t);if(q[3]>1)p.push(q)}if(p.length>1)ci(p,s.zemin=='toprak'?'rgba(255,255,255,.75)':'rgba(255,255,255,.9)',Math.max(1.2,p[p.length>>1][2]*.11))};
function adam(a,o){const[x,y,k,d]=iz(a.x,a.y);if(d<1.5)return;const m=k*(s.cocuk?1.2:1.42),el=(xx,yy,p,q,r)=>{c.fillStyle=r;c.beginPath();c.ellipse(xx,yy,Math.abs(p),Math.abs(q),0,0,7);c.fill()};
  c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x,y,m*.38,m*.1,0,0,7);c.fill();
  if(a.koni){c.fillStyle='#f47a1c';c.beginPath();c.moveTo(x-m*.28,y);c.lineTo(x,y-m*1.3);c.lineTo(x+m*.28,y);c.fill();c.fillStyle='#fff';c.fillRect(x-m*.13,y-m*.75,m*.26,m*.18);return}
  c.save();c.translate(x,y);if(a.dal){c.translate(a.dal*m*.35,-m*.25);c.rotate(a.dal*1.15)}if(a.yat)c.rotate(kis(a.yat,-1,1)*.5*(Math.abs(a.yat)>1?2.3:1));
  const sal=o.kos?Math.sin(a.f)*.2:.06,t=TEN[o.ten??kar(a.x0??=a.x)%4];c.lineCap='round';
  for(const q of[-1,1]){ci([[q*m*.11,-m*.72],[q*m*.13,-m*(.36+q*sal*.5)],[q*m*.13,-m*(.04+Math.max(0,q*sal))]],t,m*.13);ci([[q*m*.13,-m*(.3+q*sal*.5)],[q*m*.13,-m*(.08+Math.max(0,q*sal))]],o.r2,m*.135);el(q*m*.14,-m*(.03+Math.max(0,q*sal)),m*.09,m*.05,'#16171c')}
  c.fillStyle=o.srt||o.r2;c.fillRect(-m*.22,-m*.86,m*.44,m*.25);
  const kl=a.dal?.55:o.kos?sal:0;for(const q of[-1,1]){const ey=a.dal?-m*1.75:-m*(.86+q*kl),ex=q*m*(a.dal?.2:.36);ci([[q*m*.22,-m*1.3],[ex,ey]],o.gk?o.r1:t,m*.11);ci([[q*m*.22,-m*1.3],[q*m*.28,-m*1.16]],o.r1,m*.14)}
  c.fillStyle=o.r1;c.beginPath();c.roundRect(-m*.25,-m*1.4,m*.5,m*.62,m*.08);c.fill();c.save();c.clip();c.fillStyle=o.r2;if(o.d=='c'){for(let q=-1;q<2;q++)c.fillRect(q*m*.19-m*.045,-m*1.4,m*.09,m)}if(o.d=='y')c.fillRect(0,-m*1.4,m*.3,m);if(o.d=='h'){c.fillRect(-m*.3,-m*1.22,m*.6,m*.12);c.fillRect(-m*.3,-m*.98,m*.6,m*.12)}c.fillStyle='rgba(15,10,40,.16)';c.fillRect(m*.1,-m*1.5,m*.2,m);c.restore();
  if(o.no&&m>26){c.font='800 '+m*.3+'px Barlow Condensed,sans-serif';c.textAlign='center';c.lineWidth=m*.05;c.strokeStyle='#101218';c.strokeText(o.no,0,-m*.95);c.fillStyle='#fff';c.fillText(o.no,0,-m*.95)}
  c.fillStyle=t;c.fillRect(-m*.05,-m*1.46,m*.1,m*.1);el(0,-m*1.6,m*.145,m*.17,t);const sc=SACR[o.sac??kar(a.x0)%3];if(o.arka){if((o.stil??0)!=4)el(0,-m*1.63,m*.155,m*.165,sc)}else{c.fillStyle=sc;c.beginPath();c.ellipse(0,-m*1.65,m*.15,m*.13,0,Math.PI,0);c.fill();el(-m*.05,-m*1.59,m*.017,m*.02,'#222');el(m*.05,-m*1.59,m*.017,m*.02,'#222')}
  c.restore()}
function kaleCiz(){const A=iz(-KW,0),B=iz(KW,0),C=iz(KW,0,KH),D2=iz(-KW,0,KH),e=s.ag?Math.sin(s.ag*3.14)*.5:0,a=iz(-KW,-1.9-e),b=iz(KW,-1.9-e),d=iz(KW,-1,KH),f=iz(-KW,-1,KH);const ag='rgba(255,255,255,.38)';
  for(let i=0;i<=14;i++){const t=i/14,q=(p,r)=>[p[0]+(r[0]-p[0])*t,p[1]+(r[1]-p[1])*t];ci([q(f,d),q(a,b)],ag,1);ci([q(D2,C),q(f,d)],ag,1)}for(let i=0;i<=7;i++){const t=i/7,q=(p,r)=>[p[0]+(r[0]-p[0])*t,p[1]+(r[1]-p[1])*t];ci([q(f,a),q(d,b)],ag,1);ci([q(D2,A),q(f,a)],ag,1);ci([q(C,B),q(d,b)],ag,1)}
  c.lineCap='round';const w=Math.max(3,A[2]*.14);ci([A,D2,C,B],'#cfd5da',w+1.5);ci([A,D2,C,B],'#fff',w)}
function ciz(){if(!s||!W)return;const dp=cv.width/W;c.setTransform(dp,0,0,dp,0,0);const gece=s.mek=='buyuk',top=s.zemin=='toprak',uf=iz(0,-9);
  const gr=c.createLinearGradient(0,0,0,uf[1]);if(gece){gr.addColorStop(0,'#0d1733');gr.addColorStop(1,'#2d4680')}else{gr.addColorStop(0,'#5fb2e2');gr.addColorStop(1,'#dff2fa')}c.fillStyle=gr;c.fillRect(0,0,W,H);
  c.fillStyle=top?'#b5632f':'#2f8f47';c.fillRect(0,uf[1]-1,W,H);
  // arka plan
  const k=uf[2],tx=iz(0,-9)[0];
  if(gece){const h=k*11;for(let r=0;r<12;r++){const y=uf[1]-k*.9-r*h/12;c.fillStyle=r==6?'#e9edf2':r%2?'#22304f':'#2a3a5e';c.fillRect(0,y-h/12,W,h/12+1);if(r!=6)for(let i=-1;i<W/(k*.62);i++){c.fillStyle=[s.r1,s.r2,'#e8b890','#22304f','#c99a78'][(i*7+r*5+(r>6?1:0))%5<0?0:(i*7+r*5)%5];c.beginPath();c.arc(i*k*.62+(r%2)*k*.3+((tx%(k*.62))),y-h/24+Math.sin(s.t*5+i+r)*(s.ag?2.5:.4),k*.2,0,7);c.fill()}}c.fillStyle='#10152a';c.fillRect(0,uf[1]-k*.9,W,k*.9);for(let i=0;i<9;i++){c.fillStyle=['#d8202c','#1c62c4','#ffcf1a','#138a46'][i%4];c.fillRect(tx-k*27+i*k*6,uf[1]-k*.8,k*5.4,k*.7)}for(const x of[.1,.9]){c.fillStyle='#fff8d8';c.fillRect(W*x-20,Math.max(4,uf[1]-h-k*4),40,16);c.globalAlpha=.16;c.beginPath();c.arc(W*x,Math.max(12,uf[1]-h-k*4+8),60,0,7);c.fill();c.globalAlpha=1}}
  else{g=c;c.save();c.translate(tx,uf[1]);const q=k*.055;c.scale(q,q);if(s.mek!='okul')SEHIRLER[s.il]?.ciz();else{B(-230,0,460,150,'#f0c9a0');D(-238,-150,476,12,'#a94a30');for(let y=0;y<2;y++)for(let i=0;i<9;i++){D(-206+i*48,-26-y*60,30,34,'#fff');D(-202+i*48,-30-y*60,22,26,'#5b93b5')}D(-262,0,5,210,'#888');bayrak(-257,-208,40)}for(const x of[-480,-390,300,410])if(s.mek=='mahalle'||s.mek=='okul'){B(x,0,80,190,x%3?'#e0b899':'#cfd9a8');for(let y=0;y<4;y++)for(let i=0;i<2;i++)D(x+12+i*34,-24-y*42,18,22,'#55677a')}else agac(x+30,0,120);c.restore();if(s.mek=='kucuk'){for(let r=0;r<4;r++){c.fillStyle=r%2?'#aab3bd':'#c3cad2';c.fillRect(0,uf[1]-k*(r+1)*.55,W,k*.55);for(let i=0;i<W/(k*1.1);i++)if((i*7+r*3)%4){c.fillStyle=[s.r1,s.r2,'#55677a'][(i+r)%3];c.beginPath();c.arc(i*k*1.1+r*3,uf[1]-k*(r+.6)*.55,k*.2,0,7);c.fill()}}}}
  if(!top){for(let y=-9;y<62;y+=6)if((y+9)/6%2){const a=iz(-50,y),b=iz(50,y),d=iz(50,Math.min(y+6,kam.C[1]-1.2)),e=iz(-50,Math.min(y+6,kam.C[1]-1.2));if(y+1>kam.C[1]-1)break;c.fillStyle='rgba(255,255,255,.07)';c.beginPath();for(const q of[a,b,d,e])c.lineTo(q[0],q[1]);c.fill()}}else{c.fillStyle='rgba(80,35,10,.16)';for(let i=0;i<60;i++){const q=iz((i*37%60)-30,(i*23%52)-4);if(q[3]>2){c.beginPath();c.ellipse(q[0],q[1],q[2]*.9,q[2]*.18,0,0,7);c.fill()}}}
  yc(-34,0,34,0);yc(-20.2,0,-20.2,16.5);yc(20.2,0,20.2,16.5);yc(-20.2,16.5,20.2,16.5);yc(-9.2,0,-9.2,5.5);yc(9.2,0,9.2,5.5);yc(-9.2,5.5,9.2,5.5);const pn=iz(0,11);c.fillStyle='#fff';c.beginPath();c.ellipse(pn[0],pn[1],pn[2]*.16,pn[2]*.07,0,0,7);c.fill();
  kaleCiz();
  if(s.hdf){const q=iz(s.hdf.x,0,s.hdf.z),r=q[2]*s.hdf.r;for(const[m,cc]of[[1,'#d8202c'],[.68,'#fff'],[.36,'#d8202c']]){c.fillStyle=cc;c.beginPath();c.arc(q[0],q[1],r*m,0,7);c.fill()}}
  const biz={r1:s.r1,r2:s.r2,d:s.d,arka:1},on={r1:s.q1,r2:s.q2,d:s.qd},gk={r1:'#b6e03a',r2:'#22303c',gk:1};
  const L=[];if(s.kal)L.push([s.kal.y,()=>adam(s.kal,gk)]);for(const a of s.ark)L.push([a.y,()=>{adam(a,{...biz,kos:1});if(s.durum=='nisan'||s.durum=='temas'){const q=iz(a.x,a.y,3.1);c.fillStyle='#ffcf1a';c.beginPath();c.moveTo(q[0]-7,q[1]-8);c.lineTo(q[0]+7,q[1]-8);c.lineTo(q[0],q[1]+2);c.fill()}}]);for(const a of s.rakip)L.push([a.y,()=>adam(a,{...on,kos:!a.baraj&&!a.koni})]);
  const ben={r1:s.r1,r2:s.r2,d:s.d,arka:1,no:s.no,ten:s.ten,sac:s.sac,stil:s.stil};
  const tb=s.b&&(s.durum=='ucus'||s.durum=='bitti'||s.durum=='bekle'||s.durum=='kapali')?s.b:[s.top[0],s.top[1],.11];
  if(s.durum=='halka'||s.tip=='savun'){const u=s.son?.t=='kaptin'?0:Math.max(0,s.halka)*6;L.push([s.top[1]-u*.4,()=>adam({x:s.top[0]+.1,y:s.top[1]-.7-u*.4,f:s.t*9,x0:3},{...on,kos:1})]);L.push([s.top[1]+2,()=>adam({x:s.top[0]-.9,y:s.top[1]+1.6,f:0},ben)]);tb[1]=s.top[1]-u*.4}
  else if(s.tip!='guc'||1){const bx=s.durum=='kos'||s.durum=='depar'?{x:s.top[0]-.35,y:s.top[1]+.9,f:s.fz||0}:{x:s.top[0]-(s.sut2?40:.75),y:s.top[1]+1.15,f:s.fz||0};if(!s.sut2)L.push([bx.y,()=>adam(bx,{...ben,kos:s.durum=='kos'||s.durum=='depar'})])}
  L.push([tb[1]+.02,()=>{const q=iz(tb[0],tb[1],0),w=iz(tb[0],tb[1],tb[2]+.1),r=Math.max(3,w[2]*.19);c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(q[0],q[1],r,r*.35,0,0,7);c.fill();top3(w[0],w[1],r,s.ti||s.fz||0)}]);
  L.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
  if(s.cek&&(s.durum=='nisan'||s.durum=='temas')){const b=iz(...s.top,.1),uz=Math.min(1,Math.hypot(...s.cek)/(Math.min(W,H)*.36)),h=yere(b[0]-s.cek[0],b[1]-s.cek[1]),a=Math.atan2(h[0]-s.top[0],-(h[1]-s.top[1])),st=(s.tip=='pas'||s.tip=='orta'?s.pas:s.sut),boy=(5+uz*15)*(.65+st*.0045);for(let i=1;i<=14;i++){const q=iz(s.top[0]+Math.sin(a)*boy*i/14,s.top[1]-Math.cos(a)*boy*i/14,.1);if(q[3]<1)continue;c.fillStyle=uz>.9?'#ff5a3c':uz>.65?'#ffcf1a':'#fff';c.beginPath();c.arc(q[0],q[1],Math.max(2,q[2]*.14),0,7);c.fill()}
    if(s.durum=='nisan'){c.fillStyle='rgba(10,14,24,.65)';c.beginPath();c.roundRect(14,H*.3,16,H*.34,8);c.fill();c.fillStyle=uz>.9?'#ff5a3c':'#ffcf1a';c.beginPath();c.roundRect(17,H*.64-3-(H*.34-6)*uz,10,(H*.34-6)*uz,5);c.fill()}}
  if(s.durum=='temas'){c.fillStyle='rgba(10,14,24,.5)';c.fillRect(0,0,W,H);const r=topR();top3(r.x,r.y,r.r,0);c.strokeStyle='#ffcf1a';c.lineWidth=5;c.beginPath();c.arc(r.x,r.y,r.r+10,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,s.tsure/3.6));c.stroke();c.fillStyle='#fff';c.textAlign='center';c.font='700 19px Barlow,sans-serif';c.fillText('Topun neresine vuracaksın?',W/2,r.y-r.r-44);c.font='600 15px Barlow,sans-serif';c.fillText('Alt: havalanır · Üst: yerden · Yan: falso',W/2,r.y-r.r-23)}
  if(s.durum=='nisan'){c.fillStyle='rgba(10,14,24,.55)';c.fillRect(0,H-7,W,7);c.fillStyle=s.sure<2.5?'#ff5a3c':'#ffcf1a';c.fillRect(0,H-7,W*kis(s.sure/12,0,1),7);if(!s.cek&&s.yardim){const b=iz(...s.top,.1),q=(s.t*.7)%1;c.globalAlpha=1-q*.6;c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(b[0],b[1]+20+q*80);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(b[0],b[1]+22+q*80,15,0,7);c.fill();c.globalAlpha=1}}
  if(s.durum=='kos'&&s.aktif){const r=s.rakip[s.sira],q=iz(r.x,r.y,2.9);c.strokeStyle='#ffcf1a';c.lineWidth=6;c.beginPath();c.arc(W/2,H*.8,54,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(0,s.ak/s.ak0));c.stroke();c.fillStyle='#fff';c.textAlign='center';c.font='800 24px Barlow Condensed,sans-serif';c.fillText('KAYDIR',W/2,H*.8+8);c.font='800 30px Barlow Condensed,sans-serif';c.fillStyle='#ff5a3c';c.fillText(r.yon<0?'◀':'▶',q[0]+r.yon*18,q[1])}
  if(s.durum=='halka'){const q=iz(tb[0],tb[1],.2),hr=b=>Math.max(4,20+(b-.18)*190);c.lineWidth=7;c.strokeStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(q[0],q[1],20,0,7);c.stroke();c.strokeStyle=Math.abs(s.halka-.18)<.08?'#7dff8a':'#ffcf1a';c.lineWidth=5;c.beginPath();c.arc(q[0],q[1],hr(s.halka),0,7);c.stroke()}
  if(s.durum=='guc'){const v=Math.sin(s.fz),x=W*.12,w=W*.76,y=H*.78;c.fillStyle='rgba(10,14,24,.75)';c.beginPath();c.roundRect(x,y,w,34,9);c.fill();for(const q of[-1,1]){c.fillStyle='#ffcf1a';c.fillRect(W/2+q*w*.37-w*.13,y+5,w*.26,24);c.fillStyle='#3fc25c';c.fillRect(W/2+q*w*.465-w*.035,y+5,w*.07,24)}c.fillStyle='#fff';c.fillRect(W/2+v*w*.49-3,y-8,6,50);c.textAlign='center';c.font='800 26px Barlow Condensed,sans-serif';c.fillText((s.pr||'')+'  '+s.tk+'/5',W/2,y-20)}
  if(s.durum=='depar'){c.fillStyle='#fff';c.textAlign='center';c.font='800 44px Barlow Condensed,sans-serif';c.fillText(Math.round(s.yol)+' m',W/2,H*.72);c.font='700 18px Barlow,sans-serif';c.fillText(s.sure.toFixed(1)+' sn',W/2,H*.72+26);for(const q of[0,1]){c.fillStyle=s.sol===q?'rgba(255,255,255,.2)':'rgba(255,207,26,.85)';c.beginPath();c.arc(W*(q?.8:.2),H*.86,38,0,7);c.fill();c.fillStyle='#101218';c.font='800 20px Barlow Condensed,sans-serif';c.fillText(q?'SAĞ':'SOL',W*(q?.8:.2),H*.86+7)}}
  if(s.son){const m={gol:'GOL!',asist:'ASİST!',iyipas:'GÜZEL PAS',sanspas:'POZİSYON KAÇTI',kapti:'RAKİP KAPTI',kaleci:'KALECİ ALDI',kurtardi:'KALECİ KURTARDI',direk:'DİREK!',aut:'AUT',bosa:'BOŞA GİTTİ',kaptin:'TOPU KAPTIN',gecti:'RAKİP GEÇTİ',isabet:'İSABET',iska:'KAÇTI'}[s.son.t],iyi=/gol|asist|iyipas|kaptin|isabet/.test(s.son.t),z=Math.min(1,s.bt*5);c.save();c.translate(W/2,H*.3);c.scale(z,z);c.textAlign='center';c.font='900 '+(iyi?58:40)+'px Barlow Condensed,sans-serif';c.lineWidth=10;c.lineJoin='round';c.strokeStyle='#101218';c.strokeText(m,0,0);c.fillStyle=iyi?'#ffcf1a':'#fff';c.fillText(m,0,0);c.restore();if(s.son.t=='gol'||s.son.t=='asist')for(let i=0;i<46;i++){c.fillStyle=[s.r1,s.r2,'#ffcf1a'][i%3];c.fillRect((i*83+Math.sin(s.bt*4+i)*18)%W,((i*57)%H*.6)+s.bt*260-90,7,11)}}
  else if(s.durum=='nisan'||s.durum=='kos'||s.durum=='halka'||s.durum=='depar'||s.durum=='guc'){c.font='700 17px Barlow,sans-serif';const w=c.measureText(s.yazi).width+26;if(!s.cek){c.fillStyle='rgba(10,14,24,.78)';c.beginPath();c.roundRect(W/2-w/2,uf[1]>110?64:H*.5,w,34,8);c.fill();c.fillStyle='#fff';c.textAlign='center';c.fillText(s.yazi,W/2,(uf[1]>110?64:H*.5)+23)}}}
function top3(x,y,r,a){c.fillStyle='#fff';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.save();c.clip();c.fillStyle='#20242c';for(let i=0;i<6;i++){const q=i?i*1.2566+a*.12:0,m=i?r*.78:0;c.beginPath();for(let j=0;j<5;j++){const w=j*1.2566+q,z=r*(i?.3:.33);c.lineTo(x+Math.cos(q)*m+Math.cos(w)*z,y+Math.sin(q)*m+Math.sin(w)*z)}c.fill()}c.fillStyle='rgba(20,20,60,.14)';c.beginPath();c.arc(x+r*.35,y+r*.35,r,0,7);c.fill('evenodd');c.restore();c.strokeStyle='#20242c';c.lineWidth=Math.max(1,r*.05);c.beginPath();c.arc(x,y,r,0,7);c.stroke()}
function boyut(){if(!cv||!cv.clientWidth)return;W=cv.clientWidth;H=cv.clientHeight;F=W>H?H*.75:W*.84;const d=Math.min(2,devicePixelRatio||1);cv.width=W*d;cv.height=H*d}
function dongu(t){const d=Math.min(.05,(t-son)/1000||0);son=t;if(s&&s.durum!='kapali'&&cv.clientWidth&&!document.hidden){if(!SAHA.dur)guncelle(d);ciz()}requestAnimationFrame(dongu)}
return{bagla(el,sf){cv=el;c=cv.getContext('2d');ses=sf||ses;giris();addEventListener('resize',()=>{boyut();ciz()});requestAnimationFrame(dongu)},
  oyna(tip,o,cb){boyut();kur(tip,o);s.cb=cb;if(tip=='penalti'&&s.kal)s.kal.x=(R()-.5)*.6;ciz()},boyut,dur:false,get s(){return s},adim:guncelle,ciz,
  // denemeler için: nişanı dışarıdan ver
  dene(tip,o,hedef,temas){kur(tip,o);const r=[];s.cb=q=>r.push(q);if(s.durum=='nisan'){const[dx,dy]=hedef(s);s.cek=[dx,dy];s.temas=temas;vur()}for(let i=0;i<1200&&!r.length;i++)guncelle(1/60);return r[0]},olcu(w,h){W=w;H=h;F=W>H?H*.75:W*.84},iz:(...a)=>iz(...a)}})();
