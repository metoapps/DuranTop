// Oyuncuya özel tribün: her oyuncunun rengi, amblemi, bayrağı ve panosu ayrı; karton yazı oyuncunun adını verir; katman sınırı aşılmaz; durgun kipte sabit; öbek resimleri bir kez çizilir.
const fs=require('fs'),assert=require('assert');const C=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');
globalThis.Image=C.Image;let yapilan=0;globalThis.__yapCanvas=(w,h)=>{yapilan++;return C.createCanvas(w,h);};
for(const n of ['ayar','veri','baraj','model3d','kaleci3d','baraj3d','kaleci','ucus','fizik','hedef','ag','puan','tezahurat','futbolcu3d','sevinc','tribun','taraftar','cizim'])(0,eval)(fs.readFileSync(__dirname+'/../js/'+n+'.js','utf8'));
const D=globalThis.DT,F=D.taraftar,ids=['meto','lort','fero','latte','josh'];
let clock=0;Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>clock}});
const html=fs.readFileSync(__dirname+'/../index.html','utf8');assert(html.indexOf('js/taraftar.js')>0&&html.indexOf('js/taraftar.js')<html.indexOf('js/cizim.js'),'sayfada yüklü');
for(const id of ids){const T=F.TAKIM[id];assert(T&&T.led.length>=3&&T.gol&&T.kacti,id+' yazıları');
 let dolu=0;for(let s=0;s<7;s++)for(let k=0;k<T.ad.length*6;k++)if(F._kartonDolu(T.ad,k,s))dolu++;assert(dolu>T.ad.length*8,id+' karton harfleri');for(const h of T.ad){let n=0;for(let s=0;s<7;s++)for(let k=0;k<5;k++)if(F._kartonDolu(h,k,s))n++;assert(n>=8,'harf tanımlı: '+h);}
 const imza=[0,1,2,3].map(i=>F.bayrakDoku(id,i,C.createCanvas).toBuffer('image/png').toString('base64'));assert.equal(new Set(imza).size,4,id+': dört ayrı bayrak');}
assert.equal(new Set(ids.map(i=>F.bayrakDoku(i,0,C.createCanvas).toBuffer('image/png').toString('base64'))).size,5,'beş ayrı amblem');
for(const [w,h] of [[320,568],[390,844],[844,390],[1366,768]]){const cv=C.createCanvas(w,h);D.cizim.kur(cv,w,h,1);
 for(const pos of [D.AYAR.pozisyonlar[0],D.AYAR.pozisyonlar[5],D.AYAR.pozisyonlar[9]].filter(Boolean)){D.cizim.sahneKur(pos);const im=[];
  for(const id of ids){const kare=(dt,o)=>{clock+=dt;D.cizim.ciz(Object.assign({top:{x:pos.bx,y:.11,z:0},oyuncu:{karakter:id,poz:'bekle'},heyecan:0,alay:-1},o||{}));};
   kare(200);for(let i=0;i<12;i++)kare(120);const once=yapilan;for(let i=0;i<6;i++)kare(120);
   for(const o of [{},{heyecan:1,alay:.6,alayTur:'gol'},{alay:.6,alayTur:'aut'},{alay:7,alayTur:'gol'}]){kare(120,o);const t=D.cizim._tribunKatman(),dat=t.getContext('2d').getImageData(0,0,t.width,t.height).data;let mx=-1;for(let y=t.height-1;y>=0&&mx<0;y--)for(let x=0;x<t.width;x++)if(dat[(y*t.width+x)*4+3]>0){mx=y;break;}assert(mx>0&&mx<t.height-8,'katman sınırı '+id+' '+w+'x'+h+' '+mx+'/'+t.height);}
   for(let i=0;i<14;i++)kare(120);const n0=yapilan;for(let i=0;i<20;i++)kare(120);assert(yapilan-n0<=14,'resimler önbellekten: '+(yapilan-n0));
   const t=D.cizim._tribunKatman(),q=t.getContext('2d').getImageData(0,40,t.width,Math.max(10,t.height-140)).data;let r=0,g=0,b=0,n=0;for(let i=0;i<q.length;i+=4)if(q[i+3]){r+=q[i];g+=q[i+1];b+=q[i+2];n++;}im.push([r/n,g/n,b/n]);}
  for(let i=0;i<5;i++)for(let j=0;j<i;j++)assert(Math.hypot(...im[i].map((v,k)=>v-im[j][k]))>5,'tribün rengi oyuncuya göre değişir: '+ids[i]+'/'+ids[j]+' '+w+' '+im[i]+' | '+im[j]);}}
// karton zamanlaması: vuruş ve alay sırasında açılmaz
assert(F._koreo(2,{alay:-1,heyecan:0}));assert.equal(F._koreo(2,{alay:-1,heyecan:.35}),null,'vuruş sırasında karton yok');assert.equal(F._koreo(2,{alay:1,tur:'aut',heyecan:0}),null);assert.equal(F._koreo(2,{alay:2,tur:'gol',heyecan:1}),null,'gol balonları okunur');assert(F._koreo(2,{alay:6,tur:'gol',heyecan:1}),'balonlardan sonra karton');
// durgun kip
D.AYAR.hareket=false;const cv=C.createCanvas(390,844);D.cizim.kur(cv,390,844,1);D.cizim.sahneKur(D.AYAR.pozisyonlar[0]);const al=(t)=>{clock=t;D.cizim.ciz({top:{x:0,y:.11,z:0},oyuncu:{karakter:'lort',poz:'bekle'},heyecan:0,alay:-1});return cv.getContext('2d').getImageData(0,35,390,110).data;};
const a=Uint8Array.from(al(1e6)),b=al(1e6+4200);assert(Buffer.compare(Buffer.from(a),Buffer.from(b))===0,'hareket kapalıyken sabit');
console.log('PASS oyuncuya özel tribün: 5 oyuncu ayrı renk, amblem ve bayrak; karton yazı; pano; katman sınırı 4 ekranda; önbellek; durgun kip');
