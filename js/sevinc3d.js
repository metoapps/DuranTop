/* SONUÇ EKRANI (yalnız görsel): gol sevinci ve kaçırma tepkisi, sahadaki gerçekçi 3B bedenle ve oyuncunun kendi yüzüyle (assets/yuz, hafif büyük kafa).
 * Kişisel sevinç (imza): Latte buzlu lattesini pipetle içip kaldırır, Lort (otelci) resepsiyon zilini çalıp 28 numaralı odanın anahtarını uzatır, Josh bebeğini sallar, Fero (insan kaynakları) golün özgeçmişine "İŞE ALINDI" damgası vurup Belçika bayrağı açar, Meto kartal olur. Ortaklar: zıplayıp yumruk, uçan tekme (Mixamo paketi), alkış; breakdance yalnız Meto'da.
 * Yüz ya da beden paketi hazır değilse eski resimler çizilir. */
(function(root){'use strict';var D=root.DT,SURUM='20261222g',yuzler={};
var KAFA={meto:[[0.733,0.511,0.635],[0.76,0.546,0.677]],lort:[[0.714,0.534,0.661],[0.72,0.553,0.711]],fero:[[0.764,0.418,0.56],[0.809,0.432,0.578]],latte:[[0.743,0.537,0.673],[0.736,0.56,0.698]],josh:[[0.738,0.537,0.646],[0.746,0.545,0.653]]};   // [mutlu, üzgün]: kafanın en/boy oranı, göz bandının altı, burun dibi (yüksekliğe oranla)
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}function s01(a,b,t){t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t);}function mix(a,b,u){return a+(b-a)*u;}function mixV(a,b,u){return[mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)];}
function yukle(id){['mutlu','uzgun'].forEach(function(m){var k=id+'-'+m;if(yuzler[k]||!root.Image)return;var im=new root.Image();yuzler[k]={im:im,ok:false};im.onload=function(){yuzler[k].ok=true;};im.src='assets/yuz/'+k+'.webp?v='+SURUM;});}
/* ---------- kafa ağı: ön yüz (kabartma) + ense; ikisi de Head kemiğine bağlı ---------- */
var NX=22,NY=28,BOY=102,CENE=388,MZ=8;
function kafaAg(oran){
 var V=[],I=[],iy,ix,yuz,yk=BOY*oran/2,W=BOY*320/308*256/320,H=BOY*320/308,alt=CENE-H*6/320;
 for(yuz=0;yuz<2;yuz++){var b=V.length/15;for(iy=0;iy<=NY;iy++)for(ix=0;ix<=NX;ix++){
  var u=ix/NX,v=iy/NY,x=(u-.5)*W,y=alt+(1-v)*H,rx=x/yk,ry=(y-(CENE+BOY*.52))/(BOY*.50),r=Math.sqrt(rx*rx+ry*ry),d=Math.sqrt(Math.max(0,1-Math.min(1,r*r))),z;
  if(yuz===0){z=25*Math.pow(d,.70);var nx=x/4.2,ny=(y-(CENE+BOY*.36))/6.5;z+=4.2*Math.exp(-nx*nx-ny*ny)+1.2*Math.exp(-Math.pow((y-CENE-BOY*.06)/6,2)-Math.pow(x/11,2));}else{x*=.80;y=CENE+BOY*.52+(y-CENE-BOY*.52)*.95;z=6-38*Math.pow(d,.55);}   // ense biraz dar: önden bakınca kulak arkasından taşmaz
 
  var n=[rx*.55,ry*.30,(yuz?-1:1)*Math.max(.35,d)],l=Math.hypot(n[0],n[1],n[2]);
  V.push(x,y,MZ+z,n[0]/l,n[1]/l,n[2]/l,u,v,1,1,1,0,0,0,0);}
  for(iy=0;iy<NY;iy++)for(ix=0;ix<NX;ix++){var a=b+iy*(NX+1)+ix,c=a+NX+1;I.push(a,c,a+1,a+1,c,c+1);}}
 return{v:new Float32Array(V),i:new Uint16Array(I)};}
/* ---------- eller: ağda parmak kemiği yok; kavrama, köşelerin bir silindirin çevresine sarılmasıyla yapılır ----------
 * El çerçevesi (bind, model birimi): W bilek, d parmak yönü, b başparmak yönü, n avuç yönü. G: tutulan silindirin merkezi. */
