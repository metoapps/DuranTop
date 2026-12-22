/* GERÇEKÇİ BARAJ BEDENİ (yalnız çizim). Futbolcu ve kaleciyle aynı 3B ağ; altı ayrı yüz kodla çizilir (gerçek kişi değildir).
 * Çarpışma geometrisi js/baraj.js'te kalır. Her oyuncunun duruş, çömelme ve havada resmi birer kez üretilir (js/baraj3d.js önbelleği); kare başına ek maliyet yoktur.
 * Paket hazır değilse baraj3d.js'in eski çizimi sürer, hazır olunca kendiliğinden yenisine geçer. */
(function(root){'use strict';var D=root.DT,YUKSEKLIK=1.93,BAS=.70,yuzler={},kafa=null,cozum={};
var FORMA={forma:'#74c4f7',sort:'#f1f3f5',corap:'#e6ebf0',krampon:'#1b1f24',serit:'#3a8cc6',yazi:'#ffffff'};
function rnd(seed){var a=seed|0;return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function rgb(h){var v=parseInt(h.slice(1),16);return[v>>16,(v>>8)&255,v&255];}
function ton(h,k,a){return'rgba('+rgb(h).map(function(x){return Math.max(0,Math.min(255,Math.round(x*k)));}).join(',')+','+(a===undefined?1:a)+')';}
/* Yüz: 256×320 alan; çene y=314'te. kapali: gözler sıkıca yumulu (top gelirken) */
function yuzCiz(g,gv,i,kapali){
 var r=rnd(i*911+7),t=gv.ten,c=128,en=[96,100,92,99,95,90][i%6],ce=[58,66,50,64,60,52][i%6],k;
 function bas(){g.beginPath();g.moveTo(c-en,150);g.bezierCurveTo(c-en-6,40,c-60,10,c,10);g.bezierCurveTo(c+60,10,c+en+6,40,c+en,150);g.bezierCurveTo(c+en-1,214,c+ce+18,268,c+ce-14,296);g.quadraticCurveTo(c+20,315,c,315);g.quadraticCurveTo(c-20,315,c-ce+14,296);g.bezierCurveTo(c-ce-18,268,c-en+1,214,c-en,150);g.closePath();}
 // kulaklar
 [-1,1].forEach(function(s){g.fillStyle=ton(t,.86);g.beginPath();g.ellipse(c+s*(en+4),176,13,27,s*.12,0,7);g.fill();g.fillStyle=ton(t,.62);g.beginPath();g.ellipse(c+s*(en+5),176,6,17,s*.12,0,7);g.fill();});
 g.save();bas();g.clip();
 var z=g.createRadialGradient(c-8,165,30,c,170,165);z.addColorStop(0,ton(t,1.08));z.addColorStop(.55,ton(t,1));z.addColorStop(1,ton(t,.62));g.fillStyle=z;g.fillRect(0,0,256,320);
 function leke(x,y,rx,ry,renk){var q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,renk);q.addColorStop(1,renk.replace(/[\d.]+\)$/,'0)'));g.save();g.translate(x,y);g.scale(rx,ry);g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore();}
 [-1,1].forEach(function(s){leke(c+s*42,152,36,23,ton(t,.55,.55));leke(c+s*54,206,30,24,ton(t,1.16,.45));leke(c+s*70,238,26,44,ton(t,.60,.40));leke(c+s*15,198,12,32,ton(t,.62,.42));});   // göz çukuru, elmacık, yanak altı, burun yanı
 leke(c,300,60,16,ton(t,.62,.45));leke(c,276,24,12,ton(t,1.12,.40));leke(c,96,62,30,ton(t,1.10,.40));leke(c-2,184,8,40,ton(t,1.20,.60));leke(c,262,28,7,ton(t,.60,.50));
 // sakal: çene ve bıyık bölgesinde ince noktalar
 if(gv.sakal>0){leke(c,284,78,46,ton(gv.sac,1,.20+.45*gv.sakal));leke(c,234,34,9,ton(gv.sac,1,.18+.40*gv.sakal));g.fillStyle=ton(gv.sac,1,.30*gv.sakal+.10);for(k=0;k<900*gv.sakal;k++){var an=r()*Math.PI,ya=Math.sqrt(r());g.fillRect(c+Math.cos(an)*78*ya,250+Math.sin(an)*62*ya,1.6,2.4);}}
 // burun ucu ve delikler
 leke(c,209,19,13,ton(t,1.12,.55));g.fillStyle=ton(t,.36,.75);g.beginPath();g.ellipse(c-10,218,5.4,3,.25,0,7);g.ellipse(c+10,218,5.4,3,-.25,0,7);g.fill();g.strokeStyle=ton(t,.55,.6);g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(c-21,212);g.quadraticCurveTo(c-22,221,c-14,221);g.moveTo(c+21,212);g.quadraticCurveTo(c+22,221,c+14,221);g.stroke();
 // gözler
 [-1,1].forEach(function(s){var x=c+s*41,y=158;if(kapali){g.strokeStyle=ton(t,.34,.95);g.lineWidth=4;g.beginPath();g.moveTo(x-17,y-1);g.quadraticCurveTo(x,y+7,x+17,y-1);g.stroke();g.strokeStyle=ton(t,.55,.6);g.lineWidth=2;g.beginPath();g.moveTo(x+s*17,y-1);g.lineTo(x+s*27,y-6);g.moveTo(x+s*17,y+1);g.lineTo(x+s*28,y+3);g.moveTo(x-14,y+11);g.quadraticCurveTo(x,y+15,x+14,y+10);g.stroke();return;}
  g.save();g.beginPath();g.moveTo(x-18,y+1);g.quadraticCurveTo(x-4,y-10,x+18,y);g.quadraticCurveTo(x,y+9,x-18,y+1);g.closePath();g.fillStyle='#e6dfd6';g.fill();g.clip();g.fillStyle=t==='#e2b896'?'#5c7785':'#3a2618';g.beginPath();g.arc(x,y-.5,7.4,0,7);g.fill();g.fillStyle='#0a0706';g.beginPath();g.arc(x,y-.5,3.6,0,7);g.fill();g.fillStyle='rgba(25,12,8,.38)';g.fillRect(x-20,y-11,40,6);g.restore();
  g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(x-2.4,y-3,1.5,0,7);g.fill();g.strokeStyle='rgba(28,14,10,.90)';g.lineWidth=3;g.beginPath();g.moveTo(x-18,y+1);g.quadraticCurveTo(x-4,y-10,x+18,y);g.stroke();g.strokeStyle=ton(t,.55,.55);g.lineWidth=1.8;g.beginPath();g.moveTo(x-17,y-8);g.quadraticCurveTo(x-2,y-17,x+17,y-9);g.moveTo(x-14,y+9);g.quadraticCurveTo(x,y+14,x+14,y+8);g.stroke();});
 // kaşlar: kısa kıllar
 g.strokeStyle=ton(gv.sac,gv.stil==='dazlak'?1.4:1,.80);g.lineWidth=2.1;[-1,1].forEach(function(s){for(k=0;k<26;k++){var u=k/25,x=c+s*(20+u*44),y=(kapali?143:139)-7*Math.sin(u*2.4)+u*5-(kapali?-4*(1-u):0),b=(4+3.4*gv.kas)*(1-u*.55);g.beginPath();g.moveTo(x,y+b*.6);g.lineTo(x+s*5.5,y-b*.6);g.stroke();}});
 // ağız: kapalı, hafif gergin
 g.fillStyle=ton(t,.62,.75);g.beginPath();g.moveTo(c-31,247);g.quadraticCurveTo(c-10,239,c,243);g.quadraticCurveTo(c+10,239,c+31,247);g.quadraticCurveTo(c,251,c-31,247);g.fill();g.fillStyle='rgba(178,92,82,.45)';g.beginPath();g.moveTo(c-29,248);g.quadraticCurveTo(c,266,c+29,248);g.quadraticCurveTo(c,252,c-29,248);g.fill();g.strokeStyle=ton(t,.30,.85);g.lineWidth=2.6;g.beginPath();g.moveTo(c-32,247);g.quadraticCurveTo(c-12,250,c,247.5);g.quadraticCurveTo(c+12,250,c+32,247);g.stroke();
 // saç
 var sc=gv.sac;if(gv.stil==='dazlak'){leke(c,40,120,62,ton(sc,1.2,.42));leke(c-22,52,30,18,'rgba(255,255,255,.20)');}
 else{var alt={kisa:88,kivircik:96,ince:80}[gv.stil]||88,yan=gv.stil==='ince'?26:0;g.fillStyle=ton(sc,1);g.beginPath();g.moveTo(0,0);g.lineTo(256,0);g.lineTo(256,176);g.lineTo(c+en-9,172);g.quadraticCurveTo(c+en-14,122,c+68,alt+12);for(k=0;k<=18;k++){var x2=c+68-k*136/18;g.lineTo(x2,alt-10*Math.sin(k/18*Math.PI)-yan*(1-k/18)*.6+(r()-.5)*(gv.stil==='kivircik'?13:7));}g.quadraticCurveTo(c-en+14,122,c-en+9,172);g.lineTo(0,176);g.closePath();g.fill();
  for(k=0;k<(gv.stil==='kivircik'?420:260);k++){var hx=c+(r()-.5)*210,hy=8+r()*(alt-6)*(1-Math.pow(Math.abs(hx-c)/130,2)*.2);g.strokeStyle=ton(sc,r()<.5?1.55:.55,.42);g.lineWidth=1.6;g.beginPath();if(gv.stil==='kivircik')g.arc(hx,hy,3+r()*3,r()*6,r()*6+3.6);else{g.moveTo(hx,hy);g.lineTo(hx+(hx-c)*.05+(gv.stil==='ince'?9:1),hy+9+r()*5);}g.stroke();}
  leke(c-20,34,60,20,ton(sc,2.1,.30));}
 g.restore();}
function atlas(i,gv,yap){var key=i+gv.ten;if(yuzler[key])return yuzler[key];var c=yap(768,640),g=c.getContext('2d');
 [0,1,2,3,4].forEach(function(h){g.save();g.translate(h%3*256,Math.floor(h/3)*320);g.beginPath();g.rect(0,0,256,320);g.clip();yuzCiz(g,gv,i,h===4);g.restore();});
 g.save();g.translate(512,320);var s=g.createLinearGradient(0,0,0,320);s.addColorStop(0,gv.stil==='dazlak'?ton(gv.ten,.8):ton(gv.sac,1));s.addColorStop(.55,gv.stil==='dazlak'?ton(gv.ten,.78):ton(gv.sac,.9));s.addColorStop(.62,ton(gv.ten,.74));s.addColorStop(1,ton(gv.ten,.66));g.fillStyle=s;g.beginPath();g.ellipse(128,150,88,140,0,0,7);g.fill();g.restore();   // ense
 return yuzler[key]=c;}
/* Kafa ağı: sevinçlerdeki kabartma kafanın küçültülmüşü (gerçek oran) */
function kafaAg(){if(kafa)return kafa;var a=D.sevinc3d._kafaAg(.76),v=new Float32Array(a.v),p;for(p=0;p<v.length;p+=15){v[p]*=BAS*1.03;v[p+1]=386+(v[p+1]-388)*BAS;v[p+2]=8+(v[p+2]-8)*BAS;}return kafa={v:v,i:a.i};}
/* Pozlar (kişi düzleminde: sağ, yukarı, öne; kollar boyuna göre, metre). Eller önde kenetli; havada dizler hafif toplanır, ayak uçları aşağı. */
function pozlar(i,poz){var ac=[.17,.19,.16,.18,.17,.19][i%6],bd=[.05,-.10,.12,-.04,.08,-.07][i%6],e={sol:[-.035,-.595,.175],sag:[.040,-.615,.195],dSol:[-.75,-.25,-.25],dSag:[.75,-.25,-.25],ozSol:{d:[.42,-.86,.10],b:[.30,.18,.93],w:.8},ozSag:{d:[-.42,-.86,.10],b:[-.30,.18,.93],w:.8}};
 if(poz==='cokus')return Object.assign(e,{c:.13,one:.20,bas:[-.06,0,bd*.4],ayak:[{x:-ac-.02},{x:ac+.02}]});
 if(poz==='havada')return Object.assign(e,{c:-.02,one:-.03,bas:[.14,0,bd*2.4],ayak:[{x:-ac+.03,y:.085+.03*(i%2),f:-.10},{x:ac-.03,y:.115-.03*(i%2),f:-.13}]});
 return Object.assign(e,{c:.025,one:.045,yan:.012*(i%2?1:-1),bas:[-.02,.02*(i%3-1),bd],ayak:[{x:-ac},{x:ac}]});}
function hazir(){return !!(D.meto3d&&D.vurusMocap&&D.sevinc3d&&D.sevinc3d._kafaAg&&D.kaleciBeden&&D.vurusMocap.hazir()&&D.kaleciBeden._kur());}
function coz(i,poz){var key=i%6+poz;return cozum[key]||(cozum[key]=D.kaleciBeden._matris(D.kaleciBeden._coz(D.sevinc3d._durus(pozlar(i%6,poz)),null),0));}
/* baraj3d.js'in beklediği resim: {c,ox,oy,w,h,ol,tab}; olmazsa null */
function uret(project,p,i,opt,poz){
 if(!hazir())return null;var gv=D.baraj.GORUNUM[i%D.baraj.GORUNUM.length],b=project(p.x,0,p.z);if(!b)return null;
 var ol=b.olcek||40,dpr=opt.dpr||1,w=Math.ceil(1.25*ol)+8,h=Math.ceil((p.boy+.22)*ol)+12,ox=b.x-w/2,oy=b.y-(h-8),s=p.boy/YUKSEKLIK,U=D.kaleciBeden._k().U,L=Math.hypot(p.x-(p.topX||0),p.z)||1,sn=(p.x-(p.topX||0))/L,cs=p.z/L;   // topa döner
 var c=opt.makeCanvas(Math.ceil(w*dpr),Math.ceil(h*dpr)),g=c.getContext('2d');if(!g)return null;g.scale(dpr,dpr);
 var id='baraj'+i%6;D.vurusMocap._kit[id]=D.vurusMocap._kit[id]||Object.assign({ten:gv.ten,sac:gv.sac},FORMA);
 var R=coz(i,poz||'dur'),ust=D.kaleciBeden._k().ix.Head,tepe=R.joints[ust],ok=D.meto3d._cizKemik(g,{id:id,yaw:0,viewport:{width:w,height:h,dpr:dpr},gait:{},project:function(v){var X=v[0]*U*s*gv.beden,Y=(v[1]-8)*U*s,Z=v[2]*U*s,q=project(p.x+X*cs+Z*sn,Y,p.z+Z*cs-X*sn);return q?{x:q.x-ox,y:q.y-oy,d:q.d}:q;}},R,
  {keskin:true,uclar:[[tepe[0],tepe[1]+95,tepe[2]]],yuzHal:{agiz:[0,0,0,poz==='havada'&&i%3!==1?1:0],olcu:[.62,.66,0]},boya:function(k,m,src){return D.vurusMocap._boya(k,m,src,true);},sirt:function(_,tv){return tv(8,8);},parca:[{ad:'yuz',ag:kafaAg(),im:atlas(i%6,gv,opt.makeCanvas),kemik:ust}]});
 return ok?{c:c,ox:ox,oy:oy,w:w,h:h,ol:ol,tab:{x:b.x,y:b.y},beden:true}:null;}
D.barajBeden={hazir:hazir,uret:uret,_yuzCiz:yuzCiz,_pozlar:pozlar,_coz:coz};
})(typeof globalThis!=='undefined'?globalThis:window);
