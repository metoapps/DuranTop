/* GERÇEK HAREKETLE VURUŞ (yalnız çizim): koşu, vuruş ve devam hareketi hareket yakalama kaydından gelir (CMU mocap 10_05, 10_06, 11_01), beş oyuncu da aynı 3B bedeni kendi formasıyla kullanır.
 * Fizik, puan, kural, sunucu DEĞİŞMEZ: temas anı yine shot.windup, top yine fiziğin yolundadır. Paket yüklenmezse eski çizim sürer.
 * Kaydın ekseni topa göre: +z vuruş yönü, +x sağ, birim = model birimi (meta.unit_m metre). Temas karesi kayitlar[i].temas. */
(function(root){'use strict';var D=root.DT,durum={status:'idle',error:null,meta:null,frames:null,sinif:null,promise:null},SURUM='20261222b';
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}function ease(t){t=clamp(t,0,1);return t*t*(3-2*t);}
function aci(a,b){var d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d;}
// ten/forma/şort/çorap/krampon/saç/şerit; kel: saç ve gözlük yok
var KIT={
 meto:{ten:'#e1926f',forma:'#2b2d35',sort:'#212229',corap:'#25272e',krampon:'#d92532',sac:'#1c1713',serit:'#e63946',yazi:'#ffffff'},
 lort:{ten:'#d8916f',forma:'#1455c7',sort:'#1455c7',corap:'#f0f0f0',krampon:'#1b62e0',sac:'#2b2019',serit:'#ffffff',yazi:'#ffffff'},
 fero:{ten:'#d88e75',forma:'#ececec',sort:'#1d1e22',corap:'#f0f0f0',krampon:'#1b1c20',sac:'#d88e75',serit:'#1a1a1a',yazi:'#161616',kel:true},
 latte:{ten:'#dc825c',forma:'#c01f30',sort:'#1a1b20',corap:'#1d1e22',krampon:'#e02737',sac:'#15110f',serit:'#17181b',yazi:'#ffffff'},
 josh:{ten:'#e6a17c',forma:'#55248a',sort:'#1c1b22',corap:'#4b2079',krampon:'#dba52f',sac:'#17120f',serit:'#e8bc56',yazi:'#ffffff'}};
function load(){
 if(durum.promise)return durum.promise;if(!root.fetch||!D.meto3d)return Promise.resolve(false);durum.status='loading';
 function al(ad){return fetch('assets/meto3d/vurus-frikik.'+ad+'?v='+SURUM).then(function(r){if(!r.ok)throw Error('HTTP '+r.status);return r;});}
 return durum.promise=D.meto3d.load().then(function(ok){if(!ok)throw Error('beden modeli yok');return Promise.all([D.meto3d._loadDans('breakdance'),al('json').then(function(r){return r.json();}),al('bin').then(function(r){return r.arrayBuffer();})]);})
 .then(function(p){if(!p[0])throw Error('kemik ağırlıkları yok');var m=p[1];if(p[2].byteLength!==m.binaryBytes)throw Error('eksik vuruş paketi');
  durum.meta=m;durum.frames=new Float32Array(p[2],0,m.sinifOffset/4);durum.sinif=new Uint8Array(p[2],m.sinifOffset,m.sinif);durum.status='ready';return true;})
 .catch(function(e){durum.status='error';durum.error=String(e.message||e);if(root.console)console.warn('Vuruş 3B:',durum.error);return false;});}
function hazir(){return durum.status==='ready'&&D.meto3d.status.status==='ready';}
/* Kayıt zamanı (sn; 0 = temas). Bekleme karesi kaydın başıdır; vuruştan sonra hareket yumuşakça durur (kare donması görünmez). */
var SON=1.05,YUM=.68,GIRIS=.55;
function kayitZamani(o){if(!o.shot)return-1e9;var t=o.shot.elapsed-(o.shot.windup||1.5);return t<=YUM?t:YUM+(SON-YUM)*(1-Math.exp(-(t-YUM)/(SON-YUM)));}
function ornek(K,t){   // kayıttan ara kare: kemik başına dördey + konum
 var m=durum.meta,S=m.frameStride,F=durum.frames,f=clamp(K.temas+t*m.fps,0,K.kare-1.0001),a=Math.floor(f),u=f-a,p=K.ofset+a*S;return karis(F.subarray(p,p+S),F.subarray(p+S,p+2*S),u);}
function karis(A,B,u){var k=new Float32Array(A.length),i,j;for(i=0;i<A.length;i+=7){var sg=0,n=0;for(j=0;j<4;j++)sg+=A[i+j]*B[i+j];sg=sg<0?-1:1;
  for(j=0;j<4;j++){k[i+j]=A[i+j]*(1-u)+sg*B[i+j]*u;n+=k[i+j]*k[i+j];}n=Math.sqrt(n)||1;for(j=0;j<4;j++)k[i+j]/=n;for(j=4;j<7;j++)k[i+j]=A[i+j]*(1-u)+B[i+j]*u;}return k;}
/* Hangi kayıt: atışın sayılarından karıştırılmış sayı. Aynı atış (ve tekrarı) hep aynı kaydı kullanır; köşeyle ilgisi yoktur, yeri ele vermez. */
function kayitSec(o){var L=durum.meta.kayitlar,q=o.path&&o.path[Math.min(9,o.path.length-1)];if(!o.shot||!q||!Number.isFinite(q.x))return 0;
 var h=(Math.floor(Math.abs(q.x*7919.13+q.y*10473.7+q.z*1299.709)*1000)>>>0);h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);h^=h>>>16;return(h>>>0)%L.length;}