var EL={};
function elC(s){if(EL[s])return EL[s];var m=D.meto3d._dans.meta,W=m.joints[m.bones.indexOf(s+'Hand')],sg=s==='Left'?1:-1;
 function bir(v){var l=Math.hypot(v[0],v[1],v[2]);return[v[0]/l,v[1]/l,v[2]/l];}function nok(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
 var d=bir([sg*.425,-.656,.623]),b0=[-sg*.606,.305,.735],k=nok(b0,d),b=bir([b0[0]-d[0]*k,b0[1]-d[1]*k,b0[2]-d[2]*k]),n=[d[1]*b[2]-d[2]*b[1],d[2]*b[0]-d[0]*b[2],d[0]*b[1]-d[1]*b[0]];
 if(nok(n,[-sg*.67,-.69,-.27])<0)n=n.map(function(x){return-x;});return EL[s]={W:W,d:d,b:b,n:n,sg:sg,nok:nok};}
var S0=17,AVUC=5;   // parmak dibi (bilekten), avuç yüzeyi
function kavra(a,s,R){   // a: köşe tamponu (15'li)
 var E=elC(s),hc=AVUC+R;for(var p=0;p<a.length;p+=15){if(E.sg*a[p]<104)continue;var v=[a[p]-E.W[0],a[p+1]-E.W[1],a[p+2]-E.W[2]],u=E.nok(v,E.d),l=E.nok(v,E.b),h=E.nok(v,E.n);if(u<-2||Math.abs(l)>34)continue;
  var N=[a[p+3],a[p+4],a[p+5]],nd=E.nok(N,E.d),nb=E.nok(N,E.b),nh=E.nok(N,E.n),bas=s01(9,15,l)*(1-s01(30,38,u)),U=u,L=l,H=h,th=0;
  if(bas<.5&&u>S0){th=(u-S0)/(R+3);var mx=R<8?4.1:3.3;if(th>mx*.7)th=mx*.7+(th-mx*.7)*.35;var ra=hc-h;U=S0+ra*Math.sin(th);H=hc-ra*Math.cos(th);L=l*(1-.34*s01(S0,S0+14,u));}
  else if(bas>0){var k=bas;U=u+k*4;H=h+k*(R*1.15+2);L=l-k*(l-7)*.45;th=.9*k;}
  var c=Math.cos(th),q=Math.sin(th),d2=nd*c+nh*q,h2=nh*c-nd*q;
  for(var i=0;i<3;i++){a[p+i]=E.W[i]+E.d[i]*U+E.b[i]*L+E.n[i]*H;a[p+3+i]=E.d[i]*d2+E.b[i]*nb+E.n[i]*h2;}}
 return a;}
/* Küçük ağlar */
function lin(hex){var v=parseInt(hex.slice(1),16);return[v>>16,(v>>8)&255,v&255].map(function(x){return Math.pow(x/255,2.2);});}
function Ag(){this.V=[];this.I=[];}
Ag.prototype={nokta:function(p,n,c,uv){this.V.push(p[0],p[1],p[2],n[0],n[1],n[2],uv?uv[0]:.5,uv?uv[1]:.5,c[0],c[1],c[2],0,0,0,0);return this.V.length/15-1;},bitir:function(){return{v:new Float32Array(this.V),i:new Uint16Array(this.I)};},
 // döner cisim: prof [[yarıçap, yükseklik, renk]...]; O merkez, E eksen, A,B yanlar
 torna:function(O,E,A,B,prof,N){N=N||18;for(var k=0;k<prof.length-1;k++){var p=prof[k],q=prof[k+1],c=lin(q[2]),dr=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dr,dy)||1,nr=dy/l,ny=-dr/l,b=this.V.length/15;
   for(var j=0;j<=N;j++){var f=j/N*Math.PI*2,x=Math.cos(f),y=Math.sin(f),nn=[0,1,2].map(function(i){return(A[i]*x+B[i]*y)*nr+E[i]*ny;}),self=this;[p,q].forEach(function(w){self.nokta([0,1,2].map(function(i){return O[i]+E[i]*w[1]+(A[i]*x+B[i]*y)*w[0];}),nn,c);});}
   for(j=0;j<N;j++){var a=b+j*2;this.I.push(a,a+1,a+2,a+2,a+1,a+3);}}return this;},
 // dikdörtgen levha (iki yüzü de görünür): O köşe (u=0,v=0), U ve V kenarları
 levha:function(O,U,V,n,c,nx,dalga){nx=nx||1;var b=this.V.length/15,C=lin(c||'#ffffff');for(var i=0;i<=nx;i++)for(var j=0;j<2;j++){var u=i/nx,z=dalga?dalga(u):0;this.nokta([0,1,2].map(function(k){return O[k]+U[k]*u+V[k]*j+n[k]*z;}),n,C,[u,j]);}for(i=0;i<nx;i++){var a=b+i*2;this.I.push(a,a+1,a+2,a+2,a+1,a+3);}return this;}};
function yer(E,u,l,h){return[0,1,2].map(function(i){return E.W[i]+E.d[i]*u+E.b[i]*l+E.n[i]*h;});}
function yonB(E,v){return[0,1,2].map(function(i){return v[0]*E.d[i]+v[1]*E.b[i]+v[2]*E.n[i];});}
/* Kişi eksenindeki (sağ, yukarı, öne) yönü, elin duruşuna göre bind yönüne çevirir */
function elde(E,D_,B_,v){var d=birim(D_),b=dik(B_,d),n=capraz(d,b);if(E.isa===undefined){var t=capraz(E.d,E.b);E.isa=E.nok(t,E.n)>0?1:-1;}
 // kişi ekseni solaktır (öne = −z): çapraz çarpımın işareti ters
 n=n.map(function(x){return-x*E.isa;});return yonB(E,[nok(v,d),nok(v,b),nok(v,n)]);}
