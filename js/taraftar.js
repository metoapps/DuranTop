/* Oyuncuya özel tribün (yalnız görüntü): kimin sırasıysa tribün onundur.
 * 1) Seyirci: sık, gölgeli, oyuncunun renklerinde; atkı açar, birlikte alkışlar. 2) Kartonla oyuncunun adı (koreografi).
 * 3) Amblemli bayraklar. 4) Kale arkasında tezahürat yazan ışıklı pano.
 * Seyirciler üçerli öbekler hâlinde küçük resimlere bir kez çizilir; her karede yalnız öbekler yerleştirilir. Bütün yazılar aşağıdaki TAKIM tablosunda. */
(function(root){'use strict';var D=root.DT=root.DT||{};
var TAKIM={
 meto:{ad:'METO',no:10,renk:['#1d1f27','#d92f3e','#f1ece0'],forma:['#23252e','#23252e','#23252e','#c22a38','#c22a38','#ece7db'],atki:['#d92f3e','#15161b'],
  led:['ME-TO!  ME-TO!  ME-TO!','KEMERLER BAĞLANDI, GOLE ALÇALIYORUZ','KAPTAN METO KONUŞUYOR','METO FOREVER'],gol:'GOOOL!  METO İNİŞ YAPTI!',kacti:'TÜRBÜLANS GEÇER, DEVAM METO!'},
 lort:{ad:'LORT',no:28,renk:['#1450bd','#f4f4f0','#f0c04a'],forma:['#1650b8','#1650b8','#1650b8','#1b62d6','#ecebe4','#ecebe4'],atki:['#1450bd','#f4f4f0'],
  led:['LORT!  LORT!  LORT!','28 GİRESUN BURADA','HER ŞEY DAHİL, GOL DE DAHİL','RESEPSİYON, BİR GOL LÜTFEN'],gol:'GOOOL!  LORT KRAL DAİRESİNDE!',kacti:'ODA SERVİSİ GECİKTİ, DEVAM LORT!'},
 fero:{ad:'FERO',no:35,renk:['#ecebe6','#17181c','#e8b52c'],forma:['#e6e4dd','#e6e4dd','#e6e4dd','#f3f1ea','#1c1d22','#1c1d22'],atki:['#17181c','#e8b52c','#cf2a36'],
  led:['FE-RO!  FE-RO!  FE-RO!','BELÇİKA TRİBÜNÜ BURADA','MÜLAKATSIZ İLK 11','ÇIKAR MASAYA KOY FERO BABA'],gol:'GOOOL!  BU GOL İŞE ALINDI!',kacti:'BAŞVURUN ALINDI, DEVAM FERO!'},
 latte:{ad:'LATTE',no:60,renk:['#b81e2f','#f3e3cd','#6b3f26'],forma:['#b41d2d','#b41d2d','#b41d2d','#cf2839','#efe0ca','#1d1c20'],atki:['#b81e2f','#f3e3cd'],
  led:['LAT-TE!  LAT-TE!  LAT-TE!','BERGEN BURADA','BUZ GİBİ VUR LATTE','DUBLE SHOT, TEK GOL'],gol:'GOOOL!  BUZ GİBİ GOL!',kacti:'BUZU ERİMESİN, DEVAM LATTE!'},
 josh:{ad:'JOSH',no:31,renk:['#56248c','#e9bd55','#f5eedc'],forma:['#552489','#552489','#552489','#6a31a6','#e2b64e','#efe8d6'],atki:['#56248c','#e9bd55'],
  led:['JOSH!  JOSH!  JOSH!','YOZGAT BURADA','66 PLAKA GOLE GİDER','ŞŞŞ, BEBEK UYUYOR'],gol:'GOOOL!  BEBEK UYANDI!',kacti:'NİNNİ GİBİ GEÇER, DEVAM JOSH!'}};
var NOTR={ad:'',no:'',renk:['#2b3038','#d8d6cd','#8a9099'],forma:['#2b3038','#d8d6cd','#5b6470','#1c1f25','#7d1d24','#1d3f86'],atki:['#2b3038','#d8d6cd'],led:['DURAN TOP'],gol:'GOOOL!',kacti:'DURAN TOP'};
var GUNLUK=['#1b1d22','#30343b','#4a4f57','#23303f','#5a4a3d','#77797b'],TEN=['#e2b08c','#d39b76','#c48a66','#ecc3a2','#a8714f'],SAC=['#1b1512','#2c2019','#3f2c1e','#14110f','#5b4630','#8c8a86'];
function takim(id){return TAKIM[id]||NOTR;}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function s01(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);}
function rng(s){return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;var z=s^(s>>>15);return(Math.imul(z,0x2c1b3c6d)>>>0)/4294967296;};}
function ton(hex,k){var v=parseInt(hex.slice(1),16);function c(x){return Math.round(clamp(x*k,0,255));}return'rgb('+c(v>>16)+','+c((v>>8)&255)+','+c(v&255)+')';}

