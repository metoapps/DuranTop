/* SONUÇ EKRANI (yalnız görsel): gol sevinci ve kaçırma tepkisi, sahadaki gerçekçi 3B bedenle ve oyuncunun kendi yüzüyle (assets/yuz, hafif büyük kafa).
 * Kişisel sevinç (imza): Latte bardağı kaldırır, Lort selam verir, Josh bebeğini sallar, Fero pazu gösterir, Meto kartal olur. Ortaklar: zıplayıp yumruk, uçan tekme (Mixamo paketi), alkış; breakdance yalnız Meto'da.
 * Yüz ya da beden paketi hazır değilse eski resimler çizilir. */
(function(root){'use strict';var D=root.DT,SURUM='20261222d',yuzler={};
var KAFA={meto:[.738,.770],lort:[.707,.708],fero:[.766,.788],latte:[.739,.740],josh:[.721,.735]};   // kesilen kafanın en/boy oranı: [mutlu, üzgün]
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}function s01(a,b,t){t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t);}function mix(a,b,u){return a+(b-a)*u;}function mixV(a,b,u){return[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)];}
function yukle(id){['mutlu','uzgun'].forEach(function(m){var k=id+'-'+m;if(yuzler[k]||!root.Image)return;var im=new root.Image();yuzler[k]={im:im,ok:false};im.onload=function(){yuzler[k].ok=true;};im.src='assets/yuz/'+k+'.webp?v='+SURUM;});}
/* ---------- kafa ağı: ön yüz (kabartma) + ense; ikisi de Head kemiğine bağlı ---------- */
var NX=22,NY=28,BOY=112,CENE=388,MZ=8;
function kafaAg(oran){
 var V=[],I=[],iy,ix,yuz,yk=BOY*oran/2,W=BOY*320/308*256/320,H=BOY*320/308,alt=CENE-H*6/320;
 for(yuz=0;yuz<2;yuz++){var b=V.length/15;for(iy=0;iy<=NY;iy++)for(ix=0;ix<=NX;ix++){
  var u=ix/NX,v=iy/NY,x=(u-.5)*W,y=alt+(1-v)*H,rx=x/yk,ry=(y-(CENE+BOY*.52))/(BOY*.50),r=Math.sqrt(rx*rx+ry*ry),d=Math.sqrt(Math.max(0,1-Math.min(1,r*r))),z;
  if(yuz===0){z=25*Math.pow(d,.70);var nx=x/4.2,ny=(y-(CENE+BOY*.36))/6.5;z+=4.2*Math.exp(-nx*nx-ny*ny)+1.2*Math.exp(-Math.pow((y-CENE-BOY*.06)/6,2)-Math.pow(x/11,2));}else z=-33*Math.pow(d,.55);
  var n=[rx*.55,ry*.30,(yuz?-1:1)*Math.max(.35,d)],l=Math.hypot(n[0],n[1],n[2]);
  V.push(x,y,MZ+z,n[0]/l,n[1]/l,n[2]/l,u*.5+(yuz?.5:0),v,1,1,1,0,0,0,0);}
  for(iy=0;iy<NY;iy++)for(ix=0;ix<NX;ix++){var a=b+iy*(NX+1)+ix,c=a+NX+1;I.push(a,c,a+1,a+1,c,c+1);}}
 return{v:new Float32Array(V),i:new Uint16Array(I)};}
/* ---------- beden duruşları ----------
 * Kişiye göre: x+ = kendi sağı, y yukarı, f+ = öne (izleyiciye). Kollar boyundan ölçülür (metre). */