function nok(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}function birim(v){var l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];}function dik(v,d){var k=nok(v,d);return birim([v[0]-d[0]*k,v[1]-d[1]*k,v[2]-d[2]*k]);}function capraz(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
var BR=10.5,B_D=[-.38,0,.92],B_B=[0,1,0];   // bardak yarıçapı ve onu tutan sağ elin yönleri
function bardakAg(){var E=elC('Right'),G=yer(E,S0,0,AVUC+BR),A=new Ag();
 A.torna(G,E.b,E.d,E.n,[[0,-21,'#f3e7d6'],[8.2,-21,'#f3e7d6'],[8.9,-13,'#f1e2cc'],[9.5,-6,'#dcb98f'],[10.1,1,'#b98457'],[10.6,8,'#8f5a34'],[11.0,13,'#7a4a2a'],[11.2,16,'#e9f1f3']],22);
 A.torna(G,E.b,E.d,E.n,[[11.2,16,'#ffffff'],[12.3,16,'#ffffff'],[12.3,18.2,'#ffffff'],[10.5,18.6,'#f4f8f9'],[8.8,22,'#e6eef0'],[4.5,24.5,'#dfe9ec'],[0,25,'#dfe9ec']],22);
 [[6.2,.6,9.2],[-7.4,3.6,8.0],[2.0,-9.3,10.6],[-2.6,8.8,6.0],[8.9,-3.6,5.2]].forEach(function(b){var O=yer(E,S0+b[0]*1.02,b[2],AVUC+BR+b[1]*1.02),x=birim(yonB(E,[b[0],0,b[1]])),y=E.b,z=capraz(x,y);A.torna([O[0]+x[0]*.9,O[1]+x[1]*.9,O[2]+x[2]*.9],x,y,z,[[2.9,0,'#d9c3ab'],[2.7,.9,'#ecdcc9'],[0,1.0,'#f6ebdd']],4);});   // buzlar
 var yn=birim(elde(E,B_D,B_B,[-.36,.86,-.40])),t1=birim(capraz(yn,E.d)),t2=capraz(yn,t1),O=yer(E,S0,20,AVUC+BR);A.torna(O,yn,t1,t2,[[1.15,-3,'#1f8f5a'],[1.15,29,'#1f8f5a'],[0,29,'#0f5a37']],8);return A.bitir();}
var K_D=[.97,0,.22],K_B=[0,1,0],KW=74,KH=96;   // kâğıt (sol el): kenarından tutar, yüzü izleyiciye
function kagitAg(dx,dy,w,h,one){var E=elC('Left'),G=yer(E,S0-2,0,AVUC+1.5),x=elde(E,K_D,K_B,[-1,0,0]),y=elde(E,K_D,K_B,[0,-1,0]),f=elde(E,K_D,K_B,[0,0,1]),o=[0,1,2].map(function(i){return G[i]-x[i]*(KW-9-dx)-y[i]*(KH*.12-dy)+f[i]*one;});
 return new Ag().levha(o,x.map(function(q){return q*w;}),y.map(function(q){return q*h;}),f,'#ffffff').bitir();}
var D_D=[-.92,.25,-.10],D_B=[0,0,1];   // damga: yumruk içinde, ucu kâğıda (geriye) bakar
function damgaAg(){var E=elC('Right'),G=yer(E,S0,0,AVUC+5);return new Ag().torna(G,E.b,E.d,E.n,[[0,15,'#7b3f1d'],[5,14,'#7b3f1d'],[6.2,10,'#8d4a22'],[4.2,5,'#8d4a22'],[4.2,-8,'#7b3f1d'],[5,-10,'#6b3417'],[13,-11,'#2a2a2e'],[13,-17,'#2a2a2e'],[12.4,-19,'#c22333'],[0,-19,'#c22333']],16).bitir();}
var Y_D=[-.30,0,.95],Y_B=[0,1,0];   // bayrak
function bayrakAg(){var E=elC('Right'),G=yer(E,S0,0,AVUC+5),A=new Ag().torna(G,E.b,E.d,E.n,[[0,-18,'#d8d2c4'],[1.5,-18,'#d8d2c4'],[1.5,88,'#d8d2c4'],[2.6,89,'#e8bc56'],[0,93,'#e8bc56']],8),x=elde(E,Y_D,Y_B,[1,0,0]),f=elde(E,Y_D,Y_B,[0,0,1]);
 ['#17171a','#f5cf2c','#e0243a'].forEach(function(r,k){var w=21,o=[0,1,2].map(function(i){return G[i]+E.b[i]*42+x[i]*(1.2+k*w);});A.levha(o,x.map(function(q){return q*w;}),E.b.map(function(q){return q*44;}),f,r,5,function(u){return 3.4*Math.sin((k+u)*2.3);});});return A.bitir();}
var Z_D=[.62,0,.78],Z_B=[-.78,0,.62];   // zil: sol avuçta (avuç yukarı)
function zilAg(){var E=elC('Left'),G=yer(E,S0-4,0,AVUC);return new Ag().torna(G,E.n,E.d,E.b,[[0,0,'#2b2320'],[13.5,0,'#2b2320'],[13.5,2.6,'#3a2f2a'],[12.6,3.2,'#c9992f'],[12.4,6,'#f0c95a'],[11,10.5,'#ffe08a'],[7.6,14,'#f3cd62'],[3,15.6,'#e2b548'],[1.4,15.8,'#8d8d92'],[1.4,18.5,'#d6d6da'],[3.2,18.8,'#efeff2'],[3.2,20.4,'#ffffff'],[0,21,'#ffffff']],24).bitir();}
function anahtarAg(){var E=elC('Right'),G=yer(E,S0,0,AVUC+5),A=new Ag(),x=elde(E,Y_D,Y_B,[-1,0,0]),f=elde(E,Y_D,Y_B,[0,0,1]),b=E.b,N=22,j,O=[0,1,2].map(function(i){return G[i]-b[i]*15+f[i]*2;});   // halka
 for(j=0;j<N;j++){var f0=j/N*6.2832,p=[0,1,2].map(function(i){return O[i]+(x[i]*Math.cos(f0)+b[i]*Math.sin(f0))*9;}),t=[0,1,2].map(function(i){return-x[i]*Math.sin(f0)+b[i]*Math.cos(f0);}),u=[0,1,2].map(function(i){return x[i]*Math.cos(f0)+b[i]*Math.sin(f0);});A.torna(p,t,u,f,[[1.0,-1.6,'#e9c45c'],[1.0,1.6,'#e9c45c']],6);}
 var a=birim([0,1,2].map(function(i){return-b[i]-x[i]*.55;})),y=birim(capraz(a,f)),S=[0,1,2].map(function(i){return O[i]-b[i]*8-x[i]*5;});   // anahtar
 A.torna(S,a,y,f,[[0,0,'#d9b04a'],[5.6,1,'#f2cf66'],[6.4,6,'#f2cf66'],[4,11,'#d9b04a'],[1.7,12,'#d9b04a'],[1.7,37,'#f2cf66'],[0,38,'#f2cf66']],12);
 [27,33].forEach(function(k){A.levha([0,1,2].map(function(i){return S[i]+a[i]*k+f[i]*.8;}),a.map(function(q){return q*3;}),y.map(function(q){return q*7;}),f,'#f2cf66');});return A.bitir();}
function etiketAg(){var E=elC('Right'),G=yer(E,S0,0,AVUC+5),x=elde(E,Y_D,Y_B,[-1,0,0]),y=elde(E,Y_D,Y_B,[0,-1,0]),f=elde(E,Y_D,Y_B,[0,0,1]);return new Ag().levha([0,1,2].map(function(i){return G[i]-x[i]*13+y[i]*21+f[i]*3.2;}),x.map(function(q){return q*40;}),y.map(function(q){return q*62;}),f,'#ffffff').bitir();}
function etiket(){var c=tuval(240,372),g=c.getContext('2d');g.fillStyle='#7d1626';g.beginPath();g.moveTo(60,4);g.lineTo(180,4);g.lineTo(236,60);g.lineTo(236,368);g.lineTo(4,368);g.lineTo(4,60);g.closePath();g.fill();g.strokeStyle='#e9c45c';g.lineWidth=8;g.stroke();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(120,36,13,0,7);g.fill();g.globalCompositeOperation='source-over';
 g.textAlign='center';g.fillStyle='#f6dd92';g.font='bold 34px Arial';g.fillText('★ ★ ★ ★ ★',120,104);g.fillStyle='#fff';g.font='bold 150px Arial';g.fillText('28',120,246);g.fillStyle='#f6dd92';g.font='bold 38px Arial';g.fillText('GOL',120,298);g.fillText('ODASI',120,340);return c;}
function bebekAg(){var A=new Ag(),m=D.meto3d._dans.meta,N=m.joints[m.bones.indexOf('Neck')],O=[N[0]+2,N[1]-60,N[2]+50],e=birim([1,.20,0]),u=dik([0,1,0],e),w=[0,0,1];   // kundak: göğse bağlı; baş, kişinin sol kolunun içinde
 function g(k,y,z){return[0,1,2].map(function(i){return O[i]+e[i]*k+u[i]*y+w[i]*z;});}
 A.torna(O,e,u,w,[[0,-46,'#efe6f7'],[8,-43,'#efe6f7'],[14,-33,'#fbf7ff'],[18.5,-14,'#fbf7ff'],[19.5,-11,'#cdb6e6'],[19.5,-7,'#cdb6e6'],[19,-4,'#fbf7ff'],[18.8,10,'#fbf7ff'],[17,20,'#e8dcf5'],[13,25,'#e8dcf5']],20);
 function kure(c,r,renk,ek,ba,bi){var P=[];for(var i=0;i<=8;i++){var f=(ba||0)+(bi===undefined?Math.PI:bi)*i/8;P.push([r*Math.sin(f),-r*Math.cos(f),renk]);}A.torna(c,ek||u,ek?dik([0,1,.3],ek):e,ek?capraz(ek,dik([0,1,.3],ek)):w,P,16);}
 var b=g(33,2,5);kure(b,13.2,'#f0c3a0');var sp=birim([.93,.36,-.05]);kure([b[0]+sp[0]*1.2,b[1]+sp[1]*1.2,b[2]+sp[2]*1.2],14.2,'#f0c24e',sp,1.75,1.4);
 [[-4.2,-1.2],[-3.0,5.0]].forEach(function(q){kure(g(33+q[0],2+q[1],5+12.1),1.1,'#5a3526');});kure(g(33-8.2,3.4,5+10.6),1.2,'#d97b74');return A.bitir();}
function tuval(w,h){var c=root.document.createElement('canvas');c.width=w;c.height=h;return c;}
function ozgecmis(){var c=tuval(370,480),g=c.getContext('2d');g.fillStyle='#fdfcf8';g.fillRect(0,0,370,480);g.fillStyle='#22324f';g.fillRect(0,0,370,74);g.fillStyle='#fff';g.font='bold 40px Arial';g.fillText('ÖZGEÇMİŞ',22,52);
 g.strokeStyle='#22324f';g.lineWidth=4;g.strokeRect(24,96,96,112);g.fillStyle='#dfe9e2';g.fillRect(26,98,92,108);g.fillStyle='#fff';g.beginPath();g.arc(72,152,34,0,7);g.fill();g.lineWidth=3;g.stroke();g.fillStyle='#1b1b1b';g.beginPath();for(var i=0;i<5;i++){var a=i*1.2566-1.5708;g.lineTo(72+13*Math.cos(a),152+13*Math.sin(a));}g.fill();for(i=0;i<5;i++){a=i*1.2566-1.5708;g.beginPath();g.moveTo(72+13*Math.cos(a),152+13*Math.sin(a));g.lineTo(72+33*Math.cos(a),152+33*Math.sin(a));g.stroke();}
 g.fillStyle='#1b2333';g.font='bold 34px Arial';g.fillText('Ad: GOL',140,128);g.font='25px Arial';g.fillText('Pozisyon:',140,166);g.fillText('Doksan',140,198);g.fillStyle='#b9c0cc';[238,262,286,404,428,452].forEach(function(y,k){g.fillRect(24,y,k%3===2?210:322,9);});return c;}
function kase(){var c=tuval(320,150),g=c.getContext('2d');g.translate(160,75);g.rotate(-.13);g.strokeStyle=g.fillStyle='#c91f30';g.lineWidth=9;g.strokeRect(-138,-40,276,80);g.lineWidth=3;g.strokeRect(-127,-30,254,60);g.textAlign='center';g.textBaseline='middle';g.font='bold 41px Arial';g.fillText('İŞE ALINDI',0,3);return c;}
/* Sevince göre el biçimi ve eşyalar. Eşya 3B'dir: parmaklar önünden, gövde arkasından doğru sırayla görünür. */
var DONANIM={
 latte:{sag:BR,parca:function(k){return[{ad:'bardak',ag:bardakAg(),kemik:k.RightHand}];}},
 josh:{parca:function(k){return[{ad:'bebek',ag:bebekAg(),kemik:k.Spine2}];}},
 fero:{sag:5,sol:9,parca:function(k){return[{ad:'kagit',ag:kagitAg(0,0,KW,KH,0),im:ozgecmis(),kemik:k.LeftHand},{ad:'kase',ag:kagitAg(5,58,64,30,.8),im:kase(),kemik:k.LeftHand},{ad:'damga',ag:damgaAg(),kemik:k.RightHand},{ad:'bayrak',ag:bayrakAg(),kemik:k.RightHand}];}},
 lort:{parca:function(k){return[{ad:'zil',ag:zilAg(),kemik:k.LeftHand}];}},
 'lort+':{sag:5,parca:function(k){return[{ad:'anahtar',ag:anahtarAg(),kemik:k.RightHand},{ad:'etiket',ag:etiketAg(),im:etiket(),kemik:k.RightHand}];}},   // '+': aynı sevincin ikinci el biçimi (el arkadayken değişir)
 zipla:{sag:4,sol:4}};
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
  oz:[p.ozSol,p.ozSag].map(function(z,i){if(!z)return null;var s=i?'Right':'Left',E=elC(s),q=M.qCer([E.d,E.b,capraz(E.d,E.b)],(function(){var d=birim(dunya(z.d)),b=dik(dunya(z.b),d);return[d,b,capraz(d,b)];})()),R=z.R;return{q:q,w:z.w===undefined?1:z.w,of:R===undefined?null:E.d.map(function(x,j){return(x*(S0-(z.k||0))+E.n[j]*(AVUC+R))*K.U;})};}),
  basQ:M.qm(M.qx([0,0,1],-b[1]),M.qm(M.qx([1,0,0],-b[0]),M.qm(M.qx([0,1,0],b[2]),M.YUZ)))};}
