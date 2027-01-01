# Karakter modeli: Blender (bpy) ile üretilir. Kullanım: python model.py çıktı.js [oyuncu.blend]
# Eksenler Blender'daki gibi: x sağ, y arka (yüz -y), z yukarı. Birim: metre (oyunda ölçeklenir)
import bpy,bmesh,sys,math,json,base64
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
rng=np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
SC=bpy.context.scene
TEN,ON,TRIM,SORT,CORAP,BOT,SAC,AK,IRIS,KARA,DUDAK,DIS,KOL,TABAN,BANT,ARKA,CAM,ORTU,AGIZ=range(19)
sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def obj(ad,V,Fc):
    me=bpy.data.meshes.new(ad);me.from_pydata([tuple(map(float,v)) for v in V],[],Fc);me.update();o=bpy.data.objects.new(ad,me);SC.collection.objects.link(o);return o
def loft(ad,halka,n=20,kapa=(1,1)):
    """halka: (merkez xyz, rx, ry, eğim_x, üs) listesi; z boyunca halkaları birleştirir"""
    V=[];Fc=[]
    for h in halka:
        (cx,cy,cz),rx,ry=h[0],h[1],h[2];tz=h[3] if len(h)>3 else 0;e=h[4] if len(h)>4 else 1
        for i in range(n):
            a=2*math.pi*i/n;c,s=math.cos(a),math.sin(a);X=math.copysign(abs(c)**e,c)*rx;Y=math.copysign(abs(s)**e,s)*ry
            V.append((cx+X,cy+Y,cz+Y*tz))
    m=len(halka)
    for j in range(m-1):
        for i in range(n):Fc.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    if kapa[0]:Fc.append(tuple(range(n-1,-1,-1)))
    if kapa[1]:Fc.append(tuple((m-1)*n+i for i in range(n)))
    return obj(ad,V,Fc)
def hat(ad,nok,r,n=14,basik=1,kapa=(1,1)):
    """eğri boyunca tüp; r: yarıçap listesi"""
    P=[Vector(p) for p in nok];V=[];Fc=[]
    for k,p in enumerate(P):
        t=(P[min(k+1,len(P)-1)]-P[max(k-1,0)]).normalized();a=t.cross(Vector((0,1,0)));a=a.normalized() if a.length>.05 else Vector((1,0,0));b=t.cross(a).normalized()
        for i in range(n):
            q=2*math.pi*i/n;V.append(p+a*math.cos(q)*r[k]+b*math.sin(q)*r[k]*basik)
    for j in range(len(P)-1):
        for i in range(n):Fc.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    if kapa[0]:Fc.append(tuple(range(n-1,-1,-1)))
    if kapa[1]:Fc.append(tuple((len(P)-1)*n+i for i in range(n)))
    return obj(ad,V,Fc)
def kure(ad,c,r,n=3):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=n,radius=1);r=r if hasattr(r,'__len__') else (r,r,r)
    for v in bm.verts:v.co=Vector((c[0]+v.co.x*r[0],c[1]+v.co.y*r[1],c[2]+v.co.z*r[2]))
    me=bpy.data.meshes.new(ad);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(ad,me);SC.collection.objects.link(o);return o
def birles(ad,l):
    V=[];Fc=[]
    for o in l:
        b=len(V);V+=[v.co.copy() for v in o.data.vertices];Fc+=[tuple(b+i for i in p.vertices) for p in o.data.polygons];bpy.data.objects.remove(o)
    return obj(ad,V,Fc)
def uygula(o):
    d=bpy.context.evaluated_depsgraph_get();m=bpy.data.meshes.new_from_object(o.evaluated_get(d));o.modifiers.clear();o.data=m;return o
def duzelt(o):
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();return o
def eriyik(o,vx,yum=6,k=.5): # parçaları tek yüzeyde eritir
    duzelt(o);m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vx;s=o.modifiers.new('s','SMOOTH');s.factor=k;s.iterations=yum;return uygula(o)
def altbol(o,n=1):
    m=o.modifiers.new('u','SUBSURF');m.levels=m.render_levels=n;return uygula(duzelt(o))
def azalt(o,hedef):
    t=sum(len(p.vertices)-2 for p in o.data.polygons)
    if t>hedef:m=o.modifiers.new('d','DECIMATE');m.ratio=hedef/t;m.use_collapse_triangulate=True;uygula(o)
    return o
def noktalar(o):
    a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
def yerles(o,V):o.data.vertices.foreach_set('co',np.asarray(V,float).ravel());o.data.update();return o
def normaller(o):
    a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('normal',a);return a.reshape(-1,3)
def kopya(o,ad=None):
    q=o.copy();q.data=o.data.copy();SC.collection.objects.link(q);q.name=ad or o.name;return q
def kes(o,tut): # tut(merkezler) -> bool; yüz siler
    bm=bmesh.new();bm.from_mesh(o.data);C=np.array([f.calc_center_median() for f in bm.faces]);k=tut(C);bm.faces.ensure_lookup_table()
    bmesh.ops.delete(bm,geom=[bm.faces[i] for i in np.where(~k)[0]],context='FACES');bm.to_mesh(o.data);bm.free();return o