var B=null;function q(){return B||(B=D.kaleciBeden._m);}
function durus(p){   // p: c çömelme, lift sıçrama, one öne eğim, yan yana yatma, don dönüş, sag/sol el, dSag/dSol dirsek, ayak:[sol,sağ] {x,y,f}, bas:[öne,yana,dönüş], x kayma
 var M=q(),K=D.kaleciBeden._k(),c=p.c||0,lift=p.lift||0,N=K.boyun[1]-.025-c+lift,bx=p.x||0,ey=p.one||0,yn=p.yan||0;
 function dunya(v){return[v[0],v[1],-v[2]];}   // öne = −z; çizimde beden izleyiciye çevrilir
 var Qg=M.qm(M.qx([0,0,1],-yn),M.qm(M.qx([1,0,0],-ey),M.qm(M.qx([0,1,0],p.don||0),M.YUZ))),Qk=M.qm(M.qx([0,0,1],yn*.35),M.qm(M.qx([1,0,0],-ey*.35),M.qm(M.qx([0,1,0],(p.don||0)*.35),M.YUZ)));
 var egB=Math.sin(ey)*.42,boy=[bx+Math.sin(yn)*.45,N-(1-Math.cos(ey))*.45-(1-Math.cos(yn))*.4,egB],a=p.ayak||[{},{}],b=p.bas||[0,0,0];
 function el(v){return dunya([boy[0]+v[0],boy[1]+v[1],boy[2]+v[2]]);}
 return{B:dunya(boy),Qg:Qg,Qk:Qk,el:[el(p.sol),el(p.sag)],dirsek:[dunya(p.dSol||[-.5,-.8,-.4]),dunya(p.dSag||[.5,-.8,-.4])],
  ayak:[0,1].map(function(i){var g=a[i]||{};return dunya([(g.x===undefined?(i?1:-1)*.17:g.x)+(p.x0||0),K.bilek+(g.y||0)+lift,g.f||0]);}),
  diz:[dunya([-.18,.1,1]),dunya([.18,.1,1])],taban:[(a[0]&&a[0].y>.04||lift>.03)?.35:1,(a[1]&&a[1].y>.04||lift>.03)?.35:1],bak:0,
  basQ:M.qm(M.qx([0,0,1],-b[1]),M.qm(M.qx([1,0,0],-b[0]),M.qm(M.qx([0,1,0],b[2]),M.YUZ)))};}
var RAHAT={sol:[-.27,-.50,.10],sag:[.27,-.50,.10]};
function kar(a,b,u){var o={};['sol','sag','dSol','dSag'].forEach(function(k){var x=a[k]||(k==='dSol'?[-.5,-.8,-.4]:k==='dSag'?[.5,-.8,-.4]:RAHAT[k]),y=b[k]||(k==='dSol'?[-.5,-.8,-.4]:k==='dSag'?[.5,-.8,-.4]:RAHAT[k]);o[k]=mixV(x,y,u);});
 ['c','lift','one','yan','don','x'].forEach(function(k){o[k]=mix(a[k]||0,b[k]||0,u);});o.bas=mixV(a.bas||[0,0,0],b.bas||[0,0,0],u);
 o.ayak=[0,1].map(function(i){var p=a.ayak&&a.ayak[i]||{},r=b.ayak&&b.ayak[i]||{},v=(i?1:-1)*.17;return{x:mix(p.x===undefined?v:p.x,r.x===undefined?v:r.x,u),y:mix(p.y||0,r.y||0,u),f:mix(p.f||0,r.f||0,u)};});return o;}
