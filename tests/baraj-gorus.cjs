/* 20261222k: baraj kalecinin görüşünü kapatır (yalnız antrenman). Bayrak yokken fizik aynı; görüş hattı geometrisi; gerçekçi baraj bedeni ve "Juninho vur" düğmesi (tarayıcı varsa). */
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert'),kok=path.resolve(__dirname,'..');
for(const n of ['ayar','veri','model3d','baraj','kaleci','ucus','fizik','hedef','puan'])(0,eval)(fs.readFileSync(path.join(kok,'js',n+'.js'),'utf8'));
const D=globalThis.DT,P=D.AYAR.pozisyonlar,oyun=fs.readFileSync(path.join(kok,'js/oyun.js'),'utf8');
const G=(pos,aim,seed,guc,ek)=>D.fizik.hesapla(Object.assign({pos,aim,contact:{x:0,y:0},zaman:.5,seed,guc,temasFizigi:true,enerjiFizigi:true,takipFizigi:true,yerTakibi:true,golGeometrisi:true,penaltiTahmin:true,sabitKol:true,antrenman:true,falsoDenge:true,akilliFrikik:true,kaleciV13:true,kaleciV14:true,balistikDalis:true,direkFizigi:true,kural10:true},ek||{}));
// 1) Görüş hattı: tek oyunculu düz baraj, kaleci (0;1,7) z=20
{const b={merkezX:0,merkezZ:9,ux:0,uz:1,px:1,pz:0,oyuncular:[{boy:1.85,off:0,jump:false,v:0,start:9}]},goz={x:0,y:1.7,z:20},yol=(x,y)=>Array.from({length:60},(_,i)=>({t:i*.02,x,y,z:i*.5}));
 assert(Math.abs(D.baraj.gorunurAn(b,yol(0,.5),goz)-.36)<1e-9,'arkadaki top barajı geçince görünür');
 assert.equal(D.baraj.gorunurAn(b,yol(1.5,.5),goz),0,'yandaki top hemen görünür');
 assert.equal(D.baraj.gorunurAn(b,yol(0,3),goz),0,'barajın üstünden aşan yüksek top hemen görünür');
 const z={...b,oyuncular:[{boy:1.85,off:0,jump:true,v:3,start:0}]};assert(D.baraj.gorunurAn(z,yol(0,2.3).map(p=>({...p,t:p.t+.15})),goz)>.15,'zıplayan oyuncu yüksek topu da kapatır');}
// 2) Bayrak yalnız antrenmanda; bayraksız plan görüşten etkilenmez; penaltıda etkisiz
assert.equal((oyun.match(/barajGorus/g)||[]).length,1);assert(/barajGorus:d\.mod==='antrenman'\|\|undefined/.test(oyun),'yalnız antrenman');
const oz=r=>JSON.stringify([r.sonuc,r.gecis,r.olayT,r.kaleci.x,r.kaleci.y]);let once=0,sonra=0,erken=0;
for(const i of [0,1])for(let s=1;s<12;s++)assert.equal(oz(G(P[i],{x:2.8,y:1.2},s,.8)),oz(G(P[i],{x:2.8,y:1.2},s,.8,{barajGorus:true})),'penaltı aynı');
for(const i of [7,8,9])for(const x of [-3,-2.6,2.6,3])for(const y of [.6,1.9,2.2])for(const g of [.7,.8,.9])for(let s=0;s<6;s++){const a=G(P[i],{x,y},s*7919+3,g),b=G(P[i],{x,y},s*7919+3,g,{barajGorus:true});assert.equal(a.sonuc==='baraj',b.sonuc==='baraj','top yolu ve baraj teması değişmez');if(/gol/.test(a.sonuc))once++;if(/gol/.test(b.sonuc))sonra++;
 const gor=D.baraj.gorunurAn(b.baraj,b.yol,{x:0,y:1.72,z:P[i].D-.5}),k=b.kaleci;if(gor>0&&b.sonuc!=='baraj')for(let t=0;t<gor+.2;t+=.05){const c=k.konum?k.konum(t):null;if(c&&Math.abs(c.x)>1e-6)erken++;}}