def kabuk(o,kal):
    m=o.modifiers.new('k','SOLIDIFY');m.thickness=kal;m.offset=1;return uygula(o)
def gurultu(P,f,s=0):
    from mathutils import noise
    return np.array([noise.noise(Vector((p[0]*f+s,p[1]*f,p[2]*f))) for p in P])

# ------------------------------------------------ kafa
KZ=1.690
def kafaYap():
    o=kure('kafa',(0,0,0),1,6);D=noktalar(o);D/=np.linalg.norm(D,axis=1)[:,None];x,y,z=D.T
    alt=np.clip(-z,0,1);ust=np.clip(z,0,1);on=sm(.15,.9,-y)
    X=x*.150;Y=y*.165;Z=z*.186
    X*=1-.20*alt**2.1;Y=np.where(y<0,Y*(1-.10*alt**2),Y*(1-.34*alt**1.5));Y-=.014*alt**2       # çeneye doğru daralma
    X*=1+.03*ust;Y=np.where(y>0,Y*(1+.06*ust),Y)
    g=lambda cx,cz,sx,sz:np.exp(-((np.abs(X)-cx)/sx)**2-((Z-cz)/sz)**2)*on
    Y-=.011*g(.072,-.045,.038,.034)       # elmacık
    X+=np.sign(x)*.004*g(.085,-.045,.04,.04)
    Y-=.0065*g(.05,.052,.055,.016)          # kaş kemeri
    Y+=.0150*g(.056,.010,.036,.028)         # göz çukuru
    Y-=.008*np.exp(-(X/.040)**2-((Z+.158)/.026)**2)*on # çene ucu
    Y-=.006*np.exp(-(X/.042)**2-((Z+.098)/.03)**2)*on  # ağız çevresi
    Y+=.004*np.exp(-(X/.03)**2-((Z+.135)/.010)**2)*on
    yerles(o,np.c_[X,Y,Z+KZ])
    fy=lambda z_:-.160
    burun=[hat('b1',[(0,-.150,KZ+.030),(0,-.160,KZ+.006),(0,-.172,KZ-.018),(0,-.181,KZ-.040)],[.0095,.0115,.0145,.0155]),kure('b2',(0,-.1815,KZ-.044),(.0185,.0165,.0145)),kure('b3',(-.0175,-.166,KZ-.050),(.0115,.0135,.0095)),kure('b4',(.0175,-.166,KZ-.050),(.0115,.0135,.0095))]
    kul=[]
    for s in(-1,1):
        for a in np.linspace(-.3,4.2,16):kul.append(kure('e',(s*(.158+.006*math.sin(a)),.012+.017*math.cos(a)*1.05+.004,KZ-.006+.032*math.sin(a)*1.05),(.0075,.0078,.0078),1))
        kul.append(kure('e',(s*.150,.014,KZ-.006),(.011,.018,.028),2));kul.append(kure('e',(s*.153,.006,KZ-.036),(.009,.010,.011),2))
    return eriyik(birles('kafa',[o]+burun+kul),.0050,11,.55)
kafa=kafaYap()
bvh=BVHTree.FromPolygons([v.co for v in kafa.data.vertices],[tuple(p.vertices) for p in kafa.data.polygons])
def yuz(x,z,d=0): # yüz yüzeyindeki nokta (önden ışın)
    h=bvh.ray_cast(Vector((x,-1,z)),Vector((0,1,0)));return Vector((x,(h[0].y if h[0] else -.1)-d,z))
GX,GZ,GR=.0570,KZ+.008,.0385
parca={}
def koy(ad,*l):parca.setdefault(ad,[]).extend(l)
koy('kafa',(kafa,TEN))
# gözler
def goz(s):
    c=(s*GX,-.1105,GZ);o=kure('goz',c,GR,4);return o
for s in(-1,1):
    g=goz(s);g['goz']=s;koy('goz',(g,AK))
    for ust in(1,0): # göz kapakları
        k=kure('kapak',(0,0,0),GR*1.085,4);P=noktalar(k);kes(k,lambda C:(C[:,1]<.012)&((C[:,2]*math.cos(.10)-(-C[:,1])*math.sin(.10)*0>GR*(.53-.16*(C[:,0]/GR)**2*1)) if ust else (C[:,2]<-GR*(.64-.26*(C[:,0]/GR)**2))))
        kabuk(k,.0035);P=noktalar(k);yerles(k,P+np.array([s*GX,-.1105,GZ]));koy('kapak',(k,TEN))
    w=lambda t,y0,a,e:[yuz(s*(.026+.066*u),KZ+y0+a*math.sin(math.pi*min(1,u*1.15))+e*u,.0045) for u in np.linspace(0,1,9)]
    for ad,y0,a,e in(('kas_n',.055,.011,-.003),('kas_m',.061,.013,-.003),('kas_u',.069,.003,-.017),('kas_k',.046,.004,.021)):
        b=hat(ad,w(0,y0,a,e),[.0035,.0062,.0074,.0076,.0074,.0068,.0058,.0044,.002],10,.6);koy(ad,(altbol(b),SAC))
    # kapalı (gülen) göz çizgisi ve kirpik
    kir=hat('kirpik',[(s*GX+GR*1.10*math.sin(a),-.1105-GR*1.10*math.cos(a)*.90,GZ+GR*(.545-.16*math.sin(a)**2)) for a in np.linspace(-1.25,1.25,11)],[.0012,.002,.0026,.0028,.003,.003,.003,.0028,.0026,.002,.0012],8);koy('kirpik',(altbol(kir),KARA))