var RAHAT={sol:[-.27,-.50,.10],sag:[.27,-.50,.10]};
function kar(a,b,u){var o={};['sol','sag','dSol','dSag'].forEach(function(k){var x=a[k]||(k==='dSol'?[-.5,-.8,-.4]:k==='dSag'?[.5,-.8,-.4]:RAHAT[k]),y=b[k]||(k==='dSol'?[-.5,-.8,-.4]:k==='dSag'?[.5,-.8,-.4]:RAHAT[k]);o[k]=mixV(x,y,u);});
 ['c','lift','one','yan','don','x'].forEach(function(k){o[k]=mix(a[k]||0,b[k]||0,u);});o.bas=mixV(a.bas||[0,0,0],b.bas||[0,0,0],u);
 o.ayak=[0,1].map(function(i){var p=a.ayak&&a.ayak[i]||{},r=b.ayak&&b.ayak[i]||{},v=(i?1:-1)*.17;return{x:mix(p.x===undefined?v:p.x,r.x===undefined?v:r.x,u),y:mix(p.y||0,r.y||0,u),f:mix(p.f||0,r.f||0,u)};});
 ['ozSol','ozSag'].forEach(function(k){var x=a[k],y=b[k];if(x||y){o[k]=Object.assign({},y||x,{w:mix(x?(x.w===undefined?1:x.w):0,y?(y.w===undefined?1:y.w):0,u)});}});return o;}
