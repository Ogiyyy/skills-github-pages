// Blender modelinden (MODEL3) portre ve iskeletli oyuncu kurar
import*as T from'three';
export const TEN=['#f8d9bd','#eebd93','#d69c6d','#a86f45','#6f4630'],SAC=['#241a16','#5a3822','#a8713a','#d9b45f','#8d8d92','#a33a22'];
const KZ=1.690,cozuk={};
function parca(ad){if(cozuk[ad]!==undefined)return cozuk[ad];const m=window.MODEL3?.[ad];if(!m)return cozuk[ad]=null;const[n,ni,b]=m,s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);let k=0;const al=(T_,a)=>{const r=new T_(u.buffer.slice(k,k+a*T_.BYTES_PER_ELEMENT));k+=a*T_.BYTES_PER_ELEMENT;return r};
  const p=al(Int16Array,n*3),ix=al(Uint16Array,ni),nr=al(Int8Array,n*3),ao=al(Uint8Array,n),sl=al(Uint8Array,n),a=al(Uint8Array,n),b_=al(Uint8Array,n),w=al(Uint8Array,n);return cozuk[ad]={n,ix,p:Float32Array.from(p,v=>v/16000),nr:Float32Array.from(nr,v=>v/127),ao,sl,a,b:b_,w}}
// parçaları birleştir; renk(ad,slot) -> THREE.Color
function geo(l,renk,o={}){let n=0,ni=0;const q=l.map(([ad,rol])=>[parca(ad),rol]).filter(x=>x[0]);for(const[x]of q){n+=x.n;ni+=x.ix.length}const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),U=new Float32Array(n*2),S=o.iskelet?new Uint16Array(n*4):null,W=S?new Float32Array(n*4):null,I=n>65535?new Uint32Array(ni):new Uint16Array(ni);let k=0,ki=0;
  for(const[x,rol]of q){const r=[];for(let i=0;i<x.n;i++){const s=x.sl[i],c=r[s]??=renk(rol,s),j=k+i,px=x.p[i*3],py=x.p[i*3+1],pz=x.p[i*3+2];P[j*3]=px;P[j*3+1]=py;P[j*3+2]=pz;N.set(x.nr.subarray(i*3,i*3+3),j*3);const a=x.ao[i]/255,t=rol=='kafa'||rol=='boyun'||rol=='kapak'?.55:1;C[j*3]=c.r*(1-(1-a)*.62*t);C[j*3+1]=c.g*(1-(1-a)*.95);C[j*3+2]=c.b*(1-(1-a));
      if(rol=='forma'&&(s==1||s==15)){U[j*2]=s==1?(px+.36)/.72*.5:.5+(.36-px)/.72*.5;U[j*2+1]=.06+Math.max(0,py-.74)/.78*.94}else{U[j*2]=.5;U[j*2+1]=.015}
      if(S){S[j*4]=x.a[i];S[j*4+1]=x.b[i];const w=x.w[i]/255;W[j*4]=1-w;W[j*4+1]=w}}
    for(let i=0;i<x.ix.length;i++)I[ki+i]=x.ix[i]+k;k+=x.n;ki+=x.ix.length}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('uv',new T.BufferAttribute(U,2));if(S){g.setAttribute('skinIndex',new T.BufferAttribute(S,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4))}g.setIndex(new T.BufferAttribute(I,1));return g}