/* ---------- karton yazısı: 5x7 harfler ---------- */
var HARF={M:'10001110111010110101100011000110001',E:'11111100001000011110100001000011111',T:'11111001000010000100001000010000100',O:'01110100011000110001100011000101110',L:'10000100001000010000100001000011111',R:'11110100011000111110101001001010001',F:'11111100001000011110100001000010000',A:'01110100011000111111100011000110001',J:'00111000100001000010000101001001100',S:'01111100001000001110000010000111110',H:'10001100011000111111100011000110001'};
function kartonDolu(ad,kol,sat){   // kol: yazının solundan sütun, sat: 0..6
 if(sat<0||sat>6||kol<0)return false;var h=Math.floor(kol/6),k=kol%6;return h<ad.length&&k<5&&!!HARF[ad[h]]&&HARF[ad[h]][sat*5+k]==='1';}

/* ---------- amblemler (özgün) ---------- */
function yildiz(g,x,y,r){g.beginPath();for(var i=0;i<10;i++){var q=i%2?r*.42:r,a=-Math.PI/2+i*Math.PI/5;if(i)g.lineTo(x+q*Math.cos(a),y+q*Math.sin(a));else g.moveTo(x+q*Math.cos(a),y+q*Math.sin(a));}g.closePath();g.fill();}
var SIMGE={   // 100x100 birimlik alanda, ortası 0,0
 meto:function(g,T){g.fillStyle=T.renk[2];   // kanatlar ve uçak
  [-1,1].forEach(function(s){for(var i=0;i<3;i++){g.beginPath();g.moveTo(s*9,-4+i*9);g.quadraticCurveTo(s*(30-i*4),-14+i*9,s*(47-i*9),-13+i*10);g.quadraticCurveTo(s*(34-i*5),2+i*9,s*9,4+i*9);g.closePath();g.fill();}});
  g.fillStyle=T.renk[1];g.beginPath();g.moveTo(0,-34);g.quadraticCurveTo(6,-28,5,-12);g.lineTo(22,6);g.lineTo(22,12);g.lineTo(5,4);g.lineTo(4,20);g.lineTo(11,27);g.lineTo(11,31);g.lineTo(0,27);g.lineTo(-11,31);g.lineTo(-11,27);g.lineTo(-4,20);g.lineTo(-5,4);g.lineTo(-22,12);g.lineTo(-22,6);g.lineTo(-5,-12);g.quadraticCurveTo(-6,-28,0,-34);g.closePath();g.lineWidth=5;g.strokeStyle=T.renk[0];g.stroke();g.fill();},
 lort:function(g,T){g.fillStyle=T.renk[2];g.beginPath();g.arc(0,12,29,Math.PI,0);g.closePath();g.fill();g.fillRect(-35,15,70,8);g.fillRect(-4,-25,8,10);g.beginPath();g.arc(0,-25,6,0,7);g.fill();   // resepsiyon zili ve beş yıldız
  g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(-12,0,4,9,.6,0,7);g.fill();g.fillStyle=T.renk[1];for(var i=-2;i<=2;i++)yildiz(g,i*14,-37+Math.abs(i)*5,6);},
 fero:function(g,T){g.fillStyle=T.renk[1];g.strokeStyle=T.renk[1];g.lineWidth=6;g.strokeRect(-12,-32,24,14);g.beginPath();g.rect(-36,-20,72,44);g.fill();   // iş çantası, Belçika şeridi, onay
  [['#e8b52c',-12],['#cf2a36',12]].forEach(function(b){g.fillStyle=b[0];g.fillRect(b[1]-12+(b[1]<0?0:0),-20,24,44);});g.fillStyle=T.renk[1];g.fillRect(-36,-20,12,44);
  g.strokeStyle='#fff';g.lineWidth=8;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-16,2);g.lineTo(-3,14);g.lineTo(20,-12);g.stroke();},
 latte:function(g,T){g.strokeStyle='#3c9a5a';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(3,-14);g.lineTo(12,-42);g.stroke();   // buzlu latte
  g.fillStyle='#fff8ea';g.beginPath();g.moveTo(-23,-20);g.lineTo(23,-20);g.lineTo(16,32);g.lineTo(-16,32);g.closePath();g.fill();
  g.fillStyle='#8a5633';g.beginPath();g.moveTo(-20.4,0);g.quadraticCurveTo(0,8,20.4,0);g.lineTo(15,30);g.lineTo(-15,30);g.closePath();g.fill();g.fillStyle='#d9b083';g.beginPath();g.moveTo(-21.8,-10);g.lineTo(21.8,-10);g.lineTo(20.2,2);g.quadraticCurveTo(0,10,-20.2,2);g.closePath();g.fill();
  g.fillStyle='rgba(235,248,255,.9)';[[-9,-9,.3],[7,-7,-.2],[-2,2,.6]].forEach(function(b){g.save();g.translate(b[0],b[1]);g.rotate(b[2]);g.fillRect(-5,-5,10,10);g.restore();});g.fillStyle='#fff8ea';g.fillRect(-27,-25,54,7);},
 josh:function(g,T){g.fillStyle=T.renk[2];g.beginPath();g.moveTo(-14,-14);g.lineTo(14,-14);g.quadraticCurveTo(19,8,14,34);g.lineTo(-14,34);g.quadraticCurveTo(-19,8,-14,-14);g.fill();   // biberon ve kalp
  g.fillStyle=T.renk[1];g.fillRect(-17,-22,34,9);g.beginPath();g.moveTo(-9,-22);g.quadraticCurveTo(-7,-32,-4,-34);g.quadraticCurveTo(0,-46,4,-34);g.quadraticCurveTo(7,-32,9,-22);g.fill();
  g.fillStyle='#cf3550';g.beginPath();g.moveTo(0,22);g.bezierCurveTo(-20,8,-10,-8,0,3);g.bezierCurveTo(10,-8,20,8,0,22);g.fill();}};