function sallan(t){return{sol:[-.27,-.50+.008*Math.sin(t*2.2),.10],sag:[.27,-.50+.008*Math.sin(t*2.2),.10],c:.010+.006*Math.sin(t*2.2),yan:.02*Math.sin(t*1.1),bas:[0,.02*Math.sin(t*1.1),.06*Math.sin(t*.7)]};}
// Zıplama: çömel → uç → yumuşak iniş. t: saniye, s: başlangıç, h: yükseklik
function zip(t,s,h){var uc=2*Math.sqrt(2*h/9.81),k=t-s,o={lift:0,c:0,u:0};if(k<0){o.c=.17*s01(-.24,-.05,k)*(1-s01(-.05,0,k));}else if(k<uc){o.lift=4.905*k*(uc-k);o.u=Math.sin(Math.PI*k/uc);}else o.c=.15*s01(uc,uc+.07,k)*(1-s01(uc+.09,uc+.34,k));return o;}
var VUR=[1.05,1.42,1.79];   // zile vuruş anları
var IMZA={
 latte:function(t){   // rahat tutuş → pipetten uzun bir yudum → kadeh kaldırma ve iki küçük sıçrama → rahat
  var yu=s01(.45,1.05,t)*(1-s01(2.25,2.7,t)),kal=s01(2.5,3.1,t)*(1-s01(4.9,5.6,t)),z=zip(t,3.35,.07),z2=zip(t,3.95,.07),C=mixV([.27,-.27,.30],[.078,-.085,.300],yu),w=Math.sin(t*5)*kal;C=mixV(C,[.38,.30,.20],kal);
  return{tam:true,sag:C,ozSag:{d:B_D,b:[.05*w,1,0],R:BR},dSag:mixV([.7,-.9,-.2],[1,-.6,.1],Math.max(yu,kal)),sol:[-.23,-.49,.06],dSol:[-1,-.1,-.5],one:.03*yu-.05*kal,bas:[.07*yu-.10*kal,-.05*kal,0],lift:z.lift+z2.lift,c:z.c+z2.c+.012+.006*Math.sin(t*2.2),yan:.04*w};},
 lort:function(t){   // otelci: avcunda resepsiyon zili → üç kez "DİN!" → arkasından 28 numaralı odanın anahtarını çıkarır, eli kalbinde hafif bir reverans
  var ac=s01(.10,.65,t)*(1-s01(2.30,2.72,t)),v=0,i;for(i=0;i<3;i++)v=Math.max(v,s01(VUR[i]-.13,VUR[i],t)*(1-s01(VUR[i]+.02,VUR[i]+.17,t)));
  var haz=s01(.35,.85,t)*(1-s01(2.15,2.55,t)),ark=s01(2.15,2.55,t)*(1-s01(2.62,3.0,t)),hv=s01(2.62,3.2,t)*(1-s01(5.05,5.5,t)),kalp=s01(2.85,3.35,t)*(1-s01(5.05,5.5,t)),rev=s01(3.9,4.35,t)*(1-s01(4.65,5.05,t)),z=zip(t,3.30,.08),w=Math.sin(t*5)*hv;
  var B0=[-.02,-.25,.36],L=mixV([-.24,-.47,-.12],B0,ac),R=mixV([.27,-.48,.0],[.085,.02-.095*v,.285],haz);R=mixV(R,[.25,-.47,-.16],ark);R=mixV(R,[.40,.17,.24],hv);R=[R[0]+.08*Math.sin(Math.PI*hv),R[1],R[2]+.18*Math.sin(Math.PI*hv)];L=mixV(L,[.02,-.20,.215],kalp);var ik=t>2.58;
  return{tam:true,sol:L,ozSol:kalp>.02?{d:[.95,.12,-.05],b:[-.1,.95,.2],w:kalp}:{d:Z_D,b:Z_B,R:0,k:4,w:ac},dSol:mixV([-1,-.7,-.2],[-1,-.5,.2],kalp),sag:R,ozSag:ik?{d:Y_D,b:[.14*w+.1*(1-hv),1,0],R:5,w:t>5.5?1-s01(5.5,5.8,t):1}:{d:[-.66,-.35,.66],b:[-.70,-.05,-.70],w:haz},dSag:mixV([1,-.35,-.1],[1,-.5,0],hv),
   one:.05*haz+.30*rev,c:.012+z.c+.02*v,lift:z.lift,bas:[.17*haz-.05*hv+.26*rev,.04*w,-.05*haz],yan:.02*w,gizli:{zil:ac<.45,anahtar:t>5.42,etiket:t>5.42},ek:ik&&t<5.6?'+':'',din:t};},
 josh:function(t){var g=s01(.15,.75,t)*(1-s01(5.1,5.6,t)),w=Math.sin(t*2.6)*g;
  return{sol:mixV(RAHAT.sol,[.03,-.385,.27],g),sag:mixV(RAHAT.sag,[.085,-.285,.375],g),ozSol:{d:[.98,.05,.12],b:[0,.25,1],w:g},ozSag:{d:[-.90,.32,-.05],b:[.32,.90,.15],w:g},dSol:[-1,-.75,-.1],dSag:[1,-.75,0],yan:.085*w,x:.045*w,c:.02+.02*Math.abs(w),bas:[.22*g,.10*w,-.12*g],ayak:[{y:.05*Math.max(0,w)},{y:.05*Math.max(0,-w)}],gizli:g>.55?null:{bebek:1}};},
 fero:function(t){   // İK müdürü: golün özgeçmişini açar → inceler → "İŞE ALINDI" damgası → kâğıdı kaldırır, arkasından Belçika bayrağını çıkarır
  var ac=s01(.12,.75,t)*(1-s01(5.35,5.75,t)),kur=s01(.75,1.25,t)*(1-s01(1.50,1.62,t)),vur=s01(1.50,1.62,t)*(1-s01(1.92,2.25,t)),ark=s01(1.98,2.40,t)*(1-s01(2.42,2.85,t)),hv=s01(2.42,3.0,t)*(1-s01(4.85,5.55,t)),z=zip(t,3.35,.12),z2=zip(t,4.15,.12),w=Math.sin(t*6.5)*hv;
  var K=mixV(mixV([-.24,-.46,-.12],[-.135,-.125,.33],ac),[-.45,.43,.17],hv),S=mixV([.27,-.46,-.02],[.34,-.10,.44],s01(.5,1.0,t)*(1-s01(1.98,2.40,t)));S=mixV(S,[.30,.02,.56],kur);S=mixV(S,[.045,-.335,.425],vur);S=mixV(S,[.25,-.47,-.16],ark);S=mixV(S,[.44+.04*w,.24,.17],hv);S=[S[0]+.10*Math.sin(Math.PI*hv),S[1],S[2]+.20*Math.sin(Math.PI*hv)];
  var by=t>2.42,ge=t>2.42?hv:1;
  return{tam:true,sol:K,ozSol:{d:K_D,b:[.03*w,1,0],R:1.5,k:2},dSol:mixV([-1,-.6,-.2],[-1,.1,.1],hv),sag:S,ozSag:by?{d:Y_D,b:[.22*w+.12*(1-hv),1,-.5*(1-ge)],R:5}:{d:D_D,b:D_B,R:5},dSag:mixV([1,-.5,-.1],[1,-.1,.1],hv),
   one:.05*ac*(1-hv)+.07*vur-.06*hv,c:.015+.05*vur+z.c+z2.c,lift:z.lift+z2.lift,bas:[.26*s01(.6,1.0,t)*(1-s01(2.1,2.6,t))-.08*hv,0,-.10*s01(.6,1.0,t)*(1-s01(2.1,2.6,t))],yan:.03*w,
   gizli:{kagit:ac<.42,kase:t<1.60||ac<.42,damga:t<.42||t>2.40,bayrak:t<2.42||t>5.42}};},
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
 return kar(onden(kar({sol:[-.27,-.5,.1],sag:[.27,-.5,.1],bas:[.10*e,0,.16*h*e]},{sol:[-.172,.335,-.035],sag:[.172,.335,-.035],ozSol:{d:[.80,.52,-.22],b:[-.30,.10,.95]},ozSag:{d:[-.80,.52,-.22],b:[.30,.10,.95]},dSol:[-1,.12,.25],dSag:[1,.12,.25],one:-.13,c:.02,bas:[-.22,0,.05*h]},b),b),{sol:[-.17,-.50,.20],sag:[.17,-.50,.20],dSol:[-1,.1,-.3],dSag:[1,.1,-.3],one:.78,c:.12,bas:[.62,0,.10*h],ayak:[{x:-.23},{x:.23}]},d);}