const acikMi=h=>{const c=new T.Color(h).convertLinearToSRGB();return c.r*.3+c.g*.59+c.b*.11>.55},kar=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString();
function doku(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// forma kumaşı: sol yarı ön, sağ yarı arka
export function formaDoku(k,o={}){const B=o.b||512;return doku(B*2,B,(x,W,h)=>{const w=B,r1=k.r1,r2=k.r2,Y=z=>h*(.94-(z-.74)/.78*.94);x.fillStyle=r1;x.fillRect(0,0,W,h);
  for(const ox of[0,w]){x.save();x.beginPath();x.rect(ox,0,w,h);x.clip();x.translate(ox,0);x.fillStyle=r2;
    if(k.d=='c')for(let i=-4;i<5;i++)x.fillRect(w/2+(i*2-.5)*w*.058,0,w*.058,h);if(k.d=='h')for(let i=0;i<5;i++)x.fillRect(0,Y(1.40-i*.15),w,h*.09);if(k.d=='y')x.fillRect(ox?0:w/2,0,w/2,h);
    if(!k.d&&!o.duz){x.fillRect(0,0,w*.5-w*.285,h);x.fillRect(w*.5+w*.285,0,w,h);x.globalAlpha=.16;for(let i=0;i<9;i++){x.beginPath();x.moveTo(0,h*.2+i*h*.1);x.lineTo(w/2,h*.3+i*h*.1);x.lineTo(w,h*.2+i*h*.1);x.lineWidth=h*.018;x.strokeStyle=r2;x.stroke()}x.globalAlpha=1}
    if(o.no!=null){const a=acikMi(r1),f=(t,px,z,b)=>{x.font=`900 ${b}px "Barlow Condensed",Arial`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=b*.13;x.lineJoin='round';x.strokeStyle=a?'#fff':'#14161d';x.fillStyle=a?'#14161d':'#fff';x.strokeText(t,px,Y(z));x.fillText(t,px,Y(z))};if(ox){f(o.no,w/2,1.12,h*.36);if(o.ad)f(o.ad.slice(0,11).toLocaleUpperCase('tr'),w/2,1.335,h*.085)}else f(o.no,w*.5-w*.155,1.285,h*.10)}
    if(!ox&&o.arma){x.fillStyle=acikMi(r1)?'#14161d':'#fff';x.beginPath();const a=w*.5+w*.155,b=Y(1.285),q=w*.042;x.moveTo(a-q,b-q);x.lineTo(a+q,b-q);x.lineTo(a+q,b+q*.3);x.quadraticCurveTo(a+q*.8,b+q,a,b+q*1.5);x.quadraticCurveTo(a-q*.8,b+q,a-q,b+q*.3);x.fill();x.fillStyle=r2;x.fillRect(a-q*.6,b-q*.5,q*1.2,q*.5)}
    if(o.fermuar){x.fillStyle=r2;x.fillRect(w/2-w*.008,0,w*.016,h);for(const q of[-1,1])for(const e of[.285,.315])x.fillRect(w/2+q*w*e-w*.007,0,w*.014,h)}
    if(o.dugme){x.fillStyle='rgba(20,20,40,.16)';x.fillRect(w/2-1,0,2,h);x.fillStyle='rgba(20,20,40,.35)';for(let z=1.4;z>.8;z-=.09){x.beginPath();x.arc(w/2+w*.012,Y(z),w*.007,0,7);x.fill()}}
    if(o.orgu){x.globalAlpha=.07;x.fillStyle='#000';for(let i=0;i<w;i+=w*.022)x.fillRect(i,0,w*.009,h);x.globalAlpha=1}x.restore()}
  x.fillStyle='#fff';x.fillRect(0,h*.955,W,h)})}
const fotoRenk=new WeakMap;
function fotoTen(f){if(fotoRenk.has(f))return fotoRenk.get(f);const c=document.createElement('canvas');c.width=c.height=24;const x=c.getContext('2d');x.drawImage(f,0,0,24,24);const d=x.getImageData(5,11,14,5).data;const l=[];for(let i=0;i<d.length;i+=4)l.push([d[i]+d[i+1]+d[i+2],d[i],d[i+1],d[i+2]]);l.sort((a,b)=>a[0]-b[0]);const m=l.slice(l.length*.35|0,l.length*.85|0),o=[1,2,3].map(i=>m.reduce((s,q)=>s+q[i],0)/m.length),r='#'+o.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');fotoRenk.set(f,r);return r}
function fotoDoku(f,ten){return doku(512,512,(x,w,h)=>{x.fillStyle=ten;x.fillRect(0,0,w,h);const t=document.createElement('canvas');t.width=256;t.height=320;const q=t.getContext('2d');q.drawImage(f,0,0,256,320);q.globalCompositeOperation='destination-in';q.save();q.translate(128,160);q.scale(.8,1);const g=q.createRadialGradient(0,0,112,0,0,156);g.addColorStop(0,'#000');g.addColorStop(1,'transparent');q.fillStyle=g;q.fillRect(-170,-170,340,340);q.restore();x.drawImage(t,w*(.5-.136/.4),h*(.5-.125/.4),w*.272/.4,h*.312/.4)})}
function fotoUv(g){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){if(n.getZ(i)>-.05||p.getZ(i)>.05)u.setXY(i,.5+p.getX(i)/.4,.5+(p.getY(i)-KZ)/.4);else u.setXY(i,.02,.02)}}
/* ---- portre ---- */
let rd,sahne,kam,ic;const bellek=new Map;
function paletle(o,ten,sac){const C=h=>new T.Color(h),r1=o.r1||'#3b5d8f',r2=o.r2||'#fff',sivil=!o.giy&&!o.forma,kl=o.giy?o.giy=='onluk'?'#f6f8fa':r1:o.kisakol?ten:r1;
  return(ad,s)=>{switch(ad){
    case'kafa':case'boyun':case'kapak':return C(ten);case'goz':return C(s==9?'#0d0b0c':s==8?(o.goz||'#54331f'):'#fbfaf7');case'kirpik':return C('#1c1210');case'sakal1':return C(kar(ten,sac,.42));
    case'dikyaka':return C(r1);case'kravat':return C(o.kravat||'#a3202c');case'gyaka':return C('#ffffff');case'steto':return C(s==7?'#cfd6dc':'#22252c');case'ortu':return C(o.ortu||'#8a5a8f');case'kasket':return C('#5d5644');case'kol':return C(kl);case'el':return C(o.eldiven||ten);
    case'krampon':return C(s==13?'#ffffff':s==9?'#22252c':o.krampon||'#14161d');case'ceket':return C(s==4?kar(kl,'#000000',.22):kl)}
    if(ad.startsWith('sac')||ad.startsWith('sakal')||ad.startsWith('kas')||ad=='biyik')return C(ad.startsWith('kas')?kar(sac,'#1a1210',.25):sac);
    if(ad.startsWith('agiz'))return C(s==11?'#ffffff':s==18?'#5a1c20':o.kadin?'#c4505a':kar(ten,'#9c3b38',.5));
    if(ad.startsWith('gozluk'))return C('#17181d');
    if(ad=='forma')return s==2?C(o.trim||(sivil?kar(r1,'#000000',.15):r2)):C('#ffffff');
    if(ad=='sort')return C(s==2?(o.trim||r2):o.sort||'#fff');if(ad=='bacak')return C(s==0?ten:s==14?r2:o.corap||r1);return C('#ffffff')}}
function portre3(o,px){if(!window.MODEL3||rd===0)return null;const{foto,...sz}=o,an=JSON.stringify(sz)+(foto?foto.src?.length+'f':'')+px;if(bellek.has(an)){const c=bellek.get(an);bellek.delete(an);bellek.set(an,c);return c}
  try{if(!rd){rd=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});rd.outputColorSpace=T.SRGBColorSpace;rd.toneMapping=T.NoToneMapping;sahne=new T.Scene;sahne.add(new T.HemisphereLight('#ffffff','#c98f7a',1.75));const a=new T.DirectionalLight('#fff3e2',2.3);a.position.set(-1.6,2.1,2.6);const b=new T.DirectionalLight('#cfe0ff',1.5);b.position.set(2.4,1.2,-1.6);sahne.add(a,b);kam=new T.PerspectiveCamera(13,200/220,1,8)}}catch(e){rd=0;return null}
  const y=o.yuz,kir=o.yas>52,cocuk=o.yas<15,foto_=foto&&foto.width?foto:null,ten=foto_?fotoTen(foto_):TEN[y.ten],sac=kir?(o.yas>64?'#d9d7d4':'#9d9c9e'):SAC[y.renk],pal=paletle(o,ten,sac),f=o.ifade||'normal',sk=o.yas>16&&!foto_?y.sakal:0;
  const bas=[],gv=[['boyun','boyun']],parlak=[];
  if(!foto_){bas.push(['kafa','kafa'],['kapak','kapak'],['kas_'+(f[0]=='k'?'k':f[0]=='u'?'u':f[0]=='m'?'m':'n'),'kas'],['agiz_'+(f=='mutlu'?'m':f=='normal'?'n':'u'),'agiz']);if(o.kadin)bas.push(['kirpik','kirpik']);parlak.push(['goz','goz']);if(y.gozluk){parlak.push(['gozluk1','gozluk1']);if(y.gozluk==2)parlak.push(['gozluk2','gozluk2'])}}
  if(sk==1||sk==2)bas.push(['sakal'+sk,'sakal'+sk]);if((sk>1||o.biyik)&&!foto_)bas.push(['biyik','biyik']);if(o.ortu)bas.push(['ortu','ortu']);else if(y.sac!=4)bas.push(['sac'+y.sac,'sac']);if(o.kasket)bas.push(['kasket','kasket']);
  gv.push(['forma','forma'],['kol','kol']);if(o.giy=='esofman')gv.push(['dikyaka','dikyaka']);if(o.giy=='takim')gv.push(['ceket','ceket'],['gyaka','gyaka'],...(o.kadin?[]:[['kravat','kravat']]));if(o.giy=='okul')gv.push(['gyaka','gyaka'],['kravat','kravat']);if(o.giy=='onluk')gv.push(['ceket','ceket'],['steto','steto']);
  const grp=new T.Group,bg=new T.Group,gg=new T.Group,pal2=(a,s)=>pal(a=='sac'?'sac0':a=='kas'?'kas_n':a=='agiz'?'agiz_n':a,s);
  const k=o.giy=='takim'||o.giy=='okul'?{r1:'#fbfbfd',r2:'#fff'}:o.giy=='onluk'?{r1:o.r2||'#7cc4ec',r2:'#fff'}:{r1:o.r1||'#3b5d8f',r2:o.r2||'#fff',d:o.d},dk=formaDoku(k,{b:384,duz:!o.forma,fermuar:o.giy=='esofman',dugme:o.giy=='takim'||o.giy=='okul',orgu:!o.giy&&!o.forma,arma:o.forma,no:o.forma&&o.no?o.no:null}),mt=new T.MeshStandardMaterial({vertexColors:true,map:dk,roughness:.72,metalness:0});
  const g1=geo(gv,pal2),g2=geo(bas,pal2);gg.add(new T.Mesh(g1,mt));bg.add(new T.Mesh(g2,mt));const tem=[g1,g2];let fd;
  if(parlak.length){const g3=geo(parlak,pal2);if(cocuk){const p=g3.attributes.position;for(let i=0;i<p.count;i++);}bg.add(new T.Mesh(g3,new T.MeshStandardMaterial({vertexColors:true,roughness:.13,metalness:0})));tem.push(g3)}
  if(foto_){const g4=geo([['kafa','kafa']],()=>new T.Color('#fff'));fotoUv(g4);fd=fotoDoku(foto_,ten);bg.add(new T.Mesh(g4,new T.MeshStandardMaterial({vertexColors:true,map:fd,roughness:.7})));tem.push(g4)}
  for(const g of tem)if(g!=g1){const p=g.attributes.position;for(let i=0;i<p.count;i++){const yy=p.getY(i)-KZ;let x=p.getX(i);if(o.kadin&&yy<-.04&&yy>-.2&&!o.ortu)x*=1-.09*Math.min(1,(-.04-yy)/.1);if(cocuk&&yy<-.03&&yy>-.2)x*=1+.05*Math.min(1,(-.03-yy)/.08);p.setX(i,x)}}
  const KS=cocuk?.74:o.kadin?.88:1;gg.scale.set(KS,cocuk?.9:1,KS);gg.position.y=1.53*(1-(cocuk?.9:1));grp.add(gg,bg);bg.position.y=cocuk?-.012:0;const dn=o.don??0;bg.rotation.y=dn*.55;grp.rotation.y=dn;sahne.add(grp);
  const H=.818,cy=KZ-.045+(.5-100/220+12/220-.0)*0,mz=H/2/Math.tan(6.5*Math.PI/180),orta=KZ-(120-12)/220*H+H/2-.0;kam.position.set(0,orta+.10,mz+.1);kam.lookAt(0,orta,.1);rd.setPixelRatio(1);rd.setSize(Math.round(px*200/220),px,false);rd.setClearColor(0,0);rd.render(sahne,kam);
  const c=document.createElement('canvas');c.width=Math.round(px*200/220);c.height=px;c.getContext('2d').drawImage(rd.domElement,0,0);sahne.remove(grp);for(const g of tem)g.dispose();mt.dispose();dk.dispose();fd?.dispose();bellek.set(an,c);if(bellek.size>70)bellek.delete(bellek.keys().next().value);return c}