assert.equal(erken,0,'kaleci topu görmeden ve tepki süresi dolmadan yer değiştirmez');assert(sonra>once*1.5&&sonra<648*.45,'uzak frikik canlanır ama kolaylaşmaz: '+once+' → '+sonra+' / 648');
// 3) Tarayıcı: gerçek beden, altı farklı yüz, şutçunun tamponu silinmez, düğme yazısı
let chromium;for(const n of ['playwright','playwright-core']){try{chromium=require(n).chromium;break;}catch{}}
(async()=>{let b;try{b=await chromium.launch({executablePath:process.env.DT_CHROMIUM||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});}catch(e){if(process.env.DT_CHROMIUM)throw e;console.log('PASS (tarayıcı atlandı) baraj görüşü');return;}
 const s=http.createServer((q,r)=>{let n=decodeURIComponent(q.url.split('?')[0]);if(n==='/')n='/index.html';const f=path.resolve(kok,'.'+n);if(!f.startsWith(kok+path.sep)){r.statusCode=403;return r.end();}fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;return r.end();}r.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png'}[path.extname(f)]||'application/octet-stream');r.end(d);});});await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const err=[];try{const p=await b.newPage({viewport:{width:430,height:932}});p.on('pageerror',e=>err.push(e.message));await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});await p.goto('http://127.0.0.1:'+s.address().port+'/');
  const r=await p.evaluate(async()=>{const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;},pr=(x,y,z)=>{const k=1500/z;return{x:x*k,y:-y*k,d:z,olcek:k};},q={x:0,z:10,boy:1.85,topX:0};
   const once=DT.barajBeden.hazir()||!!DT.barajBeden.uret(pr,q,0,{makeCanvas:mk,dpr:1},'dur');await DT.meto3d.load();await DT.vurusMocap.load();const imza=[],alt=[],tepe=[];
   for(const poz of ['dur','cokus','havada'])for(let i=0;i<6;i++){const o=DT.barajBeden.uret(pr,q,i,{makeCanvas:mk,dpr:1},poz),d=o.c.getContext('2d').getImageData(0,0,o.c.width,o.c.height).data;let h=0,dolu=0,mavi=0,u=1e9,a=0;for(let k=0;k<d.length;k+=4)if(d[k+3]>200){dolu++;h=(h*31+d[k]*3+d[k+1]*5+d[k+2])>>>0;if(d[k+2]>d[k]+40)mavi++;const y=(k/4/o.c.width)|0;u=Math.min(u,y);a=Math.max(a,y);}imza.push(h);if(dolu<6000||mavi<2000)throw new Error('boş baraj resmi '+poz+i+' '+dolu+'/'+mavi);if(poz==='dur'){tepe.push(-(u+o.oy)/150);alt.push((a+o.oy)/150);}}
   document.body.insertAdjacentHTML('beforeend','<canvas id="qq"></canvas>');const C=DT.cizim;C.kur(document.getElementById('qq'),430,932,1);await C.karakterYukle('josh');const gl=DT.meto3d._renderer?DT.meto3d._renderer().gl:null;return{once,imza,alt,tepe,gl:!!gl};});
  assert.equal(r.once,false,'paket yüklenmeden eski çizime bırakır');assert.equal(new Set(r.imza).size,18,'altı oyuncu ve üç poz birbirinden farklı');r.alt.forEach(a=>assert(Math.abs(a)<.07,'ayak yerde: '+a));r.tepe.forEach(t=>assert(t>1.72&&t<1.96,'boy fizikteki boyla uyumlu (1,85 m): '+t));
  const m=fs.readFileSync(path.join(kok,'js/meto3d.js'),'utf8');assert(/id\.indexOf\('baraj'\)===0\?'b'/.test(m),'baraj şutçunun ekran kartı yuvasını kullanmaz');assert(/temasOnay'\)\.textContent=juninhoAcik\(\)&&DT\.ucus\.juninhoMu\(d\.contact\)\?'Juninho vur':'Ortadan vur'/.test(oyun));assert.deepEqual(err,[]);
  console.log('PASS baraj görüşü: 28 m gol '+once+' → '+sonra+' / 648, kaleci görmeden kıpırdamaz; 6 gerçekçi oyuncu, boy '+r.tepe.map(x=>x.toFixed(2)).join(' '));
 }finally{await b.close();s.close();}
})().catch(e=>{console.error(e);process.exit(1);});
