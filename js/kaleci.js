/* Body and leading hands share geometry with the renderer. Outcomes never depend on a forced save probability. */
(function(root){
'use strict';var DT=root.DT,A=DT.AYAR;
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
/* Kaleci topun kale çizgisindeki gerçek noktasını bilmez. Okuma anına (t) kadar uçmuş yolu görür, o andaki hızı
 * (yalnızca t ve ÖNCEKİ örneklerden) düz balistikle çizgiye uzatır: yerçekimi var, Magnus/falso yok. Düz şutta tahmin gerçeğe
 * yakındır; güçlü falsolu şutta falsonun henüz oluşmamış kısmını göremez. Gözlemden önce hareket etmez (startT >= okuma anı). */
function oku(yol,t){
 if(!yol||yol.length<8)return null;
 var end=yol[yol.length-1],i=0;t=Math.min(t,end.t);
 while(i+1<yol.length&&yol[i+1].t<=t)i++;
 var b=yol[i],a=yol[Math.max(0,i-6)],dt=b.t-a.t;if(dt<=1e-9)return null;
 var vx=(b.x-a.x)/dt,vy=(b.y-a.y)/dt,vz=(b.z-a.z)/dt;if(vz<=1e-6)return null;
 var rem=(end.z-b.z)/vz;return {x:b.x+vx*rem,y:b.y+vy*rem-.5*A.yercekimi*rem*rem,t:b.t,arrival:b.t+rem};
}
/* DURAKLAMALI KOŞU ve PANENKA (yalnız antrenman). alisma: bu turda aynı numara kaç kez yapıldı; kaleci alışır.
 * Duraklama: kaleci belli olasılıkla kanar (bir yana kayar, erken yatar). Kanmazsa ayakta bekler, topu görünce atlar. Karar vuruştan ve nişandan bağımsız tohumdan gelir. */
var DUR={kanma:.65,azalma:.13,enAz:.15,okuma:.60},PAN={merkez:.22,artis:.22,enCok:.88};
function durKarar(r,n){var a=r(),b=r(),c=r();return{kandi:a<Math.max(DUR.enAz,DUR.kanma-DUR.azalma*n),yon:b<.5?-1:1,okur:c<DUR.okuma};}
/* Kaleci sensin modu: dalışı oyuncu seçer. h={x,y,t}: dokunulan nokta ve an (vuruşa göre sn); {yok:true}: henüz atlamadı, ortada bekler. */
function insanPlan(h){var K=A.kaleci,var_=!h.yok,hx=var_?clamp(h.x,-3.4,3.4):0,hy=var_?clamp(h.y,.15,2.4):1,dir=Math.abs(hx)>.75?(hx<0?-1:1):0,start=var_?h.t:99,
  x=dir?dir*Math.max(0,Math.abs(hx)-K.elMenzili):hx,Y=dir?clamp(hy-.16,.30,1.7):(hy<.6?.72:hy>1.75?1.35:1),sure=Math.max(.16,K.hareketSabit+1.5*Math.hypot(x,Y-1)/K.penaltiHiz),son=start+sure,bal=dir?dalisK10(1,Y,start,sure,.30):null;
 function konum(t){if(t<start)return{x:0,y:1,poz:'bekle',yon:0,ilerleme:0,eylem:'bekle',eskiKol:false,low:false,high:false,block:0,landing:false,recovery:0,airborne:false};
  var u=clamp((t-start)/sure,0,1),e=u*u*(3-2*u),y=1+(Y-1)*e,in_=false,rec=0,eg;if(bal){y=bal.y(t);in_=t>=bal.iniz;rec=in_?clamp((t-bal.iniz-.25)/1.15,0,1):0;eg=bal.egim(t);if(rec)y=.30+.70*rec;}
  var dal=dir!==0&&t>=bal.tDal&&rec<1,hu=clamp((t-start)/.14,0,1);
  return{x:x*e,y:y,poz:dal?'dal':'bekle',yon:dal?dir:0,ilerleme:u,egim:eg,eylem:dir?'dal':'bekle',eskiKol:false,low:hy<.6&&rec<1,high:hy>1.75&&t<son+.4,block:0,reachHeight:1+(hy-1)*hu*hu*(3-2*hu),reachBlend:hu,landing:in_&&dir!==0,recovery:rec,airborne:dal&&!in_};}
 return{onKarar:true,insan:true,kararYon:dir,baslamaT:start,yanlisKose:false,merkezHatasi:false,eylem:dir?'dal':'bekle',tepki:start,okumaT:start,sans:false,hedefX:x,hedefY:Y,okunanX:hx,okunanY:hy,gozlemler:[],konum:konum,cizimKonum:konum};}
function planla(target,tip,practice,noise,T,options){
 if(options&&options.insan)return insanPlan(options.insan);
 if(options&&options.dur&&tip==='penalti')return penaltiPlan(practice,noise,options);
 if(options&&options.panenka&&tip==='penalti')return penaltiPlan(practice,noise,options);
 if(options&&options.penaltiTahmin&&tip==='penalti'){
  /* Kural 10 (yalnız antrenman/hedef): YAVAŞ penaltıda (varış 0,9 sn'den geç) kaleci vuruşla birlikte yere yatmaz; topu izler (frikikteki gibi yan adım, geç dalış).
   * Hızlı penaltıda yön vuruştan önce seçilir (rules 9) ve değişmez. Yavaş toptan sonra yanlış köşe yok. */
  if(options.kural10===true){var yavas=gozlem(options.yol||[],.13+(practice?.025:0),options.D,true);if(yavas&&yavas.arrival>.9)return takipPlan(tip,practice,noise,Object.assign({},options,{decision:1}));}
  return penaltiPlan(practice,noise,options);
 }
 if(options&&options.akilliFrikik&&tip==='frikik')return takipPlan(tip,practice,noise,Object.assign({},options,{kural10:true,frikikAI:true}));
 if(options&&options.takipFizigi)return takipPlan(tip,practice,noise,options);
 var K=A.kaleci,reaction=K.tepki[tip]+(practice?A.antrenman.tepkiEk:0);
 options=options||{};var decision=options.decision===undefined?1:options.decision;
 var okumaT=Math.min(reaction+K.okumaGecikme[tip],T*.85),seen=oku(options.yol,okumaT);
 var gx=(seen?seen.x:target.x)+noise()*K.hedefGurultuX,gy=clamp((seen?seen.y:target.y)+noise()*K.hedefGurultuY,.15,2.6);
 // Yanlış kararların zarı (decision) resmi turda ODA+VURUŞ başına ortak tohumdan gelir: beş arkadaşın kaleci koşulu aynıdır.
 var sans=true;
 var central=Math.abs(gx)<=K.merkezEsik;
 var wrong=sans&&tip==='penalti'&&!central&&decision<K.penaltiYanlisKose;
 var lapse=sans&&tip==='frikik'&&central&&decision<K.frikikMerkezHatasi;
 var direction=gx<0?-1:1,action=Math.abs(gx)<K.merkezEsik?'bekle':'dal';
 if(wrong){gx=-gx;direction=-direction;action='dal';}
 if(lapse){direction=decision<K.frikikMerkezHatasi/2?-1:1;gx=direction*3.0;action='dal';}

 var endX=action==='dal'?clamp(gx-direction*K.elMenzili,tip==='frikik'?-2.85:-2.72,tip==='frikik'?2.85:2.72):clamp(gx,-.42,.42);
 var endY=action==='dal'?clamp(gy-.16,.30,tip==='penalti'?1.70:1.6):(gy<.6?.72:(gy>1.75?1.35:1));
 var duration=K.hareketSabit+Math.hypot(endX,endY-1)/(tip==='frikik'?(practice?K.frikikHiz-A.antrenman.hizAzalt:K.frikikHiz):(practice?K.penaltiHiz-A.antrenman.hizAzalt:K.penaltiHiz));
 var arrival=options.enerjiFizigi&&seen?seen.arrival:T;
 var startT=Math.max(okumaT,arrival-duration-.04),endT=startT+duration;   // gözlemden önce hareket yok
 function konum(t){var u=clamp((t-startT)/duration,0,1),e=u*u*(3-2*u),after=Math.max(0,t-endT-.04);
  var dive=action==='dal'&&u>.18,ground=dive?.30:(gy<.6?.72:1),y=1+(endY-1)*e;
  if(u===1&&y>ground)y=Math.max(ground,y-.5*A.yercekimi*after*after);
  var landed=u===1&&y<=ground+1e-6,landingT=endT+.04+Math.sqrt(2*Math.max(0,endY-ground)/A.yercekimi);
  var recovery=landed?clamp((t-landingT-.22)/1.15,0,1):0;
  if(recovery>0)y=ground+(1-ground)*recovery;
  return {eskiKol:!options.sabitKol,x:endX*e,y:y,ilerleme:u,yon:dive?direction:0,
   poz:dive&&recovery<1?'dal':'bekle',low:gy<.6&&recovery<1,high:gy>1.75&&t<endT+.6,eylem:action,
   landing:landed&&dive,recovery:recovery,airborne:y>ground+.01,block:tip==='frikik'&&central&&!lapse?Math.min(1,u*2)*Math.max(0,1-Math.max(0,t-endT-.2)/.25):0};}
 function cizimKonum(t){return konum(t);}

 return {yanlisKose:wrong,merkezHatasi:lapse,eylem:action,tepki:reaction,okumaT:okumaT,sans:sans,konum:konum,cizimKonum:cizimKonum,hedefX:endX,hedefY:endY,okunanX:gx,okunanY:gy};
}
// Rules 6: observations contain only past samples. The goal plane is known
// field geometry; the actual landing point/flight duration are never inputs.
function gozlem(path,t,D,yerTakibi){
 var i=0;while(i+1<path.length&&path[i+1].t<=t+1e-10)i++;
 if(i<12||t-path[i].t>.025)return null;
 // Zemin darbesi, hız ve ivmeyi bir anda değiştirir (sekme + sürtünme darbesi). Pencere bir yer temasını kapsıyorsa bu gözlem güvenilmezdir:
 // atla, önceki plan geçerli kalsın. Aksi halde kaleci sekmeden hemen sonra yanlış varış tahminiyle erken dalıp kalıcı olarak yanlış yere gider.
 if(yerTakibi){var zemin=A.kale.topYaricap+.004;for(var j=i-11;j<=i;j++)if(path[j].y<=zemin&&path[j-1].y>zemin)return null;}
 var b=path[i],a=path[i-6],c=path[i-12],dt=b.t-a.t,dt0=a.t-c.t;
 if(dt<.001||dt0<.001)return null;
 var v=['x','y','z'].map(k=>(b[k]-a[k])/dt),prev=['x','y','z'].map(k=>(a[k]-c[k])/dt0);
 var acc=v.map((x,j)=>clamp((x-prev[j])/((dt+dt0)/2),-20,20));
 v=v.map((x,j)=>x+acc[j]*dt/2);
 // Ground impact is an impulse, not a sustained upward acceleration.
 if(b.y<=.115){v[1]=0;acc[1]=0;}else if(acc[1]>0){var q=path[i-2];v[1]=(b.y-q.y)/(b.t-q.t);acc[1]=-A.yercekimi;}
 if(v[2]<=.1||b.z>=D)return null;
 var remain=clamp((D-b.z)/v[2],0,2),x=b.x,y=b.y,z=b.z;
 // Short forward estimate using the acceleration visible in recent motion.
 // Lateral curvature decays with air speed; no access to hidden ball spin.
 for(var elapsed=0;elapsed<2&&z<D;elapsed+=.025){var h=Math.min(.025,(D-z)/Math.max(v[2],.1));
  x+=v[0]*h+.5*acc[0]*h*h;y+=v[1]*h+.5*acc[1]*h*h;z+=v[2]*h+.5*acc[2]*h*h;
  v=v.map((q,j)=>q+acc[j]*h);acc[0]*=.985;acc[2]*=.985;
  if(y<.11){y=.11;v[1]=Math.max(0,-v[1]*.35);acc[1]=-A.yercekimi;}
  remain=elapsed+h;if(v[2]<=.1)break;
 }
 return {x:x,y:y,t:b.t,arrival:b.t+remain};
}
// Rules 9: choose BEFORE the kick from an independent seeded draw. No aim,
// final target, flight duration or future samples can affect the lateral dive.
var MERKEZ14=.38;
function penaltiPlan(practice,noise,o){
 var K=A.kaleci,decision=o.preDecision===undefined?.5:o.preDecision;
 var sv=o.kural10===true?clamp(o.seviye||0,0,1):0;   // hayatta kal modunda kaleci seviyesi (0..1)
 /* Kural 10 (antrenman/hedef; resmi kupa rules 9 aynı): kaleci daha sık yerinde kalır (%24), dalışlar kısa da olabilir (%45 oranında 1,0-1,9 m) ve yerinde kalan kaleci topu gördükten sonra yana kayabilir:
  * ortaya (falsolu da) giden şut artık %95 değil ~%65-75 gol. Rules 9 ve eski kayıtlar değişmez. */
 /* Kural 14 (kaleciV14): ortaya atılan penaltı her güçte %93-100 gol oluyordu (kaleci %8-14 ihtimalle yerinde kalıyor, kalınca da topa kaymıyordu). Artık kaleci daha sık yerinde kalır
  * (MERKEZ14) ve yerinde kalınca topu görüp ona kayar; ortası köşelerden daha kolay değildir. Kural 13 ve öncesi kayıtlar aynen tekrarlanır. */
 var V14=o.kaleciV14===true,k10=!!o.kural10,merkez=V14?MERKEZ14:o.kaleciV13?(k10?.14:.08):(k10?.24:.14),dir=decision<merkez?0:decision<(1+merkez)/2?-1:1,start=-.10,x=dir*2.20;
 if(o.panenka&&!o.dur){merkez=Math.min(PAN.enCok,PAN.merkez+PAN.artis*(o.alisma||0));dir=decision<merkez?0:decision<(1+merkez)/2?-1:1;x=dir*2.20;}
 var ipucu=0;if(o.dur&&o.dur.kandi){dir=o.dur.yon;x=dir*2.20;start=-.22;ipucu=dir*.60;}   // kandı: önce yarım adım kayar, sonra erken yatar
 else if(o.dur){var by=o.hedefX<-.9?-1:o.hedefX>.9?1:0;dir=o.dur.okur?by:(by?(o.dur.yon>0?-by:0):o.dur.yon);x=dir*2.20;}   // kanmadı: ayakta bekler, %60 şutçunun gövdesinden yönü okur; ipucu vermez
 if(k10&&dir&&!o.dur){var ex=o.preExtent===undefined?.5:o.preExtent;x=dir*(ex<.55?2.20:1.0+.9*((ex-.55)/.45));}
 /* Kaleci sezgisi (yalnız hayatta kal): seviye arttıkça, belli bir olasılıkla (en çok %45) kaleci doğru köşeyi seçer. Seçim yine vuruştan ÖNCE yapılmış olur (görüntüde değişmez), yalnız isabeti artar. */
 if(sv>0&&o.hedefX!==undefined&&(o.decision===undefined?1:o.decision)<.45*sv)dir=o.hedefX<-.9?-1:o.hedefX>.9?1:0,x=dir*2.20;
 var vmax=K.penaltiHiz-(practice?A.antrenman.hizAzalt*(1-sv):0)+sv*1.2;   // hayatta kal modunda kaleci seviyesi (0..1): +1,2 m/sn'ye kadar hız
 var duration=K.hareketSabit+1.5*Math.abs(x)/vmax,end=start+duration;
 var readT=.13+(practice?.025:0),seen=gozlem(o.yol||[],readT,o.D,true);
 if((k10||V14)&&!dir&&seen){x=clamp(seen.x,-.9,.9);start=readT;duration=K.hareketSabit+1.5*Math.abs(x)/vmax;end=start+duration;}   // yerinde kalan kaleci topun yönüne kayar (kural 10)
 // Only height is read after the shot. Lateral commitment cannot be corrected.
 var heightNoise=noise()*K.hedefGurultuY,reads=[];
 for(var rt=readT;rt<=1.3;rt+=.10){var observed=gozlem(o.yol||[],rt,o.D,true);if(observed)reads.push({t:rt,x:observed.x,y:clamp(observed.y+heightNoise,.15,2.6)});}
 var gy=seen?clamp(seen.y+heightNoise,.15,2.6):1;
 var targetY=dir?clamp(gy-.16,.30,1.7):(gy<.6?.72:gy>1.75?1.35:1);
 var heightDuration=Math.max(.22,1.5*Math.abs(targetY-1)/4.0),heightEnd=readT+heightDuration;
 var fallStart=Math.max(end,heightEnd)+.04,ground=dir?.30:(gy<.6?.72:1);
 var landingT=fallStart+Math.sqrt(2*Math.max(0,targetY-ground)/A.yercekimi);
 var bal=(dir&&o.balistik===true)?dalisK10(1,targetY,start,Math.max(end,heightEnd)-start,.30):null;   // yalnız kupa dışı modlar
 function konum(t){
  var u=clamp((t-start)/duration,0,1),e=u*u*(3-2*u),v=clamp((t-readT)/heightDuration,0,1),ve=v*v*(3-2*v);
  var y=1+(targetY-1)*ve;
  if(t<readT)y=1+.035*Math.sin(Math.PI*u);
  if(t>fallStart)y=Math.max(ground,y-.5*A.yercekimi*Math.pow(t-fallStart,2));
  var landed=t>=landingT,recovery=landed?clamp((t-landingT-.25)/1.15,0,1):0,egim;
  if(bal){y=bal.y(t);landed=t>=bal.iniz;recovery=landed?clamp((t-bal.iniz-.25)/1.15,0,1):0;egim=bal.egim(t);}
  if(recovery)y=ground+(1-ground)*recovery;
  var dive=dir!==0&&(bal?t>=bal.tDal:u>.08)&&recovery<1,observed=t>=readT,handY=1;
  for(var i=0;i<reads.length&&reads[i].t<=t;i++){var hu=clamp((t-reads[i].t)/.10,0,1);handY+=(reads[i].y-handY)*hu*hu*(3-2*hu);}
  var kay=ipucu?clamp((t+1.45)/.40,0,1):0;kay=ipucu*kay*kay*(3-2*kay);
  if(ipucu&&t<start)return{x:kay,y:1,poz:'bekle',yon:0,ilerleme:0,eylem:'bekle',eskiKol:false,low:false,high:false,block:0,landing:false,recovery:0,airborne:false,yuruyor:t>-1.45&&t<-1.05,adimFaz:(t+1.45)*2.4};
  return {x:x*e+kay*(1-e),y:y,poz:dive?'dal':'bekle',yon:dive?dir:0,ilerleme:u,egim:egim,eylem:dir?'dal':'bekle',eskiKol:false,
    low:observed&&gy<.6&&recovery<1,high:observed&&gy>1.75&&t<fallStart+.4,block:0,
    reachHeight:observed?handY:undefined,reachBlend:clamp((t-readT)/.14,0,1),
    landing:landed&&dir!==0,recovery:recovery,airborne:dive&&!landed};
 }
 return {onKarar:true,kararYon:dir,kandi:o.dur?o.dur.kandi:undefined,baslamaT:start,yanlisKose:!!(seen&&dir&&Math.abs(seen.x)>.75&&dir*seen.x<0),merkezHatasi:false,
  eylem:dir?'dal':'bekle',tepki:start,okumaT:readT,sans:true,hedefX:x,hedefY:targetY,okunanX:seen?seen.x:0,okunanY:gy,
  gozlemler:reads,konum:konum,cizimKonum:konum};
}
/* BALİSTİK DALIŞ (options.balistik===true: oyun bunu yalnız kupa DIŞI modlarda gönderir; kupa ve sunucu hesabı DEĞİŞMEZ).
 * Eskiden kalecinin merkezi hedef yüksekliğine "yumuşak ara değer"le çıkıyor, gövde yan hareketin ilerleyişiyle hızla yatıyordu: kaleci yere paralel hâlde yerden ≈1 m yüksekte
 * yan yan YÜKSELİYORDU (itiş yok, fiziksel olarak imkânsız). Şimdi: çömelme → itiş → yerçekimi altında parabol; gövde itişle birlikte yatar (kalkışta dik, zirvede yatay). */
function dalisK10(y0,yT,tS,dur,yer){var g=A.yercekimi,tH=tS+Math.max(.14,dur),h=yT-y0,vy=0,tj,tau,zirve=0,iniz;
 if(h>.03){tau=Math.max(.16,Math.min(.46,dur*.9));tj=Math.max(tS-.02,tH-tau);tau=Math.max(.1,tH-tj);vy=(h+.5*g*tau*tau)/tau;zirve=vy/g;iniz=tj+(vy+Math.sqrt(vy*vy+2*g*Math.max(0,y0-yer)))/g;}
 else{var dusus=Math.max(0,y0-yT);tj=Math.max(tS,tH-Math.sqrt(2*dusus/g));zirve=0;iniz=tj+Math.sqrt(2*Math.max(0,y0-yer)/g);}
 function sm(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
 var egimBas=tj-.05,egimSure=Math.max(.16,zirve>0?zirve+.06:tH-tj+.06);
 return{tj:tj,vy:vy,iniz:iniz,zirve:zirve,tDal:tj-.05,
  y:function(t){if(t<tj){var d=t>tj-.12?.09*Math.sin(Math.PI*(t-(tj-.12))/.12):0;return y0-d;}var u=t-tj,y=y0+vy*u-.5*g*u*u;return y<yer?yer:y;},
  egim:function(t){return sm((t-egimBas)/egimSure);}};}
function takipPlan(tip,practice,noise,o){
 var K=A.kaleci,sv=o.kural10===true?clamp(o.seviye||0,0,1):0,pYK=K.penaltiYanlisKose*(1-sv*.85),pFM=K.frikikMerkezHatasi*(1-sv*.85)*(o.frikikAI?.4:1),first=K.tepki[tip]+(o.kural10&&tip==='frikik'?(o.frikikAI?.02:.05):K.okumaGecikme[tip])+(practice?A.antrenman.tepkiEk*(1-sv):0)-sv*.04-(o.kaleciV13&&o.frikikAI?.05:0);   // rules 13: first read 50 ms earlier; historical rules untouched. // seviye: tepki 0,04 sn kısalır, yanlış karar ihtimali %85'e kadar azalır   // kural 10: frikikte okuma 0,30→0,05 sn
 if(o.gorusT>0)first=Math.max(first,o.gorusT+K.tepki[tip]+(practice?A.antrenman.tepkiEk:0));   // top barajın arkasından çıkınca görülür, normal tepki süresi ondan sonra başlar (yalnız antrenman)
 var nx=noise()*K.hedefGurultuX*(o.frikikAI?.75:1),ny=noise()*K.hedefGurultuY*(o.frikikAI?.75:1),decision=o.decision===undefined?1:o.decision;
 var vmax=(tip==='frikik'?K.frikikHiz:K.penaltiHiz)-(practice?A.antrenman.hizAzalt*(1-sv):0)+sv*1.2;
 var segments=[],wrong=false,lapse=false,chosen=false,reads=[];
 function idle(){return {x:0,y:1,poz:'bekle',yon:0,ilerleme:0,eylem:'bekle',eskiKol:false,low:false,high:false,block:0,landing:false,recovery:0,airborne:false};}
 function sample(seg,t){
  if(!seg)return idle();var u=clamp((t-seg.start)/seg.duration,0,1),e=seg.walk?u:u*u*(3-2*u),dive=seg.action==='dal'&&u>.18;
  var ground=dive?.30:(seg.gy<.6?.72:1),y=seg.origin.y+(seg.y-seg.origin.y)*e,end=seg.start+seg.duration,bal=null,egim;
  if(o.balistik===true&&seg.action==='dal'&&!seg.walk){if(!seg.bal)seg.bal=dalisK10(seg.origin.y,seg.y,seg.start,seg.duration,.30);bal=seg.bal;dive=t>=bal.tDal;ground=dive?.30:ground;}   // balistik dalış (kupa dışı)
  if(u===1)y=Math.max(ground,y-.5*A.yercekimi*Math.pow(Math.max(0,t-end-.04),2));
  var landingT=end+.04+Math.sqrt(2*Math.max(0,seg.y-ground)/A.yercekimi),landed=u===1&&y<=ground+1e-6;
  if(bal){y=bal.y(t);landingT=bal.iniz;landed=t>=bal.iniz;egim=bal.egim(t);}
  var recovery=landed?clamp((t-landingT-.22)/1.15,0,1):0;if(recovery)y=ground+(1-ground)*recovery;
  return {x:seg.origin.x+(seg.x-seg.origin.x)*e,y:y,poz:dive&&recovery<1?'dal':'bekle',yon:dive?seg.dir:0,
   ilerleme:u,egim:egim,eylem:seg.action,eskiKol:false,low:seg.gy<.6&&recovery<1,high:seg.gy>1.75&&t<end+.6,
   block:tip==='frikik'&&seg.central&&!lapse?(seg.blokT!==undefined?clamp((t-seg.blokT)/.25,0,1):Math.min(1,u*2)):0,landing:landed&&dive,recovery:recovery,airborne:dive&&!landed,
   yuruyor:!!seg.walk&&u<1,adimFaz:t*2.4};
 }
 for(var t=first;t<=8;t+=(o.frikikAI?(o.kaleciV13?.06:.075):.10)){
  var old=segments[segments.length-1],current;
  if(o.kural10===true){while(segments.length&&segments[segments.length-1].at>t)segments.pop();current=konum(t);}   // henüz başlamamış dalış planı yenisiyle değişir
  else current=sample(old,t);
  // Once a dive starts its momentum is committed. No mid-air teleport/reversal.
  if(old&&current.poz==='dal')break;
  var seen=gozlem(o.yol||[],t,o.D,o.yerTakibi===true);if(!seen)continue;
  var gx=seen.x+nx,gy=clamp(seen.y+ny,.15,2.6),central=Math.abs(gx)<=K.merkezEsik;
  if(!chosen){wrong=tip==='penalti'&&!central&&decision<pYK;lapse=tip==='frikik'&&central&&decision<pFM;chosen=true;}
  var kalan=seen.arrival-t,yavasTop=o.kural10===true&&kalan>1.2;   // kural 10: varışa 1,2 sn'den fazla var = yavaş top
  if(!yavasTop){if(wrong)gx=-gx;if(lapse)gx=(decision<pFM/2?-1:1)*3;}   // yavaş şutta kasıtlı hata yok (kaleci topu açıkça görür)
  /* Kural 10: kaleci topun hattına yürüyerek ulaşabiliyorsa (kalan süre ≥ yürüme süresi + 0,15 sn) DALMAZ; ayakta ya da çömelerek karşılar. Dalış yalnız yürüyerek yetişemeyeceği hızlı toplar için. */
  var yurur=o.kural10===true&&kalan>=Math.abs(clamp(gx,-3.3,3.3)-current.x)/2.8+.15;
  var dir=gx<current.x?-1:1,action=o.kural10===true?((yurur||(Math.abs(gx-current.x)<.35&&gy<=2.1))?'bekle':'dal'):(Math.abs(gx-current.x)<K.merkezEsik?'bekle':'dal');
  var x=action==='dal'?clamp(gx-dir*K.elMenzili,-2.85,2.85):clamp(gx,-2.85,2.85);
  var y=action==='dal'?clamp(gy-.16,.30,1.7):(gy<.6?.72:(gy>1.75?1.35:1));
  // Smoothstep peak speed is 1.5 times average. Bound body speed accordingly.
  var duration=K.hareketSabit+1.5*Math.hypot(x-current.x,y-current.y)/vmax;
  var seg;
  if(o.kural10===true){
   /* Kural 10 (yalnız antrenman/hedef; kupa eski): kaleci topu beklerken DONMAZ. Dalışı eskisi gibi topun varışına göre önceden zamanlar
    * (gözlem yer sekmesinde kesilse bile geç kalmaz), ama o ana kadar topun gideceği yana yan adımla yürür (2,8 m/sn) ve dalışa bulunduğu yerden başlar. */
   var YURU=2.8,wx=clamp(gx,-2.2,2.2);
   if(action==='dal'){
    var pay=o.kaleciV13&&o.frikikAI?.17:.12,xs=current.x,dur=duration,st=Math.max(t,seen.arrival-dur-pay);
    for(var it=0;it<2;it++){var wd=wx-current.x;xs=current.x+(wd<0?-1:1)*Math.min(Math.abs(wd),YURU*Math.max(0,st-t));dur=K.hareketSabit+1.5*Math.hypot(x-xs,y-current.y)/vmax;st=Math.max(t,seen.arrival-dur-pay);}   // yavaş/sekmeli topta varış tahmini ±0,1 sn şaşar: 0,12 sn pay
    if(st>t+1e-6)segments.push({at:t,start:t,duration:Math.max(.02,Math.abs(xs-current.x)/YURU),origin:current,x:xs,y:current.y,gy:gy,dir:xs<current.x?-1:1,central:central,action:'bekle',walk:true,blokT:seen.arrival-.45});
    seg={at:st,start:st,duration:dur,origin:{x:xs,y:current.y},x:x,y:y,gy:gy,dir:dir,central:central,action:'dal',blokT:seen.arrival-.45};
   }else{
    var hx=clamp(gx,-3.3,3.3),yy=kalan>.55?1:y;   // topa >0,55 sn varsa dik yürür; son anda alçak topa çömelir
    seg={at:t,start:t,duration:Math.max(.1,Math.abs(hx-current.x)/YURU),origin:current,x:hx,y:yy,gy:gy,dir:hx<current.x?-1:1,central:central,action:'bekle',walk:true,blokT:seen.arrival-.45};
   }
  }else{
   seg={at:t,start:Math.max(t,seen.arrival-duration-.09),duration:duration,origin:current,x:x,y:y,gy:gy,dir:dir,central:central,action:action};
  }
  segments.push(seg);reads.push({t:t,x:gx,y:gy});
 }
 function konum(t){var seg=null;for(var i=0;i<segments.length&&segments[i].at<=t;i++)seg=segments[i];return sample(seg,t);}
 var last=segments[segments.length-1];
 return {yanlisKose:wrong,merkezHatasi:lapse,eylem:last?last.action:'bekle',tepki:K.tepki[tip],okumaT:first,sans:true,
  konum:konum,cizimKonum:konum,hedefX:last?last.x:0,hedefY:last?last.y:1,okunanX:reads.length?reads[reads.length-1].x:0,okunanY:reads.length?reads[reads.length-1].y:1,gozlemler:reads};
}
function model(k){
 if(k.poz!=='dal')return {w:1.25,h:1.85,shapes:[[-.32,-.84,.32,.75]], hands:[[-.46,.0], [.46,.0]], pose:k.saved?2:(k.low?1:0)};
 return {w:2.5,h:1.05,shapes:[[-1.10,-.24,1.10,.30]],hands:[[k.yon*1.04,.16]],pose:k.ilerleme<.55?3:4};
}
function tutarMi(plan,t,p){return DT.model3d.ballHits(plan.konum(t),p,A.kale.topYaricap,plan.D);}

DT.kaleci={durKarar:durKarar,planla:planla,tutarMi:tutarMi,model:model,siluet:function(k){return DT.KALECI_SILUET[k.poz==='dal'?(k.yon<0?1:2):0];}};
})(typeof globalThis!=='undefined'?globalThis:window);
