// Kulüpler: Ad|il|güç|renkler (desen). 2026-27 sezonu, kaynak: Vikipedi lig sayfaları.
// Renk harfleri: k kırmızı, b beyaz, s siyah, m mavi, l lacivert, y sarı, e yeşil, o turuncu, a açık mavi, v mor, r bordo, g gri, p pembe
// Desen: | sonrası ç çubuklu, y yarım, h yatay, boş düz. Güçler oyun dengesi için verilmiş tahminlerdir.
const RENK={k:'#d8202c',b:'#ffffff',s:'#16171c',m:'#1c62c4',l:'#14264f',y:'#ffcf1a',e:'#138a46',o:'#f47a1c',a:'#7cc4ec',v:'#6a2c91',r:'#7d1b36',g:'#9aa2ad',p:'#f2a2bd'};
const LIGLER={
sl:{ad:'Süper Lig',ulke:'Türkiye',kademe:1,t:`Galatasaray|İstanbul|83|yky
Fenerbahçe|İstanbul|82|ylç
Beşiktaş|İstanbul|78|sbç
Trabzonspor|Trabzon|78|rmç
Başakşehir|İstanbul|74|ol
Samsunspor|Samsun|73|kb
Göztepe|İzmir|73|yky
Alanyaspor|Antalya|70|oe
Konyaspor|Konya|70|eb
Gaziantep FK|Gaziantep|70|ksç
Rizespor|Rize|70|em
Kocaelispor|Kocaeli|70|esç
Gençlerbirliği|Ankara|69|ks
Kasımpaşa|İstanbul|69|lb
Eyüpspor|İstanbul|69|vy
Erzurumspor|Erzurum|68|mbç
Amedspor|Diyarbakır|68|ekç
Çorum FK|Çorum|67|ksç`},
l1:{ad:'1. Lig',ulke:'Türkiye',kademe:2,t:`Antalyaspor|Antalya|67|kbç
Kayserispor|Kayseri|66|ykç
Fatih Karagümrük|İstanbul|66|ks
Bursaspor|Bursa|65|ebç
Bodrum FK|Muğla|65|eb
Esenler Erokspor|İstanbul|65|ye
Sivasspor|Sivas|64|kbç
Pendikspor|İstanbul|63|kb
Iğdır FK|Iğdır|63|eb
Bandırmaspor|Balıkesir|63|rb
Vanspor|Van|62|ksç
Keçiörengücü|Ankara|62|vb
Manisa FK|Manisa|62|sb
İstanbulspor|İstanbul|61|ysç
Boluspor|Bolu|61|kb
Ümraniyespor|İstanbul|61|kb
Sarıyer|İstanbul|61|lb
Batman Petrolspor|Batman|60|kb
Mardin 1969|Mardin|60|kl
Muğlaspor|Muğla|60|eb`},
l2a:{ad:'2. Lig Beyaz Grup',ulke:'Türkiye',kademe:3,t:`Muşspor|Muş|58|kb
Elazığspor|Elazığ|58|rb
Gebzespor|Kocaeli|57|mb
Aliağa FK|İzmir|57|ml
Şanlıurfaspor|Şanlıurfa|58|ye
İnegöl Kafkasspor|Bursa|55|eb
Sebat Gençlikspor|Trabzon|55|kb
Erbaaspor|Tokat|55|mb
Çorluspor 1947|Tekirdağ|55|ks
Ankaraspor|Ankara|56|mb
Menemen FK|İzmir|55|yl
68 Aksaray Belediyespor|Aksaray|55|kb
Isparta 32|Isparta|55|pe
Somaspor|Manisa|54|sb
Kastamonuspor|Kastamonu|54|ks
Arnavutköy Belediyespor|İstanbul|54|em
Hatayspor|Hatay|53|rb
Adana Demirspor|Adana|52|mlç`},
l2b:{ad:'2. Lig Kırmızı Grup',ulke:'Türkiye',kademe:3,t:`52 Orduspor|Ordu|58|vb
Erzincanspor|Erzincan|57|ksç
Sakaryaspor|Sakarya|59|esç
Beyoğlu Yeni Çarşı|İstanbul|55|ks
Ankara Demirspor|Ankara|56|ml
Kahramanmaraş İstiklalspor|Kahramanmaraş|55|kb
Kütahyaspor|Kütahya|54|ml
Adana 01|Adana|55|ob
1461 Trabzon|Trabzon|55|rm
Karacabey Belediyespor|Bursa|54|eb
12 Bingölspor|Bingöl|54|ey
Fethiyespor|Muğla|54|lb
Kırklarelispor|Kırklareli|54|eb
Ankaragücü|Ankara|57|ylç
Serikspor|Antalya|55|ob
İnegölspor|Bursa|54|rb
İskenderunspor|Hatay|54|ob
Altınordu|İzmir|52|kl`},
l3a:{ad:'3. Lig 1. Grup',ulke:'Türkiye',kademe:4,t:`Beykoz Anadolu|İstanbul|49|ys
Küçükçekmece Sinopspor|İstanbul|49|mb
Karadeniz Ereğli Belediyespor|Zonguldak|48|eb
Fatsa Belediyespor|Ordu|48|mb
Silivrispor|İstanbul|49|lb
Zonguldakspor|Zonguldak|50|kl
Büyükçekmecegücü|İstanbul|48|mb
Pazarspor|Rize|48|yl
Karabük İdman Yurdu|Karabük|48|mk
Düzcespor|Düzce|49|kl
Yalova FK 77|Yalova|48|ml
Galata SK|İstanbul|48|yk
Tokat Belediyespor|Tokat|49|ks
Kartal Bulvarspor|İstanbul|47|kb
Orduspor 1967|Ordu|50|vb
Amasyaspor|Amasya|48|kl
İnkılap FSK|İstanbul|47|sb
Gölcükspor|Kocaeli|48|yl`},
l3b:{ad:'3. Lig 2. Grup',ulke:'Türkiye',kademe:4,t:`Kepezspor|Antalya|50|eb
Bucaspor 1928|İzmir|51|yl
Ayvalıkgücü Belediyespor|Balıkesir|48|ml
Eskişehirspor|Eskişehir|52|ksç
Karşıyaka|İzmir|52|ekç
Etimesgutspor|Ankara|48|kb
Balıkesirspor|Balıkesir|50|kb
Bursa Yıldırımspor|Bursa|48|yl
Uşakspor|Uşak|49|ksç
Denizli İdman Yurdu|Denizli|48|eb
Alanya 1221|Antalya|47|oe
Gemlik Sümerbey|Bursa|46|kb
Gaziemir|İzmir|47|ml
Eskişehir Anadolu|Eskişehir|47|kb
Söke 1970|Aydın|49|sb
Altay|İzmir|51|sbç
Bigaspor|Çanakkale|47|eb
1922 Akşehirspor|Konya|47|kb`},
l3c:{ad:'3. Lig 3. Grup',ulke:'Türkiye',kademe:4,t:`Adanaspor|Adana|51|obç
Karaman FK|Karaman|49|kl
Yeni Malatyaspor|Malatya|49|ys
Yeni Mersin İdmanyurdu|Mersin|51|kl
Malatya Yeşilyurtspor|Malatya|48|eb
Erciyes 38|Kayseri|48|lb
Silifkespor|Mersin|48|eb
Bozokspor|Yozgat|48|kb
Mazıdağı Fosfatspor|Mardin|47|es
Ağrı 1970|Ağrı|48|ml
Karaköprü Belediyespor|Şanlıurfa|48|em
Osmaniyespor|Osmaniye|48|ys
Niğde Belediyesispor|Niğde|48|ml
Kırıkkale FK|Kırıkkale|48|kl
Kırşehir FK|Kırşehir|48|eb
Diyarbekirspor|Diyarbakır|49|ek
Adana Adaletgücü|Adana|47|lb
Bitlis 1916|Bitlis|47|eb`},
eng:{ad:'Premier League',ulke:'İngiltere',kademe:1,t:`Arsenal||91|kb
Manchester City||91|ab
Liverpool||90|kk
Chelsea||87|mm
Manchester United||86|ks
Newcastle United||85|sbç
Tottenham||85|bl
Aston Villa||85|ra
Brighton||82|mbç
Nottingham Forest||81|kb
Brentford||81|kbç
Bournemouth||81|ksç
Everton||80|mb
Crystal Palace||81|mkç
Fulham||80|bs
Leeds United||80|by
Sunderland||79|kbç
Coventry City||76|ab
Ipswich Town||75|mb
Hull City||75|osç`},
esp:{ad:'La Liga',ulke:'İspanya',kademe:1,t:`Real Madrid||92|bb
Barcelona||92|mrç
Atlético Madrid||88|kbç
Athletic Bilbao||83|kbç
Villarreal||83|yy
Real Betis||82|ebç
Real Sociedad||81|mbç
Sevilla||80|bk
Valencia||79|bs
Celta Vigo||79|ab
Osasuna||78|kl
Rayo Vallecano||78|bk
Espanyol||78|mbç
Alavés||77|mbç
Getafe||77|ml
Levante||76|mrç
Elche||76|beh
Deportivo La Coruña||75|mbç
Racing Santander||75|be
Málaga||74|abç`},
ita:{ad:'Serie A',ulke:'İtalya',kademe:1,t:`Inter||90|msç
Milan||87|ksç
Juventus||87|sbç
Napoli||88|am
Roma||86|ry
Atalanta||85|msç
Bologna||82|klç
Lazio||82|ab
Fiorentina||82|vb
Como||82|mb
Torino||79|rb
Udinese||78|sbç
Genoa||78|kly
Sassuolo||78|esç
Cagliari||77|kly
Parma||77|ys
Lecce||76|ykç
Monza||75|kb
Venezia||75|so
Frosinone||74|ym`},
ger:{ad:'Bundesliga',ulke:'Almanya',kademe:1,t:`Bayern Münih||92|kb
Borussia Dortmund||87|ys
Bayer Leverkusen||86|ks
RB Leipzig||85|bk
Eintracht Frankfurt||83|sk
VfB Stuttgart||83|bk
SC Freiburg||81|kb
Hoffenheim||80|mb
Mainz 05||79|kb
Mönchengladbach||79|be
Werder Bremen||79|eb
Union Berlin||78|kb
Augsburg||78|be
1. FC Köln||78|bk
Hamburger SV||78|bm
Schalke 04||76|mb
Elversberg||73|bs
Paderborn||73|ms`},
fra:{ad:'Ligue 1',ulke:'Fransa',kademe:1,t:`Paris Saint-Germain||92|lk
Marsilya||85|ba
Monaco||84|kby
Lyon||82|bm
Lille||82|kl
Lens||82|kyç
Nice||80|ksç
Rennes||80|ks
Strasbourg||81|mb
Toulouse||78|vb
Paris FC||77|lb
Brest||77|kb
Auxerre||75|bm
Angers||74|sbç
Lorient||74|os
Le Havre||74|am
Troyes||72|mb
Le Mans||71|ky`},
ned:{ad:'Eredivisie',ulke:'Hollanda',kademe:1,t:`PSV||83|kbç
Ajax||81|bk
Feyenoord||81|kby
AZ||78|kb
Twente||77|kb
Utrecht||76|kb
NEC||74|eks
Heerenveen||73|mbç
Groningen||73|eb
Go Ahead Eagles||73|ky
Sparta Rotterdam||72|kbç
Fortuna Sittard||70|ye
PEC Zwolle||70|mb
Willem II||69|kbç
Excelsior||68|sk
ADO Den Haag||68|ye
Cambuur||67|ym
Telstar||67|by`},
por:{ad:'Primeira Liga',ulke:'Portekiz',kademe:1,t:`Sporting||85|ebh
Benfica||85|kb
Porto||85|mbç
Braga||81|kb
Vitória Guimarães||76|bs
Famalicão||75|bm
Gil Vicente||72|km
Moreirense||71|eb
Estoril||71|ym
Rio Ave||71|ebç
Santa Clara||71|kb
Casa Pia||70|sb
Arouca||70|ym
Nacional||69|bs
Estrela Amadora||69|ke
Alverca||69|kl
Marítimo||68|ek
Académico Viseu||66|sb`},
bel:{ad:'Belçika Pro Ligi',ulke:'Belçika',kademe:1,t:`Club Brugge||81|msç
Union SG||79|ym
Genk||77|mb
Anderlecht||77|vb
Gent||75|mb
Antwerp||74|kb
Standard Liège||73|kb
Mechelen||71|yk
Charleroi||71|bsç
Sint-Truiden||71|ym
Westerlo||70|ym
OH Leuven||70|bk
Cercle Brugge||70|esç
Zulte Waregem||69|ke
Kortrijk||68|kb
La Louvière||68|eb
Beveren||67|ym
Lommel||66|eb`},
sau:{ad:'Suudi Pro Ligi',ulke:'Suudi Arabistan',kademe:1,t:`Al-Hilal||84|mb
Al-Nassr||83|ym
Al-Ittihad||82|ysç
Al-Ahli||82|eb
Al-Qadsiah||80|ky
Neom||77|ma
Al-Ettifaq||75|ek
Al-Shabab||75|bs
Diriyah||75|ko
Al-Taawoun||73|ym
Al-Fateh||72|ma
Al-Khaleej||71|ye
Al-Fayha||70|om
Al-Riyadh||70|ks
Al-Hazem||69|yk
Al-Kholood||69|mb
Abha||68|am
Al-Faisaly||68|rb`}};
const KULUP={};
for(const[l,L]of Object.entries(LIGLER)){L.takim=L.t.split('\n').map((s,i)=>{const[ad,il,g,r]=s.split('|'),id=l+i,d={ç:'c',h:'h'}[r[2]]||(r.length==3&&r[2]!='ç'&&r[2]!='h'?'y':'');KULUP[id]={id,ad,il:il||L.ulke,g:+g,g0:+g,r1:RENK[r[0]],r2:RENK[r[1]],d,lig:l,ulke:L.ulke};return id});delete L.t}
const TRLIG=['sl','l1','l2a','l2b','l3a','l3b','l3c'],YABANCI=['eng','esp','ita','ger','fra','ned','por','bel','sau'];
const MILLI=[['Arjantin',91,'ab'],['Fransa',91,'lb'],['İspanya',91,'ky'],['İngiltere',90,'bl'],['Brezilya',89,'ye'],['Portekiz',88,'ke'],['Almanya',87,'bs'],['Hollanda',87,'ob'],['İtalya',85,'mb'],['Belçika',84,'ks'],['Hırvatistan',83,'kb'],['Uruguay',83,'as'],['Fas',84,'ke'],['Kolombiya',83,'ym'],['Japonya',81,'lb'],['Danimarka',81,'kb'],['Norveç',83,'kl'],['İsviçre',81,'kb'],['Avusturya',81,'kb'],['Senegal',81,'be'],['Meksika',79,'ek'],['ABD',79,'bl'],['Ukrayna',78,'ym'],['Polonya',78,'bk'],['Sırbistan',78,'kl'],['Güney Kore',78,'ks'],['İsveç',79,'ym'],['Çekya',76,'kb'],['Romanya',75,'ym'],['Gürcistan',75,'bk'],['Arnavutluk',74,'ks'],['İskoçya',76,'lb'],['Galler',75,'ke'],['Macaristan',75,'ke']];
MILLI.forEach(([ad,g,r],i)=>KULUP['m'+i]={id:'m'+i,ad,g,g0:g,r1:RENK[r[0]],r2:RENK[r[1]],d:'',il:ad,ulke:ad});
KULUP.tr={id:'tr',ad:'Türkiye',g:83,g0:83,r1:RENK.k,r2:RENK.b,d:'',il:'Türkiye',ulke:'Türkiye'};
// Üretilen oyuncular için ad havuzları
const ADLAR={tr:['Emre','Burak','Mert','Kerem','Yusuf','Ahmet','Mehmet','Ali','Mustafa','Efe','Berat','Furkan','Ozan','Hakan','Serkan','Umut','Eren','Arda','Çağlar','Yiğit','Bora','Tolga','Onur','Cem','Deniz','Barış','Kaan','Halil','İbrahim','Ramazan','Selim','Taha'],trs:['Yılmaz','Kaya','Demir','Çelik','Şahin','Yıldız','Aydın','Öztürk','Arslan','Doğan','Kılıç','Aslan','Çetin','Kara','Koç','Kurt','Özdemir','Şimşek','Polat','Korkmaz','Acar','Güneş','Aksoy','Bulut','Taş','Keskin','Uçar','Duman','Sarı','Toprak','Bozkurt','Karaca'],
yb:['Lucas','Marco','Ivan','Daniel','Samuel','Mateo','Luka','Jonas','Kevin','Bruno','Andre','Viktor','Nico','Hugo','Amadou','Ibrahima','Joao','Pablo','Tom','Felix','Oscar','Erik'],ybs:['Silva','Costa','Müller','Rossi','Petrov','Jansen','Diallo','Traoré','Novak','Larsen','Fernández','Moreau','Kovač','Andersson','Santos','Bianchi','Weber','Mendes','Keita','Dubois','Walker','Peeters']};
// Bilinen doğum yılları: gerçek oyuncuların ne zaman bırakacağını belirler
const DOGUM={'Arda Güler':2005,'Kenan Yıldız':2005,'Semih Kılıçsoy':2005,'Kerem Aktürkoğlu':1998,'Uğurcan Çakır':1996,'Barış Alper Yılmaz':2000,'Hakan Çalhanoğlu':1994,'Orkun Kökçü':2000,'Ferdi Kadıoğlu':1999,'İsmail Yüksek':1999,'Lamine Yamal':2007,'Jude Bellingham':2003,'Kylian Mbappé':1998,'Erling Haaland':2000,'Pedri':2002,'Gavi':2004,'Florian Wirtz':2003,'Jamal Musiala':2003,'Vinícius Júnior':2000,'Bukayo Saka':2001,'Phil Foden':2000,'Cole Palmer':2002,'Endrick':2006,'João Neves':2004,'Désiré Doué':2005,'Warren Zaïre-Emery':2006,'Pau Cubarsí':2007,'Victor Osimhen':1998,'Harry Kane':1993,'Cristiano Ronaldo':1985,'Kevin De Bruyne':1991,'Virgil van Dijk':1991,'Manuel Neuer':1986,'Luka Modrić':1985,'Kobbie Mainoo':2005,'Estêvão':2007,'Nico Paz':2004,'Can Uzun':2005};
// İl merkezleri (plaka sırasıyla), yakın kulüpleri bulmak için
const MERKEZ=[[530,485],[680,453],[272,392],[938,324],[543,259],[381,327],[276,520],[846,226],[125,439],[123,304],[250,291],[796,369],[897,393],[320,263],[232,475],[194,286],[69,270],[424,258],[484,269],[196,445],[779,430],[75,198],[737,389],[724,332],[839,289],[298,330],[633,501],[690,265],[738,279],[995,458],[570,547],[285,436],[435,530],[197,220],[85,385],[919,263],[437,211],[546,401],[121,175],[463,357],[239,239],[378,439],[214,342],[673,404],[141,372],[611,451],[817,475],[144,497],[863,364],[485,381],[479,446],[635,253],[806,236],[274,249],[557,226],[882,438],[497,198],[627,334],[112,212],[585,277],[753,250],[739,355],[716,487],[206,389],[955,390],[510,331],[342,218],[436,407],[774,282],[400,506],[433,319],[843,436],[904,466],[376,196],[903,216],[969,296],[203,253],[383,226],[618,521],[567,487],[311,242]];
