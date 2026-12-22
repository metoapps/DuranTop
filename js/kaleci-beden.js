/* GERÇEKÇİ KALECİ BEDENİ (yalnız çizim). Futbolcularla aynı 3B ağ; hareket burada kurulur, kurtarışı belirleyen fizik gövdesine (model3d.js) dokunulmaz.
 * Kurallar: kurtarış anında (olayT) eldivenler fizik gövdesiyle aynı yerdedir; gövde aynı yöndedir, kollar tam uzansın diye uçuşta omuz en çok 20 cm geriden gelir. Bacaklar, kalça gecikmesi, dirsekler, düşüş ve kalkış görseldir.
 * Dalış: çömelme → dalış tarafındaki ayakla itiş (ayak yerde sabit, bacak uzar) → üstteki diz öne çekilir → uçuş → omuz/kalça üstüne iniş → diz üstü → ayağa kalkış.
 * Paket hazır değilse ya da çok yavaş telefonda (kalite kademesi 2) kaleci3d.js'in eski çizimi sürer. */
(function(root){'use strict';var D=root.DT,BOY=1.11;   // 1,71 m'lik beden → 1,90 m kaleci
function add(a,b){return[a[0]+b[0],a[1]+b[1],a[2]+b[2]];}function sub(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]];}function mul(a,s){return[a[0]*s,a[1]*s,a[2]*s];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}function cross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function len(a){return Math.sqrt(dot(a,a));}function unit(a){return mul(a,1/(len(a)||1));}function clamp(v,a,b){return Math.max(a,Math.min(b,v));}function ease(t){t=clamp(t,0,1);return t*t*(3-2*t);}
function mix(a,b,u){return a+(b-a)*u;}function mixV(a,b,u){return[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)];}
/* dördey [x,y,z,w] */
function qx(e,a){var s=Math.sin(a/2);return[e[0]*s,e[1]*s,e[2]*s,Math.cos(a/2)];}
function qm(a,b){return[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];}
function qr(q,v){var u=[q[0],q[1],q[2]],t=mul(cross(u,v),2);return add(add(v,mul(t,q[3])),cross(u,t));}
function qk(a,b,u){var s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,q=[0,1,2,3].map(function(i){return a[i]*(1-u)+s*b[i]*u;}),n=Math.hypot(q[0],q[1],q[2],q[3])||1;return q.map(function(x){return x/n;});}
// Dik çerçeveler (yön, dik) → dönüş: bind çerçevesini duruş çerçevesine taşır
function cerceve(d,h){d=unit(d);h=unit(sub(h,mul(d,dot(h,d))));return[d,h,cross(d,h)];}
function qCer(A,B){var m=[],r,c;for(r=0;r<3;r++)for(c=0;c<3;c++)m.push(B[0][r]*A[0][c]+B[1][r]*A[1][c]+B[2][r]*A[2][c]);
 var t=m[0]+m[4]+m[8],s;if(t>0){s=Math.sqrt(t+1)*2;return[(m[7]-m[5])/s,(m[2]-m[6])/s,(m[3]-m[1])/s,s/4];}
 if(m[0]>m[4]&&m[0]>m[8]){s=Math.sqrt(1+m[0]-m[4]-m[8])*2;return[s/4,(m[1]+m[3])/s,(m[2]+m[6])/s,(m[7]-m[5])/s];}
 if(m[4]>m[8]){s=Math.sqrt(1+m[4]-m[0]-m[8])*2;return[(m[1]+m[3])/s,s/4,(m[5]+m[7])/s,(m[2]-m[6])/s];}
 s=Math.sqrt(1+m[8]-m[0]-m[4])*2;return[(m[2]+m[6])/s,(m[5]+m[7])/s,s/4,(m[3]-m[1])/s];}