function sallan(t){return{sol:[-.27,-.50+.008*Math.sin(t*2.2),.10],sag:[.27,-.50+.008*Math.sin(t*2.2),.10],c:.010+.006*Math.sin(t*2.2),yan:.02*Math.sin(t*1.1),bas:[0,.02*Math.sin(t*1.1),.06*Math.sin(t*.7)]};}
// Zıplama: çömel → uç → yumuşak iniş. t: saniye, s: başlangıç, h: yükseklik
function zip(t,s,h){var uc=2*Math.sqrt(2*h/9.81),k=t-s,o={lift:0,c:0,u:0};if(k<0){o.c=.17*s01(-.24,-.05,k)*(1-s01(-.05,0,k));}else if(k<uc){o.lift=4.905*k*(uc-k);o.u=Math.sin(Math.PI*k/uc);}else o.c=.15*s01(uc,uc+.07,k)*(1-s01(uc+.09,uc+.34,k));return o;}
var IMZA={
 latte:function(t){var g=s01(.1,.6,t),yu=s01(.8,1.35,t)*(1-s01(2.2,2.6,t)),kal=s01(2.6,3.1,t)*(1-s01(4.7,5.3,t)),z=zip(t,3.35,.07),z2=zip(t,3.95,.07);
  var el=mixV([.24,-.27,.34],[.125,.095,.25],yu);el=mixV(el,[.36,.40,.18],kal);
  return{sag:mixV(RAHAT.sag,el,g),dSag:mixV([.7,-.8,0],[1,-.35,.1],Math.max(yu,kal)),sol:mixV(RAHAT.sol,[-.23,-.49,.06],g),dSol:[-1,-.1,-.5],one:-.07*yu,bas:[-.20*yu+.05*kal,-.07*kal,0],lift:z.lift+z2.lift,c:z.c+z2.c+.012,yan:.05*kal*Math.sin(t*5),esya:'bardak',egim:.85*yu};},
 lort:function(t){var sel=s01(.15,.55,t)*(1-s01(1.9,2.3,t)),kalp=s01(2.1,2.6,t)*(1-s01(5,5.5,t)),ac=s01(2.8,3.4,t)*(1-s01(4.8,5.4,t)),dal=.05*Math.sin(t*6)*ac;
  return{sag:mixV(mixV(RAHAT.sag,[.225,.32,.12],sel),[.56,.14+dal,.22],ac),dSag:mixV([.5,-.8,-.3],[1,-.1,-.1],Math.max(sel,ac)),sol:mixV(mixV(RAHAT.sol,[-.23,-.49,.04],sel),[.03,-.20,.21],kalp),dSol:mixV([-1,-.3,-.4],[-1,-.5,.2],kalp),c:.01,one:-.05*sel+.05*kalp,don:.22*ac*Math.sin((t-2.8)*1.7),bas:[-.06*sel-.05*ac,.05*ac,0]};},
 josh:function(t){var g=s01(.15,.75,t)*(1-s01(5.1,5.6,t)),w=Math.sin(t*2.6)*g;
  return{sol:mixV(RAHAT.sol,[-.06+.07*w,-.30,.33],g),sag:mixV(RAHAT.sag,[.13+.07*w,-.22,.33],g),dSol:[-.8,-.8,.1],dSag:[.8,-.8,.1],yan:.085*w,x:.045*w,c:.02+.02*Math.abs(w),bas:[.20*g,.10*w,.10*g*Math.sin(t*1.3)],ayak:[{y:.05*Math.max(0,w)},{y:.05*Math.max(0,-w)}],esya:g>.35?'bebek':null,egim:.22*w};},
 fero:function(t){var g=s01(.15,.6,t)*(1-s01(3.0,3.4,t)),pm=.045*Math.sin(t*7)*g,p2=s01(3.1,3.6,t)*(1-s01(5,5.5,t)),yon=t<1.8?1:-1,dn=s01(.3,.8,t)*(1-2*s01(1.6,2.1,t))*g;
  return{sol:mixV(mixV(RAHAT.sol,[-.37,.18+pm,.03],g),[-.46,.24,.26],p2),sag:mixV(mixV(RAHAT.sag,[.37,.18+pm,.03],g),[.46,.24,.26],p2),dSol:mixV([-.7,-.7,-.2],[-1,.05,-.1],g),dSag:mixV([.7,-.7,-.2],[1,.05,-.1],g),don:.30*dn,yan:.05*dn,c:.03*g+.06*p2,one:-.06*g+.08*p2,bas:[-.05*g,.05*yon*g,-.15*dn],ayak:[{x:-.22},{x:.22,f:.06*p2}]};},
 meto:function(t){var ar=s01(.2,.6,t)*(1-s01(1.0,1.4,t)),k=s01(1.1,1.8,t)*(1-s01(4.7,5.4,t)),ka=Math.sin((t-1.1)*4.6)*k,z=zip(t,3.3,.10);
  return{sag:mixV(mixV(RAHAT.sag,[-.05,-.17,.21],ar),[.56,.12+.20*ka,.04],k),sol:mixV(RAHAT.sol,[-.56,.12+.20*ka,.04],k),dSag:mixV([.9,-.6,.2],[.4,-.5,-.8],k),dSol:[-.4,-.5,-.8],don:.35*k*Math.sin((t-1.1)*1.25),one:-.09*k,c:z.c+.02*k+.015*ka,lift:z.lift,bas:[-.12*k,0,0]};}};
