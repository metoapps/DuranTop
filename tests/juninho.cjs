// Juninho vuruşu: yalnız bayrakla ve sarı bölge + yeterli güçle açılır; bayraksız her şey bit düzeyinde aynı; aynı tohum aynı uçuş; dönüş yok; sapma sınırlı. Hedef sesleri: sınırlı tepe, seriyle yükselen perde.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path'),KOK=path.join(__dirname,'..');
const r={DT:{}};vm.createContext(r);for(const n of ['ayar','model3d','baraj','kaleci','ucus','fizik','hedef'])vm.runInContext(fs.readFileSync(KOK+'/js/'+n+'.js','utf8'),r);
const D=r.DT,P=D.AYAR.pozisyonlar,K=(o)=>Object.assign({contact:{x:0,y:-.3},zaman:.5,seed:3,guc:.85,temasFizigi:true,enerjiFizigi:true,takipFizigi:true,yerTakibi:true,golGeometrisi:true,penaltiTahmin:true,sabitKol:true,antrenman:true,falsoDenge:true,akilliFrikik:true,kaleciV13:true,kaleciV14:true,balistikDalis:true,direkFizigi:true,kural10:true},o);
const J=o=>K(Object.assign({juninho:true},o)),son=x=>JSON.stringify([x.sonuc,x.gecis,x.yol.slice(-1),x.kaleci&&x.kaleci.okumaT]);
// bölge ve güç
assert(D.ucus.juninhoMu({x:0,y:-.3},.8));assert(!D.ucus.juninhoMu({x:0,y:-.3},.5));assert(!D.ucus.juninhoMu({x:0,y:0},1));assert(!D.ucus.juninhoMu({x:.3,y:-.3},1));assert(!D.ucus.juninhoMu({x:0,y:-.7},1));
let n=0;for(const pi of [0,5,9])for(let s=1;s<25;s++)for(const c of [{x:0,y:0},{x:.5,y:-.2},{x:0,y:-.8}]){const a=D.fizik.hesapla(K({pos:P[pi],aim:{x:2.4,y:1.5},contact:c,seed:s})),b=D.fizik.hesapla(J({pos:P[pi],aim:{x:2.4,y:1.5},contact:c,seed:s}));assert.equal(son(a),son(b),'bölge dışı temas değişmez');assert(!('juninho' in a)&&!('juninho' in b));n++;}
for(let s=1;s<20;s++)assert.equal(son(D.fizik.hesapla(K({pos:P[9],aim:{x:2,y:1.6},guc:.5,seed:s}))),son(D.fizik.hesapla(J({pos:P[9],aim:{x:2,y:1.6},guc:.5,seed:s}))),'zayıf vuruşta normal');
assert.equal(son(D.fizik.hesapla(Object.assign(K({pos:P[9],aim:{x:2,y:1.6}}),{kural10:false}))),son(D.fizik.hesapla(Object.assign(J({pos:P[9],aim:{x:2,y:1.6}}),{kural10:false}))),'kupa kuralında bayrak etkisiz');
// etki
const olc=(pos,guc)=>{const a=[];const yon=new Set();for(let s=1;s<120;s++){const g=J({pos,aim:{x:-2.6,y:1.6},seed:s*977,guc}),x=D.fizik.hesapla(g);assert(x.juninho&&x.spinRps<.01,'dönmeyen top');assert.equal(son(x),son(D.fizik.hesapla(g)),'aynı tohum aynı uçuş');a.push(x.sapma);}a.sort((p,q)=>p-q);return[a[60],a[a.length-1]];};
const pen=olc(P[0],1),uzak=olc(P[9],.85);assert(pen[0]>.12&&pen[1]<.6,'penaltı sapması '+pen);assert(uzak[0]>.3&&uzak[0]<.8&&uzak[1]<1.4,'uzak sapma '+uzak);
// önizleme (juninho:true) yalpayı göstermez, nişana gider
const on=D.ucus.energyLaunch(P[9],{x:-2.6,y:1.6},{x:0,y:-.3},0,1,()=>0,1,true,{hata:0,bant:.03,juninho:true},true);assert(on.juninho&&on.sapma===undefined&&Math.hypot(on.son.x+2.6,on.son.y-1.6)<.12,'önizleme nişanda '+JSON.stringify(on.son));
// Uçuş sonrası durum sızmaz
const once=son(D.fizik.hesapla(K({pos:P[9],aim:{x:1,y:1.2},contact:{x:0,y:0}})));D.fizik.hesapla(J({pos:P[9],aim:{x:1,y:1.2}}));assert.equal(once,son(D.fizik.hesapla(K({pos:P[9],aim:{x:1,y:1.2},contact:{x:0,y:0}}))));
// hedef ağı
const h=D.hedef.hesapla(J({pos:D.hedef.pozisyonlar[4],aim:{x:0,y:1.93}}));assert(h.juninho&&h.sapma>=0);
// oyun bağlantısı: yalnız antrenman ve hedef
const oy=fs.readFileSync(KOK+'/js/oyun.js','utf8');assert(/function juninhoAcik\(\)\{return d\.mod==='antrenman'\|\|d\.mod==='hedef';\}/.test(oy));assert(/juninho:juninhoAcik\(\)\|\|undefined/.test(oy));assert(!/juninho\s*:/.test(fs.readFileSync(KOK+'/backend/index.ts','utf8')),'sunucu bayrağı bilmez');
assert(/abdurahmon/.test(fs.readFileSync(KOK+'/UCUNCU-TARAF.md','utf8')),'lisans metni');
// sesler
const q={DT:{},Math};vm.createContext(q);vm.runInContext(fs.readFileSync(KOK+'/js/ses.js','utf8'),q);const S=q.DT.ses.hedefSes;
const perde=d=>{let en=0,f0=0;for(let f=500;f<4200;f+=4){let a=0,b=0;for(let i=2000;i<12000;i++){a+=d[i]*Math.cos(2*Math.PI*f*i/44100);b+=d[i]*Math.sin(2*Math.PI*f*i/44100);}const p=a*a+b*b;if(p>en){en=p;f0=f;}}return f0;};
let ex=0;for(const seri of [1,2,3,5]){const d=S('cin',44100,{seri,puan:4}),p=perde(d);assert(p>ex,'perde seriyle yükselir '+p);ex=p;}
for(const ad of ['cin','halka','agbom','altin']){const d=S(ad,44100,{seri:99,puan:5});let m=0;for(const v of d){assert(Number.isFinite(v));m=Math.max(m,Math.abs(v));}assert(m>.6&&m<.75,ad+' tepe '+m);assert(Math.abs(d[0])<.01&&Math.abs(d[d.length-1])<.01,ad+' tık yok');}
console.log('PASS Juninho vuruşu: '+n+' bölge dışı vuruş birebir; sapma penaltı ort '+pen[0].toFixed(2)+' m, 28 m ort '+uzak[0].toFixed(2)+' m; hedef sesleri temiz');