var X=[1,0,0],Y=[0,1,0],Z=[0,0,1],YUZ=qx(Y,Math.PI);   // ağ +z'ye bakar; kaleci topa (−z) bakar
var K=null;
function kur(){   // bind ölçüleri (metre)
 if(K)return K;var m=D.meto3d._dans.meta;if(!m)return null;var U=D.meto3d._model().meta.unit_m*BOY,J=m.joints.map(function(j){return[j[0]*U,(j[1]-8)*U,j[2]*U];}),ix={};m.bones.forEach(function(b,i){ix[b]=i;});
 K={U:U,J:J,ix:ix,P:m.parents,n:m.bones.length,kol:{},bacak:{}};
 ['Left','Right'].forEach(function(s){var S=J[ix[s+'Arm']],E=J[ix[s+'ForeArm']],W=J[ix[s+'Hand']],H=J[ix[s+'UpLeg']],N=J[ix[s+'Leg']],F=J[ix[s+'Foot']],eks=unit(sub(W,S)),off=sub(sub(E,S),mul(eks,dot(sub(E,S),eks))),h=cross(unit(off),eks);
  K.kol[s]={a:len(sub(E,S)),b:len(sub(W,E)),ust:cerceve(sub(E,S),h),alt:cerceve(sub(W,E),h)};
  K.bacak[s]={a:len(sub(N,H)),b:len(sub(F,N)),ust:cerceve(sub(N,H),X),alt:cerceve(sub(F,N),X)};});
 K.boyun=J[ix.Neck];K.kalca=J[ix.Hips];K.govde=len(sub(K.boyun,K.kalca));K.bilek=J[ix.LeftFoot][1];return K;}
/* ---------- zaman çizelgesi: dalış başlangıcı ve iniş, planın kendisinden (yalnız okunur) ---------- */
var harita=typeof WeakMap!=='undefined'?new WeakMap():null;
function cizelge(k){var p=k.plan;if(!p||!p.konum)return null;var c=harita&&harita.get(p);if(c)return c;c={dal:null,in:null,x:0,yon:0,el:null,elSon:null};
 for(var t=p.insan?-1.6:-.4;t<4;t+=1/120){var q=p.konum(t),ac=q.poz!=='dal'&&(q.low||q.high||q.block>0);if(c.dal===null){if(c.el===null&&ac)c.el=t-1/120;if(c.el!==null&&c.elSon===null&&!ac&&q.poz!=="dal")c.elSon=t-1/120;}if(c.dal===null&&q.poz==='dal'){c.dal=t;c.x=p.konum(t-.02).x;c.yon=q.yon;}if(c.dal!==null&&q.landing){c.in=t;break;}}
 if(harita)harita.set(p,c);return c;}
/* ---------- hedefler ----------
 * {B boyun, Qg göğüs, Qk kalça, el:[sol,sağ], dirsek:[..] (ipucu yönleri), ayak:[..] bilek yeri, diz:[..] ipucu yönleri, taban:[0..1] ayak yere düz} ; 0 = x− tarafı, 1 = x+ tarafı */
function hazirHedef(k,n,z){
 var kr=clamp(.09+(1-Math.min(1,k.y||1))*.2,0,.25),egim=.16,yat=Math.atan2(n.neck[0]-n.hip[0],n.neck[1]-n.hip[1]);
 var on=Math.atan2(-(n.neck[2]-n.hip[2]),n.neck[1]-n.hip[1])+egim,Q=qm(qx(Z,-yat),qm(qx(X,-on),YUZ)),alcak=k.low?.30:0;
 // çok alçak top: dizler kırılır, gövde öne kapanır; eldivenler yine fizik yerinde
 if(alcak)Q=qm(qx(Z,-yat),qm(qx(X,-on-.45),YUZ));
  var bos=Number.isFinite(k.vurusT)?1-ease((k.vurusT+.02)/.14):1,eg=[n.hl,n.hr].map(function(p,i){return add(p,[(i?1:-1)*.10*bos,.02*bos,-.06*bos]);});   // beklerken eller biraz açık; top oyundayken fizik yerinde
 function ip(i){var el=eg[i],om=i?n.sr:n.sl,yk=ease((el[1]-om[1]+.12)/.35),sg=i?1:-1;return[mix(sg*.30,sg*.75,yk),mix(-.85,-.25,yk),.45];}   // dirsek: el aşağıdayken gövdeye yakın ve aşağıda, el yukarıdayken dışarıda
 return{B:[n.neck[0],n.neck[1]-kr-alcak,n.neck[2]-.10-(alcak?.12:0)],Qg:Q,Qk:qk(Q,qm(qx(X,-.05),YUZ),.55),el:eg,dirsek:[ip(0),ip(1)],
  ayak:[[n.fl[0]-.07,K.bilek+Math.max(0,n.fl[1]-.15),n.fl[2]+.16],[n.fr[0]+.07,K.bilek+Math.max(0,n.fr[1]-.15),n.fr[2]+.16]],diz:[[-.35,.1,-1],[.35,.1,-1]],taban:[1,1],bak:0};}