function amblem(g,id,x,y,r){var T=takim(id);if(!SIMGE[id])return;var koyu=id==='fero'?T.renk[0]:T.renk[0];
 g.save();g.translate(x,y);g.scale(r/50,r/50);
 function kalkan(k){g.beginPath();g.moveTo(-42*k,-46*k);g.quadraticCurveTo(0,-56*k,42*k,-46*k);g.lineTo(42*k,6*k);g.quadraticCurveTo(38*k,38*k,0,56*k);g.quadraticCurveTo(-38*k,38*k,-42*k,6*k);g.closePath();}
 kalkan(1.12);g.fillStyle=T.renk[1];g.fill();kalkan(1.01);g.fillStyle=id==='fero'?'#cfa02a':T.renk[2];g.fill();kalkan(.94);g.fillStyle=koyu;g.fill();
 g.save();g.translate(0,-1);g.scale(.84,.84);SIMGE[id](g,T);g.restore();g.restore();}

/* ---------- bayraklar ---------- */
var dokuCache={};
function kumas(g,w,h){var a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'rgba(255,255,255,.10)');a.addColorStop(1,'rgba(0,0,0,.16)');g.fillStyle=a;g.fillRect(0,0,w,h);}
function yaziSig(g,m,gen,boy){g.font='900 '+boy+'px Arial, sans-serif';while(g.measureText(m).width>gen&&boy>6){boy--;g.font='900 '+boy+'px Arial, sans-serif';}return boy;}
/* 0 amblem, 1 kalın çizgili amblem, 2 ad + numara, 3 oyuncunun memleketi/teması */
function bayrakDoku(id,i,mk){var tur=i%4,k=id+tur;if(dokuCache[k])return dokuCache[k];var w=192,h=120,c=mk(w,h),g=c.getContext('2d'),T=takim(id),R=T.renk;
 g.textAlign='center';g.textBaseline='middle';
 if(tur===0){g.fillStyle=R[0];g.fillRect(0,0,w,h);g.fillStyle=R[1];g.fillRect(0,0,w,9);g.fillRect(0,h-9,w,9);amblem(g,id,w/2,h/2,40);}
 else if(tur===1){for(var s=0;s<6;s++){g.fillStyle=R[s%2];g.fillRect(s*w/6,0,w/6+1,h);}g.fillStyle=R[0];g.beginPath();g.arc(w/2,h/2,48,0,7);g.fill();amblem(g,id,w/2,h/2,33);}
 else if(tur===2){g.fillStyle=R[1];g.fillRect(0,0,w,h);g.fillStyle=R[0];g.fillRect(0,h*.62,w,h*.38);g.fillStyle=R[0];var b=yaziSig(g,T.ad,w-20,64);g.fillText(T.ad,w/2,h*.33);g.fillStyle=id==='fero'?R[1]:(id==='lort'?R[1]:R[1]);b=yaziSig(g,'★ '+T.no+' ★',w-30,38);g.fillText('★ '+T.no+' ★',w/2,h*.82);}
 else if(id==='fero'){['#17181c','#f0c22e','#d02a38'].forEach(function(q,n){g.fillStyle=q;g.fillRect(n*w/3,0,w/3+1,h);});}   // Belçika
 else{g.fillStyle=R[0];g.fillRect(0,0,w,h);g.fillStyle=R[1];g.beginPath();g.moveTo(0,h*.30);g.lineTo(w,h*.08);g.lineTo(w,h*.70);g.lineTo(0,h*.92);g.closePath();g.fill();
  var m={meto:'KABİN EKİBİ',lort:'GİRESUN 28',latte:'BERGEN',josh:'YOZGAT 66'}[id]||'';g.fillStyle=R[0];g.save();g.translate(w/2,h/2);g.rotate(-.137);yaziSig(g,m,w-24,48);g.fillText(m,0,0);g.restore();}
 kumas(g,w,h);dokuCache[k]=c;return c;}

