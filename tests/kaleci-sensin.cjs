/* 20261222m: Kaleci sensin modu. */
const fs=require('fs'),path=require('path'),assert=require('assert'),kok=path.resolve(__dirname,'..');
for(const n of ['ayar','veri','model3d','baraj','kaleci','ucus','fizik','hedef','puan','kalecimod'])(0,eval)(fs.readFileSync(path.join(kok,'js',n+'.js'),'utf8'));
const D=globalThis.DT,M=D.kalecimod,P=D.AYAR.pozisyonlar[0],N=500,oyun=fs.readFileSync(path.join(kok,'js/oyun.js'),'utf8'),html=fs.readFileSync(path.join(kok,'index.html'),'utf8');
const oran=f=>{let k=0;for(let i=0;i<N;i++){const tur=i*104729+7,a=M.atis(tur,i%5,0);if(D.fizik.hesapla(M.girdi(P,a,f(a,i,tur),tur^991)).sonuc==='kurtaris')k++;}return k/N;};
const yer=(a,t)=>({x:a.aim.x,y:a.aim.y,t}),tam=oran(a=>yer(a,0)),erken=oran(a=>yer(a,-.5)),gec=oran(a=>yer(a,.35)),rast=oran((a,i)=>({x:i%2?2.5:-2.5,y:i%4<2?1.7:.6,t:-.1})),sev=oran((a,i,t)=>{const b=M.BOLGE[M.sevilen(t)];return{x:b[0]*2.5,y:b[1]?1.7:.6,t:-.1};});
assert(tam>.7,'doğru yer ve an '+tam);assert(erken<.2&&gec<.45,'erken '+erken+' geç '+gec);assert(rast<.3&&sev>rast+.1,'köşeyi çözmek işe yarar '+rast+' → '+sev);
for(let i=0;i<200;i++){const a=M.atis(i*31+1,i%5,0),d=yer(a,-.1);assert.equal(M.degistir(a,d,i),a,'zamanında atlayınca şut değişmez');assert.equal(M.degistir(a,null,i),a);assert.deepEqual(M.atis(i*31+1,i%5,0),a,'aynı tohum aynı şut');
 const g0=M.girdi(P,a,null,i),r0=D.fizik.hesapla(g0),r1=D.fizik.hesapla(M.girdi(P,a,{x:2,y:1,t:.1},i));assert.equal(r0.speed,r1.speed,'atlama topun uçuşunu değiştirmez');
 const k=r1.kaleci;let e=null;for(let t=-1.5;t<2.5;t+=1/60){const q=k.konum(t);assert(Number.isFinite(q.x+q.y));if(t<.1)assert.equal(q.x,0,'dokunmadan kıpırdamaz');if(e)assert(Math.hypot(q.x-e.x,q.y-e.y)*60<13,'sıçrama yok');e=q;}}
assert((oyun.match(/kaleci' && \(!me\|\|me\.player!==karakter\)/g)||[]).length===1,'sahiplik kontrolünden yalnız antrenman ve kaleci modu muaf');assert(/if\(!me && mod==='resmi'\)/.test(oyun),'kupa giriş ister');
for(const id of ['btnKaleci','kaleciDurum','kalPanel','kalNot','kalHazir'])assert(html.includes('id="'+id+'"'),id);
console.log('PASS kaleci sensin: tam %'+Math.round(tam*100)+', erken %'+Math.round(erken*100)+', geç %'+Math.round(gec*100)+', rastgele %'+Math.round(rast*100)+', sevilen köşe %'+Math.round(sev*100));