function dalisHedef(k,n,z,c,t){
 var s=k.yon||1,g=s>0?1:0,u=1-g;   // g: dalış tarafı (alttaki/itiş yapan bacak), u: üstteki bacak
 var yat=-Math.atan2(n.neck[0]-n.hip[0],n.neck[1]-n.hip[1]),gec=yat;
 if(c&&c.in!==null&&t>c.in+.09)gec=yat;else if(k.plan){var e=k.plan.konum(t-.075);if(e.poz==='dal'){var r=D.model3d.rig(e,z).nodes;gec=-Math.atan2(r.neck[0]-r.hip[0],r.neck[1]-r.hip[1]);}else gec=0;}
 var don=-s*.16*ease(Math.abs(yat)/1.2),Qg=qm(qx(Z,yat),qm(qx(Y,don),YUZ)),kalYat=mix(yat,gec,.8),Qk=qm(qx(Z,kalYat),qm(qx(Y,don-s*.10),YUZ));   // kalça gövdeyi gecikmeyle izler: yana yay çizen omurga
 var h={B:sub(n.neck,mul(qr(Qg,Y),.20*ease(Math.abs(yat)/.9))),Qg:Qg,Qk:Qk,el:[n.hl,n.hr],dirsek:[],ayak:[],diz:[],taban:[0,0],bak:1};
 var eks=qr(Qg,Y),on=qr(Qg,Z);h.dirsek[g]=add(mul(on,.5),[0,-.9,0]);h.dirsek[u]=add(mul(on,.5),[0,.9,0]);
 // kalça konumu (bacak hedefleri için)
 var H=add(h.B,mul(qr(qk(Qg,Qk,.5),unit(sub(K.kalca,K.boyun))),K.govde)),L=(K.bacak.Left.a+K.bacak.Left.b)*.985,bas=[(c?c.x:0)+s*.30,K.bilek,z+.04],asagi=qr(Qk,[0,-1,0]),onk=qr(Qk,Z);
 // İtiş ayağı: bacak tam uzayana kadar yerde SABİT; sonra yerden kalkar ve bedenin arkasından gelir.
 var hk=add(H,qr(Qk,mul(X,(g?-1:1)*.10))),d=sub(bas,hk),uz=len(d),ayr=ease((uz-L*.98)/.45),iz=unit(add(add(asagi,mul(onk,-.10)),[0,-.05,0])),yon=unit(mixV(unit(d),iz,ayr));
 h.ayak[g]=add(hk,mul(yon,Math.min(uz,L)*mix(1,.992,ayr)));h.diz[g]=add(onk,mul([s,0,0],.3));h.taban[g]=1-ease((uz-L*.86)/.18);
 // Üstteki bacak: önce kalkar, diz öne ve yukarı çekilir (denge ve hız), iniş öncesi yarı açılır.
 var ku=add(H,qr(Qk,mul(X,(u?-1:1)*.10))),kalk=ease((Math.abs(yat)-.10)/.75),acil=c&&c.in!==null?ease((t-(c.in-.22))/.22):0,bek=[(c?c.x:0)-s*.27,K.bilek,z+.04];
 var cek=add(ku,add(add(mul(asagi,mix(.50,.62,acil)),mul(onk,mix(.16,.26,acil))),[0,mix(.10,0,acil),0]));
 h.ayak[u]=mixV(bek,cek,kalk);var fark=sub(h.ayak[u],ku);if(len(fark)>L)h.ayak[u]=add(ku,mul(unit(fark),L));h.diz[u]=add(onk,mul(eks,.55));h.taban[u]=1-ease(Math.abs(yat)/.45);
 return h;}