window.PORTRE3=portre3;
/* ---- maç oyuncusu ---- */
const KEMIK=[[-1,0,.84],[0,0,1.02],[1,0,1.49],[1,-.205,1.355],[3,-.283,1.105],[1,.205,1.355],[5,.283,1.105],[0,-.1,.76],[7,-.1,.46],[8,-.1,.1],[0,.1,.76],[10,.1,.46],[11,.1,.1]];
export function oyuncu(k,g,o){const ten=o.foto?fotoTen(o.foto):TEN[g.ten],sac=SAC[g.renk],p=paletle({...k,forma:1,kisakol:!o.gk,eldiven:o.gk?'#f4f4f4':null,krampon:g.krampon,trim:k.r2==k.r1?'#fff':k.r2},ten,sac),pal=(a,s)=>p(a=='sac'?'sac0':a=='kas'?'kas_n':a=='agiz'?'agiz_n':a,s);
  const l=[['m_boyun','boyun'],['m_forma','forma'],['m_kol','kol'],['m_sort','sort'],['m_bacak','bacak'],['m_krampon','krampon'],['m_el','el']];if(!o.foto)l.push(['m_kafa','kafa'],['m_kas_n','kas'],['m_agiz_n','agiz'],['m_goz','goz']);if(g.sac!=4)l.push(['m_sac'+g.sac,'sac']);if(g.sakal==2&&!o.foto)l.push(['m_sakal2','sakal2']);
  const B=KEMIK.map(()=>new T.Bone);KEMIK.forEach(([u,x,y],i)=>{const q=KEMIK[u];B[i].position.set(x-(q?q[1]:0),y-(q?q[2]:0),0);if(q)B[u].add(B[i])});
  const mt=new T.MeshLambertMaterial({vertexColors:true,map:formaDoku(k,{b:256,no:o.no,ad:o.ad})}),m=new T.SkinnedMesh(geo(l,pal,{iskelet:1}),mt);m.add(B[0]);m.frustumCulled=false;const sk=new T.Skeleton(B);m.updateMatrixWorld(true);sk.calculateInverses();m.bind(sk);const grp=new T.Group;grp.add(m);
  if(o.foto){const q=geo([['kafa','kafa']],()=>new T.Color('#fff'),{iskelet:1});fotoUv(q);const f=new T.SkinnedMesh(q,new T.MeshLambertMaterial({vertexColors:true,map:fotoDoku(o.foto,ten)}));f.frustumCulled=false;f.bind(sk,m.matrixWorld);grp.add(f)}grp.B=B;return grp}