/* Dalgalanan bayrak: dar dilimler eğilerek (kaydırılarak) çizilir; yazı ve amblem her yönde düz okunur. */
function bez(g,doku,x,y,yon,fw,fh,egik,t,faz,ruz,durgun){var n=12,w=doku.width/n;
 function dal(u){return durgun?fh*.06*Math.sin(u*6):(Math.sin(t*6.2-u*5.2+faz)*.13+Math.sin(t*3.1-u*3+faz)*.06)*fh*Math.pow(u,.8)*(1+Math.min(1,ruz/6)*.7);}
 function fx(u){return x+yon*fw*(u-.035*Math.sin(u*6.28));}
 for(var k=0;k<n;k++){var u0=k/n,u1=(k+1)/n,a=fx(u0),b=fx(u1),ya=y+dal(u0)+egik*fw*u0,yb=y+dal(u1)+egik*fw*u1;if(yon<0){var q=a;a=b;b=q;q=ya;ya=yb;yb=q;}
  var sx=(yon>0?k:n-1-k)*w,m=(yb-ya)/(b-a);g.save();g.transform(1,m,0,1,a,ya);g.drawImage(doku,sx,0,w,doku.height,0,0,b-a+.5,fh);
  var is=clamp(m*yon*.75+.04,-.30,.34);g.fillStyle=is>0?'rgba(0,0,0,'+is.toFixed(3)+')':'rgba(255,255,255,'+(-is*.5).toFixed(3)+')';g.fillRect(0,0,b-a+.5,fh);g.restore();}}
/* o: {W,ust,alt,id,t,ruzgar,kalite,durgun,mk,engel:{x0,x1,alt}} — engel: asılı pankart; bayraklar onu kapatmaz */
function bayraklar(g,o){var hb=o.alt-o.ust;if(!(hb>20)||!SIMGE[o.id])return;var Q=o.kalite||0,n=Q>=2?2:Q>=1?3:Math.max(4,Math.min(10,Math.round(o.W/86))),r=rng(97+Math.round(o.W)),L=[],rz=o.ruzgar||[0,0],yon=rz[0]<-1.2?-1:1,rh=Math.hypot(rz[0],rz[1]||0),E=o.engel;
 for(var i=0;i<n;i++){var x=(i+(yon>0?.06:.70)+r()*.20)/n*o.W,d=r(),alt=E&&x>E.x0-20&&x<E.x1+20,ol=.86+.24*d,yb=alt?o.ust+hb*(.90+.05*d):o.ust+hb*(.62+.30*d),dr=hb*.44*ol;
  if(alt)dr=Math.min(dr,Math.max(hb*.22,yb-E.alt-3));L.push({i:i,x:x,yb:yb,dr:dr,ol:ol,faz:r()*6.28,yon:yon});}
 L.sort(function(a,b){return a.yb-b.yb;});L.forEach(function(f){var a=(o.durgun?0:Math.sin(o.t*1.5+f.faz)*.20+Math.sin(o.t*2.9+f.faz*2)*.05)+clamp(rz[0]*.05,-.25,.25),tx=f.x+Math.sin(a)*f.dr,ty=f.yb-Math.cos(a)*f.dr,s=f.ol;
  g.save();g.lineCap='round';g.strokeStyle='#cfd2cc';g.lineWidth=Math.max(1,1.3*s);g.beginPath();g.moveTo(f.x,f.yb);g.lineTo(tx,ty);g.stroke();
  g.strokeStyle='#d2a27e';g.lineWidth=1.9*s;g.beginPath();g.moveTo(f.x-4*s,f.yb+6*s);g.lineTo(f.x+Math.sin(a)*3,f.yb-1);g.moveTo(f.x+4*s,f.yb+6*s);g.lineTo(f.x+Math.sin(a)*8,f.yb-6*s);g.stroke();
  var fh=Math.min(f.dr*.74,hb*.31),fw=Math.min(fh*1.6,o.W/n*.86);bez(g,bayrakDoku(o.id,f.i,o.mk),tx,ty,f.yon,fw,fh,-Math.sin(a)*f.yon*.18+.03,o.t,f.faz,rh,o.durgun);g.restore();});}