/* Yerden kalkış: yan yatış → el ve kalça desteği → tek diz → ayakta. Yalnız görsel (top artık oyunda değil). */
function kalkisHedef(k,n,z,yatis,ayakta,s){
 var r=clamp(k.recovery||0,0,1),x=k.x,g=s>0?1:0,u=1-g,A={},B={};
 function ayna(sag,sol){return g?[sol,sag]:[sag,sol];}   // [0]=x−, [1]=x+ ; "sag" dalış tarafı
 var Qa=qm(qx(Z,-s*.85),qm(qx(X,-.35),qm(qx(Y,-s*.25),YUZ)));
 A={B:[x+s*.30,.62,z-.16],Qg:Qa,Qk:qm(qx(Z,-s*1.05),qm(qx(X,-.10),YUZ)),el:ayna([x+s*.55,.10,z-.28],[x+s*.20,.12,z-.50]),dirsek:ayna([s*.3,.2,.6],[-s*.4,.3,.3]),ayak:ayna([x-s*.34,.12,z+.36],[x-s*.42,.10,z-.22]),diz:ayna([0,.35,-1],[0,.9,-.6]),taban:ayna(0,.6),bak:0};
 var Qb=qm(qx(X,-.52),YUZ);
 B={B:[x+s*.02,1.06,z-.34],Qg:Qb,Qk:qm(qx(X,-.18),YUZ),el:ayna([x+s*.30,.62,z-.52],[x-s*.20,.60,z-.50]),dirsek:ayna([s*.7,.1,.3],[-s*.7,.1,.3]),ayak:ayna([x+s*.14,.13,z+.42],[x-s*.20,K.bilek,z-.24]),diz:ayna([s*.1,-.15,-1],[-s*.1,.2,-1]),taban:ayna(0,1),bak:0};
 var P=[yatis,A,B,ayakta],T=[0,.34,.66,1],i=0;while(i<2&&r>T[i+1])i++;var w=ease((r-T[i])/(T[i+1]-T[i])),h=karis(P[i],P[i+1],w);return w>0&&w<1?Object.assign({},h,{gecis:[P[i],P[i+1],w]}):h;}
function karis(a,b,u){if(u<=0)return a;if(u>=1)return b;function v2(p){return[0,1].map(function(i){return mixV(a[p][i],b[p][i],u);});}
 return{B:mixV(a.B,b.B,u),Qg:qk(a.Qg,b.Qg,u),Qk:qk(a.Qk,b.Qk,u),el:v2('el'),dirsek:v2('dirsek'),ayak:v2('ayak'),diz:v2('diz'),taban:[mix(a.taban[0],b.taban[0],u),mix(a.taban[1],b.taban[1],u)],bak:mix(a.bak,b.bak,u)};}
/* Ayakta duruş, geçişleriyle. Fizik gövdesinde eller tek karede yer değiştirir (topu okuyunca yukarı/aşağı, tutunca göğse); burada kurtarış anından ÖNCE biten kısa bir harekete dönüşür. */
function iskeletN(k,z,opt){return D.kaleci3d.iskelet(k,z,opt).nodes;}
function ayakta(k,z,opt,c,t){
 function poz(ek){var q=ek?Object.assign({},k,ek):k;return hazirHedef(q,iskeletN(q,z,opt),z);}
 var h=poz(),olay=Number.isFinite(k.olayT)?k.olayT:null,w;
 if(c&&c.el!==null&&t>=c.el&&(c.elSon===null||t<c.elSon)){var sur=olay===null?.2:clamp(olay-.03-c.el,.05,.24);w=ease((t-c.el)/sur);if(w<1)h=karis(poz({low:false,high:false,block:0}),h,w);}
 if(c&&c.elSon!==null&&t>=c.elSon&&t<c.elSon+.4&&k.plan){var o=k.plan.konum(c.elSon-.01);h=karis(poz({low:o.low,high:o.high,block:o.block}),h,ease((t-c.elSon)/.4));}
 if(k.saved&&olay!==null&&t<olay+.14)h=karis(poz({saved:false}),h,ease((t-olay)/.14));
 return h;}