# ağızlar
def dudak(ad,w,egri,kal,z0=-.098,ac=0):
    xs=np.linspace(-1,1,17);l=[]
    ust=[yuz(w*u,KZ+z0+egri*(u*u)+.0045*math.exp(-(u/.28)**2)*0,.001) for u in xs];l.append(hat('d1',ust,[kal*(.35+.75*(1-u*u)**.6) for u in xs],10,.75))
    if ac:
        alt=[yuz(w*u*.97,KZ+z0+egri*u*u-ac*(1-u*u)**.75,.001) for u in xs];l.append(hat('d2',alt,[kal*1.25*(.3+.8*(1-u*u)**.6) for u in xs],10,.75))
    else:
        alt=[yuz(w*u*.9,KZ+z0-kal*1.15+egri*u*u,.0005) for u in xs];l.append(hat('d2',alt,[kal*1.15*(.25+.85*(1-u*u)**.6) for u in xs],10,.8))
    d=altbol(birles(ad,l));koy(ad,(d,DUDAK))
    def dolgu(z1,z2,slot,ic):
        V=[];Fc=[];m=7
        for j in range(m):
            t=j/(m-1)
            for u in xs:
                a=KZ+z0+egri*u*u;b=a-ac*(1-u*u)**.75;zz=a+(b-a)*(z1+(z2-z1)*t);V.append(yuz(w*u*.97,zz,ic))
        for j in range(m-1):
            for i in range(16):Fc.append((j*17+i,(j+1)*17+i,(j+1)*17+i+1,j*17+i+1))
        koy(ad,(obj('dolgu',V,Fc),slot))
    if ac:dolgu(0,1,AGIZ,.0008);dolgu(.02,.52,DIS,.0022)
    else:koy(ad,(altbol(hat('cizgi',[yuz(w*u,KZ+z0-kal*.5+egri*u*u,kal*.55) for u in xs],[.0012]*17,6)),AGIZ))
dudak('agiz_n',.036,.0055,.0052);dudak('agiz_m',.050,.017,.0042,-.090,.030);dudak('agiz_u',.033,-.0085,.0050,-.095)
# saçlar: kafa yüzeyinden kaldırılmış kabuk
kn=normaller(kafa)
def sacKabuk(ad,cizgi,kalin,yum=4,vx=.006):
    """cizgi(açı)->alt sınır z; kalin(P,açı)->kalınlık"""
    k=kure(ad,(0,0,0),1,6);D=noktalar(k);D/=np.linalg.norm(D,axis=1)[:,None]
    P=np.array([(lambda h:h[0] if h[0] else Vector((0,0,0)))(bvh.ray_cast(Vector(d)*1.0+Vector((0,.0,KZ+.01)),-Vector(d))) for d in D]);P=np.array([list(p) for p in P])
    a=np.abs(np.arctan2(P[:,0],-P[:,1]));t=kalin(P,a);ds=P[:,2]-KZ-cizgi(a,P);t=t*(.18+.82*sm(-.005,.050,ds));k2=yerles(k,P+D*t[:,None]);lim=cizgi
    def tut(C):
        b=np.abs(np.arctan2(C[:,0],-C[:,1]));return C[:,2]>KZ+lim(b,C)
    kes(k2,tut);m=k2.modifiers.new('k','SOLIDIFY');m.thickness=.016;m.offset=-1;uygula(k2);return eriyik(k2,vx,yum,.5)
def cizgiErkek(b,C):return np.interp(b,[0,.45,.75,.95,1.15,1.5,1.72,1.95,2.3,3.15],[.098,.092,.080,.045,.000,-.012,.030,-.02,-.085,-.100])
koy('sac0',(sacKabuk('kisa',cizgiErkek,lambda P,a:.006+.020*sm(.05,.14,P[:,2]-KZ)+.014*sm(.9,0,a)*sm(.09,.15,P[:,2]-KZ)+.0035*np.sin(P[:,0]*210+P[:,1]*60)*sm(.06,.12,P[:,2]-KZ)),SAC))
def dalga(P,a):
    u=sm(.06,.15,P[:,2]-KZ);return .008+u*(.034+.012*np.sin(P[:,0]*75+P[:,1]*35)+.006*np.sin(P[:,0]*190-P[:,1]*40))+.016*sm(1.1,.1,a)*u+.014*u*sm(-.1,.1,P[:,0])