/* ---------- seyirci öbekleri ---------- */
/* kare: 0 dinlenen/alkışlayan, 1 kollar ve atkılar havada, 2 "yuh" */
function kisiCiz(g,k,x,y,s,kare,T){
 var kol=1.75*s,ome=3.0*s;g.lineCap='round';g.lineJoin='round';
 // gövde
 var f=ton(k.forma,k.isik);g.fillStyle=f;g.beginPath();g.moveTo(x-ome,y+12*s);g.lineTo(x-ome*1.02,y+4.4*s);g.quadraticCurveTo(x-ome*.95,y+2.5*s,x-1.1*s,y+2.1*s);g.lineTo(x+1.1*s,y+2.1*s);g.quadraticCurveTo(x+ome*.95,y+2.5*s,x+ome*1.02,y+4.4*s);g.lineTo(x+ome,y+12*s);g.closePath();g.fill();
 g.fillStyle='rgba(0,0,0,.20)';g.fillRect(x+ome*.35,y+3.2*s,ome*.65,9*s);
 var ten=ton(k.ten,k.isik*.98),kc=ton(k.forma,k.isik*.84);
 function kolc(ax,ay,bx,by,cx,cy){g.strokeStyle=kc;g.lineWidth=kol;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();g.strokeStyle=ten;g.lineWidth=kol*.72;g.beginPath();g.moveTo(bx,by);g.lineTo(cx,cy);g.stroke();g.fillStyle=ten;g.beginPath();g.arc(cx,cy,.95*s,0,7);g.fill();}
 var L=x-ome*.92,Rr=x+ome*.92,o=y+3.9*s;
 if(kare===0){if(k.alkis){kolc(L,o,L-.3*s,y+7*s,x-.5*s,y+5.6*s);kolc(Rr,o,Rr+.3*s,y+7*s,x+.5*s,y+5.6*s);}else{kolc(L,o,L-.7*s,y+7.6*s,L-.2*s,y+10*s);kolc(Rr,o,Rr+.7*s,y+7.6*s,Rr+.2*s,y+10*s);}}
 else if(kare===2){kolc(L,o,L-1.7*s,y+6.6*s,L-2.4*s,y+4.6*s);kolc(Rr,o,Rr+1.7*s,y+6.6*s,Rr+2.4*s,y+4.6*s);}
 // boyun, baş, saç
 g.fillStyle=ton(k.ten,k.isik*.78);g.fillRect(x-.8*s,y+1.1*s,1.6*s,1.7*s);
 if(k.atki){g.fillStyle=T.atki[0];g.fillRect(x-1.7*s,y+2.0*s,3.4*s,1.25*s);g.fillStyle=T.atki[1];g.fillRect(x+.4*s,y+2.6*s,1.1*s,3.4*s);}
 g.fillStyle=ten;g.beginPath();g.ellipse(x,y,1.62*s,2.0*s,0,0,7);g.fill();
 g.fillStyle=k.sapka?T.renk[1]:ton(k.sac,k.isik);g.beginPath();g.ellipse(x,y-.55*s,1.72*s,1.62*s,0,Math.PI*.98,Math.PI*2.02);g.closePath();g.fill();
 if(kare===1||kare===2){g.fillStyle='rgba(70,18,16,.85)';g.beginPath();g.ellipse(x,y+.95*s,.55*s,.5*s,0,0,7);g.fill();}   // bağıran ağız
 if(kare===1){var el=y-(4.2+k.boy*1.3)*s;kolc(L,o,L-1.2*s,y-.2*s,x-(k.acar?3.6:2.4)*s,el);kolc(Rr,o,Rr+1.2*s,y-.2*s,x+(k.acar?3.6:2.4)*s,el+k.boy*.6*s);
  if(k.acar){var n=T.atki.length*2;for(var q=0;q<n;q++){g.fillStyle=T.atki[q%T.atki.length];g.fillRect(x-4.3*s+q*8.6*s/n,el-1.1*s,8.6*s/n+.2,2.5*s);}}}   // atkı iki elle açılır
}
var OBEK=3,ARA=6.9,tribunler={},sira=0;
function kur(id,o){   // o: {W,dpr,satir:[{sy,sc}],mk}
 var T=takim(id),r=rng(4711+(id||'x').charCodeAt(0)*31),S=o.satir.length,bol=S?Math.max(1,Math.ceil(9/S)):1,genis=o.W>560,alan=genis?o.W:o.W-186,orta=genis?o.W/2:alan/2+4,sut=Math.min(genis?11:9.6,alan/Math.max(1,T.ad.length*6));   // dar ekranda yazı, sağdaki rüzgâr kutusunun soluna sığar; az sıralı (yatay) ekranda her sıra iki üç karton katı tutar
 return{id:id,T:T,W:o.W,sut:sut,bas:orta-(T.ad.length*6-1)*sut/2-Math.ceil(o.W/sut)*sut,ilkKol:Math.ceil(o.W/sut),bol:bol,ilkSat:Math.max(0,S*bol-9),mk:o.mk,dpr:o.dpr,satir:o.satir.map(function(q,i){var s=q.sc*1.12,cw=OBEK*ARA*s,n=Math.ceil((o.W+cw*2)/cw),pay=4.2*s,ust=9*s,obek=[];
  for(var j=0;j<n;j++){var kis=[];for(var k=0;k<OBEK;k++){var x=(k+.5)*ARA*s+(r()-.5)*1.9*s,ev=r();
    kis.push({x:x,y:(r()-.5)*2.4*s,forma:ev<.80?T.forma[Math.floor(r()*T.forma.length)]:GUNLUK[Math.floor(r()*GUNLUK.length)],ten:TEN[Math.floor(r()*TEN.length)],sac:SAC[Math.floor(r()*SAC.length)],isik:.82+r()*.26,alkis:r()<.55,atki:r()<.30,acar:r()<.24,sapka:r()<.09,boy:r()});}obek.push(kis);}
  return{sy:q.sy,s:s,cw:cw,n:n,pay:pay,ust:ust,h:ust+13*s,gen:cw+2*pay,kay:-cw+(i%2)*ARA*s*.5,obek:obek,uzak:S>1?1-i/(S-1):0,kare:[]};})};}