function hedef(k,z,opt){
 var n=iskeletN(k,z,opt),dal=k.poz==='dal',r=k.recovery||0,t=Number.isFinite(k.gercekT)?k.gercekT:Number.isFinite(k.vurusT)?k.vurusT:0,c=cizelge(k);
 if(!dal)return{h:ayakta(k,z,opt,c,t),n:n};
 var duz={poz:'bekle',yon:0,recovery:0,low:false,high:false,block:0,saved:false,reachHeight:undefined,y:1};
 if(r>0){var yatik=Object.assign({},k,{y:.30,recovery:0,vurusT:99,reachHeight:undefined});return{h:kalkisHedef(k,n,z,yereKoy(dalisHedef(yatik,iskeletN(yatik,z,opt),z,c,99)),ayakta(Object.assign({},k,duz,{plan:null,olayT:undefined}),z,opt,null,99),k.yon||1),n:n};}
 var h=dalisHedef(k,n,z,c,t),olay=Number.isFinite(k.olayT)?k.olayT:null;
 if(olay!==null&&t>olay+.03){   // top geçti: kollar topun yüksekliğinde asılı kalmaz, gövdeyle birlikte iner
  var g2=iskeletN(Object.assign({},k,{reachHeight:undefined}),z,opt),wb=ease((t-olay-.03)/.28);h.el=[g2.hl,g2.hr].map(function(p,i){return mixV(h.el[i],p,wb);});}
 yereKoy(h);
 if(c&&c.dal!==null){   // kollar ve çömelme fizik dalışına yumuşak geçer; kurtarış anından önce geçiş biter
  var son=olay!==null?olay-.03:c.dal+.30,sur=clamp((son-c.dal)*.75,.07,.28),w=ease((t-c.dal)/sur);
  if(w<1){var o=k.plan?k.plan.konum(c.dal-.01):{},bek=ayakta(Object.assign({},k,duz,{x:mix(c.x,k.x,.35),low:o.low,high:o.high,block:o.block,saved:false}),z,opt,c,c.dal-.001);
   var a=karis(bek,h,w);h.B=a.B;h.dirsek=a.dirsek;h.el=a.el.map(function(p,i){return add(p,[(i?1:-1)*.10*Math.sin(Math.PI*w),0,-.24*Math.sin(Math.PI*w)]);});   // eller göğsün içinden değil önünden, yay çizerek açılır
   h.Qg=qk(bek.Qg,h.Qg,ease((t-c.dal)/(sur*.7)));h.ayak=a.ayak;h.diz=a.diz;}}
 return{h:h,n:n};}
function yereKoy(h){h.el=h.el.map(function(p){return[p[0],Math.max(.10,p[1]),p[2]];});return h;}
/* ---------- çözüm: hedef → 22 kemiğin dönüşü ---------- */
function ik(a,b,L1,L2,ip){var v=sub(b,a),m=len(v),e=m<1e-6?[0,-1,0]:mul(v,1/m),d=clamp(m,Math.abs(L1-L2)+.06,(L1+L2)*.992),p=sub(ip,mul(e,dot(ip,e)));p=len(p)<1e-4?unit(cross(e,Math.abs(e[0])<.8?X:Z)):unit(p);
 var x=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-x*x));return{orta:add(a,add(mul(e,x),mul(p,h))),uc:add(a,mul(e,d)),mentese:cross(p,e)};}
// Diz zeminin altında kalıyorsa bacağın ekseni etrafında en kısa yoldan (kesintisiz) yukarı döndürülür.
function dizYukselt(q,H,yer){if(q.orta[1]>=yer)return q;var e=unit(sub(q.uc,H)),v=sub(q.orta,H),c=add(H,mul(e,dot(v,e))),hv=sub(q.orta,c),h=len(hv);if(h<1e-4)return q;var p=mul(hv,1/h),w=cross(e,p),R=Math.hypot(p[1],w[1]);if(R<1e-4)return q;
 var g=Math.acos(clamp((yer-c[1])/(h*R),-1,1)),f0=Math.atan2(w[1],p[1]),a1=f0-g,a2=f0+g,n=function(x){return Math.atan2(Math.sin(x),Math.cos(x));};a1=n(a1);a2=n(a2);var f=Math.abs(a1)<Math.abs(a2)?a1:a2,y=add(mul(p,Math.cos(f)),mul(w,Math.sin(f)));
 return{orta:add(c,mul(y,h)),uc:q.uc,mentese:cross(y,e)};}