function direk(t){   // direkten döndü: irkilme, çöküp başını tutma, sonra "nasıl girmez" diye kolları açma
 var b=s01(.03,.55,t)*(1-s01(2.4,3.0,t)),c=s01(.45,1.05,t)*(1-s01(2.3,3.0,t)),e=s01(2.8,3.4,t)*(1-s01(5.0,5.6,t)),h=Math.sin(t*3.6);
 var a=kar({sol:[-.27,-.5,.1],sag:[.27,-.5,.1]},{sol:[-.150,.405,.055],sag:[.150,.405,.055],ozSol:{d:[.80,.52,-.22],b:[-.30,.10,.95]},ozSag:{d:[-.80,.52,-.22],b:[.30,.10,.95]},dSol:[-1,.12,.3],dSag:[1,.12,.3],bas:[-.1,0,0]},b);onden(a,b);
 a=kar(a,{sol:a.sol,sag:a.sag,ozSol:a.ozSol,ozSag:a.ozSag,dSol:[-1,-.1,.6],dSag:[1,-.1,.6],c:.44,one:.30,bas:[.30,0,.06*h],ayak:[{x:-.24},{x:.24}]},c);
 return kar(a,{sol:[-.46,-.22,.26],sag:[.46,-.22,.26],dSol:[-.6,-.9,-.2],dSag:[.6,-.9,-.2],one:-.05,bas:[-.05,.10*h,.12*h]},e);}