function zipla(t){   // üç sıçrama, sağ yumruk havada; sonunda iki yumruk
 var z=[zip(t,.55,.20),zip(t,1.35,.20),zip(t,2.15,.28)],l=0,c=0,u=0,i;for(i=0;i<3;i++){l+=z[i].lift;c+=z[i].c;u=Math.max(u,z[i].u);}
 var g=s01(.1,.5,t),a=s01(2.0,2.3,t)*(1-s01(4.9,5.5,t)),v=s01(.35,.62,t)*(1-s01(1.75,2.0,t)),pm=.05*Math.sin(t*9)*s01(2.8,3.1,t);
 return{sag:mixV(mixV(mixV(RAHAT.sag,[.24,-.10,.24],g),[.27,.50,.08],Math.max(v*clamp(.35+u,0,1),0)),[.33,.44+pm,.06],a),sol:mixV(mixV(RAHAT.sol,[-.26,-.22,.24],g),[-.33,.44+pm,.06],a),dSag:mixV([.7,-.8,.1],[1,.2,.2],Math.max(v,a)),dSol:mixV([-.7,-.8,.1],[-1,.2,.2],a),
  lift:l,c:c+.02,one:.04-.10*a,bas:[-.10*a-.05*u,0,0],ayak:[{y:.15*u,f:-.16*u},{y:.04*u}]};}
function alkis(t){var g=s01(.15,.6,t)*(1-s01(5,5.5,t)),k=Math.max(0,Math.sin(t*8.5)),w=Math.sin(t*2.1)*g;return{sag:mixV(RAHAT.sag,[.05+.20*k+.30*(1-g),.50,.14],g),sol:mixV(RAHAT.sol,[-.05-.20*k-.30*(1-g),.50,.14],g),dSag:[1,.1,.3],dSol:[-1,.1,.3],x:.06*w,yan:.05*w,c:.02+.02*Math.abs(w),bas:[-.12*g,.04*w,0],ayak:[{y:.07*Math.max(0,w)},{y:.07*Math.max(0,-w)}]};}
// Eller başa giderken gövdenin önünden yay çizer (dirsek savrulmaz)
function onden(p,b){var k=Math.sin(Math.PI*b);p.sol=[p.sol[0]-.10*k,p.sol[1],p.sol[2]+.26*k];p.sag=[p.sag[0]+.10*k,p.sag[1],p.sag[2]+.26*k];return p;}
function kacti(t){   // eller başta, geriye yaslanma → eller dizde → doğrulup baş sallama
 var b=s01(.05,.75,t)*(1-s01(1.8,2.5,t)),d=s01(2.1,2.7,t)*(1-s01(4.4,5.1,t)),e=s01(4.6,5.2,t),h=Math.sin(t*4.2);
 return kar(onden(kar({sol:[-.27,-.5,.1],sag:[.27,-.5,.1],bas:[.10*e,0,.16*h*e]},{sol:[-.215,.43,-.12],sag:[.215,.43,-.12],dSol:[-1,.12,.25],dSag:[1,.12,.25],one:-.13,c:.02,bas:[-.22,0,.05*h]},b),b),{sol:[-.17,-.50,.20],sag:[.17,-.50,.20],dSol:[-1,.1,-.3],dSag:[1,.1,-.3],one:.78,c:.12,bas:[.62,0,.10*h],ayak:[{x:-.23},{x:.23}]},d);}