/* Karton sırası: bütün sıralarda aynı sütunlar, harfler düzgün okunur. Eller kartonun altından görünür. */
function kartonCiz(tr,q,i){var d=tr.dpr,W=tr.W,h=12*q.s,c=tr.mk(Math.ceil((W+2*tr.sut)*d),Math.ceil(h*d)),g=c.getContext('2d'),T=tr.T,r=rng(77+i*13),n=0;g.scale(d,d);
 var x0=((tr.bas%tr.sut)+tr.sut)%tr.sut,k0=-Math.round((tr.bas+tr.ilkKol*tr.sut-x0)/tr.sut)-1;x0-=tr.sut;q.kx=x0;g.translate(tr.sut,0);   // k0: şeritteki ilk sütunun yazıya göre numarası
 for(var x=x0;x<W+2*tr.sut;x+=tr.sut,n++){var y=.5*q.s+r()*.8*q.s,tam=8.6*q.s,kh=tam/tr.bol,ten=ton(TEN[Math.floor(r()*TEN.length)],.8);
  g.fillStyle=ten;g.fillRect(x+tr.sut*.14,y+tam-.6*q.s,1.4*q.s,2.2*q.s);g.fillRect(x+tr.sut*.66,y+tam-.6*q.s,1.4*q.s,2.2*q.s);
  for(var b=0;b<tr.bol;b++){var dolu=kartonDolu(T.ad,n+k0,i*tr.bol+b-tr.ilkSat),yy=y+b*kh;g.fillStyle=ton(dolu?T.renk[1]:T.renk[0],.90+r()*.18-.16*q.uzak);g.fillRect(x+.25,yy,tr.sut-.5,kh);g.fillStyle='rgba(255,255,255,.10)';g.fillRect(x+.25,yy,tr.sut-.5,kh*.18);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(x+.25,yy+kh*.84,tr.sut-.5,kh*.16);}}
 q.karton=c;q.kh=h;return c;}
function seritCiz(tr,q,kare){var d=tr.dpr,c=tr.mk(Math.ceil(q.n*q.gen*d),Math.ceil(q.h*d)),g=c.getContext('2d'),T=tr.T;g.scale(d,d);
 q.obek.forEach(function(kis,j){var x0=j*q.gen;kis.forEach(function(k){kisiCiz(g,k,x0+q.pay+k.x,q.ust+k.y,q.s,kare,T);});});
 // ön sıranın gölgesi (alta doğru) ve uzaklık karartması
 g.globalCompositeOperation='source-atop';var a=g.createLinearGradient(0,q.ust+2*q.s,0,q.h);a.addColorStop(0,'rgba(6,8,12,0)');a.addColorStop(1,'rgba(6,8,12,.72)');g.fillStyle=a;g.fillRect(0,0,q.n*q.gen,q.h);
 g.fillStyle='rgba(10,14,22,'+(.10+.34*q.uzak).toFixed(3)+')';g.fillRect(0,0,q.n*q.gen,q.h);
 q.kare[kare]=c;return c;}