koy('sac1',(sacKabuk('dalgali',cizgiErkek,dalga,3),SAC))
def kivircik():
    l=[];bas=sacKabuk('kv',cizgiErkek,lambda P,a:.012+.014*sm(.02,.12,P[:,2]-KZ),3);P=noktalar(bas);N=normaller(bas);dis=np.where((N*(P-np.array([0,0,KZ]))).sum(1)>0)[0];sec=rng.permutation(dis);kul=[]
    for i in sec:
        if all(np.linalg.norm(P[i]-q)>.022 for q in kul):kul.append(P[i])
        if len(kul)>230:break
    for q in kul:
        z=q[2]-KZ;r=.0125+.007*sm(.0,.13,z)+rng.uniform(-.002,.003);l.append(kure('b',q+(q-np.array([0,0,KZ]))*.05,r,2))
    return eriyik(birles('kivircik',[bas]+l),.0052,3,.5)
koy('sac2',(kivircik(),SAC))
def uzun():
    ciz=lambda b,C:np.interp(b,[0,.35,.7,.95,1.2,1.5,3.15],[.128,.112,.078,.022,-.05,-.10,-.14])
    k=sacKabuk('uz',ciz,lambda P,a:.024+.012*sm(.03,.14,P[:,2]-KZ)+.0035*np.sin(a*23+np.abs(P[:,0])*60)-.013*np.exp(-(P[:,0]/.007)**2)*(P[:,1]<.05),3)
    l=[k]
    for i,a in enumerate(np.linspace(1.02,2*math.pi-1.02,25)): # aşağı inen tutamlar
        sx,sy=math.sin(a),-math.cos(a);r=rng.uniform(.9,1.06);on=max(0,-sy);al=-.300+.05*on+rng.uniform(-.012,.012)
        l.append(hat('t',[(sx*.145,sy*.15+.012,KZ+.06),(sx*.168,sy*.172+.014,KZ-.02),(sx*.172*r,sy*.178+.018,KZ-.11),(sx*.170*r,sy*.176+.02,KZ-.20),(sx*.160*r,sy*.168+.016,KZ+al*.92),(sx*.146,sy*.15+.01,KZ+al)],[.018,.026,.028,.027,.022,.006],8,.8))
    return eriyik(birles('uzun',l),.0062,5,.5)
koy('sac3',(uzun(),SAC))
# sakal, bıyık
def sakalYap(kal):
    k=kopya(kafa,'sakal');P=noktalar(k);N=normaller(k)
    def tut(C):
        b=np.abs(np.arctan2(C[:,0],-C[:,1]));z=C[:,2]-KZ;ust=np.interp(b,[0,.28,.5,.8,1.05,1.35],[-.118,-.112,-.085,-.070,-.045,.03]);ic=((C[:,0]/.046)**2+((z+.102)/.019)**2)<1
        return (z<ust)&(b<1.42)&(z>-.176)&~ic&(C[:,1]<.02)|(np.abs(C[:,0])<.058)&(z>-.090-np.abs(C[:,0])*.25)&(z<-.066-np.abs(C[:,0])*.16)&(C[:,1]<-.09)
    P2=P+N*kal;yerles(k,P2);kes(k,tut);m=k.modifiers.new('k','SOLIDIFY');m.thickness=kal*1.4+.002;m.offset=-1;uygula(k);return k
koy('sakal2',(eriyik(sakalYap(.0095),.005,2,.4),SAC));koy('sakal1',(sakalYap(.0012),SAC))
for s in(-1,1):koy('biyik',(altbol(hat('biyik',[yuz(s*x_,KZ+z_,.003) for x_,z_ in((.000,-.070),(.014,-.071),(.028,-.076),(.040,-.084),(.049,-.093))],[.0075,.0095,.0092,.0068,.0022],10,.75),1),SAC))
# gözlük
for s in(-1,1):
    hal=lambda r:[(s*GX+r*math.cos(a)*1.10,-.1700+.010*(abs(s*GX+r*math.cos(a))/.1)**2,GZ-.002+r*.92*math.sin(a)) for a in np.linspace(0,2*math.pi,25)]
    koy('gozluk1',(hat('cer',hal(.041),[.0030]*25,8,1,(0,0)),KARA),(hat('sap',[(s*.101,-.160,GZ+.006),(s*.150,-.11,GZ+.010),(s*.163,.0,GZ+.008)],[.003]*3,6),KARA))
    V=hal(.0405)[:-1];cam=obj('cam',V+[(s*GX,-.1720,GZ-.002)],[(i,(i+1)%24,24) for i in range(24)]);koy('gozluk2',(cam,CAM))
koy('gozluk1',(hat('kop',[(-.014,-.170,GZ+.006),(0,-.178,GZ+.011),(.014,-.170,GZ+.006)],[.003]*3,6),KARA))
# başörtüsü
def ortu():
    k=kure('ortu',(0,0,0),1,6);D=noktalar(k);D/=np.linalg.norm(D,axis=1)[:,None];x,y,z=D.T
    P=np.c_[x*.186,y*.200+.012,z*.212+KZ+.006];kat=.0035*np.sin(x*18+z*9);P+=D*kat[:,None];yerles(k,P)
    kes(k,lambda C:~((C[:,1]<-.02)&((C[:,0]/.112)**2+((C[:,2]-KZ+.030)/.142)**2<1)))
    m=k.modifiers.new('k','SOLIDIFY');m.thickness=.014;m.offset=-1;uygula(k)
    b=loft('boyun',[((0,.006,KZ-.14),.125,.135),((0,-.004,KZ-.185),.120,.132),((0,-.004,KZ-.225),.140,.140),((0,.0,KZ-.27),.185,.150),((0,.004,KZ-.315),.215,.158)],28,(0,0));m=b.modifiers.new('k','SOLIDIFY');m.thickness=.014;uygula(b)
    kv=[hat('kv',[(.10*math.sin(a),-.118-.03*math.cos(a)*0-.012*i,KZ-.185-.022*i-.028*math.cos(a)) for a in np.linspace(-1.3,1.3,9)],[.010]*9,8,.8) for i in range(3)]
    return eriyik(birles('ortu',[k,b]+kv),.0062,5,.5)