function yukseklik(o){var a=o.path&&o.path[0],b=o.path&&o.path[Math.min(6,o.path.length-1)];if(!a||!b||a===b||!Number.isFinite(b.y))return 0;return clamp((Math.atan2(b.y-a.y,Math.hypot(b.x-a.x,b.z-a.z))-.18)/.07,-1,1);}
function poz(o){
 var m=durum.meta,L=m.kayitlar,k=ornek(L[0],-1e9);
 if(o.shot){var t=kayitZamani(o),x=ornek(L[kayitSec(o)],t);k=o.shot.elapsed<GIRIS?karis(k,x,ease(o.shot.elapsed/GIRIS)):x;}   // her kayıt aynı bekleme duruşundan başlar
 function don(kemik,ac){var ix=m.bones.indexOf(kemik)*7,s=Math.sin(ac/2),c=Math.cos(ac/2),x=k[ix],y=k[ix+1],z=k[ix+2],w=k[ix+3];k[ix]=w*s+x*c;k[ix+1]=y*c+z*s;k[ix+2]=z*c-y*s;k[ix+3]=w*c-x*s;}
 // Bitiriş: havadan topta gövde geriye yaslanır, vuran bacak yükseğe çıkar; yerden topta gövde topun üstünde kalır. Hepsi temas anından sonra.
 if(o.shot&&t>0){var h=yukseklik(o),e=ease(t/.14)*(1-ease((t-.22)/.40));don('Spine1',-.20*h*e);don('Spine2',-.12*h*e);don('LeftUpLeg',(h>0?-.50:-.22)*h*e);}
 // Yerinde dönüş: dizler sırayla bükülür (adım).
 if(o.adim)[['Left',Math.max(0,o.adim)],['Right',Math.max(0,-o.adim)]].forEach(function(v){don(v[0]+'UpLeg',-.42*v[1]);don(v[0]+'Leg',.84*v[1]);don(v[0]+'Foot',-.42*v[1]);});
 // Kök: kalçanın yeri -> matris ötelemesi (_dansPose kökte m·j + öteleme bekler)
 var J=D.meto3d._dans.meta.joints[0],X=k[0],Y=k[1],Z=k[2],w=k[3];
 k[4]-=(1-2*(Y*Y+Z*Z))*J[0]+2*(X*Y-Z*w)*J[1]+2*(X*Z+Y*w)*J[2];k[5]-=2*(X*Y+Z*w)*J[0]+(1-2*(X*X+Z*Z))*J[1]+2*(Y*Z-X*w)*J[2];k[6]-=2*(X*Z-Y*w)*J[0]+2*(Y*Z+X*w)*J[1]+(1-2*(X*X+Y*Y))*J[2];
 return k;}
/* Dünya yerleşimi: yol topun etrafında döner. Koşu her köşe için AYNIDIR (base); atış yönüne (launch) ancak son adımda, destek ayağı basarken dönülür: köşe önceden belli olmaz.
 * direction (gövde yönü seçimi) duruşu yana kaydırır ve gövdeyi çevirir; koşuda ikisi de söner. */
function yerlestir(pos,o){
 var base=Math.atan2(-pos.bx,pos.D),launch=base,path=o.path,shot=o.shot,w=o.walk,dir=w?w.from+(w.to-w.from)*ease(w.u):o.direction||0,W=shot?shot.windup||1.5:1,q=shot?ease(clamp(shot.elapsed/(W*.8),0,1)):0;
 if(shot&&path&&path.length>1)launch=Math.atan2(path[1].x-path[0].x,path[1].z-path[0].z);
 var son=shot?ease((shot.elapsed-W+.40)/.30):0,yaw=base+aci(base,launch)*son,yan=dir*.35*(1-q),adim=0;
 if(w)adim=Math.sin(4*Math.PI*clamp(w.u,0,1));else if(!shot&&o.turning!=null)adim=Math.sin(2*Math.PI*o.turning);
 return{point:[pos.bx+Math.cos(base)*yan,-Math.sin(base)*yan],yaw:yaw,govde:dir*.40*(1-q),adim:adim,shot:shot,path:path};}