/* ---------- zamanlama ---------- */
var an={anahtar:'',t0:0};
var KORO=[1.0,5.0,17];   // sahne açılınca karton: başlar, biter, tekrar aralığı (sn)
function koreo(ts,o){   // 0..1 karton açıklığı, dalga için ilerleme: {on, dalga, son}
 if(o.alay>=0){if(o.tur!=='gol'||o.alay<5.3)return null;var u=o.alay-5.3;return u<6?{gir:u/.9,cik:(u-5.1)/.9}:null;}
 if(o.heyecan>.01)return null;var v=ts%KORO[2];return v>KORO[0]&&v<KORO[1]+.9?{gir:(v-KORO[0])/.9,cik:(v-KORO[1])/.9}:null;}
function hazirla(o,t){
 var ky=[o.W,o.dpr,o.alt,o.satir.length,o.id||''].join('|'),tr=tribunler[ky];
 if(!tr){var ad=Object.keys(tribunler);if(ad.length>=2)delete tribunler[ad.sort(function(a,b){return tribunler[a].son-tribunler[b].son;})[0]];tr=tribunler[ky]=kur(o.id,o);}
 tr.son=++sira;var ak=ky+'|'+o.sahne;if(an.anahtar!==ak){an.anahtar=ak;an.t0=t;}return tr;}
/* o: {W,dpr,alt,satir,id,sahne,t,heyecan,alay,tur,kalite,durgun,mk} */
function ciz(g,o){
 var t=o.durgun?0:o.t,h=o.durgun?0:o.heyecan||0,alay=o.durgun?-1:o.alay,tr=hazirla(o,t),ts=t-an.t0,Q=o.kalite||0,butce=o.durgun?99:7;
 var K=o.durgun||Q>=2?null:koreo(ts,{alay:alay,tur:o.tur,heyecan:h}),yuh=alay>=0&&alay<3.4&&o.tur!=='gol'?Math.min(1,alay/.25)*(alay>2.8?(3.4-alay)/.6:1):0;
 function al(q,k){var c=q.kare[k];if(c)return c;if(butce>0||!q.kare[0]){butce--;return seritCiz(tr,q,k);}return q.kare[0];}   // eksik resimler karelere bölünerek hazırlanır: takılma olmaz
 var v=ts%9,tempo=v>5.2&&!K&&h<.9?s01(5.2,5.7,v)*(1-s01(8.4,8.9,v)):0,vurus=Math.abs(Math.sin(t*Math.PI*1.9)),onde=(t%11)<3?(t%11)/3*(o.W+260)-130:-1e9;   // birlikte alkış ve Meksika dalgası
 g.save();g.beginPath();g.rect(0,30,o.W,Math.max(0,o.alt-30));g.clip();
 tr.satir.forEach(function(q,i){var A=al(q,0);
  for(var j=0;j<q.n;j++){var x=q.kay+j*q.cw,m=x+q.cw/2,u=clamp(m/o.W,0,1),ph=((i*7+j*13)%19)/19*6.283,k=0,bob=0,dx=0;
   if(!o.durgun&&Q<2){
    bob=Math.sin(t*(2.1+(j%3)*.35)+ph)*.35*q.s;dx=Math.sin(t*1.1+ph*2)*.45*q.s;if(Math.sin(t*.8+ph*3)>.80)k=1;
    if(tempo>.05){bob-=vurus*1.7*q.s*tempo;if(tempo>.5)k=(j+i)%5<3?1:0;}
    var dal=Math.exp(-Math.pow((m+i*5-onde)/46,2));if(dal>.35&&!yuh)k=1;bob-=dal*3.2*q.s;
    if(h>.5){k=(Math.sin(t*2.6+ph)>-.75)?1:0;bob-=h*3.2*q.s*Math.abs(Math.sin(t*5.0+ph*.5));}
    if(yuh>.05){k=2;bob=Math.sin(alay*15+ph)*1.1*q.s*yuh;dx+=Math.sin(alay*9+ph*3)*.7*q.s*yuh;}
   }
   if(K&&K.gir>u*.75&&K.cik<u*.75+.3){k=0;bob=0;}   // karton tutarken kollar ve atkılar kartonların önüne taşmaz
   var c=k?al(q,k):A,d=tr.dpr;g.drawImage(c,Math.floor(j*q.gen*d),0,Math.min(c.width-Math.floor(j*q.gen*d),Math.ceil(q.gen*d)),c.height,x-q.pay+dx,q.sy-q.ust+bob,q.gen,q.h);}
  if(K&&(q.karton||butce-->0)){var kc=q.karton||kartonCiz(tr,q,i),n=0,dd=tr.dpr;   // kartonlar soldan sağa dalga hâlinde kalkar ve iner
   for(var kx=q.kx;kx<o.W;kx+=tr.sut,n++){var uu=clamp(kx/o.W,0,1)*.75+.25*((i*5+n*3)%7)/7,ac=s01(uu,uu+.22,K.gir)*(1-s01(uu,uu+.22,K.cik));if(ac<.03)continue;
    var px=Math.round(kx*dd),kp=Math.round(tr.sut*dd),sx=px+kp,sw=Math.min(kc.width-sx,Math.round((kx+tr.sut)*dd)-px),kh=q.kh*ac;if(sw<1||sx<0)continue;g.drawImage(kc,sx,0,sw,kc.height,px/dd,q.sy-5.2*q.s+(q.kh-kh)+Math.sin(t*2.2+n*.35)*.35*q.s,sw/dd,kh);}}
 });
 g.restore();
 // kartonlar açıkken pankart ve bayraklar iner
 return{iner:K?s01(0,.5,K.gir)*(1-s01(.45,1,K.cik)):0,ts:ts};}