koy('ortu',(ortu(),ORTU))
# kasket
def kasket():
    u=loft('kas',[((0,.008,KZ+.072),.160,.176,-.10),((0,.004,KZ+.105),.182,.200,-.13),((0,-.006,KZ+.145),.184,.206,-.15),((0,-.008,KZ+.185),.150,.175,-.13),((0,-.004,KZ+.206),.085,.100,-.08),((0,0,KZ+.212),.03,.04,0)],32)
    s=loft('sip',[((0,-.150,KZ+.078),.120,.080,.30,.9),((0,-.152,KZ+.087),.122,.083,.30,.9)],32);return eriyik(birles('kasket',[u,s]),.0062,6,.5)
koy('kasket',(kasket(),ORTU))

# ------------------------------------------------ gövde
def forma():
    g=loft('g',[((0,.004,.775),.196,.140),((0,.004,.80),.200,.143),((0,.002,.90),.190,.132),((0,0,1.02),.183,.126),((0,-.006,1.15),.200,.138),((0,-.006,1.27),.214,.142),((0,0,1.36),.206,.126),((0,.004,1.415),.165,.108),((0,.006,1.455),.105,.088),((0,.004,1.475),.082,.080)],28)
    l=[g]
    for s in(-1,1):l.append(hat('kol',[(s*.13,0,1.378),(s*.195,0,1.368),(s*.240,0,1.325),(s*.264,0,1.255),(s*.282,-.002,1.185),(s*.290,-.004,1.150)],[.070,.080,.080,.078,.082,.085],18))
    o=eriyik(birles('forma',l),.0085,9,.55);P=noktalar(o);N=normaller(o)
    kiv=gurultu(P*np.array([1,1,.45]),11)*.0065*sm(1.36,1.1,P[:,2])+gurultu(P,24,5)*.0022;kiv+=.004*np.sin(P[:,2]*85+np.abs(P[:,0])*55)*sm(.20,.14,np.abs(P[:,0]))*sm(.98,.86,P[:,2]);return yerles(o,P+N*kiv[:,None])
fo=forma()
def formaSlot(P,N):
    s=np.where(N[:,1]>0,ARKA,ON);a=np.abs(P[:,0]);kol=(a>.19)&(P[:,2]<1.172-(a-.285)*.25)&(P[:,2]>1.05)&(a>.215);return np.where(kol,TRIM,s)
koy('forma',(fo,formaSlot))
yaka=hat('yaka',[(.088*math.sin(a),.004-.086*math.cos(a),1.474-.030*max(0,math.cos(a))**2) for a in np.linspace(0,2*math.pi,29)],[.0095]*29,8,1,(0,0));koy('forma',(yaka,TRIM))
# yüksek yaka (eşofman) ve takım yakası
dik=loft('dik',[((0,.004,1.445),.108,.098),((0,.004,1.475),.096,.092),((0,.006,1.520),.088,.088)],28,(0,0));m=dik.modifiers.new('k','SOLIDIFY');m.thickness=.012;uygula(dik);kes(dik,lambda C:~((C[:,1]<-.04)&(np.abs(C[:,0])<.05*(C[:,2]-1.44)/.08)));koy('dikyaka',(altbol(dik),TRIM))
# ceket
def ceket():
    k=kopya(fo,'ceket');P=noktalar(k);N=normaller(k);yerles(k,P+N*.012);bm=bmesh.new();bm.from_mesh(k.data)
    for s in(-1,1):bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],dist=1e-5,plane_co=(0,0,1.12),plane_no=(s*.33,0,-.078))
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],dist=1e-5,plane_co=(0,0,1.462),plane_no=(0,0,1));bm.to_mesh(k.data);bm.free()
    kes(k,lambda C:~((C[:,1]<0)&(np.abs(C[:,0])<.078*np.clip((C[:,2]-1.12)/.33,0,9)))&(C[:,2]<1.462));m=k.modifiers.new('k','SOLIDIFY');m.thickness=.011;m.offset=-1;uygula(k);return k
ck=ceket();koy('ceket',(ck,KOL))
fb=BVHTree.FromPolygons([v.co for v in ck.data.vertices],[tuple(p.vertices) for p in ck.data.polygons])
def gog(x,z,d):
    h=fb.ray_cast(Vector((x,-1,z)),Vector((0,1,0)));return Vector((x,(h[0].y if h[0] else -.12)-d,z))