function kemikler(o){
 var k=poz(o),g=o.govde||0;
 var R=D.meto3d._dansPose(0,{bones:durum.meta.bones,frameStride:durum.meta.frameStride,duration:1e9,fps:1e-9,frames:2,joints:D.meto3d._dans.meta.joints,parents:D.meto3d._dans.meta.parents},cift(k));
 if(g){var h=R.joints[0],c=Math.cos(g),s=Math.sin(g),b=R.bones;   // gövde seçilen yöne bakar: kalça ekseni etrafında
  for(var i=0;i<b.length;i+=16){for(var col=0;col<4;col++){var x=b[i+col*4],z=b[i+col*4+2],hx=col===3?h[0]:0,hz=col===3?h[2]:0;b[i+col*4]=hx+c*(x-hx)+s*(z-hz);b[i+col*4+2]=hz-s*(x-hx)+c*(z-hz);}}
  R.joints=R.joints.map(function(j){var x=j[0]-h[0],z=j[2]-h[2];return[h[0]+c*x+s*z,j[1],h[2]-s*x+c*z];});}
 return R;}
function cift(k){var a=new Float32Array(k.length*2);a.set(k,0);a.set(k,k.length);return a;}
/* ---------- forma ---------- */
function lin(hex){var v=parseInt(hex.slice(1),16);return[v>>16,(v>>8)&255,v&255].map(function(x){return Math.pow(x/255,2.2);});}
function boya(id,mesh,kaynak,portre){   // portre: Meto'nun kafası, saçı ve gözlüğü gizlenir; yerine oyuncunun kendi yüzü gelir
    // mesh 3: gövde. Sınıf: 1 ten, 2 forma, 3 şort, 4 çorap, 5 krampon, 6 saç, 7 şerit, 8 eski yazı, 9 taban, 10 gözlük, 11 saç telleri
 var K=KIT[id]||KIT.meto,a=new Float32Array(kaynak);if(mesh!==3){if(portre)for(var g=0;g<a.length;g+=15){a[g]=0;a[g+1]=405;a[g+2]=6;}return a;}
 var ten=lin(K.ten),renk={1:ten,2:lin(K.forma),3:lin(K.sort),4:lin(K.corap),5:lin(K.krampon),6:lin(K.sac),7:lin(K.serit),8:lin(K.forma),11:lin(K.sac)};
 for(var i=0;i<durum.sinif.length;i++){var s=durum.sinif[i],r=renk[s],p=i*15;if(s===2&&Math.abs(a[p])>72)r=renk[7];   // kol ağzı şeridi
  if(r){a[p+8]=r[0];a[p+9]=r[1];a[p+10]=r[2];}
  if(s===8){a[p]=0;a[p+1]=320;a[p+2]=6;}   // Meto'nun formasındaki kabartma yazı: herkeste gizli (sırt yazısı ayrıca basılır)
  if(portre&&a[p+1]>366&&a[p+1]<=400&&Math.abs(a[p])<26&&s===1){if(i>9000&&a[p+1]<382)a[p+1]-=.9;var kb=1+.24*clamp((a[p+1]-380)/10,0,1);a[p]*=kb;a[p+2]=8+(a[p+2]-8)*kb;}   // boyun: büyük kafaya göre kalın (yakadan sonra); iki deri parçasının arasındaki kıl payı aralık kapanır
  if(portre&&(s===6||s===10||s===11||(s===0&&a[p+1]>380)||(s===1&&a[p+1]>399&&Math.abs(a[p])<30))){a[p]=0;a[p+1]=400;a[p+2]=6;}
  if(K.kel&&(s===10||s===11)){a[p]=0;a[p+1]=415;a[p+2]=8;}}
 return a;}
function sirt(id,tuval){var K=KIT[id]||KIT.meto,c=tuval(256,256),g=c.getContext('2d'),kisi=(D.KARAKTER||[]).filter(function(k){return k.id===id;})[0]||{};
 g.clearRect(0,0,256,256);g.fillStyle=K.yazi;g.textAlign='center';g.font='bold 46px Arial';g.fillText(id.toUpperCase(),128,56);g.font='bold 176px Arial';g.fillText(String(id==='lort'?28:kisi.numara||''),128,214);return c;}
function ciz(g,o){
 if(!hazir()){if(durum.status==='idle')load();return false;}
 return D.meto3d._cizKemik(g,o,kemikler(o),{boya:boya,sirt:sirt});}
D.vurusMocap={load:load,durum:durum,hazir:hazir,yerlestir:yerlestir,ciz:ciz,_poz:poz,_boya:boya,_sirt:sirt,_kayitSec:kayitSec,_yukseklik:yukseklik,_kemikler:kemikler,_kit:KIT};
})(typeof globalThis!=='undefined'?globalThis:window);