/* ---------- ışıklı pano (tezahürat) ---------- */
var panoCache={};
function pano(g,o){   // o: {W,alt,id,t,ts,alay,tur,mk,dpr,durgun}
 var T=takim(o.id),h=clamp(o.W*.031,11,17),y=o.alt-h,m,renk=T.renk[1],zemin='#07080b';
 if(o.alay>=0&&o.alay<9&&!o.durgun){m=o.tur==='gol'?T.gol:T.kacti;}else m=T.led[o.durgun?0:Math.floor(o.ts/6.5)%T.led.length];
 var soz=!o.durgun&&D.tezahurat&&D.tezahurat.koroSoz?D.tezahurat.koroSoz():'';if(soz)m=soz;   // tezahürat çalarken sözleri
 var ky=(o.id||'')+m+'|'+h+'|'+o.dpr,c=panoCache[ky];
 if(!c){var d=o.dpr,b=o.mk(8,8).getContext('2d');b.font='900 '+(h*.72)+'px Arial, sans-serif';var gm=b.measureText(m).width,gen=gm+h*4.2;c=o.mk(Math.ceil(gen*d),Math.ceil(h*d));var q=c.getContext('2d');q.scale(d,d);
  q.font='900 '+(h*.72)+'px Arial, sans-serif';q.textBaseline='middle';q.fillStyle=renk==='#17181c'?'#ffd34a':renk==='#d92f3e'?'#ff5a62':renk;q.fillText(m,h*3.4,h*.54);if(SIMGE[o.id])amblem(q,o.id,h*1.7,h*.5,h*.40);
  if(Object.keys(panoCache).length>16)panoCache={};c.gen=gen;panoCache[ky]=c;panoCache[ky].gen=gen;}
 g.save();g.beginPath();g.rect(0,y,o.W,h);g.clip();g.fillStyle=zemin;g.fillRect(0,y,o.W,h);
 var kay=o.durgun?0:(o.t*34)%c.gen,parlak=o.tur==='gol'&&o.alay>=0&&o.alay<2.4&&!o.durgun&&Math.sin(o.alay*18)>0;
 if(parlak){g.fillStyle=T.renk[1];g.globalAlpha=.35;g.fillRect(0,y,o.W,h);g.globalAlpha=1;}
 if(soz)g.drawImage(c,(o.W-c.gen)/2-h*.6,y,c.gen,h);   // söz ortada durur, okunur
 else for(var x=-kay;x<o.W;x+=c.gen)g.drawImage(c,x,y,c.gen,h);
 g.fillStyle='rgba(0,0,0,.20)';for(var s=y+1;s<y+h;s+=2)g.fillRect(0,s,o.W,.6);   // ışık satırları
 g.fillStyle='rgba(255,255,255,.30)';g.fillRect(0,y,o.W,1);g.restore();}
D.taraftar={ciz:ciz,bayraklar:bayraklar,pano:pano,bayrakDoku:bayrakDoku,amblem:amblem,TAKIM:TAKIM,_kartonDolu:kartonDolu,_koreo:koreo,_kur:kur,_sifirla:function(){tribunler={};dokuCache={};panoCache={};an={anahtar:'',t0:0};}};
})(typeof globalThis!=='undefined'?globalThis:window);