for s in(-1,1):
    V=[];Fc=[];n=12
    for i in range(n):
        t=i/(n-1);z=1.455-.335*t;ic=.078*max(0,(z-1.12)/.33)+.001;en=(.012+.062*math.sin(min(1,t*1.55)*math.pi*.62)*(1-sm(.55,1,t)));en*=1+.18*(abs(t-.30)<.05)
        for q,d in((0,.004),(.5,.010),(1,.006)):
            x=ic+en*q;p=gog(s*max(x,.004),z,d);V.append(p if z<1.43 else Vector((s*x,-.085-.0*q,z)))
    for i in range(n-1):
        for q in(0,1):Fc.append((i*3+q,i*3+q+1,(i+1)*3+q+1,(i+1)*3+q))
    y=obj('klapa',V,Fc);m=y.modifiers.new('k','SOLIDIFY');m.thickness=.007;m.offset=0;uygula(y);koy('ceket',(altbol(y),CORAP))
gb=BVHTree.FromPolygons([v.co for v in fo.data.vertices],[tuple(p.vertices) for p in fo.data.polygons])
def gog2(x,z,d):
    h=gb.ray_cast(Vector((x,-1,z)),Vector((0,1,0)));return Vector((x,(h[0].y if h[0] else -.10)-d,z))
V=[];Fc=[]
for z,w in((1.462,.017),(1.436,.013),(1.425,.0125),(1.33,.021),(1.20,.027),(1.08,.030),(1.0,.026)):
    for q in(-1,-.3,.3,1):V.append(gog2(w*q,z,.010+.006*(1-q*q)))
for j in range(6):
    for i in range(3):Fc.append((j*4+i,(j+1)*4+i,(j+1)*4+i+1,j*4+i+1))
kr=obj('kravat',V,Fc);m=kr.modifiers.new('k','SOLIDIFY');m.thickness=.006;uygula(kr);koy('kravat',(altbol(birles('kravat',[kr,kure('dugum',gog2(0,1.447,.014),(.019,.012,.016),2)])),TRIM))
gy=loft('gy',[((0,.004,1.452),.098,.092),((0,.004,1.478),.090,.086),((0,.006,1.505),.083,.082)],32,(0,0));kes(gy,lambda C:~((C[:,1]<-.04)&(np.abs(C[:,0])<.012)));m=gy.modifiers.new('k','SOLIDIFY');m.thickness=.007;uygula(gy);koy('gyaka',(altbol(gy),AK))
for s in(-1,1):
    y=obj('gy',[(s*.010,-.086,1.504),(s*.055,-.066,1.506),(s*.076,-.036,1.500),(s*.086,-.056,1.462),(s*.060,-.112,1.428),(s*.024,-.108,1.462)],[(0,1,5),(1,4,5),(1,3,4),(1,2,3)]);m=y.modifiers.new('k','SOLIDIFY');m.thickness=.006;m.offset=0;uygula(duzelt(y));koy('gyaka',(y,AK))
# stetoskop
koy('steto',(altbol(hat('st',[(-.085,.01,1.50),(-.098,-.075,1.44),(-.090,-.15,1.36),(-.055,-.158,1.27),(0,-.160,1.235),(.055,-.158,1.27),(.090,-.15,1.36),(.098,-.075,1.44),(.085,.01,1.50)],[.0055]*9,8)),KARA),(kure('bas',(0,-.168,1.215),(.018,.010,.018),2),AK))
# şort
def sort():
    l=[loft('k',[((0,.004,.700),.165,.128),((0,.006,.78),.190,.140),((0,.004,.86),.186,.130),((0,.004,.885),.180,.124)],26)]
    for s in(-1,1):l.append(loft('b',[((s*.104,.0,.520),.108,.116),((s*.102,.0,.56),.107,.116),((s*.098,.004,.68),.104,.120),((s*.088,.006,.78),.098,.118)],22))
    o=eriyik(birles('sort',l),.0085,6,.5);P=noktalar(o);N=normaller(o);return yerles(o,P+N*(gurultu(P*np.array([1,1,.5]),13,3)*.008)[:,None])