// İki çözülmüş duruş arasında kemik dönüşleriyle geçiş (yerden kalkış): diz ve ayak takılmaz, uzuv boyu değişmez; en alttaki eklem zeminin üstünde tutulur.
function ara(a,b,u){var Q=[],P=[],i,en=9;for(i=0;i<K.n;i++){Q[i]=qk(a.Q[i],b.Q[i],u);var p=K.P[i];P[i]=p<0?mixV(a.X[i],b.X[i],u):add(P[p],qr(Q[p],sub(K.J[i],K.J[p])));}
 ['LeftLeg','RightLeg','LeftFoot','RightFoot'].forEach(function(n){en=Math.min(en,P[K.ix[n]][1]);});if(en<.08)P.forEach(function(q){q[1]+=.08-en;});return{Q:Q,X:P};}
function coz(h,top){
 if(h.gecis)return ara(coz(h.gecis[0],top),coz(h.gecis[1],top),h.gecis[2]);
 var J=K.J,ix=K.ix,Q=new Array(K.n),X_=new Array(K.n);function yay(i,q,v){Q[i]=q;X_[i]=v;}
 function cocuk(i,q){var p=K.P[i];yay(i,q,add(X_[p],qr(Q[p],sub(J[i],J[p]))));}
 // omurga kalçadan göğse eğrilir; sonra bütün beden boyun hedefe gelecek şekilde taşınır
 yay(ix.Hips,h.Qk,[0,0,0]);cocuk(ix.Spine,qk(h.Qk,h.Qg,.35));cocuk(ix.Spine1,qk(h.Qk,h.Qg,.7));cocuk(ix.Spine2,h.Qg);cocuk(ix.Neck,h.Qg);
 var kay=sub(h.B,X_[ix.Neck]);['Hips','Spine','Spine1','Spine2','Neck'].forEach(function(b){X_[ix[b]]=add(X_[ix[b]],kay);});
 // kalça yere girmesin
 var en=X_[ix.Hips][1];if(en<.17){var kk=.17-en;['Hips','Spine','Spine1'].forEach(function(b,i){X_[ix[b]][1]+=kk*(1-i*.3);});}
 // baş: topa bakar (sınırlı)
 var bas=h.Qg,hiza=qm(qx(X,.10),YUZ);bas=qk(h.Qg,hiza,h.bak?.42:.75);
 if(h.basQ)bas=h.basQ;
 if(top){var b0=add(X_[ix.Neck],[0,.15,0]),yb=unit(sub(top,b0));if(yb[2]<-.05){var Qt=qm(qx(Y,Math.atan2(-yb[0],-yb[2])),qm(qx(X,Math.asin(clamp(yb[1],-.7,.7))),YUZ));bas=qk(bas,Qt,.45);}}
 Q[ix.Neck]=qk(h.Qg,bas,.4);cocuk(ix.Head,bas);
 [['Left',0],['Right',1]].forEach(function(a){var s=a[0],i=a[1],kl=K.kol[s],bc=K.bacak[s],sg=i?-1:1;   // ağın "Left" tarafı, topa bakan kalecide x− tarafıdır
  // köprücük: kol yukarı/ileri uzanınca omuz da uzanır
  var om=ix[s+'Shoulder'],ko=ix[s+'Arm'],on=ix[s+'ForeArm'],el=ix[s+'Hand'],omY=add(X_[ix.Spine2],qr(h.Qg,sub(J[ko],J[ix.Spine2]))),hd=sub(h.el[i],omY),yuk=dot(unit(hd),qr(h.Qg,Y)),ac=clamp(yuk*.55+.05,0,.5);
  cocuk(om,qm(h.Qg,qx(Z,sg*ac)));var S=add(X_[om],qr(Q[om],sub(J[ko],J[om])));
  // bilek = eldiven merkezinin 7 cm gerisi
  var d0=unit(sub(h.el[i],S)),hedefBilek=sub(h.el[i],mul(d0,.07)),oz=h.oz&&h.oz[i],r;
  // Özel el: parmak ve başparmak yönü verilir; h.el tutulan eşyanın (kavrama merkezinin) yeridir
  if(oz)hedefBilek=mixV(hedefBilek,sub(h.el[i],qr(oz.q,oz.of||[0,0,0])),oz.w);r=ik(S,hedefBilek,kl.a,kl.b,h.dirsek[i]);
  yay(ko,qCer(kl.ust,cerceve(sub(r.orta,S),r.mentese)),S);yay(on,qCer(kl.alt,cerceve(sub(r.uc,r.orta),r.mentese)),r.orta);
  // avuç topa: önkol ekseni etrafında döndürülür
  var ek=unit(sub(r.uc,r.orta)),av=qr(Q[on],K.avuc[s]),is=[0,0,-1],p1=sub(av,mul(ek,dot(av,ek))),p2=sub(is,mul(ek,dot(is,ek))),bur=0;if(len(p1)>.05&&len(p2)>.2){p1=unit(p1);p2=unit(p2);bur=Math.atan2(dot(cross(p1,p2),ek),dot(p1,p2));}
  Q[on]=qm(qx(ek,clamp(bur,-1.5,1.5)*.45),Q[on]);yay(el,qm(qx(ek,clamp(bur,-1.5,1.5)*.55),Q[on]),r.uc);if(oz)Q[el]=qk(Q[el],oz.q,oz.w);
  // bacak
  var ub=ix[s+'UpLeg'],lb=ix[s+'Leg'],fb=ix[s+'Foot'],tb=ix[s+'ToeBase'],Hk=add(X_[ix.Hips],qr(h.Qk,sub(J[ub],J[ix.Hips]))),f=h.ayak[i].slice();f[1]=Math.max(f[1],.10);
  var q=ik(Hk,f,bc.a,bc.b,h.diz[i]);q=dizYukselt(q,Hk,.08);   // diz zemine girmez
  yay(ub,qCer(bc.ust,cerceve(sub(q.orta,Hk),q.mentese)),Hk);yay(lb,qCer(bc.alt,cerceve(sub(q.uc,q.orta),q.mentese)),q.orta);
  var duz=qm(qx(Y,(i?1:-1)*-.22),YUZ),hava=qm(Q[lb],qx(X,.55));yay(fb,qk(hava,duz,h.taban[i]),q.uc);cocuk(tb,Q[fb]);});
 return{Q:Q,X:X_};}
