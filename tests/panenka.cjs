/* 20261222l: Panenka ve duraklamalı koşu (yalnız antrenman penaltısı). */
const fs=require('fs'),path=require('path'),assert=require('assert'),kok=path.resolve(__dirname,'..');
for(const n of ['ayar','veri','model3d','baraj','kaleci','ucus','fizik','hedef','puan'])(0,eval)(fs.readFileSync(path.join(kok,'js',n+'.js'),'utf8'));
const D=globalThis.DT,P=D.AYAR.pozisyonlar,oyun=fs.readFileSync(path.join(kok,'js/oyun.js'),'utf8'),html=fs.readFileSync(path.join(kok,'index.html'),'utf8');
const G=(aim,c,seed,guc,ek,pos)=>D.fizik.hesapla(Object.assign({pos:pos||P[0],aim,contact:c,zaman:.5,seed,guc,temasFizigi:true,enerjiFizigi:true,takipFizigi:true,yerTakibi:true,golGeometrisi:true,penaltiTahmin:true,sabitKol:true,antrenman:true,falsoDenge:true,akilliFrikik:true,kaleciV13:true,kaleciV14:true,balistikDalis:true,direkFizigi:true,kural10:true},ek||{}));
const alt={x:0,y:-.72},orta={x:0,y:0},gol=r=>/gol/.test(r.sonuc),N=300,oran=f=>{let g=0;for(let s=1;s<=N;s++)if(gol(f(s*7919)))g++;return g/N;};
// 1) Kapı: bayrak yalnız antrenman penaltısında; frikikte ve bayraksızken etkisiz
assert(/function penaltiOyunu\(\)\{return d\.mod==='antrenman'&&!!d\.pos&&d\.pos\.tip==='penalti';\}/.test(oyun));assert(/panenka:penaltiOyunu\(\)\|\|undefined,dur:penaltiOyunu\(\)&&d\.dur\?true:undefined/.test(oyun));
for(let s=1;s<20;s++){assert.equal(JSON.stringify(G({x:2,y:1},alt,s,.5,{},P[8])),JSON.stringify(G({x:2,y:1},alt,s,.5,{panenka:true,dur:true,alisma:2},P[8])),'frikik aynı');assert.equal(G({x:2,y:1},alt,s,.5).panenka,undefined);
 assert.equal(JSON.stringify(G({x:2,y:1},orta,s,.8)),JSON.stringify(G({x:2,y:1},orta,s,.8,{panenka:true,alisma:3})),'normal penaltı aynı');}
// 2) Uçuş: yavaş, kavisli, ortaya; köşeye nişan alınsa da en çok 0,8 m; sert basınca üstten aut
{const r=G({x:0,y:1.5},alt,3,.45,{panenka:true}),t=Math.max(...r.yol.map(q=>q.y));assert(r.panenka&&r.speed*3.6<55&&t>1.9&&t<3.2,'yumuşak kavis '+t);const k=G({x:3,y:1.5},alt,3,.45,{panenka:true});const g=k.yol.find(q=>q.z>=10.9);assert(Math.abs(g.x)<1,'ortaya gider '+g.x);
 for(let s=1;s<30;s++)assert.equal(G({x:0,y:1.5},alt,s,.8,{panenka:true}).sonuc,'aut','çok sert Panenka üstten gider');}
// 3) Kaleci alışır
const pan=[0,1,2,3].map(n=>oran(s=>G({x:0,y:1.5},alt,s,.5,{panenka:true,alisma:n})));assert(pan[0]>.70&&pan[0]<.90&&pan[3]<.25,'alışma '+pan);for(let i=1;i<4;i++)assert(pan[i]<pan[i-1]);
// 4) Duraklama: kaleci kararı nişandan bağımsız; okuyan kazanır, kör vuran kaybeder; tekrarı değersizleşir
let kandi=0;for(let s=1;s<=N;s++){const a=G({x:2.6,y:.8},orta,s*7919,.8,{dur:true}).kaleci,b=G({x:-2.6,y:.8},orta,s*7919,.8,{dur:true}).kaleci;assert.equal(a.kandi,b.kandi);if(a.kandi){kandi++;assert.equal(a.kararYon,b.kararYon,'ipucu nişana göre değişmez');assert(Math.abs(a.konum(-1).x-a.kararYon*.6)<1e-6,'ipucu köşe seçilirken görünür');}else for(const t of [-1.4,-1,-.5,-.12])assert.equal(a.konum(t).x,0,'kanmayan kaleci ipucu vermez');
 let e=null;for(let t=-1.6;t<1.5;t+=1/60){const x=a.konum(t).x;if(e!==null)assert(Math.abs(x-e)*60<9,'sıçrama yok '+t);e=x;}}
assert(kandi/N>.55&&kandi/N<.75);
const yon=(s,n)=>{const k=G({x:0,y:1},orta,s,.8,{dur:true,alisma:n}).kaleci;return k.kandi?k.kararYon:1;},oku=n=>oran(s=>G({x:-yon(s,n)*2.6,y:.8},orta,s,.8,{dur:true,alisma:n})),kor=oran(s=>G({x:s%2?2.6:-2.6,y:.8},orta,s,.8,{dur:true})),o0=oku(0),o3=oku(3);
assert(o0>.72&&o0<.92&&kor<o0-.12&&o3<o0-.08,'okuyan '+o0+' kör '+kor+' alışmış '+o3);
// 5) Koşu süresi eşlemesi: sürekli, geri gitmez, temas anına tam oturur
{const m=oyun.match(/var DURAK=[\s\S]*?return el-D\.ek;\}/)[0],f=new Function(m+';return{f:durakSure,D:DURAK};')();let e=-1;for(let t=0;t<3;t+=.005){const v=f.f(t);assert(v>=e-1e-9&&v-e<.0051||e<0,'sürekli '+t);e=v;}assert(Math.abs(f.f(1.5+f.D.ek)-1.5)<1e-9);assert(f.D.ek>.7&&f.D.ek<1);}
for(const id of ['durSec','durKose','durSol','durOrta','durSag'])assert(html.includes('id="'+id+'"'),id);
console.log('PASS Panenka: gol '+pan.map(x=>'%'+Math.round(x*100)).join(' → ')+'; duraklama: okuyan %'+Math.round(o0*100)+', kör %'+Math.round(kor*100)+', alışmış %'+Math.round(o3*100));