koy('sort',(sort(),lambda P,N:np.where((np.abs(P[:,0])>.155)&(np.abs(P[:,1])<.022+.0*P[:,0]),TRIM,SORT)))
boyun=loft('boyun',[((0,.012,1.40),.090,.084),((0,.012,1.45),.074,.074),((0,.012,1.50),.068,.070),((0,.010,1.56),.070,.074),((0,.006,1.60),.074,.078)],22);koy('boyun',(altbol(boyun),TEN))
for s in(-1,1):
    x=s*.100
    b=loft('bacak',[((x,.0,.64),.082,.088),((x,.0,.56),.076,.082),((x,-.002,.50),.064,.068),((x,-.006,.462),.060,.064),((x,.0,.42),.056,.060),((x,.010,.36),.060,.068)],18);koy('bacak',(altbol(b),TEN))
    c=loft('corap',[((x,.006,.405),.0635,.069),((x,.006,.400),.066,.072),((x,.010,.345),.067,.076),((x,.014,.28),.064,.074),((x,.012,.19),.050,.058),((x,.010,.12),.043,.050),((x,.006,.07),.046,.056)],20);koy('bacak',(altbol(c),lambda P,N:np.where(P[:,2]>.362,BANT,CORAP)))
    k=[];  # krampon
    ay=[(.070,.030,.040,.050),(.050,.040,.046,.058),(.010,.043,.048,.078),(-.040,.044,.046,.072),(-.090,.050,.036,.052),(-.135,.050,.029,.042),(-.170,.036,.022,.033)]
    for y_,rx,rz,cz in ay:k.append(kure('k',(x+s*(-.004 if y_<-.1 else 0),y_,cz-.006),(rx,.046,rz),3))
    bt=eriyik(birles('krampon',k),.0055,8,.55);P=noktalar(bt);P[:,2]=np.maximum(P[:,2],.014);yerles(bt,P);koy('krampon',(bt,lambda P,N:np.where(P[:,2]<.024,TABAN,np.where((N[:,2]>.55)&(P[:,1]<-.02)&(P[:,1]>-.09)&(np.mod(P[:,1]*70,1)<.4),TABAN,BOT))))
    for dx,y_ in((-.026,-.13),(.026,-.13),(-.028,-.07),(.028,-.07),(-.02,.045),(.02,.045)):koy('krampon',(loft('dis',[((x+dx,y_,.0),.006,.006),((x+dx,y_,.018),.010,.010)],8),KARA))
    kl=hat('kol',[(s*.245,0,1.31),(s*.264,0,1.235),(s*.283,.002,1.16),(s*.292,.0,1.10),(s*.298,-.008,1.03),(s*.303,-.022,.955),(s*.306,-.034,.905),(s*.307,-.040,.880)],[.050,.052,.049,.043,.045,.038,.0295,.028],16);koy('kol',(altbol(kl),KOL))
    e=[kure('a',(s*.308,-.046,.845),(.019,.034,.040),3)]
    for i in range(4):
        y_=-.076+i*.0195;u=[.062,.072,.068,.052][3-i] if 0 else [.060,.070,.066,.050][i];e.append(hat('p',[(s*.310,y_,.825),(s*.309,y_-.003,.825-u*.5),(s*.298,y_-.006,.825-u)],[.0112,.0108,.0088],8))
    e.append(hat('bp',[(s*.303,-.072,.862),(s*.290,-.096,.838),(s*.284,-.102,.808)],[.013,.012,.0095],8));koy('el',(eriyik(birles('el',e),.0045,4,.5),DUDAK+100))

# ------------------------------------------------ iskelet ağırlıkları
# 0 kalça 1 göğüs 2 baş 3 sol üst kol 4 sol ön kol 5 sağ üst 6 sağ ön 7 sol uyluk 8 sol baldır 9 sol ayak 10 sağ uyluk 11 sağ baldır 12 sağ ayak
def agirlik(ad,P):
    n=len(P);a=np.zeros(n,int);b=np.zeros(n,int);w=np.zeros(n);x,y,z=P.T;sol=x<0
    if ad in('forma','ceket','kravat','gyaka','dikyaka','steto'):
        a[:]=0;b[:]=1;w=sm(.90,1.12,z);k=sm(.155,.235,np.abs(x))*(z>1.05);m=k>0;a[m]=1;b[m]=np.where(sol[m],3,5);w[m]=k[m]
    elif ad=='sort':
        a[:]=0;b[:]=np.where(sol,7,10);w=sm(.86,.66,z)*(.5+.5*sm(.0,.05,np.abs(x)))
    elif ad in('bacak','krampon'):
        ust=z>.25;a=np.where(ust,np.where(sol,7,10),np.where(sol,8,11));b=np.where(ust,np.where(sol,8,11),np.where(sol,9,12));w=np.where(ust,sm(.52,.40,z),sm(.13,.075,z))
    elif ad in('kol','el'):a=np.where(sol,3,5);b=np.where(sol,4,6);w=sm(1.16,1.05,z)
    elif ad=='boyun':a[:]=1;b[:]=2;w=sm(1.47,1.58,z)
    else:a[:]=2;b[:]=2
    return a,b,w
# ------------------------------------------------ gölgeleme (ortam kapanması) ve çıktı
TAM=['kafa','goz','kapak','kirpik','kas_n','kas_m','kas_u','kas_k','agiz_n','agiz_m','agiz_u','sac0','sac1','sac2','sac3','sakal1','sakal2','biyik','gozluk1','gozluk2','ortu','kasket','boyun','forma','dikyaka','ceket','kravat','gyaka','steto','kol','sort','bacak','krampon','el']
HEDEF={'kafa':(11000,640),'goz':(1600,150),'kapak':(1700,0),'kas_n':(500,40),'agiz_n':(1400,40),'sac0':(6000,300),'sac1':(7000,340),'sac2':(9500,420),'sac3':(9500,420),'sakal1':(3000,0),'sakal2':(4500,170),'biyik':(700,0),'ortu':(6000,0),'kasket':(3500,0),'boyun':(700,60),'forma':(7000,760),'ceket':(6500,0),'kol':(900,200),'sort':(0,420),'bacak':(0,420),'krampon':(0,420),'el':(0,360)}
gr=[];
for ad in ('kafa','boyun','forma','sort','bacak','kol'):
    for o,_ in parca[ad]:gr.append(o)