function direk(t){   // direkten döndü: irkilme, çöküp başını tutma, sonra "nasıl girmez" diye kolları açma
 var b=s01(.03,.55,t)*(1-s01(2.4,3.0,t)),c=s01(.45,1.05,t)*(1-s01(2.3,3.0,t)),e=s01(2.8,3.4,t)*(1-s01(5.0,5.6,t)),h=Math.sin(t*3.6);
 var a=kar({sol:[-.27,-.5,.1],sag:[.27,-.5,.1]},{sol:[-.21,.42,-.01],sag:[.21,.42,-.01],dSol:[-1,.12,.3],dSag:[1,.12,.3],bas:[-.1,0,0]},b);onden(a,b);
 a=kar(a,{sol:a.sol,sag:a.sag,dSol:[-1,-.1,.6],dSag:[1,-.1,.6],c:.44,one:.30,bas:[.30,0,.06*h],ayak:[{x:-.24},{x:.24}]},c);
 return kar(a,{sol:[-.46,-.22,.26],sag:[.46,-.22,.26],dSol:[-.6,-.9,-.2],dSag:[.6,-.9,-.2],one:-.05,bas:[-.05,.10*h,.12*h]},e);}
var SURE=5.8;
function sec(id,o){   // hangi hareket
 if(!o.gol)return{f:o.tur==='direk_disari'?direk:kacti};
 var v=o.sevinc||0;if(id==='meto')return v===3?{dans:'breakdance'}:v===4?{dans:'flyingkick'}:{f:v===1?zipla:v===2?alkis:IMZA.meto};
 return v===2?{f:alkis}:v===3?{dans:'flyingkick'}:{f:v===1?zipla:IMZA[id]||zipla};}
function hazir(id,gol){var k=yuzler[id+'-'+(gol?'mutlu':'uzgun')];return!!(k&&k.ok&&D.vurusMocap&&D.vurusMocap.hazir()&&D.kaleciBeden&&D.kaleciBeden._kur());}
/* ---------- eşya: elde bardak / kucakta bebek (2B, elin ekrandaki yerinde) ---------- */
function bardak(g,x,y,s,egim){g.save();g.translate(x,y);g.rotate(egim);var w=s*.034,h=s*.108;g.translate(0,-h*.30);
 g.fillStyle='#efe6d8';g.beginPath();g.moveTo(-w,-h*.5);g.lineTo(w,-h*.5);g.lineTo(w*.74,h*.5);g.lineTo(-w*.74,h*.5);g.closePath();g.fill();
 g.fillStyle='#8a5a35';g.beginPath();g.moveTo(-w*.93,-h*.18);g.lineTo(w*.93,-h*.18);g.lineTo(w*.80,h*.24);g.lineTo(-w*.80,h*.24);g.closePath();g.fill();
 g.fillStyle='rgba(0,0,0,.14)';g.fillRect(w*.35,-h*.5,w*.45,h);g.fillStyle='#fbf8f2';g.fillRect(-w*1.15,-h*.60,w*2.3,h*.12);g.restore();}
function bebek(g,x,y,s,egim){g.save();g.translate(x,y);g.rotate(egim-.18);var w=s*.150,h=s*.060;
 var d=g.createLinearGradient(0,-h,0,h);d.addColorStop(0,'#fff8ec');d.addColorStop(1,'#d9c9ec');g.fillStyle=d;g.beginPath();g.ellipse(-w*.10,0,w,h,0,0,Math.PI*2);g.fill();
 g.strokeStyle='rgba(120,90,160,.45)';g.lineWidth=Math.max(1,s*.006);[-.5,-.12,.22].forEach(function(k){g.beginPath();g.moveTo(w*(k-.12),-h*.82);g.quadraticCurveTo(w*(k+.10),0,w*(k-.05),h*.86);g.stroke();});
 g.fillStyle='#f1c6a4';g.beginPath();g.arc(w*.66,-h*.18,h*.78,0,Math.PI*2);g.fill();g.fillStyle='#e8bc56';g.beginPath();g.arc(w*.70,-h*.36,h*.84,-2.5,.45);g.fill();
 g.strokeStyle='#7a4a35';g.lineWidth=Math.max(1,s*.006);[-.26,.14].forEach(function(k){g.beginPath();g.arc(w*.62+h*k,-h*.12,h*.12,.2,Math.PI-.2);g.stroke();});g.restore();}