function matris(c,z){var U=K.U,b=new Float32Array(K.n*16),jo=[];
 for(var i=0;i<K.n;i++){var q=c.Q[i],e=[qr(q,X),qr(q,Y),qr(q,Z)],j=D.meto3d._dans.meta.joints[i],p=[c.X[i][0]/U,c.X[i][1]/U+8,(c.X[i][2]-z)/U],o=i*16,rj=qr(q,j);
  for(var k=0;k<3;k++){b[o+k*4]=e[k][0];b[o+k*4+1]=e[k][1];b[o+k*4+2]=e[k][2];b[o+12+k]=p[k]-rj[k];}b[o+15]=1;jo.push(p);}
 return{bones:b,joints:jo};}
/* ---------- görünüm: yeşil uzun kollu forma, beyaz eldiven, kırmızı manşet ---------- */
function lin(hex){var v=parseInt(hex.slice(1),16);return[v>>16,(v>>8)&255,v&255].map(function(x){return Math.pow(x/255,2.2);});}
var RENK={ten:'#d4a47c',forma:'#279258',kol:'#1f7d49',sort:'#152b22',corap:'#236f44',krampon:'#e9ecee',sac:'#a9854c',serit:'#d8253a',eldiven:'#f3f3ee'};
function boya(id,mesh,src){var a=new Float32Array(src),sn=D.vurusMocap.durum.sinif,i,p,q;if(mesh!==3)return a;
 var r={1:lin(RENK.ten),2:lin(RENK.forma),3:lin(RENK.sort),4:lin(RENK.corap),5:lin(RENK.krampon),6:lin(RENK.sac),7:lin(RENK.serit),8:lin(RENK.forma),11:lin(RENK.sac)},kol=lin(RENK.kol),el=lin(RENK.eldiven),man=lin(RENK.serit);
 for(i=0;i<sn.length;i++){p=i*15;q=r[sn[i]];
  if(sn[i]===1&&Math.abs(a[p])>62&&a[p+1]>235){   // kol: ön kola kadar forma, bilekte manşet, elde kalın eldiven
   var bx=Math.abs(a[p]),by=a[p+1],w=[122.5-bx,276.8-by,54.5-a[p+2]],bo=(w[0]*41.7-w[1]*41-0+w[2]*47.8)/75.6;   // bileğe olan mesafe (önkol ekseni boyunca)
   if(bo<2){q=el;var k=4.2;a[p]+=a[p+3]*k;a[p+1]+=a[p+4]*k;a[p+2]+=a[p+5]*k;}else if(bo<13){q=man;a[p]+=a[p+3]*4;a[p+1]+=a[p+4]*4;a[p+2]+=a[p+5]*4;}else{q=kol;a[p]+=a[p+3]*2.2;a[p+1]+=a[p+4]*2.2;a[p+2]+=a[p+5]*2.2;}}
  if(q){a[p+8]=q[0];a[p+9]=q[1];a[p+10]=q[2];}
  if(sn[i]===10){a[p]=0;a[p+1]=415;a[p+2]=8;}}
 return a;}