var SURE=5.8;
function sec(id,o){   // hangi hareket
 if(!o.gol)return{f:o.tur==='direk_disari'?direk:kacti};
 var v=o.sevinc||0;if(id==='meto')return v===3?{dans:'breakdance'}:v===4?{dans:'flyingkick'}:{ad:v===1?'zipla':v===2?'alkis':'meto',f:v===1?zipla:v===2?alkis:IMZA.meto};
 return v===2?{f:alkis}:v===3?{dans:'flyingkick'}:{ad:v===1?'zipla':id,f:v===1?zipla:IMZA[id]||zipla};}
function hazir(id,gol){var k=yuzler[id+'-'+(gol?'mutlu':'uzgun')];return!!(k&&k.ok&&D.vurusMocap&&D.vurusMocap.hazir()&&D.kaleciBeden&&D.kaleciBeden._kur());}
/* ---------- çizim ---------- */
/* ---------- canlı yüz ----------
 * Yüz dosyası 6 karedir: 0 kapalı ağız, 1 gülümseme (üzgünde aralık), 2 yarı açık, 3 açık, 4 göz kapalı, 5 ense. Ağız 0..3 arasında akar; ağız kapanınca çene de kalkar. */
function hece(t,L){var m=0;for(var i=0;i<L.length;i++){var k=L[i],u=s01(k[0]-.09,k[0]+.05,t)*(1-s01(k[0]+k[1]-.05,k[0]+k[1]+.10,t));m=Math.max(m,k[2]*u);}return m;}   // [başlangıç, süre, açıklık 0..3]
function tempo(t,hz,a,b){return a+(b-a)*(.5-.5*Math.cos(t*hz*6.2832))*(.75+.25*Math.sin(t*hz*2.3));}
var AGIZ={   // o ana uygun ağız: içerken kapalı, işe bakarken ciddi, bağırırken açık
 latte:function(t){var ic=s01(.55,.95,t)*(1-s01(2.35,2.6,t));return mix(Math.max(1-.35*ic,hece(t,[[2.62,.40,3],[3.30,.42,3],[3.90,.42,3],[4.55,.35,2.4]])),0,ic);},
 fero:function(t){var ci=s01(.45,.8,t)*(1-s01(1.52,1.6,t));return mix(Math.max(1,hece(t,[[1.60,.42,3],[2.75,.30,2.2],[3.22,.55,3],[4.02,.60,3],[4.85,.3,2]])),0,ci);},
 lort:function(t){return Math.max(1,hece(t,[[1.03,.22,2.6],[1.40,.22,2.6],[1.77,.24,3],[2.95,.26,2.3],[3.30,.34,3],[4.0,.24,2],[4.36,.24,2.4]]));},
 josh:function(t){return Math.max(1,hece(t,[[.95,.55,1.9],[1.85,.55,2.1],[2.85,.50,1.8],[3.65,.70,2.2],[4.75,.35,1.7]]));},   // ninni mırıldanır
 meto:function(t){return Math.max(1,hece(t,[[.45,.25,1.8],[1.35,.95,3],[2.75,.45,2.6],[3.32,.60,3],[4.25,.45,2.6]]));},
 zipla:function(t){return Math.max(1,hece(t,[[.55,.45,3],[1.35,.45,3],[2.12,.65,3],[3.05,.30,2.5],[3.55,.30,2.7],[4.05,.30,2.5],[4.5,.30,2.7]]));},
 alkis:function(t){return mix(1,tempo(t,1.35,1,3),s01(.25,.6,t));},
 tekme:function(t){return tempo(t+.2,.55,1.2,3);},
 kacti:function(t){return hece(t,[[.02,.75,3],[1.35,.40,1],[2.75,.80,1],[4.75,.35,1.2]]);},   // "aaah" → dudak büker → oflar
 direk:function(t){return hece(t,[[.0,.50,3],[.85,.35,2],[3.05,.30,2],[3.45,.30,2.4],[3.95,.40,2],[4.6,.3,1.3]]);}};   // "olamaz!" ... "nasıl girmez?"
function kirp(t,tohum,gol){var s=0,i,k=.55+tohum*.35;for(i=0;i<40&&k<t+.3;i++){var x=(t-k)/.17;if(x>0&&x<1)s=Math.max(s,Math.sin(Math.PI*x));var f=Math.sin((i+1)*12.9898+tohum*78.2)*43758.5453;f-=Math.floor(f);k+=(gol?1.7:1.5)+f*1.9;if(f>.82)k-=1.45;}return clamp(s*1.35,0,1);}
function yuzHali(id,ad,gol,tur,t,olcu){
 var dn=t%(SURE+.6),A=gol?(AGIZ[(ad||'').replace('+','')]||(ad===undefined||ad===''?AGIZ.alkis:AGIZ.tekme)):AGIZ[tur==='direk_disari'?'direk':'kacti'],a=clamp(A(dn),0,3),i=Math.min(2,Math.floor(a)),g=kirp(t,({meto:0,lort:1,fero:2,latte:3,josh:4})[id]||0,gol);
 if(!gol){var yum=tur==='direk_disari'?s01(1.0,1.15,dn)*(1-s01(2.0,2.2,dn)):s01(.75,.95,dn)*(1-s01(1.65,1.85,dn));g=Math.max(g,yum);}   // acı: gözler bir süre kapalı
 else if(ad==='latte')g=Math.max(g,s01(1.15,1.35,dn)*(1-s01(2.05,2.25,dn)));   // yudumun tadı
 return{agiz:[i,i+1,s01(.32,.68,a-i),g],olcu:[olcu[1],olcu[2],.055*(1-clamp(a/3,0,1))]};}
