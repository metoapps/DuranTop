// Oyuncunun kendi tezahüratı: kayıt varsa pozisyon açılışında ve golden sonra çalar, vuruşta susar, sözler panoda; kaydı olmayan oyuncuda ve ses kapalıyken sessiz; başka oyuncunun dosyası inmez.
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path'),KOK=path.join(__dirname,'..');
let t=0;const cal=[];const P=()=>({value:1,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){}});
const N=()=>({gain:P(),frequency:P(),Q:P(),playbackRate:P(),connect(){},disconnect(){},start(a){this.bas=a;cal.push(this);},stop(a){this.dur=a;}});
class AC{constructor(){this.state='running';this.destination={};}get currentTime(){return t;}createGain(){return N();}createBiquadFilter(){return N();}createBufferSource(){return N();}decodeAudioData(h,ok){ok({duration:14.45,ad:Buffer.from(h).toString()});}}
const istek=[],root={AudioContext:AC,addEventListener(){},DT:{ses:{acikMi:()=>true}},fetch:async u=>{istek.push(u);return u.includes('koro-')&&u.endsWith('.mp3')?{ok:true,arrayBuffer:async()=>Buffer.from(u)}:{ok:false};}};vm.createContext(root);vm.runInContext(fs.readFileSync(KOK+'/js/tezahurat.js','utf8'),root);
const T=root.DT.tezahurat,bekle=()=>new Promise(r=>setTimeout(r,20));
(async()=>{
 T.koroHazirla('fero');assert.equal(istek.length,0,'ses kapalıyken indirme yok');assert.equal(T.koro('fero','kisa'),0);
 T.ayarla(true);await bekle();assert(!istek.some(u=>u.includes('koro')),'oyuncu seçilmeden koro inmez');
 T.koroHazirla('meto');await bekle();assert(!istek.some(u=>u.includes('koro')));assert.equal(T.koro('meto','uzun'),0,'kaydı olmayan oyuncu sessiz');
 T.koroHazirla('fero');T.koroHazirla('fero');await bekle();assert.equal(istek.filter(u=>u.includes('koro')).length,2,'iki dosya birer kez iner');
 {const n=cal.length;t=1;const w=root.DT.tezahurat;T.koro('fero','kisa');assert(cal.length>n);T.koroSus();}
 t=10;const s=T.koro('fero','uzun',2);assert(s>14);const k=cal[cal.length-1];assert(Math.abs(k.bas-12)<1e-9);assert.equal(T.koroSoz(),'','başlamadan söz yok');
 const gor=[];for(t=12.1;t<26;t+=.5){const m=T.koroSoz();if(m&&gor[gor.length-1]!==m)gor.push(m);}assert.deepEqual(gor,Array.from(T.KORO.fero.soz,q=>q[1]),'dört satır sırayla');
 t=15;T.koro('fero','uzun');T.koroSus(.3);assert(cal[cal.length-1].dur<15.5,'vuruşta söner');assert.equal(T.koroSoz(),'');
 T.koro('fero','kisa');T.ortam(false);assert.equal(T.koroSoz(),'','ekrandan çıkınca susar');T.koro('fero','kisa');T.ayarla(false);assert.equal(T.koroSoz(),'');assert.equal(T.koro('fero','kisa'),0);
 for(const id in T.KORO)for(const q of ['kisa','uzun']){const b=fs.readFileSync(KOK+'/assets/ses/'+T.KORO[id][q]+'.mp3');assert(b.length>20000&&b.length<260000,id+' '+q+' boyutu');}
 const o=fs.readFileSync(KOK+'/js/oyun.js','utf8');assert(/koro\(d\.karakter,'kisa'/.test(o)&&/koro\(d\.karakter, 'uzun'/.test(o)&&/koroSus\(\.35\)/.test(o),'oyun bağlantısı');
 console.log('PASS tezahürat korosu: açılış ve gol, vuruşta susar, sözler sırayla, kayıtsız oyuncu ve ses kapalı sessiz, yalnız seçilen oyuncu iner');
})().catch(e=>{console.error(e);process.exit(1)});