function sirt(id,tuval){var c=tuval(256,256),g=c.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.font='bold 176px Arial';g.fillText('1',128,200);return c;}
// Yüz: futbolcu fotoğrafı DEĞİL; dokunun aşırı küçültülmüş hâli (genel ten ve gölge)
function yuzDoku(im,tuval){var k=tuval(12,12),g=k.getContext('2d');g.drawImage(im,0,0,12,12);var c=tuval(64,64),h=c.getContext('2d');h.imageSmoothingEnabled=true;h.drawImage(k,0,0,64,64);h.globalAlpha=.72;h.fillStyle=RENK.ten;h.fillRect(0,0,64,64);return c;}
function hazir(){if(!(D.vurusMocap&&D.vurusMocap.hazir()))return false;if(D.perf&&D.perf.kalite&&D.perf.kalite()>=2)return false;if(!kur())return false;
 if(!K.avuc)K.avuc={Left:unit([-.67,-.69,-.27]),Right:unit([.67,-.69,-.27])};return true;}
function ciz(g,project,k,z,opt){
 if(!hazir())return false;var top=opt&&opt.top?[opt.top.x,opt.top.y,opt.top.z]:null,a=hedef(k,z,opt||{}),c=coz(a.h,top),m=matris(c,z),U=K.U;
 D.kaleci3d.golge(g,project,{hip:c.X[K.ix.Hips],bas:c.X[K.ix.Head],l:c.X[K.ix.LeftFoot],r:c.X[K.ix.RightFoot]},z);
 return D.meto3d._cizKemik(g,{id:'kaleci',yaw:0,viewport:opt.viewport,gait:{},project:function(v){return project(v[0]*U,(v[1]-8)*U,z+v[2]*U);}},m,{boya:boya,sirt:sirt,yuz:yuzDoku});}
D.kaleciBeden={hazir:hazir,ciz:ciz,_hedef:hedef,_coz:coz,_cizelge:cizelge,_k:function(){return K;},_kur:function(){if(!kur())return false;if(!K.avuc)K.avuc={Left:unit([-.67,-.69,-.27]),Right:unit([.67,-.69,-.27])};return true;},_matris:matris,_m:{qr:qr,qCer:qCer,cerceve:cerceve,qx:qx,qm:qm,qk:qk,YUZ:YUZ}};
})(typeof globalThis!=='undefined'?globalThis:window);