function tasi(b,i,v){var o=i*16;return[0,1,2].map(function(k){return b[o+k]*v[0]+b[o+4+k]*v[1]+b[o+8+k]*v[2]+b[o+12+k];});}
function ciz(g,o){
 var id=o.id,gol=!!o.gol,t=D.AYAR&&D.AYAR.hareket===false?2:Math.max(0,o.time||0);if(gol&&id==='meto'&&o.sevinc===3)return false;   // Meto'nun breakdance'i: kendi tam 3B kafasıyla (js/meto3d.js); kabartma yüz yandan bozulur
 if(!hazir(id,gol)){yukle(id);return false;}
 var h=sec(id,o),K=D.kaleciBeden._k(),R,p=null,c=null,yaw=Math.PI;
 if(h.dans){var d=D.meto3d._dansDurum[h.dans];if(!d||d.status!=='ready'){D.meto3d._loadDans(h.dans);h={f:zipla};}else{R=D.meto3d._dansPose(t,d.meta,d.frames);yaw=.12;}}
 if(h.f){var dn=t%(SURE+.6),w=t<.25?s01(0,.25,t):1;p=h.f(dn<SURE?dn:0);if(!p.tam){var gz=p.gizli;p=kar(sallan(t),p,dn<SURE?Math.min(w,1-s01(SURE-.35,SURE,dn)):0);p.gizli=dn<SURE?gz:h.f(0).gizli;}c=D.kaleciBeden._coz(durus(p),null);R=D.kaleciBeden._matris(c,0);}
 if(p&&p.ek)h={ad:h.ad+p.ek,f:h.f};var don=DONANIM[h.ad]||{},ust=[[0,CENE+BOY+8,8],[-46,CENE+BOY*.6,8],[46,CENE+BOY*.6,8]].map(function(v){return tasi(R.bones,K.ix.Head,v);});
 if(don.parca){['LeftHand','RightHand'].forEach(function(k){var j=R.joints[K.ix[k]];ust.push([j[0]-70,j[1]+75,j[2]],[j[0]+70,j[1]-40,j[2]]);});}
 var U=D.meto3d._model().meta.unit_m,olc=o.height/(1.80/U),yuz=yuzler[id+'-'+(gol?'mutlu':'uzgun')];
 var pr=function(v){var dd=900-v[2],k=900/dd;return{x:o.x+v[0]*olc*k,y:o.y-(v[1]-8)*olc*k,d:dd};};
 function ek(m){var b=R.joints[K.ix[m]],cy=Math.cos(yaw),sy=Math.sin(yaw);return pr([b[0]*cy+b[2]*sy,b[1],-b[0]*sy+b[2]*cy]);}
 var lf=ek('LeftFoot'),rf=ek('RightFoot'),hv=clamp((o.y-Math.max(lf.y,rf.y))/o.height-.05,0,.5);
 g.save();g.fillStyle='rgba(0,0,0,'+(.30-.4*hv).toFixed(3)+')';g.beginPath();g.ellipse((lf.x+rf.x)/2,o.y+2,o.height*(.21-.2*hv),o.height*.040,0,0,Math.PI*2);g.fill();g.restore();
 var ok=D.meto3d._cizKemik(g,{id:'portre-'+id+(gol?'-m':'-u')+'-'+(h.ad||''),yaw:yaw,viewport:o.viewport,gait:{},project:pr},R,{keskin:true,uclar:ust,gizli:p&&p.gizli,yuzHal:yuzHali(id,h.ad,gol,o.tur,t,KAFA[id][gol?0:1]),boya:function(_,m,src){var a=D.vurusMocap._boya(id,m,src,true);if(m===3){if(don.sag)kavra(a,'Right',don.sag);if(don.sol)kavra(a,'Left',don.sol);}return a;},sirt:function(_,tv){return D.vurusMocap._sirt(id,tv);},
  parca:[{ad:'yuz',ag:kafaAg(KAFA[id][gol?0:1][0]),im:yuz.im,kemik:K.ix.Head}].concat(don.parca?don.parca(K.ix):[])});
 if(!ok)return false;
 if(p&&p.din!==undefined){var zl=ek('LeftHand');VUR.forEach(function(v,i){var u=(p.din-v)/.55;if(u<=0||u>=1)return;g.save();g.globalAlpha=1-u;g.strokeStyle='#ffe08a';g.lineWidth=Math.max(1.5,o.height*.008);var x=zl.x-o.height*.045,y=zl.y-o.height*.055;
  [-1,1].forEach(function(s){[.075,.115].forEach(function(r){g.beginPath();g.arc(x,y,o.height*(r+.05*u),s>0?-.75:Math.PI-.05,s>0?.05:Math.PI+.75);g.stroke();});});g.fillStyle='#ffe9a8';g.shadowColor='#000';g.shadowBlur=4;g.font='bold '+Math.round(o.height*.062)+'px Arial';g.textAlign='center';g.fillText('DİN!',x+(i-1)*o.height*.13+(i===1?o.height*.17:(i-1)*o.height*.08),y-o.height*(.02+.05*u));g.restore();});}
 if(gol&&D.sevinc&&D.sevinc.konfeti&&!(D.AYAR&&D.AYAR.hareket===false))D.sevinc.konfeti(g,o,t);
 if(gol&&D.sevinc){g.save();g.textAlign='center';g.font='bold '+Math.max(11,Math.min(15,o.height*.055))+'px Arial';g.fillStyle='#f5e8ca';g.shadowColor='#000';g.shadowBlur=3;g.fillText(D.sevinc.names[id]||'',o.x,o.y+22);g.restore();}
 return true;}
D.sevinc3d={_kafaAg:kafaAg,yukle:yukle,hazir:hazir,ciz:ciz,SURE:SURE,_durus:durus,_hareket:{imza:IMZA,zipla:zipla,alkis:alkis,kacti:kacti,direk:direk},_sec:sec,_yuzHali:yuzHali};
})(typeof globalThis!=='undefined'?globalThis:window);
