/* KALECİ SENSİN: bir arkadaş 5 penaltı atar, oyuncu kalede dokunduğu yere atlar. Yalnız yerel mod; kupa ve sunucuyla ilgisi yoktur.
 * Şutçunun bu tura özel sevdiği bir köşe vardır (tohumdan); oyuncu önceki şutların izlerinden çözebilir. Fikir (erken atlayınca şutçu köşe değiştirir): Penalty Night; kod alınmadı. */
(function(root){'use strict';var DT=root.DT=root.DT||{};
var ERKEN=-.25,SAYI=5,BOLGE=[[-1,0],[-1,1],[1,0],[1,1],[0,0]];   // [yan, üst]
function rnd(s){var a=s|0;return function(){a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function sevilen(tur){return Math.floor(rnd(tur^0x7E1D)()*4);}
function nokta(b,r){return b[0]?{x:b[0]*(2.15+r()*.75),y:b[1]?1.45+r()*.55:.35+r()*.55}:{x:(r()-.5)*.9,y:.9+r()*.8};}
/* erken: şimdiye kadar kaç kez çok erken atlandı; arttıkça şutçu Panenka dener */
function atis(tur,idx,erken){var r=rnd(tur+idx*7919+17),u=r(),z=u<.46?sevilen(tur):Math.floor(r()*5),p=r(),g=r(),zm=r(),pan=p<.05+.12*(erken||0);
 return pan?{panenka:true,aim:{x:(r()-.5)*.6,y:1.5},contact:{x:0,y:-.72},guc:.45,zaman:.5,bolge:4}:{aim:nokta(BOLGE[z],r),contact:{x:0,y:0},guc:Math.round((.50+.32*g)*100)/100,zaman:.5+(zm-.5)*.12,bolge:z};}
/* Kaleci vuruştan ERKEN sn'den önce yatarsa şutçu görür: %80 olasılıkla ters köşeye ya da ortaya döner. */
function degistir(a,dalis,tohum){var r=rnd(tohum^0x3C6E);if(!dalis||dalis.t>=ERKEN||r()>.8)return a;var yan=dalis.x<-.75?-1:dalis.x>.75?1:0,b=yan?(r()<.75?[-yan,r()<.4?1:0]:[0,0]):[r()<.5?-1:1,0];
 return Object.assign({},a,{aim:nokta(b,r),contact:{x:0,y:0},panenka:false,guc:Math.max(.55,a.guc),degisti:true});}
function girdi(pos,a,dalis,tohum,ruzgar){var s=degistir(a,dalis,tohum);return{pos:pos,aim:s.aim,contact:s.contact,falso:0,zaman:s.zaman,seed:tohum,guc:s.guc,temasFizigi:true,enerjiFizigi:true,takipFizigi:true,yerTakibi:true,golGeometrisi:true,penaltiTahmin:true,sabitKol:true,antrenman:false,falsoDenge:true,akilliFrikik:true,kaleciV13:true,kaleciV14:true,balistikDalis:true,direkFizigi:true,kural10:true,ruzgar:ruzgar,panenka:s.panenka||undefined,insan:dalis||{yok:true},degisti:!!s.degisti};}
function rekor(k){try{var o=JSON.parse(root.localStorage.getItem('dt_kaleci')||'null')||{};}catch(e){o={};}if(k===undefined)return o.rekor|0;var yeni=k>(o.rekor|0);if(yeni)try{root.localStorage.setItem('dt_kaleci',JSON.stringify({rekor:k}));}catch(e){}return yeni;}
DT.kalecimod={ERKEN:ERKEN,SAYI:SAYI,sevilen:sevilen,atis:atis,degistir:degistir,girdi:girdi,rekor:rekor,BOLGE:BOLGE};
})(typeof globalThis!=='undefined'?globalThis:window);