V=[];Fc=[]
for o in gr:
    b=len(V);V+=[v.co for v in o.data.vertices];Fc+=[tuple(b+i for i in p.vertices) for p in o.data.polygons]
GB=BVHTree.FromPolygons(V,Fc)
yon=rng.normal(size=(40,3));yon/=np.linalg.norm(yon,axis=1)[:,None]
def ao(P,N):
    r=np.ones(len(P))
    for i,(p,n) in enumerate(zip(P,N)):
        d=yon*np.sign((yon@n))[:,None];t=0;q=Vector(p+n*.006)
        for v in d:
            h=GB.ray_cast(q,Vector(v),.22)
            if h[0]:t+=(1-h[3]/.22)*max(.2,v@n)
        r[i]=1-min(.75,t/len(d)*2.0)
    return r
def duzlestir(o,slot,ad):
    me=o.data
    for p in me.polygons:p.use_smooth=True
    me.calc_loop_triangles();P=noktalar(o);N=normaller(o);T=np.array([t.vertices[:] for t in me.loop_triangles]);FN=np.array([t.normal[:] for t in me.loop_triangles]);C=P[T].mean(1)
    S=slot(C,FN) if callable(slot) else np.full(len(T),slot);A=ao(P,N);a,b,w=agirlik(ad,P)
    if slot==AK and ad=='goz': # iris ve göz bebeği
        c=np.array([o['goz']*GX,-.1105,GZ]);d=(P-c)/GR;r=np.hypot(d[:,0]+o['goz']*.055,d[:,2]+.02);rf=r[T].mean(1);onf=C[:,1]<-.112;S=np.where(onf&(rf<.27),KARA,np.where(onf&(rf<.56),IRIS,AK))
    an={};I=[];out=[]
    if not duzlestir.hi:S=np.where(S==BANT,CORAP,S)
    for t,s in zip(T,S):
        for v in t:
            k=(int(v),int(s))
            if k not in an:an[k]=len(out);out.append(k)
            I.append(an[k])
    vi=np.array([k[0] for k in out]);return P[vi],N[vi],np.array([k[1] for k in out]),A[vi],a[vi],b[vi],w[vi],np.array(I)
cik={}
def yaz(anah,ad,hi):
    duzlestir.hi=hi
    L=[];bas=0
    for o,slot in parca[ad]:
        h=HEDEF.get(ad,(0 if ad in('sort','bacak','krampon','el') else 99999,0))[0 if hi else 1]
        if not h:continue
        q=kopya(o)
        if 'goz' in o:q['goz']=o['goz']
        tp=sum(sum(len(p.vertices)-2 for p in x.data.polygons) for x,_ in parca[ad]);tk=sum(len(p.vertices)-2 for p in q.data.polygons);(hi and tk<1600) or azalt(q,max(6,int(h*tk/tp)));r=duzlestir(q,slot,ad);L.append(r[:7]+(r[7]+bas,));bas+=len(r[0]);bpy.data.objects.remove(q)
    if not L:return
    P,N,S,A,a,b,w,I=[np.concatenate([l[i] for l in L]) for i in range(8)]
    P=np.c_[P[:,0],P[:,2],-P[:,1]];N=np.c_[N[:,0],N[:,2],-N[:,1]]
    ham=np.round(P*16000).astype('<i2').tobytes()+I.astype('<u2').tobytes()+np.round(N*127).astype('i1').tobytes()+np.round(A*255).astype('u1').tobytes()+(S%100).astype('u1').tobytes()+a.astype('u1').tobytes()+b.astype('u1').tobytes()+np.round(w*255).astype('u1').tobytes()
    cik[anah]=[len(P),len(I),base64.b64encode(ham).decode()];print(anah,len(P),len(I)//3)
for ad in TAM:
    if ad in parca:yaz(ad,ad,1);yaz('m_'+ad,ad,0)
open(sys.argv[1],'w').write('// Blender ile üretildi: kaynak/model.py\nvar MODEL3='+json.dumps(cik,separators=(',',':'))+';\n')
if len(sys.argv)>2:
    R=['#eebd93','#d8202c','#ffffff','#ffffff','#d8202c','#ffe14a','#241a16','#ffffff','#5b3a22','#14161d','#b5605a','#ffffff','#eebd93','#ffffff','#ffffff','#a81822','#16171c','#8a5a8f','#5a1f22'];M=[]
    for i,h in enumerate(R):
        m=bpy.data.materials.new('slot%d'%i);c=[int(h[j:j+2],16)/255 for j in(1,3,5)];m.diffuse_color=(*c,1);m.use_nodes=True
        try:m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*[q**2.2 for q in c],1)
        except Exception:pass
        M.append(m)
    gorun={'kafa','goz','kapak','kirpik','kas_n','agiz_n','sac1','boyun','forma','kol','sort','bacak','krampon','el'}
    for ad,l in parca.items():
        for o,s in l:
            o.name=ad;o.hide_viewport=o.hide_render=ad not in gorun
            if not callable(s):o.data.materials.clear();o.data.materials.append(M[s%100 if s<100 else KOL])
            else:o.data.materials.clear();o.data.materials.append(M[ON])
    bpy.ops.wm.save_as_mainfile(filepath=sys.argv[2],compress=True)