/* ---------- çizim ---------- */
function ciz(g,o){
 var id=o.id,gol=!!o.gol,t=D.AYAR&&D.AYAR.hareket===false?2:Math.max(0,o.time||0);if(gol&&id==='meto'&&o.sevinc===3)return false;   // Meto'nun breakdance'i: kendi tam 3B kafasıyla (js/meto3d.js); kabartma yüz yandan bozulur
 if(!hazir(id,gol)){yukle(id);return false;}
 var h=sec(id,o),K=D.kaleciBeden._k(),R,p=null,c=null,yaw=Math.PI;
 if(h.dans){var d=D.meto3d._dansDurum[h.dans];if(!d||d.status!=='ready'){D.meto3d._loadDans(h.dans);h={f:zipla};}else{R=D.meto3d._dansPose(t,d.meta,d.frames);yaw=.12;}}
 if(h.f){var dn=t%(SURE+.6),w=t<.25?s01(0,.25,t):1;p=dn<SURE?h.f(dn):sallan(t);var bos=sallan(t);var u=Math.min(w,1-s01(SURE-.35,SURE,dn));var esya=p.esya,egim=p.egim;p=kar(bos,p,dn<SURE?u:0);p.esya=esya;p.egim=egim;c=D.kaleciBeden._coz(durus(p),null);R=D.kaleciBeden._matris(c,0);}
 var U=D.meto3d._model().meta.unit_m,olc=o.height/(1.80/U),yuz=yuzler[id+'-'+(gol?'mutlu':'uzgun')];
 var pr=function(v){var dd=900-v[2],k=900/dd;return{x:o.x+v[0]*olc*k,y:o.y-(v[1]-8)*olc*k,d:dd};};
 function ek(m){var b=R.joints[K.ix[m]],cy=Math.cos(yaw),sy=Math.sin(yaw);return pr([b[0]*cy+b[2]*sy,b[1],-b[0]*sy+b[2]*cy]);}
 var lf=ek('LeftFoot'),rf=ek('RightFoot'),hv=clamp((o.y-Math.max(lf.y,rf.y))/o.height-.05,0,.5);
 g.save();g.fillStyle='rgba(0,0,0,'+(.30-.4*hv).toFixed(3)+')';g.beginPath();g.ellipse((lf.x+rf.x)/2,o.y+2,o.height*(.21-.2*hv),o.height*.040,0,0,Math.PI*2);g.fill();g.restore();
 var ok=D.meto3d._cizKemik(g,{id:'portre-'+id+(gol?'-m':'-u'),yaw:yaw,viewport:o.viewport,gait:{},project:pr},R,{keskin:true,boya:function(_,m,src){return D.vurusMocap._boya(id,m,src,true);},sirt:function(_,tv){return D.vurusMocap._sirt(id,tv);},kafa:{ag:kafaAg(KAFA[id][gol?0:1]),im:yuz.im,kemik:K.ix.Head}});
 if(!ok)return false;
 if(p&&p.esya==='bardak'){var e=ek('RightHand'),e2=ek('RightForeArm');bardak(g,e.x+(e.x-e2.x)*.22,e.y+(e.y-e2.y)*.22,o.height,p.egim||0);}
 if(p&&p.esya==='bebek'){var a=ek('LeftHand'),b=ek('RightHand');bebek(g,(a.x+b.x)/2,(a.y+b.y)/2+o.height*.010,o.height,p.egim||0);}
 if(gol&&D.sevinc&&D.sevinc.konfeti&&!(D.AYAR&&D.AYAR.hareket===false))D.sevinc.konfeti(g,o,t);
 if(gol&&D.sevinc){g.save();g.textAlign='center';g.font='bold '+Math.max(11,Math.min(15,o.height*.055))+'px Arial';g.fillStyle='#f5e8ca';g.shadowColor='#000';g.shadowBlur=3;g.fillText(D.sevinc.names[id]||'',o.x,o.y+22);g.restore();}
 return true;}
D.sevinc3d={yukle:yukle,hazir:hazir,ciz:ciz,SURE:SURE,_durus:durus,_hareket:{imza:IMZA,zipla:zipla,alkis:alkis,kacti:kacti,direk:direk},_sec:sec};
})(typeof globalThis!=='undefined'?globalThis:window);
