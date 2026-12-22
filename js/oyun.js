/* Duran Top - oyun akışı. Ekranlar, dokunmatik kontrol, vuruş animasyonu ve yerel kayıt.
 * Sonuç hesabı fizik.js'de; bu dosya yalnızca girdi toplar ve sonucu gösterir. */
(function (root) {
  'use strict';
  var DT = root.DT, A = DT.AYAR, doc = root.document;
  var $ = function (id) { return doc.getElementById(id); };
  var simdi = function () { return root.performance.now(); };

  var ANAHTAR = { ayar: 'dt_ayar', resmi: 'dt8_resmi', enIyi: 'dt8_en_iyi', gecmis: 'dt8_gecmis' };
  var VURUS_SAYISI = A.pozisyonlar.length;
  /* Kupa: haftada 3 oyun × 10 vuruş (sunucu 'oyun' alanını gönderirse); eski sunucuda 1 oyun. Sunucuya giden vuruş numarası = oyun × 10 + vuruş. */
  function kupaHak(){var st=DT.live&&DT.live.getState&&DT.live.getState();return st&&st.oyun?st.oyun.hak:1;}
  /* Kural 15 (sunucu kurallar>=15 bildirirse): kupada rüzgâr vardır; oda+vuruş numarasından türetilir, vuruştan önce göstergede görünür ve topu gerçekten sapar. */
  function kupaKural15(){var st=DT.live&&DT.live.getState&&DT.live.getState();return !!(st&&st.kurallar>=15&&DT.ruzgar);}
  function kupaRuzgar(){return kupaKural15()?DT.ruzgar.kupa(DT.live.getState().room.id,(d.oyunNo||0)*VURUS_SAYISI+d.idx):null;}
  function kupaToplam(){return kupaHak()*VURUS_SAYISI;}
  function oyunMetni(idx){var hak=kupaHak();if(!idx)return 'henüz oynamadı';if(idx>=hak*VURUS_SAYISI)return hak>1?hak+'/'+hak+' oyun bitti':'tamamladı';return (hak>1?'Oyun '+(Math.floor(idx/VURUS_SAYISI)+1)+'/'+hak+' · ':'')+(idx%VURUS_SAYISI)+'/'+VURUS_SAYISI+' vuruş';}
  // Hedef ağı modu kendi pozisyonlarını kullanır (js/hedef.js); kupa ve antrenman eski 10 pozisyon.
  /* Modlar: resmi (kupa), antrenman, hedef ağı, GÜNLÜK (3 sabit vuruş) ve HAYATTA KAL (ilk kaçırışa kadar sonsuz). */
  function pozlar(){if(d.mod==='kaleci')return A.pozisyonlar.filter(function(p){return p.tip==='penalti';}).slice(0,DT.kalecimod.SAYI);if(d.mod==='gunluk'&&d.gunPoz)return d.gunPoz;if(DT.hedef&&d.mod==='hedef')return DT.hedef.pozisyonlar;if(DT.hedef&&d.mod==='antrenman')return DT.hedef.antrenmanTuru;return A.pozisyonlar;}
  function turSayisi(){return d.mod==='hayat'?1e9:pozlar().length;}
  function yeniModMu(){return d.mod==='gunluk'||d.mod==='hayat';}
  /* KALECİ SENSİN (js/kalecimod.js): d.karakter şutu atan arkadaştır; oyuncu kalede dokunduğu yere atlar. */
  function kaleciMod(){return d.mod==='kaleci';}
  function kalHazirla(){d.kal={atis:DT.kalecimod.atis(d.kalTur,d.idx,d.kalErken||0),dalis:null};d.altin=null;$('ipucu').hidden=true;if($('kalPanel'))$('kalPanel').hidden=false;
    if($('kalNot'))$('kalNot').textContent=d.idx?'Çizgideki izler önceki vuruşları gösterir. '+(d.kalErkenSon?'Erken yattın, seni gördü.':'Sevdiği köşeyi çözebildin mi?'):'Top ayağından çıkarken kalede atlayacağın yere dokun. Erken yatarsan köşe değiştirir.';}
  function kalBasla(){if(!kaleciMod()||d.faz!=='nisan'||!d.kal||!DT.cizim.hazir())return;if($('kalPanel'))$('kalPanel').hidden=true;vurusUygula(DT.kalecimod.girdi(d.pos,d.kal.atis,null,d.seed,ruzgarDizi()),null);}
  function kalDal(e){var an=d.an;if(!kaleciMod()||d.faz!=='vurus'||!an||d.kal.dalis)return;var t=(simdi()-an.t0)/1000-an.on;if(t>0&&an.simT!==undefined)t=an.simT;if(t>=an.olayT)return;
    var q=ekranNoktasi(e),k=DT.cizim.ekranToKale(q.x,q.y);if(!k)return;d.kal.dalis={x:Math.max(-3.4,Math.min(3.4,k.x)),y:Math.max(.2,Math.min(2.3,k.y)),t:t};
    if(d.seriDurum)d.seriDurum.seri=an.seriOnce;var t0=an.t0,so=an.seriOnce,vu=an.vurdu;vurusUygula(DT.kalecimod.girdi(d.pos,d.kal.atis,d.kal.dalis,d.seed,ruzgarDizi()),null);d.an.t0=t0;d.an.seriOnce=so;d.an.vurdu=vu;titret(12);}
  function kalPuan(r){var k=r.sonuc==='kurtaris';return{puan:k?100:0,taban:k?100:0,zaman:0,zor:0,gol:k};}
  function kalNeden(r){var D=d.kal.dalis,g=gecerliSonuc.girdi,t=D?Math.round(Math.abs(D.t)*100)/100:0,zm=D?t<.04?'Tam vuruş anında atladın. ':(D.t<0?'Vuruştan '+String(t).replace('.',',')+' sn önce atladın. ':'Vuruştan '+String(t).replace('.',',')+' sn sonra atladın. '):'';
    if(!D)return r.sonuc==='kurtaris'?'Üstüne vurdu, yerinden kıpırdamadın bile.':golMu(r)?'Atlamadın. Kalede bir noktaya dokun.':'Kendi kaçırdı.';
    if(r.sonuc==='kurtaris')return zm+(D.t>.12?'Topu okuyup yetiştin.':'Köşeyi bildin.');if(!golMu(r))return'Kendi kaçırdı.';
    if(g.degisti)return zm+'Seni gördü ve köşe değiştirdi.';var gx=r.gecis?r.gecis.x:0;if(r.panenka)return zm+'Panenka! Yerinde kalsan kucağındaydı.';
    if(D.t<DT.kalecimod.ERKEN&&(gx>.9?1:gx<-.9?-1:0)===(D.x>.75?1:D.x<-.75?-1:0))return zm+'Taraf doğruydu ama top gelene kadar yere yatmıştın.';
    if((gx>.9?1:gx<-.9?-1:0)!==(D.x>.75?1:D.x<-.75?-1:0))return zm+'Ters tarafa gittin.';return zm+(D.t>.12?'Doğru köşe ama geç kaldın.':'Doğru taraf, top elinin '+((r.gecis?r.gecis.y:1)>D.y?'üstünden':'altından')+' geçti.');}
  /* Juninho vuruşu ve hedef sesleri: kupa, günlük ve hayatta kal değişmez. */
  function juninhoAcik(){return d.mod==='antrenman'||d.mod==='hedef';}
  /* Panenka ve duraklamalı koşu: yalnız antrenman penaltısı. */
  function penaltiOyunu(){return d.mod==='antrenman'&&!!d.pos&&d.pos.tip==='penalti';}
  function panenkaSecili(guc){return penaltiOyunu()&&DT.ucus.panenkaMu(d.contact,guc);}
  /* Duraklama görüntüsü: koşu bas anında %12 hıza yavaşlar, tutar, yeniden hızlanır. gercek süre → koşu animasyonunun süresi. */
  var DURAK={bas:.72,k:.12,rampa:.18,tut:.75,sonPay:.42};
  DURAK.gercek=2*DURAK.rampa+DURAK.tut;DURAK.ic=DURAK.rampa*(1+DURAK.k)+DURAK.tut*DURAK.k;DURAK.ek=DURAK.gercek-DURAK.ic;
  function durakSure(el){var D=DURAK,t=el-D.bas,q=(1-D.k)/(2*D.rampa);if(t<=0)return el;if(t<D.rampa)return D.bas+t-q*t*t;
    var a=D.rampa*(1+D.k)/2;t-=D.rampa;if(t<D.tut)return D.bas+a+t*D.k;t-=D.tut;if(t<D.rampa)return D.bas+a+D.tut*D.k+D.k*t+q*t*t;return el-D.ek;}
  function durYaz(){var b=$('durSec');if(!b)return;b.hidden=!penaltiOyunu();b.textContent='Duraklamalı koşu: '+(d.dur?'açık':'kapalı');if(b.setAttribute)b.setAttribute('aria-pressed',d.dur?'true':'false');if(b.classList)b.classList.toggle('secili',!!d.dur);}
  /* Duraklama sırasında köşe seçimi: bir kez; sonuç yeni nişanla yeniden hesaplanır (aynı tohum, kaleci kararı değişmez). */
  function durKose(yon){var an=d.an,g=gecerliSonuc;if(d.faz!=='vurus'||!an||!an.dur||an.durSecim!==undefined||!durAcik(simdi()))return;
    var girdi=Object.assign({},g.girdi,{aim:{x:yon*(g.girdi.panenka&&DT.ucus.panenkaMu(d.contact,d.guc)?.8:2.6),y:Math.max(.45,Math.min(1.9,g.girdi.aim.y))}});
    if(d.seriDurum)d.seriDurum.seri=an.seriOnce;var t0=an.t0;vurusUygula(girdi,null);d.an.t0=t0;d.an.durSecim=yon;d.an.seriOnce=an.seriOnce;titret(10);}
  function durAcik(now){var an=d.an;if(d.faz!=='vurus'||!an||!an.dur)return false;var el=(now-an.t0)/1000;return el>=.45&&el<an.on-DURAK.sonPay;}
  function durKare(now){var k=$('durKose');if(!k)return;var ac=durAcik(now)&&d.an.durSecim===undefined;if(k.hidden===ac)k.hidden=!ac;}
  function juninhoVurus(girdi){return !!girdi.juninho&&DT.ucus.juninhoMu(girdi.contact,girdi.guc);}
  function fileSesi(r,p){if(r.sonuc==='delik')DT.ses.cal('cin',{seri:p&&p.seri||1,puan:r.delik&&r.delik.puan});else DT.ses.cal('file',{hiz:r.speed});if(p&&p.altin)DT.ses.cal('altin');}
  function hesap(g){return g.pos&&g.pos.tip==='hedef'?DT.hedef.hesapla(g):DT.fizik.hesapla(g);}

  var ayar = { ses: true, cubuk: true, muzik: true, solEl: false, buyuk: false, hareketAz: false, titresim: true, sv: { muzik: 100, efekt: 100, tribun: 100 } }, hareketKapatildi = false;
  /* Ses düzeyleri (0-100): müzik, efektler, spiker ve tribün ayrı ayrı; telefonda kulakla dengelemek için. */
  function seviyeUygula() {
    var sv = ayar.sv || (ayar.sv = { muzik: 100, efekt: 100, tribun: 100 });
    if (DT.muzik && DT.muzik.seviyeAyarla) DT.muzik.seviyeAyarla(sv.muzik / 100);
    if (DT.ses && DT.ses.seviyeAyarla) DT.ses.seviyeAyarla(sv.efekt / 100);
    if (DT.tezahurat && DT.tezahurat.seviyeAyarla) DT.tezahurat.seviyeAyarla(sv.tribun / 100);
    [['muzik', 'svMuzik', 'svMuzikYaz'], ['efekt', 'svEfekt', 'svEfektYaz'], ['tribun', 'svTribun', 'svTribunYaz']].forEach(function (x) { var g = $(x[1]), y = $(x[2]); if (g && String(g.value) !== String(sv[x[0]])) g.value = sv[x[0]]; if (y) y.textContent = sv[x[0]] + '%'; });
  }
  /* Titreşim (yalnız destekleyen cihazlar: Android; iPhone Safari desteklemez). Vuruş, gol ve kaçan şutta kısa desenler. */
  function titret(kalip) { if (ayar.titresim && root.navigator && typeof root.navigator.vibrate === 'function') { try { root.navigator.vibrate(kalip); } catch (e) { /* desteklenmiyor */ } } }
  var d = {
    ekran: 'menu', mod: 'antrenman', karakter: 'meto', tur: '', idx: 0, sonuclar: [],
    pos: null, faz: 'bos', aim: null, kilit: false, duzeltHak: 1, falso: 0, seed: 1,
    contact: {x:0,y:0}, temasHazir: false, onizleme: null, barajGeo: null, cubukBasla: 0, an: null, son: null
  };

  /* ---------- yerel kayıt ---------- */
  function oku(k, varsayilan) { try { var v = root.localStorage.getItem(k); return v ? JSON.parse(v) : varsayilan; } catch (e) { return varsayilan; } }
  function yaz(k, v) { try { root.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* kayıt yoksa oyun yine çalışır */ } }
  function sil(k) { try { root.localStorage.removeItem(k); } catch (e) { /* yok say */ } }

  /* ---------- ekranlar ---------- */
  var EKRANLAR = ['menu', 'secim', 'oyun', 'tursonu'];
  function ekranGoster(ad) {
    d.ekran = ad;
    EKRANLAR.forEach(function (e) { $(e).hidden = e !== ad; });
    if (DT.tezahurat) DT.tezahurat.ortam(ad === 'oyun');   // tribün uğultusu ve tezahürat yalnız oyun ekranında
    if (DT.muzik) DT.muzik.sahne(ad === 'oyun' ? 'mac' : 'menu');   // oyunda tempolu arka plan, menüde sakin parça
  }

  // Kupa sunucu tarafında kapatılabilir (DT_CUP_OPEN). Eski sunucu bu alanı göndermez: o zaman açık sayılır.
  function kupaKapali(){var st=DT.live&&DT.live.getState&&DT.live.getState();return !!(st&&st.kupaAcik===false);}
  /* Menüdeki alt satırlar: günlük durumu ve hayatta kal rekoru */
  function modDurumYaz() {
    if (!DT.modlar) return;
    var g = DT.modlar.gunNo(), du = DT.modlar.gunlukDurum(g), gd = $('gunlukDurum'), hd = $('hayatDurum'), hy = DT.modlar.hayatDurum();
    if (gd) gd.textContent = '#' + DT.modlar.gunSira(g) + ' · ' + (du.oynadi ? 'bugün ' + du.puan + ' puan' + (du.seri >= 2 ? ' · 🔥 ' + du.seri + ' gün' : '') : 'bugünkü ilk deneme sayılır' + (du.seri >= 1 ? ' · 🔥 ' + du.seri + ' gün seri' : ''));
    var kd = $('kaleciDurum'); if (kd && DT.kalecimod) { var kr = DT.kalecimod.rekor(); kd.textContent = kr ? 'rekor ' + kr + '/5 kurtarış' : '5 penaltı · kaçını kurtarırsın?'; }
    if (hd) hd.textContent = hy.rekor ? 'rekor ' + hy.rekor + ' gol' : 'ilk kaçırışa kadar vur';
  }
  function menuGoster() {
    if (DT.rozet && $('rozetListe')) DT.rozet.ciz($('rozetListe'), doc);
    $("temasPanel").hidden = true; kimlikGoster(); kupaGoster();
    d.faz = 'bos';
    ekranGoster('menu');
    var kayit = oku(ANAHTAR.resmi, null);
    var mine=DT.live&&DT.live.current&&DT.live.current();
    $('btnResmi').textContent = mine&&mine.idx>=kupaToplam()?(kupaHak()>1?kupaHak()+' oyununu tamamladın':'Bu haftayı tamamladın'):mine&&mine.idx>0?(kupaHak()>1?'Kupa · Oyun '+(Math.floor(mine.idx/VURUS_SAYISI)+1)+'/'+kupaHak():'Yarışmaya devam'):kayit?'Yarışmaya devam':(kupaHak()>1?'Kupaya katıl · '+kupaHak()+' oyun':'Kupaya katıl');
    if(kupaKapali()){$('btnResmi').textContent='Kupa Cumartesi 13:00\'te açılır';$('btnResmi').disabled=true;}
    $('btnSifirla').hidden = true;
    var en = oku(ANAHTAR.enIyi, null);
    $('menuNot').textContent = kupaKapali() ? 'Juninho Kupası şu an kapalı. Antrenmanda oynayabilirsin; puan tablosu duruyor.' : en ? 'Bu telefonda en iyi tur: ' + en + ' puan. Kupa sonuçları otomatik güncellenir.' : 'Canlı kupa: arkadaşlarının puanları otomatik güncellenir.';
    menuSahne();
  }

  /* menü arkasında boş bir sahne gösterilsin */
  function menuSahne() {
    d.pos = A.pozisyonlar[0];
    DT.cizim.sahneKur(d.pos);
    d.barajGeo = null; d.aim = null; d.kilit = false; d.karakter = d.karakter || 'meto';
    d.faz = 'menu';
  }

  function ayarGuncelle() {
    $('btnSes').textContent = 'Ses: ' + (ayar.ses ? 'açık' : 'kapalı');
    $('btnSes').classList.toggle('acik', ayar.ses);
    if ($('btnMuzik')) { $('btnMuzik').textContent = 'Müzik: ' + (ayar.muzik ? 'açık' : 'kapalı'); $('btnMuzik').classList.toggle('acik', ayar.muzik); }
    if (DT.muzik) DT.muzik.muzikAyarla(ayar.muzik);
    seviyeUygula();
    [['btnSolEl', 'Sol el modu', 'solEl'], ['btnBuyuk', 'Büyük düğmeler', 'buyuk'], ['btnTitresim', 'Titreşim', 'titresim']].forEach(function (x) { var b = $(x[0]); if (b) { b.textContent = x[1] + ': ' + (ayar[x[2]] ? 'açık' : 'kapalı'); b.classList.toggle('acik', !!ayar[x[2]]); } });
    if ($('btnHareket')) { $('btnHareket').textContent = 'Hareket: ' + (ayar.hareketAz ? 'az (tribün ve bayraklar durgun)' : 'tam'); $('btnHareket').classList.toggle('acik', ayar.hareketAz); }
    if ($('oyun') && $('oyun').classList) { $('oyun').classList.toggle('sol-el', !!ayar.solEl); $('oyun').classList.toggle('buyuk', !!ayar.buyuk); }
    if (ayar.hareketAz) { A.hareket = false; hareketKapatildi = true; } else if (hareketKapatildi) { A.hareket = true; hareketKapatildi = false; }   // sistemin "hareketi azalt" ayarını yok sayarız; bu, oyun içi seçimdir
    $('hudSes').textContent = ayar.ses ? 'Ses açık' : 'Ses kapalı';
    $('btnCubuk').textContent = 'Antrenman çubuğu: ' + (ayar.cubuk ? 'açık' : 'kapalı');
    $('btnCubuk').classList.toggle('acik', ayar.cubuk);
    ayar.sesPolitika=2;
    yaz(ANAHTAR.ayar, ayar);
  }
  function sesDegistir() { ayar.ses = !ayar.ses; DT.ses.ayarla(ayar.ses);if(DT.tezahurat)DT.tezahurat.ayarla(ayar.ses);if(DT.muzik)DT.muzik.ayarla(ayar.ses); ayarGuncelle(); if (ayar.ses) DT.ses.cal('islik'); }

  function cubukAktif() { return d.mod === 'resmi' || ayar.cubuk; }

  /* ---------- seçim ve tur ---------- */
  function secimGoster(mod) {
    var me=DT.live&&DT.live.identity&&DT.live.identity();if(!me && mod==='resmi'){root.alert('Önce kendi oyuncuna giriş yap.');return;}   // yalnız kupa giriş ister; antrenman, hedef ağı, günlük ve hayatta kal girişsiz (karakter seçilir)
    d.mod = mod;
    ekranGoster('secim');
    $('secimNot').textContent = mod === 'resmi'
      ? 'Canlı kupa: karakterini seç. Skorun otomatik kaydedilir.'
      : mod === 'kaleci' ? 'Kaleci sensin: penaltıları kim atsın?' : mod === 'hayat' ? 'Hayatta kal: ilk kaçırışa kadar vur. Her golle rüzgâr ve kaleci sertleşir.' : mod === 'gunluk' ? 'Günün meydan okuması: herkese aynı 3 vuruş, aynı rüzgâr. İlk deneme kayda geçer.' : 'Antrenman: skora yazılmaz, kaleci daha yavaş.';
    var iz = $('secimIzgara'); iz.innerHTML = '';
    DT.KARAKTER.forEach(function (k) {
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'secim-kart';
      b.innerHTML = '<img alt="" src="assets/menu/' + k.id + '_bekle.webp"><span>' + k.ad + '</span>';
      b.disabled = mod==='resmi' && (!me || k.id!==me.player || !DT.live.allowed(k.id));   // kupa dışı modlarda herkes istediği karakteri seçer
      b.addEventListener('click', function () { turBaslat(k.id, mod, null); });
      iz.appendChild(b);
    });
  }

  function turKimligi() { return Math.floor(Math.random() * 1e9).toString(36); }

  var turYukleniyor = false;
  function turBaslat(karakter, mod, kayit) {
    d.seriDurum = { seri: 0 }; if (DT.rozet) DT.rozet.turBasla();
    d.turEnSert = 0; d.turRozetler = []; d.turRekor = false;
    d.hayatBitti = false; d.hayatGol = 0; d.hayatSeed = (Math.random() * 2147483647) | 0; d.gun = DT.modlar ? DT.modlar.gunNo() : 0;
    if (mod === 'gunluk' && DT.modlar && DT.hedef) d.gunPoz = DT.modlar.gunPozisyonlar(d.gun, A.pozisyonlar, DT.hedef.pozisyonlar);
    var me=DT.live&&DT.live.identity&&DT.live.identity();if(mod!=='antrenman' && mod!=='kaleci' && (!me||me.player!==karakter)){root.alert('Bu oyuncu sana ait değil.');return;}
    if (!DT.cizim.hazir() || turYukleniyor) return;
    if (DT.cizim.karakterHazir && !DT.cizim.karakterHazir(karakter)) {
      turYukleniyor=true;
      DT.cizim.karakterYukle(karakter).then(function(ok){turYukleniyor=false;if(ok)turBaslat(karakter,mod,kayit);});
      return;
    }
    d.karakter = karakter; d.mod = mod;
    if (mod === 'resmi' && DT.live && !(kayit && kayit.live)) {
      turYukleniyor=true;
      DT.live.join(karakter).then(function(member){turYukleniyor=false;var state=DT.live.getState();var saved=oku(ANAHTAR.resmi,null);var oyunNo=Math.min(kupaHak()-1,Math.floor(member.idx/VURUS_SAYISI)),yerel=member.idx-oyunNo*VURUS_SAYISI;turBaslat(karakter,mod,{live:true,tur:state.room.code,idx:yerel,oyunNo:oyunNo,sonuclar:(member.entries||[]).slice(oyunNo*VURUS_SAYISI),karakter:karakter,acik:saved&&saved.tur===state.room.code&&saved.idx===yerel&&(saved.oyunNo||0)===oyunNo&&saved.karakter===karakter?saved.acik:null});}).catch(function(e){turYukleniyor=false;root.alert(e.message);});return;
    }
    if (mod === 'resmi' && !DT.live && !kayit && kupaKayit()[karakter]) return;
    if (kayit) {
      d.tur = kayit.tur; d.idx = kayit.idx; d.oyunNo = kayit.oyunNo || 0; d.sonuclar = (kayit.sonuclar || []).slice();
      if (d.idx >= turSayisi()) { d.pos = pozlar()[0]; ekranGoster('tursonu'); turSonu(); return; }
    } else {
      d.tur = mod === 'resmi' ? kupaKod : turKimligi(); d.idx = 0; d.oyunNo = 0; d.sonuclar = [];
      if (mod === 'resmi') yaz(ANAHTAR.resmi, { tur: d.tur, karakter: karakter, idx: 0, sonuclar: [], acik: null });
    }
    ekranGoster('oyun');
    vurusHazirla(kayit && kayit.acik ? kayit.acik : null);
  }

  function toplam() { return d.sonuclar.reduce(function (t, s) { return t + s.puan; }, 0); }

  function panelKonumu(){var el=$('oyun');if(el&&el.classList&&el.classList.toggle)el.classList.toggle('secim-sag',false);}

  function vurusHazirla(acik) {
    if (DT.ses.sustur) DT.ses.sustur();   // önceki golün tribün uğultusu yeni pozisyona taşmasın
    var tAcilis = simdi();
    d.pos = d.mod === 'hayat' ? DT.modlar.hayatPoz(d.idx, d.hayatSeed, d.hayatGol, A.pozisyonlar, DT.hedef.pozisyonlar) : pozlar()[d.idx];
    DT.cizim.sahneKur(d.pos, 0);
    // baraj konumu nişandan bağımsız; önizleme hesabından alınır
    var ornek = hesap({ pos: d.pos, aim: { x: 0, y: 1.2 }, falso: 0, zaman: 0.5, seed: 1, antrenman: true, falsoDenge:true,akilliFrikik:true,kaleciV13:true,direkFizigi:true,kural10: d.mod !== 'resmi' });   // önizleme barajı vuruştakiyle aynı kurulum
    d.barajGeo = ornek.baraj;
    if (DT.cizim.barajIsit) DT.cizim.barajIsit(d.barajGeo);   // baraj oyuncularının sprite'ları pozisyon açılırken hazırlanır
    d.faz = 'nisan'; d.aim = null; d.kilit = false; d.duzeltHak = 1; d.falso = 0; d.onizleme = null; d.an = null; d.son = null;
    d.seed = d.mod === 'gunluk' ? DT.modlar.gunSeed(d.gun, d.idx) : (Math.random() * 2147483647) | 0;   // günlük: herkes için aynı tohum (kaleci kararı, rüzgâr, altın bölge)   // resmi turda gerçek tohumu sunucu üretir ve vuruştan sonra gönderir; bu değer yalnızca antrenman/önizleme içindir
    d.ruzgar = d.mod === 'resmi' ? kupaRuzgar() : (A.ruzgar && A.ruzgar.acik !== false && DT.ruzgar) ? DT.ruzgar.uret(d.seed ^ 0x9e37) : null;
    if (d.ruzgar && d.mod === 'hayat') d.ruzgar = DT.ruzgar.olcekle(d.ruzgar, DT.modlar.hayatZorluk(d.hayatGol).ruzgarOlcek);   // hayatta kal: rüzgâr zorlaşır
    d.altin = (d.mod !== 'resmi' && d.pos.tip !== 'hedef' && DT.bonus) ? DT.bonus.altinUret(d.seed ^ 0x51ed) : null;   // altın bölge: yalnız antrenman penaltı/frikik
    d.dur=false;if($('kalPanel'))$('kalPanel').hidden=true;if((d.idx||0)===0){d.kalTur=(Math.random()*2147483647)|0;d.kalErken=0;d.kalErkenSon=false;d.kalIz=[];d.panSay=0;d.durSay=0;}if($('durKose'))$('durKose').hidden=true;
    d.contact = {x:0,y:0}; d.temasHazir = false;d.guc=1;d.gucHazir=false;d.durus=0;d.kamDurus=0;d.donus=0;d.donusSon=null;d.yurume=null;d.durusHazir=true;d.alayT0=null;d.konfetiT0=null;d.tekrar=null;panelKonumu();
    if(DT.tezahurat&&DT.tezahurat.koro){DT.tezahurat.koroHazirla(d.karakter);if((d.idx||0)%2===0)DT.tezahurat.koro(d.karakter,'kisa',.9);else DT.tezahurat.koroSus();}   // oyuncunun kendi tezahüratı: iki pozisyonda bir
    $('gucPanel').hidden=true;$('gucSec').value=100;$('gucNot').textContent='%100 · Tam güç';$('fifaNisan').hidden=true;$('fifaKutu').hidden=true;d.fifa={faz:null};d.nisanHiz=null;$('temasPanel').hidden = true;
    $('vurBtn').disabled=false;$('vurBtn').textContent='VUR';$('ucusDurum').textContent='';
    $('sonuc').hidden = true; $('alt').hidden = true;
    $('hudVurus').textContent = d.mod === 'hayat' ? 'Seri ' + d.hayatGol + ' · Rekor ' + Math.max(DT.modlar.hayatDurum().rekor, d.hayatGol) : d.mod === 'gunluk' ? 'Günlük #' + DT.modlar.gunSira(d.gun) + ' · ' + (d.idx + 1) + '/3' : 'Vuruş ' + (d.idx + 1) + '/' + turSayisi();
    if (d.mod === 'resmi' && kupaHak() > 1) $('hudVurus').textContent += ' · Oyun ' + ((d.oyunNo || 0) + 1) + '/' + kupaHak();
    $('hudTip').textContent = d.pos.ad + (d.mod === 'antrenman' ? ' · antrenman' : '');
    if (kaleciMod()) $('hudTip').textContent = d.karakter.toUpperCase() + ' atıyor';
    $('hudPuan').textContent = toplam();
    $('falsoKutu').hidden = true;
    falsoSec(0);
    $('ipucu').hidden = false;
    $('ipucu').textContent = d.pos.tip === 'hedef' ? 'Bir deliğe dokun, sürükle, bırak. Top deliğin içinden tam geçmeli.' : d.pos.tip === 'frikik'
      ? 'Barajın üstünden ya da yanından geçecek yere dokun, sürükle, bırak.'
      : 'Kaleye dokun, parmağını sürükle, bırak. Nişan kilitlenir.';
    if (kaleciMod()) $('ipucu').hidden = true;
    if(!acik)DT.ses.cal('islik');   // hakem düdüğü: pozisyon hazır; sayfa yenilenip devam eden vuruşta çalmaz
    if (acik) {   // sayfa yenilendi: aynı vuruş kaldığı yerden devam eder
      d.seed = acik.seed; d.altin = (d.mod !== 'resmi' && d.pos.tip !== 'hedef' && DT.bonus) ? DT.bonus.altinUret(d.seed ^ 0x51ed) : null; d.ruzgar = d.mod === 'resmi' ? kupaRuzgar() : (A.ruzgar && A.ruzgar.acik !== false && DT.ruzgar) ? DT.ruzgar.uret(d.seed ^ 0x9e37) : null; d.aim = acik.aim; d.duzeltHak = acik.duzeltHak;
      d.contact = acik.contact || {x:0,y:0}; d.temasHazir = !!acik.temasHazir;d.guc=acik.guc===undefined?1:acik.guc;d.gucHazir=!!acik.gucHazir;d.durus=acik.durus||0;DT.cizim.kameraDurus(d.durus);panelKonumu();$('gucSec').value=Math.round(d.guc*100);
      falsoSec(acik.falso || 0);
      kilitle(true);
    } else if (kaleciMod()) kalHazirla(); else { gucVeyaNisan(); }
    if (DT.perf) DT.perf.olay('pozisyon açılışı', simdi() - tAcilis);   // önizleme hesabı, baraj sprite üretimi, kamera: ilk karedeki takılmanın kaynağı
  }

  /* ---------- nişan ---------- */
  function ekranNoktasi(e) {
    var r = root.document.getElementById('sahne').getBoundingClientRect();
    var b = DT.cizim.boyut();
    return { x: (e.clientX - r.left) * b.w / r.width, y: (e.clientY - r.top) * b.h / r.height };
  }
  function nisanGuncelle(e) {
    var p = ekranNoktasi(e), k = DT.cizim.ekranToKale(p.x, p.y);
    if (!k) return;
    d.aim = { x: Math.max(-aimXMax(), Math.min(aimXMax(), k.x)), y: Math.max(0.11, Math.min(3.1, k.y)) };
  }
  function girisBagla() {
    var cv = $('sahne'), basili = false;
    cv.addEventListener('pointerdown', function (e) {
      if (d.faz !== 'nisan' || !d.durusHazir || !d.gucHazir || d.kilit) return;
      basili = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* yok say */ }
      nisanGuncelle(e);
    });
    cv.addEventListener('pointermove', function (e) { if (basili && d.faz === 'nisan' && !d.kilit) nisanGuncelle(e); });
    function birak() { if (!basili) return; basili = false; }
    cv.addEventListener('pointerup', birak);
    cv.addEventListener('pointercancel', function () { basili = false; });
  }

  function onizlemeHesapla() {
    // FIFA akışında kesik çizgili tahmini uçuş yok (yer oku ayrı hesaplanır): bu pahalı tam hesap (parmak hareketi başına ≈14 ms, telefonda daha fazla) boşuna çalışmasın.
    if (fifaMod() || !d.aim) { d.onizleme = null; return; }
    var r = hesap({ pos: d.pos, aim: d.aim, contact: d.contact, falso: d.falso, zaman: cubukAktif() ? 0.5 : null, seed: 1, guc:d.guc,temasFizigi:true,enerjiFizigi:true,takipFizigi:true,yerTakibi:true,golGeometrisi:true,penaltiTahmin:true,sabitKol:true,antrenman: true,falsoDenge:true,akilliFrikik:true,kaleciV13:true,direkFizigi:true,kural10:d.mod!=="resmi" });
    d.onizleme = (!r.kaleci.onKarar&&(r.sonuc === 'baraj'||r.sonuc === 'kisa')) ? r.ucusYol.filter(function(o){return o.t <= r.olayT;}) : r.ucusYol;
  }

  function k10(){return d.mod!=='resmi';}
  /* Tur sonu paylaşım kartı için veri */
  function kartVeri() {
    var gol = d.sonuclar.filter(function (x) { return x.gol; }).length, n = d.sonuclar.length, mod = d.mod;
    var etiket = mod === 'gunluk' ? 'Günlük #' + DT.modlar.gunSira(d.gun) : mod === 'hayat' ? 'Hayatta kal' : mod === 'hedef' ? 'Hedef ağı' : mod === 'kaleci' ? 'Kaleci sensin' : mod === 'resmi' ? 'Juninho Kupası' : 'Antrenman';
    var ana = mod === 'hayat' ? d.hayatGol + ' gol üst üste' : mod === 'hedef' ? gol + '/' + n + ' delik' : mod === 'kaleci' ? gol + '/' + n + ' kurtarış' : gol + '/' + n + ' gol';
    var tarih = ''; try { tarih = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { tarih = ''; }
    return { oyuncu: d.karakter, mod: etiket, puan: toplam(), ana: ana, vuruslar: d.sonuclar.map(function (x) { return { gol: !!x.gol }; }), enSert: d.turEnSert || 0, rozetler: d.turRozetler || [], rekor: !!d.turRekor, tarih: tarih, alt: mod === 'gunluk' ? 'Aynı 3 vuruş, aynı rüzgâr. Sen kaç yaparsın?' : mod === 'hayat' ? 'Bakalım sen kaç atarsın?' : 'Sen kaç yaparsın?' };
  }
  /* Seri göstergesi ve rozet bildirimi (yalnız antrenman/hedef). */
  function seriYaz() {
    var k = $('seriKutu'); if (!k) return;
    var s = d.seriDurum ? d.seriDurum.seri : 0;
    k.hidden = !(s >= 2 && d.mod !== 'resmi'); if (!k.hidden) k.textContent = '🔥 ×' + DT.bonus.seriCarpan(s) + ' · ' + s + (kaleciMod() ? ' kurtarış' : ' gol');
  }
  var toastKuyruk = [], toastAcik = false;
  function rozetBildir(idler) {
    if (!idler || !idler.length || !DT.rozet) return;
    DT.rozet.liste().forEach(function (r) { if (idler.indexOf(r.id) >= 0) { toastKuyruk.push(r.ikon + ' Rozet: ' + r.ad); (d.turRozetler = d.turRozetler || []).push(r.ad); } });
    toastSira();
  }
  function toastSira() {
    if (toastAcik || !toastKuyruk.length) return;
    var k = $('rozetToast'); if (!k) { toastKuyruk.length = 0; return; }
    toastAcik = true; k.textContent = toastKuyruk.shift(); k.hidden = false; if (DT.muzik) DT.muzik.efekt('rozet');
    root.setTimeout(function () { k.hidden = true; toastAcik = false; toastSira(); }, 2600);
  }
  /* Rüzgâr: antrenman/hedef ağında her vuruşa tohumdan (d.seed) üretilir; kupada yok. Ekranda yalnız ok + hız. */
  function ruzgarDizi() { return d.ruzgar ? [d.ruzgar.vx, d.ruzgar.vz] : undefined; }
  function ruzgarYaz() {
    var kutu = $('ruzgarKutu'); if (!kutu) return;
    var goster = !!d.ruzgar && d.ekran === 'oyun' && (d.faz === 'nisan' || d.faz === 'vurus');
    kutu.hidden = !goster; if (!goster) return;
    $('ruzgarYaz').textContent = d.ruzgar.hiz.toFixed(1);
    var sev = DT.ruzgar.seviye(d.ruzgar);
    $('ruzgarOk').style.transform = 'rotate(' + (DT.ruzgar.okAcisi(d.ruzgar) - 90) + 'deg) scale(' + (0.85 + Math.min(1, d.ruzgar.hiz / 6.5) * 0.4).toFixed(2) + ')';   // ok hızla büyür
    if ($('ruzgarSev')) $('ruzgarSev').textContent = sev === 'sert' ? 'SERT' : sev === 'orta' ? 'ORTA' : 'DURGUN';
    kutu.className = 'ruzgar-kutu ' + sev;
  }
  /* Nişan sınırı: kupada ±4,5 m (eski), antrenman/hedefte ±9 m: direğin dışına nişan alıp falsoyla uzak köşeye sokmak için (falso 28 m'de topu ≈6 m saptırır). */
  function aimXMax(){return k10()?9:4.5;}
  function bantGuncelle(){var bant=DT.zamanBandi(d.aim,d.guc,k10());$('cubukBant').style.left=((.5-bant)*100)+'%';$('cubukBant').style.width=(bant*200)+'%';
    $('cubukYazi').textContent='%'+Math.round(d.guc*100)+' güç · '+(d.guc>=.9?'Sert vuruş: dar yeşil, hatada daha fazla sapma':d.guc<=.7?'Kontrollü vuruş: daha geniş yeşil, kaleciye daha fazla süre':'Güç arttıkça isabet zorlaşır')+(DT.koseBandi(d.aim)<A.zaman.bant*.85?' · Hassas köşe: bant daha dar':'');
  }
  function kilitle(yenilenmis) {
    bantGuncelle();
    d.kilit = true;
    onizlemeHesapla();
    $('ipucu').hidden = true;
    $('alt').hidden = !d.temasHazir||!d.gucHazir;
    $('gucPanel').hidden=d.gucHazir;
    $('temasPanel').hidden = !d.gucHazir||d.temasHazir; temasCiz();
    $('cubukKutu').hidden = !cubukAktif()||fifaMod();
    $('fifaNisan').hidden = true; $('fifaKutu').hidden = !fifaMod(); d.fifa = { faz: null }; $('vurBtn').classList.toggle('fifa', fifaMod()); fifaYaz();
    $('duzeltBtn').textContent = 'Nişanı değiştir (' + d.duzeltHak + ')';
    $('duzeltBtn').disabled = d.duzeltHak <= 0;
    d.cubukBasla = simdi();
    if (!yenilenmis) titret(12);   // basış titreşimi (ayardan kapatılabilir)
    acikKaydet();
  }
  function acikKaydet() {
    if (d.mod !== 'resmi') return;
    var k = oku(ANAHTAR.resmi, null);
    if (!k) return;
    k.acik = d.kilit ? { aim: d.aim, falso: d.falso, seed: d.seed, duzeltHak: d.duzeltHak, contact: d.contact, temasHazir: d.temasHazir,guc:d.guc,gucHazir:d.gucHazir,durus:d.durus } : null;
    yaz(ANAHTAR.resmi, k);
  }
  function duzelt() {
    if (!d.kilit || d.duzeltHak <= 0 || d.faz !== 'nisan') return;
    d.duzeltHak--; d.kilit = false; d.temasHazir = false;$('gucPanel').hidden=true; $('temasPanel').hidden = true;
    $('alt').hidden = true; $('ipucu').hidden = false;
    $('ipucu').textContent = 'Yeniden dokun, sürükle, bırak. Bu son düzeltme.';
    if (fifaMod()) { $('ipucu').hidden = true; $('fifaNisan').hidden = false; d.fifa = { faz: null }; }
    acikKaydet();
  }
  function falsoSec(v) {
    d.falso = v;
    Array.prototype.forEach.call(doc.querySelectorAll('#falsoKutu button'), function (b) {
      b.classList.toggle('secili', Number(b.getAttribute('data-falso')) === v);
    });
    if (d.kilit) { onizlemeHesapla(); acikKaydet(); }
  }

  /* zamanlama çubuğu: üçgen dalga, 0..1 */
  function cubukDegeri(now) {
    var s = A.zamanCubuguSuresi * 1000, ph = ((now - d.cubukBasla) / s) % 2;
    return ph < 1 ? ph : 2 - ph;
  }

  /* ---------- vuruş ---------- */
  var gecerliSonuc = null;
  function vur(zamanVerilen) {
    if (d.guncelle) { root.location.reload(); return; }   // sunucu bu istemci sürümünü reddetti (CLIENT_VERSION): yenile
    if (d.faz !== 'nisan' || !d.kilit || !d.temasHazir || !d.gucHazir || !d.durusHazir || !DT.cizim.hazir()) return;
    var now = simdi();
    var zaman = typeof zamanVerilen === 'number' ? zamanVerilen : (zamanVerilen === null ? null : (cubukAktif() ? cubukDegeri(now) : null));
    if (fifaMod() && !(d.fifa && d.fifa.atis)) return;   // FIFA frikikte yalnız sayaç vurdurur
    d.fifa = { faz: null }; fifaYaz();
    var girdi = { pos: d.pos, aim: d.aim, contact: d.contact, falso: d.falso, zaman: zaman, seed: d.seed,guc:d.guc,durus:d.durus,temasFizigi:true,enerjiFizigi:true,takipFizigi:true,yerTakibi:true,golGeometrisi:true,penaltiTahmin:true,sabitKol:true,antrenman: d.mod === 'antrenman',falsoDenge:true,akilliFrikik:true,kaleciV13:true,kaleciV14:true,balistikDalis:true,direkFizigi:true,kural10:d.mod!=='resmi',juninho:juninhoAcik()||undefined,barajGorus:d.mod==='antrenman'||undefined,panenka:penaltiOyunu()||undefined,dur:penaltiOyunu()&&d.dur?true:undefined,alisma:penaltiOyunu()?(d.dur?d.durSay||0:d.panSay||0):undefined,ruzgar:ruzgarDizi(),ruzgarKupa:d.mod==='resmi'&&d.ruzgar?ruzgarDizi():undefined,seviye:d.mod==='hayat'?DT.modlar.hayatZorluk(d.hayatGol).seviye:undefined };
    if(d.mod==='resmi' && DT.live){
      var requestIdx=d.idx,requestPlayer=d.karakter,requestRoom=DT.live.getState().room.id;
      d.faz='gonderiliyor';$('vurBtn').disabled=true;$('vurBtn').textContent='Kaydediliyor…';
      DT.live.shot(d.karakter,(d.oyunNo||0)*VURUS_SAYISI+d.idx,girdi).then(function(entry){
        if(d.ekran!=='oyun'||d.idx!==requestIdx||d.karakter!==requestPlayer||DT.live.getState().room.id!==requestRoom)return;
        $('vurBtn').disabled=false;$('vurBtn').textContent='VUR';
        var actual=entry.input;girdi.aim=actual.aim;girdi.contact=actual.contact;girdi.zaman=actual.zaman;girdi.seed=actual.seed;girdi.guc=actual.guc===undefined?1:actual.guc;girdi.durus=actual.durus||0;girdi.gucZorlugu=actual.rules>=2;girdi.temasFizigi=actual.rules>=3;girdi.sabitKol=actual.rules>=4;girdi.enerjiFizigi=actual.rules>=5;girdi.takipFizigi=actual.rules>=6;girdi.yerTakibi=actual.rules>=7;girdi.golGeometrisi=actual.rules>=8;girdi.penaltiTahmin=actual.rules>=9;girdi.falsoDenge=actual.rules>=11;girdi.akilliFrikik=actual.rules>=11;girdi.direkFizigi=actual.rules>=12;girdi.kaleciV13=actual.rules>=13;girdi.kaleciV14=actual.rules>=14;girdi.balistikDalis=actual.rules>=14;girdi.ruzgarKupa=actual.rules>=15&&d.ruzgar?ruzgarDizi():undefined;
        vurusUygula(girdi,entry);
      }).catch(function(e){if(e&&e.code==='CLOSED'){root.alert(e.message);menuGoster();return;}d.faz='nisan';$('vurBtn').disabled=false;if(e&&e.code==='CLIENT_VERSION'){d.guncelle=true;$('vurBtn').textContent='Oyunu güncelle';$('ucusDurum').textContent=e.message;return;}$('vurBtn').textContent='Yeniden bağlan';$('ucusDurum').textContent=e.message+' Aynı vuruşla tekrar dene.';});return;
    }
    vurusUygula(girdi,null);
  }
  function vurusUygula(girdi,serverEntry){
    var now=simdi();
    var tHesap = simdi(), r = hesap(girdi);
    if (DT.perf) DT.perf.olay('vuruş hesabı', simdi() - tHesap);
    var an0Seri=d.seriDurum?d.seriDurum.seri||0:0;
    var p = kaleciMod() ? kalPuan(r) : d.pos.tip==='hedef' ? DT.hedef.puanla(r) : DT.puan.puanla(d.pos.tip, r);
    if (!serverEntry && d.mod !== 'resmi' && DT.bonus && d.seriDurum) p = DT.bonus.uygula(p, { gol: p.gol, x: r.gecis && r.gecis.x, y: r.gecis && r.gecis.y }, d.seriDurum, d.pos.tip === 'hedef' ? null : d.altin);   // altın bölge + seri çarpanı (kupada yok)
    if(serverEntry&&(serverEntry.sonuc!==r.sonuc||serverEntry.puan!==p.puan||serverEntry.gol!==p.gol)){var mismatch=new Error('Sonuç hesabının sürümü uyuşmuyor. Vuruşun kaydedildi; oyunu güncelle.');mismatch.code='CLIENT_VERSION';throw mismatch;}
    var giris = { yesil:r.bandaGirdi, quality: r.quality, speed: r.speed, ad: d.pos.ad, sonuc: r.sonuc, puan: p.puan, zaman: p.zaman, zor: p.zor, taban: p.taban, gol: p.gol };
    if (p.altin) giris.altin = p.altin; if (p.seriEk) giris.seriEk = p.seriEk;
    if(serverEntry)giris=serverEntry;
    gecerliSonuc = { girdi: girdi, r: r, p: p, giris: giris };
    d.sevincVaryant=(kaleciMod()?golMu(r):p.gol)&&DT.sevinc?DT.sevinc.next(d.karakter):0;
    d.faz = 'vurus';
    var seriOnce=d.seriDurum?an0Seri:0;
    var netPoint=r.yol.find(function(p){return p.z>=d.pos.D+1.45||(p.z>d.pos.D+.11&&Math.abs(p.x)>A.kale.genislik/2-.12);});
    // A resolved post miss must not wait for the rolling ball's entire path.
    // Keep the authoritative trajectory/result; this is only presentation timing.
    var lastT=r.yol[r.yol.length-1].t,postMiss=r.sonuc==='direk_disari'&&r.direkTemas;
    d.an = { t0: now, on: (A.kosuSure&&A.kosuSure[d.pos.tip])||.85, vurdu: false, olay: false, olayT:postMiss?r.direkTemas.t:r.olayT,
      sonucT:postMiss?Math.min(lastT+.3,r.direkTemas.t+1.4):lastT+.3,
      file:false, fileT:r.fileT===undefined?(netPoint?netPoint.t:Infinity):(r.fileT===null?Infinity:r.fileT), bitti: false };
    d.an.onK=d.an.on;d.an.seriOnce=seriOnce;if(girdi.dur){d.an.dur=true;d.an.on+=DURAK.ek;}   // onK: koşu animasyonunun kendi süresi
    d.an.yavas = yavasPlan(r, d.an.olayT);
    $('alt').hidden = true;
    if (d.mod === 'resmi') {          // vuruş açıldığı anda sayılır; yenileme ya da kopma sonucu değiştirmez
      var k = oku(ANAHTAR.resmi, null);
      if (k) { k.sonuclar = (k.sonuclar || []).concat([giris]); k.idx = d.idx + 1; k.oyunNo = d.oyunNo || 0; k.acik = null; yaz(ANAHTAR.resmi, k); }
    }
  }

  function yolOrnek(yol, t) {
    var dt = 1 / 120, i = Math.min(yol.length - 1, Math.max(0, Math.floor(t / dt)));
    while (i > 0 && yol[i].t > t) i--;
    while (i < yol.length - 1 && yol[i + 1].t <= t) i++;
    var a = yol[i], b = yol[Math.min(i + 1, yol.length - 1)];
    var f = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0;
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f };
  }

  /* Gol sayılan sonuçlar: serbest vuruş/penaltıda gol ve direkten gol, hedef ağında delikten geçen top ('delik'). Tepkiler (sevinç, tribün, ağ sesi, flaş) hepsi için aynıdır. */
  function golMu(r) { return r.sonuc === 'gol' || r.sonuc === 'direk_gol' || r.sonuc === 'delik'; }
  var SONUC_SES = { gol: null, direk_gol: 'direk', direk_disari: 'direk', kurtaris: 'kurtaris', baraj: 'baraj', aut: null, halka: 'halka', ag: 'agbom' };

  /* Presentation only: >120 km/h, at least four metres at full speed, then
   * a short smoothly ramped bullet-time window. Physics samples stay intact. */
  function yavasPlan(r, olayT) {
    var Y=A.yavasCekim;if(!Y||Y.acik===false||!(r.speed>=120/3.6))return null;   // ağır çekim 120 km/sa VE ÜZERİ
    var origin=r.yol[0],start=r.yol.find(function(p){return p.t<olayT&&Math.hypot(p.x-origin.x,p.y-origin.y,p.z-origin.z)>=4;});
    if(!start)return null;var a=start.t,b=Math.min(a+.24,olayT+.08),k=.35,ramp=Math.min(.08,(b-a)/(1+k)*.8),entry=ramp*(1+k)/2,hold=Math.max(0,b-a-2*entry);
    return{a:a,b:b,k:k,ramp:ramp,entry:entry,hold:hold,real:2*ramp+hold/k,extra:2*ramp+hold/k-(b-a),cinematic:true};
  }
  function simSure(e,y) {
    if(!y||e<=y.a)return e;
    if(!y.cinematic){var old=(y.b-y.a)/y.k;return e<y.a+old?y.a+(e-y.a)*y.k:y.b+e-y.a-old;}
    var t=e-y.a,r=y.ramp,u;
    if(t<r){u=t/r;return y.a+r*(u-(1-y.k)*(u*u*u-.5*u*u*u*u));}
    t-=r;if(t<y.hold/y.k)return y.a+y.entry+t*y.k;
    t-=y.hold/y.k;if(t<r){u=t/r;return y.b-y.entry+r*(y.k*u+(1-y.k)*(u*u*u-.5*u*u*u*u));}
    return y.b+e-y.a-y.real;
  }
  function alevIzi(r,t){
    if(!(r.speed>120/3.6)||!r.bandaGirdi||t<=.015||t>r.olayT)return null;   // alev YALNIZ 120 km/sa üstü VE ibre yeşili yakaladıysa
    var now=yolOrnek(r.yol,t),origin=r.yol[0];if(Math.hypot(now.x-origin.x,now.y-origin.y,now.z-origin.z)<.4)return null;
    return{time:t,km:r.speed*3.6,points:[.075,.050,.025,0].map(function(ago){return yolOrnek(r.yol,Math.max(0,t-ago));})};
  }
  /* Tekrar: sonuç kartındaki "Tekrar" düğmesi atışı yeniden oynatır: koşunun son anı, vuruş ve sonuç yarı hızda; kamera (cizim.js zoom) topu izler.
   * Sonucu, puanı ve kayıtları etkilemez; ekrana dokunmak ya da süre dolması tekrarı bitirir. Tezahürat/alay tekrarlanmaz. */
  function tekrarBaslat() {
    if (d.faz !== 'sonuc' || !gecerliSonuc || !d.an || d.tekrar) return;
    d.tekrar = { t0: simdi(), sim: (A.tekrar || {}).baslangic || -0.55, vurdu: false, olay: false, file: false, direk: false };
    $('sonuc').hidden = true; if ($('tekrarEtiket')) $('tekrarEtiket').hidden = false;
    if (DT.ag && d.pos) DT.ag.sifirla(d.pos);   // ağ durgun başlar
  }
  function tekrarBitir() {
    if (!d.tekrar) return;
    d.tekrar = null; if ($('tekrarEtiket')) $('tekrarEtiket').hidden = true; if (d.faz === 'sonuc') $('sonuc').hidden = false;
  }
  function tekrarKare(out, now) {
    var T = d.tekrar, H = A.tekrar || {}, r = gecerliSonuc.r, an = d.an, on = an.onK, sim = (H.baslangic === undefined ? -0.55 : H.baslangic) + (now - T.t0) / 1000 * (H.hiz || 0.5);
    if (sim >= r.olayT + (H.sonra === undefined ? 1.0 : H.sonra)) { tekrarBitir(); return false; }
    T.sim = sim;
    var oyuncu = out.oyuncu; oyuncu.sure = on + sim; oyuncu.on = on; oyuncu.ilerleme = Math.max(0, Math.min(1, (on + sim) / (on + 0.40))); oyuncu.temas = on / (on + 0.40);
    oyuncu.yol = r.yol; oyuncu.guide = r.ucusYol; oyuncu.contact = r.contact || null; oyuncu.poz = sim < 0 ? 'vurus1' : (sim < 0.10 ? 'vurus2' : 'vurus3');
    out.zaman = Math.max(0, sim);
    if (r.kaleci.onKarar) out.kaleci = r.kaleci.cizimKonum(sim);
    if (sim > 0) {
      if (!T.vurdu) { T.vurdu = true; if (H.ses !== false) DT.ses.cal('vurus'); }
      var sonT = r.yol[r.yol.length - 1].t, tt = Math.min(sim, sonT);
      out.top = yolOrnek(r.yol, tt);out.alev=alevIzi(r,sim); out.topAci = sim * ((r.spin && (r.spin[1] - 0.5 * r.spin[0])) || 0);
      if (sim < 1.6) out.hizBalon = { km: Math.round(r.speed * 3.6), t: sim };
      out.kaleci = (!r.kaleci.onKarar && (r.sonuc === 'baraj' || r.sonuc === 'kisa')) ? { x: 0, y: 1, poz: 'bekle', yon: 0, ilerleme: 0 } : r.kaleci.cizimKonum(sim, r.olayT);
      var olayT = an.olayT;
      if (r.direkTemas && !T.direk && sim >= r.direkTemas.t) { T.direk = true; if (H.ses !== false) DT.ses.cal('direk', { hiz: r.speed }); }
      if (!T.file && golMu(r) && sim >= an.fileT) { T.file = true; if (H.ses !== false) fileSesi(r, gecerliSonuc && gecerliSonuc.p); }
      if (sim >= olayT) { out.kaleci.saved = r.tuttu; if (!T.olay) { T.olay = true; var ses = SONUC_SES[r.sonuc]; if (H.ses !== false && ses && !(T.direk && ses === 'direk')) DT.ses.cal(ses, { hiz: r.speed }); } }
    }
    var rel = Math.max(0, sim - (H.baslangic === undefined ? -0.55 : H.baslangic)), girdi = Math.min(1, rel / 0.6), cikis = Math.min(1, (r.olayT + (H.sonra === undefined ? 1.0 : H.sonra) - sim) / 0.5);   // yakınlaşma içeri ve dışarı yumuşak
    out.zoom = { s: 1 + ((H.zum || 1.5) - 1) * (girdi * girdi * (3 - 2 * girdi)) * Math.max(0, Math.min(1, cikis)), ilk: rel < 0.05 };
    out.heyecan = golMu(r) && sim >= an.olayT ? 1 : 0.35;
    return true;
  }
  function cizimDurumu(now) {
    yonIlerle(now); nisanIlerle(now); ruzgarYaz(); durKare(now);
    var R = A.kale.topYaricap, pos = d.pos;
    var B = { x: pos.bx, y: R, z: 0 };
    var out = {
      zaman:0,top: B, topAci: 0, baraj: d.barajGeo,
      kaleci: { x: Math.sin(now / 700) * 0.08, y: A.kaleci.baslangicY, ilerleme: 0, yon: 0, poz: 'bekle',gesture:now/1000 },
      oyuncu: { durus:d.durus,donus:d.donus?d.donusFaz:null,yurume:d.yurume?{from:d.yurume.from,to:d.durus,u:Math.max(0,Math.min(1,(now-d.yurume.t0)/1100))}:null,karakter: d.karakter, poz: 'vurus1', guide:d.onizleme, aim: d.aim, falso: d.falso, ilerleme: 0 }
    };
    if (d.faz === 'nisan') {
      if (d.aim) out.nisan = { aim: d.aim, kilit: d.kilit, onizleme: (d.temasHazir&&!fifaMod())?d.onizleme:null, fifa: fifaMod(), fifaYol: fifaMod()?fifaOnizleme(now):null };
    } else if (d.faz === 'vurus' && d.an) {
      var r = gecerliSonuc.r, an = d.an, el = (now - an.t0) / 1000, simT = el < an.on ? el - an.on : simSure(el - an.on, an.yavas); an.simT = simT;
      out.oyuncu.sure=el < an.on ? (an.dur?durakSure(el):el) : an.onK + simT;out.oyuncu.on=an.onK;
      out.oyuncu.ilerleme = Math.max(0, Math.min(1, an.dur?out.oyuncu.sure/(an.onK+.40):el / (an.on + 0.40)));   // şutçunun vuruş sonrası hareketi de yavaş çekimde
      out.oyuncu.temas = an.onK / (an.onK + 0.40);
      out.oyuncu.yol = r.yol; out.oyuncu.guide=r.ucusYol;out.oyuncu.contact=r.contact||null;
      out.oyuncu.poz = el < an.on ? 'vurus1' : (el < an.on + 0.10 ? 'vurus2' : 'vurus3');
      if(r.kaleci.onKarar)out.kaleci=r.kaleci.cizimKonum(simT);
      if (simT > 0) {
        if (!an.vurdu) { an.vurdu = true; DT.ses.cal('vurus'); if (DT.tezahurat && DT.tezahurat.koroSus) DT.tezahurat.koroSus(.35); titret(14); if (DT.muzik) DT.muzik.kis(2.4, 0.4); }
        out.zaman=simT;var sonT = r.yol[r.yol.length - 1].t, tt = Math.min(simT, sonT);
        if (simT < 1.6 && !kaleciMod()) out.hizBalon = { km: Math.round(r.speed * 3.6), t: simT };   // vuruş hızı balonu
        out.top = yolOrnek(r.yol, tt);out.alev=alevIzi(r,simT); out.topAci = simT * ((r.spin && (r.spin[1] - .5*r.spin[0])) || 0);
        out.kaleci = (!r.kaleci.onKarar&&(r.sonuc === 'baraj'||r.sonuc === 'kisa')) ? {x:0,y:1,poz:'bekle',yon:0,ilerleme:0} : r.kaleci.cizimKonum(simT,r.olayT);
        var se = simT - an.olayT;
        if(r.direkTemas&&!an.direk&&simT>=r.direkTemas.t){an.direk=true;DT.ses.cal('direk',{hiz:r.speed});if(r.sonuc==='direk_disari'&&DT.tezahurat)an.uh=DT.tezahurat.uh();}   // direkten döndü: toplu "ahhh"
        if(!an.file&&golMu(r)&&simT>=an.fileT){an.file=true;fileSesi(r,gecerliSonuc&&gecerliSonuc.p);}
        if(se >= 0){out.kaleci.saved = r.tuttu;}
        if (se >= 0) {
          if (!an.olay) {
            an.olay = true;
            var ses = SONUC_SES[r.sonuc]; if (ses && !(an.direk&&ses==='direk')) DT.ses.cal(ses,{hiz:r.speed});
            if (golMu(r)) { DT.ses.cal('gol'); titret([40, 50, 40, 50, 90]); if (DT.muzik) { DT.muzik.efekt('gol'); DT.muzik.kis(3.4, 0.35); } d.konfetiT0 = now; d.alayT0 = now; d.alayTur = 'gol'; d.alayTohum = (Math.floor(now) ^ (d.idx || 0)) & 0xffff;
              var pp = gecerliSonuc.p || {}, gx = r.gecis ? r.gecis.x : 0, gy = r.gecis ? r.gecis.y : 1;   // bağlama uygun tezahürat: altın bölge, direk, falso, köşe, sert şut, uzak, seri, penaltı
              d.golCtx = { altin: !!pp.altin, direk: r.sonuc === 'direk_gol', falso: r.spinRps > 1, kose: Math.abs(gx) >= 2.6 && (gy >= 1.6 || gy <= 0.8), sert: r.speed * 3.6 >= 108, uzak: /Uzak/.test(d.pos.ad), seri: pp.seri || 0, tip: d.pos.tip };
              if (DT.tezahurat && DT.tezahurat.golSes) { var spk = DT.tezahurat.golSes(d.alayTohum, d.golCtx); if (DT.tezahurat.koro) { var ks = DT.tezahurat.koro(d.karakter, 'uzun', spk === 'spiker' ? 4.2 : 2.4); if (ks && DT.muzik) DT.muzik.kis(ks, 0.3); } } }   // gol: tribün bağırır (balonlar + ses)
            if (r.sonuc === 'direk_disari') titret([30, 40, 30]);
            if (!(golMu(r) || r.sonuc === 'direk_disari')) { var alayCaldi = DT.tezahurat && DT.tezahurat.alay(); titret([80]); if (DT.muzik) { DT.muzik.efekt('kacti'); DT.muzik.kis(1.6, 0.5); } d.alayT0 = now; d.alayTur = r.sonuc; d.alayTohum = (Math.floor(now) ^ (d.idx || 0)) & 0xffff; if (r.sonuc !== 'aut' && !alayCaldi) DT.ses.cal('ah'); }   // kaçan şut: tribün alay eder (ses + balonlar)
            else if (r.sonuc === 'direk_disari') { d.alayT0 = now; d.alayTur = 'direk_disari'; d.alayTohum = (Math.floor(now) ^ (d.idx || 0)) & 0xffff; if (!an.uh) DT.ses.cal('ah'); }   // direkten dönüş: genel olumsuz cümleler de çıkar
          }
          if (se < 0.3 && r.sonuc !== 'aut') out.sarsinti = 7 * (1 - se / 0.3);
          if (golMu(r) && se < 0.4) out.flas = 0.3 * (1 - se / 0.4);
        }
        if (simT >= an.sonucT && !an.bitti) { an.bitti = true; d.son = { top: out.top, kaleci: out.kaleci, zaman:simT }; sonucGoster(); }
      }
    } else if (d.faz === 'sonuc' && d.tekrar && gecerliSonuc && tekrarKare(out, now)) {
      // tekrar: tekrarKare doldurdu
    } else if (d.faz === 'sonuc' && d.son) {
      out.zaman=d.son.zaman+(now-d.sonucBasla)/1000;out.top=gecerliSonuc.r.sonuc==='direk_disari'?yolOrnek(gecerliSonuc.r.yol,out.zaman):d.son.top;out.kaleci=(!gecerliSonuc.r.kaleci.onKarar&&(gecerliSonuc.r.sonuc==='baraj'||gecerliSonuc.r.sonuc==='kisa'))?d.son.kaleci:gecerliSonuc.r.kaleci.cizimKonum(out.zaman);out.kaleci.saved=gecerliSonuc.r.tuttu;
      var gol = golMu(gecerliSonuc.r);
      out.oyuncu = null;
      out.onKarakter = { karakter: d.karakter, poz: gol ? 'sevinc' : 'kacirma', sure: (now - d.sonucBasla) / 1000, gol: gol, sevinc:d.sevincVaryant||0, tur: gecerliSonuc.r.sonuc };
    }
    if(d.pos&&d.pos.tip==='hedef'&&gecerliSonuc&&gecerliSonuc.r.delik&&(d.faz==='sonuc'||d.faz==='vurus'&&d.an&&(d.an.simT===undefined?(now-d.an.t0)/1000-d.an.on:d.an.simT)>=gecerliSonuc.r.olayT))out.hedefVurulan=gecerliSonuc.r.delik.i;
    if(d.pos&&d.pos.tip==='hedef'&&d.aim&&DT.hedef&&d.faz==='nisan'){var yb=-1,yd=1e9;DT.hedef.delikler.forEach(function(h,i){var u=Math.hypot(d.aim.x-h.x,d.aim.y-h.y);if(u<yd){yd=u;yb=i;}});out.hedefSecili=yb;}   // oka en yakın delik sarı yanar
    // Görsel kaleci (kaleci3d): vuruşa göre zaman ve penaltı öncesi hareketin sönümü. Sonuç hesabına girmez.
    if(out.kaleci&&(d.faz==='vurus'&&d.an||d.faz==='sonuc')){var gk=d.faz==='vurus'?(now-d.an.t0)/1000:99,gs=d.faz==='vurus'?(d.an.simT===undefined?gk-d.an.on:d.an.simT):(d.tekrar?d.tekrar.sim:99);
      var gr=gecerliSonuc&&gecerliSonuc.r;   // plan ve olay anı: yalnız çizim okur (dalış başlangıcı, iniş, kurtarış anı)
      out.kaleci=Object.assign({},out.kaleci,{plan:gr&&gr.kaleci&&gr.kaleci.onKarar?gr.kaleci:null,olayT:gr?gr.olayT:undefined,gercekT:d.faz==='sonuc'&&!d.tekrar?out.zaman:gs,vurusT:gs,gesture:(d.faz==='vurus'&&gk<d.an.on-.1)?now/1000:undefined,gestureW:d.faz==='vurus'?Math.max(0,Math.min(1,(d.an.on-.1-gk)/.45)):0});}   // kaleci rutini koşu boyunca sürer, temastan hemen önce söner
    if (kaleciMod() && d.faz === 'vurus' && d.kal.dalis && out.kaleci && out.kaleci.vurusT >= d.kal.dalis.t) { out.kaleci.gesture = undefined; out.kaleci.gestureW = 0; }   // oyuncu atladı: bekleme rutini biter
    if (kaleciMod()) { out.kalIz = d.kalIz; out.kalDokun = d.faz === 'vurus' && d.kal ? d.kal.dalis : null; }
    out.konfeti = (d.konfetiT0 && now - d.konfetiT0 < 4500) ? { t: (now - d.konfetiT0) / 1000, tohum: d.alayTohum || 1 } : null; out.ruzgar = d.ruzgar ? [d.ruzgar.vx, d.ruzgar.vz] : null; out.altin = (d.altin && (d.faz === 'nisan' || d.faz === 'vurus')) ? d.altin : null; out.alay = d.alayT0 ? (now - d.alayT0) / 1000 : -1; out.alayTur = d.alayTur; out.alayTohum = d.alayTohum || 0; out.alayKisi = d.karakter || null;
    out.heyecan = (d.alayTur === 'gol' && d.alayT0) ? 1 : d.faz === 'sonuc' && gecerliSonuc ? (gecerliSonuc.p && gecerliSonuc.p.gol ? 1 : 0.15) : d.faz === 'vurus' ? 0.35 : 0;   // tribün: gol olunca herkes zıplar
    return out;
  }

  /* ---------- sonuç ---------- */
  var BASLIK = { delik: 'DELİKTEN!', halka: 'HALKAYA ÇARPTI', ag: 'AĞDAN DÖNDÜ', kisa: 'KISA KALDI', gol: 'GOL', direk_gol: 'DİREKTEN GOL', direk_disari: 'DİREKTEN DÖNDÜ', kurtaris: 'KURTARDI', baraj: 'BARAJ', aut: 'AUT' };

  function neden(r, girdi) {
    var h = r.hata, zamanli = typeof girdi.zaman === 'number';
    if (r.panenka && !girdi.dur) { if (r.sonuc === 'gol') return 'Kaleci yattı, top ortadan süzüldü.'; if (r.sonuc === 'kurtaris') return (girdi.alisma || 0) > 0 ? 'Kaleci yerinden kıpırdamadı: bu turda Panenka\'ya alıştı.' : 'Kaleci ayakta kaldı ve topu kucakladı.'; }
    if (girdi.dur && r.sonuc === 'kurtaris') return r.kaleci.kandi ? 'Kaleci o yana kaymıştı. Duraklamada ona bak, ters köşeyi seç.' : (girdi.alisma || 0) > 0 ? 'Kaleci bekledi: duraklamaya alışıyor.' : 'Kaleci kanmadı, ayakta bekleyip yetişti.';
    switch (r.sonuc) {
      case 'delik': return r.delik.puan>=5?'Üst sıradaki küçük deliği buldun.':r.delik.puan>=4?'Temiz vuruş, delikten geçti.':'Alt delik: daha yukarısı daha değerli.';
      case 'halka': return 'Top halkaya değdi; tam ortadan geçmesi gerekiyor.';
      case 'ag': return r.speed<9?'Yavaş geldi, ağın önüne düştü.':'Ağa çarpıp geri döndü. Bir deliği hedefle.';
      case 'kisa': return 'Top kale çizgisine ulaşmadı. Daha temiz temas ve zamanlama gerekiyor.';
      case 'baraj': return 'Top barajda kaldı. Daha yükseğe nişan al ya da falsoyla duvarın yanından dolandır.';
      case 'kurtaris': return r.quality < .8 ? 'Zamanlama şutu yavaşlattı; kaleci yetişti.' : 'Kaleci topun yoluna yetişti. Daha uzak köşeyi dene.';
      case 'direk_disari': return 'Top direğe çarptı; gol olmadı.';
      case 'direk_gol': return 'Direkten içeri girdi.';
      case 'aut':
        if (zamanli && h > 0.08) return 'Geç temas vuruş açısını bozdu. Yeşile daha yakın bas.';
        if (zamanli && h < -0.08) return 'Erken temas şutu yavaşlattı ve alçalttı.';
        return 'Nişan kalenin dışında kaldı.';
      default:
        if (zamanli && !r.bandaGirdi) return 'Gol. Zamanlama bandı kaçtı, bir dahaki sefere yeşilde bas.';
        return r.bandaGirdi ? 'Tam zamanlama.' : '';
    }
  }

  function sonucGoster() {
    var r = gecerliSonuc.r, girdi = gecerliSonuc.girdi, p = gecerliSonuc.p;
    d.sonuclar.push(gecerliSonuc.giris);
    d.faz = 'sonuc'; d.sonucBasla = simdi();
    if(girdi.dur)d.durSay=(d.durSay||0)+1;if(r.panenka)d.panSay=(d.panSay||0)+1;   // kaleci alışır
    var gol = p.gol;
    var kutu = $('sonuc');
    kutu.className = 'sonuc ' + (gol ? 'gol' : 'kacti');
    $('sonucBaslik').textContent = kaleciMod() ? (r.sonuc === 'kurtaris' ? 'KURTARDIN!' : golMu(r) ? 'GOL YEDİN' : 'KAÇIRDI') : BASLIK[r.sonuc];
    $('sonucPuan').textContent = gol ? '+' + p.puan : '0 puan';
    var parca = [];
    if (kaleciMod()) { if (d.kal.dalis && d.kal.dalis.t < DT.kalecimod.ERKEN) { d.kalErken++; d.kalErkenSon = true; } else d.kalErkenSon = false; if (r.gecis || r.sonuc === 'kurtaris') { var sonNokta = r.sonuc === 'kurtaris' ? yolOrnek(r.yol, r.olayT) : r.gecis; d.kalIz.push({ x: sonNokta.x, y: sonNokta.y, k: r.sonuc === 'kurtaris' }); } if (gol) parca.push('Kurtarış ' + p.taban); }
    else if (gol) { parca.push((d.pos.tip==='hedef' ? 'Delik ' : d.pos.tip === 'frikik' ? 'Frikik golü ' : 'Penaltı golü ') + p.taban); if (p.zaman) parca.push('zamanlama +' + p.zaman); if (p.zor) parca.push((r.sonuc === 'direk_gol' ? 'direk' : 'köşe') + ' +' + p.zor); }
    d.turEnSert = Math.max(d.turEnSert || 0, Math.round(r.speed * 3.6));
    if (DT.muzik) { if (p.altin) DT.muzik.efekt('altin'); else if (p.seri >= 2) DT.muzik.efekt('seri'); }
    if (p.altin) parca.push('altın bölge +' + p.altin); if (p.seriEk) parca.push('seri ×' + p.carpan + ' +' + p.seriEk);
    parca.push(Math.round(r.speed * 3.6) + ' km/sa');
    if(r.spinRps>1)parca.push((girdi.contact.x<-.12?'Sağa':girdi.contact.x>.12?'Sola':'Dikey')+' falso');
    if(r.panenka)parca.push('Panenka');else if(girdi.panenka&&DT.ucus.panenkaMu(girdi.contact))parca.push('Panenka olmadı: güç %62\'yi geçti');
    if(girdi.dur)parca.push(r.kaleci.kandi?'duraklama: kaleci kandı':'duraklama: kaleci bekledi');
    if(r.juninho)parca.push((r.sapma||0)>=.05?'Juninho vuruşu: top '+Math.round(r.sapma*100)+' cm saptı':'Juninho vuruşu tutmadı: top yerden gitti');
    $('sonucDetay').textContent = parca.join(' · ');
    $('sonucNeden').textContent = kaleciMod() ? kalNeden(r) : neden(r, girdi);
    if (kaleciMod()) { if ($('sonucYorum')) $('sonucYorum').textContent = ''; }
    else if ($('sonucYorum') && DT.yorum) $('sonucYorum').textContent = DT.yorum.uret({ sonuc: r.sonuc, gol: p.gol, km: r.speed * 3.6, falso: r.spinRps > 1, ruzgar: d.ruzgar, seri: p.seri || 0, altin: p.altin || 0 }, d.seed);   // yorumcu bandı
    seriYaz();
    if (d.mod !== 'resmi' && !kaleciMod() && DT.rozet) rozetBildir(DT.rozet.vurus({ gol: !!p.gol, sonuc: r.sonuc, tip: d.pos.tip, km: r.speed * 3.6, falso: r.spinRps > 1, ruzgarHiz: d.ruzgar ? d.ruzgar.hiz : 0, altin: p.altin || 0, seri: p.seri || 0, x: r.gecis ? r.gecis.x : 0, y: r.gecis ? r.gecis.y : 0 }));
    if (d.mod === 'hayat') { if (p.gol) d.hayatGol++; else d.hayatBitti = true; }
    $('devamBtn').textContent = d.mod === 'hayat' ? (d.hayatBitti ? 'Sonuçları gör' : 'Sıradaki vuruş') : d.idx + 1 >= turSayisi() ? 'Turu bitir' : 'Sıradaki vuruş';
    kutu.hidden = false;
    $('hudPuan').textContent = toplam();
  }

  function devam() {
    if (d.faz !== 'sonuc') return;
    d.idx++;
    if (d.idx >= turSayisi() || (d.mod === 'hayat' && d.hayatBitti)) turSonu(); else vurusHazirla(null);
  }

  /* Kupa: haftada birden çok oyun. Bir oyun (10 vuruş) bitince sıradaki oyun aynı oturumda başlar; sunucu vuruş numarası = oyun × 10 + vuruş. */
  function sonrakiOyun() {
    if (d.mod !== 'resmi' || (d.oyunNo || 0) + 1 >= kupaHak()) return;
    if (kupaKapali()) { root.alert('Kupa şu an kapalı.'); return; }
    d.oyunNo = (d.oyunNo || 0) + 1; d.idx = 0; d.sonuclar = [];
    yaz(ANAHTAR.resmi, { tur: d.tur, karakter: d.karakter, idx: 0, oyunNo: d.oyunNo, sonuclar: [], acik: null });
    ekranGoster('oyun');
    vurusHazirla(null);
  }

  /* ---------- tur sonu ---------- */
  function turSonu() {
    d.faz = 'bos';
    var t = toplam(), gol = d.sonuclar.filter(function (s) { return s.puan > 0; }).length;
    if (d.mod !== 'resmi' && !kaleciMod() && DT.rozet) rozetBildir(DT.rozet.turSonu({ puan: t, vurus: turSayisi(), gol: d.sonuclar.filter(function (s) { return s.gol; }).length }));
    ekranGoster('tursonu');
    $('turKarakter').src = 'assets/menu/' + d.karakter + '_' + (gol >= 3 ? 'sevinc' : (gol === 0 ? 'kacirma' : 'bekle')) + '.png';
    $('turBaslik').textContent = (d.mod==='resmi'&&kupaHak()>1?'Oyun '+((d.oyunNo||0)+1)+'/'+kupaHak()+': ':'') + gol + (d.mod==='hedef'?' delik, ':' gol, ') + turSayisi() + ' vuruş';
    var sonraki = d.mod==='resmi' && (d.oyunNo||0)+1 < kupaHak();   // kupa: bu oyun bitti, haftalık hakkın kalan oyunu var
    $('turTekrar').hidden = d.mod==='resmi' && !sonraki; $('turTekrar').textContent = sonraki ? 'Sonraki oyun (' + ((d.oyunNo||0)+2) + '/' + kupaHak() + ')' : 'Tekrar oyna';
    $('turToplam').textContent = t;
    var ADLAR = {delik:'Delikten', halka:'Halkaya çarptı', ag:'Ağdan döndü', kisa:'Kısa kaldı', gol: 'Gol', direk_gol: 'Direkten gol', direk_disari: 'Direkten döndü', kurtaris: 'Kurtardı', baraj: 'Baraja çarptı', aut: 'Aut' };
    var liste = $('turListe'); liste.innerHTML = '';
    d.sonuclar.forEach(function (s) {
      var li = doc.createElement('li');
      li.innerHTML = '<span class="ad">' + s.ad + '<span class="sonuc-ad">' + (kaleciMod() ? (s.gol ? 'Kurtardın' : /gol/.test(s.sonuc) ? 'Gol yedin' : 'Kaçırdı') : ADLAR[s.sonuc]) + '</span></span><span class="p' + (s.puan ? '' : ' sifir') + '">' + s.puan + '</span>';
      liste.appendChild(li);
    });
    if (d.mod === 'resmi') {
      var records = kupaKayit();
      records[d.karakter] = { id:d.karakter, puan:t, gol:gol, yesil:d.sonuclar.filter(function(s){return s.yesil === true;}).length };
      yaz('dt6_kupa_' + kupaKod,records); kupaGoster();
      var en = oku(ANAHTAR.enIyi, 0), gecmis = oku(ANAHTAR.gecmis, []);
      gecmis.push({ karakter: d.karakter, puan: t, tarih: new Date().toISOString() });
      yaz(ANAHTAR.gecmis, gecmis.slice(-20));
      if (t > en) yaz(ANAHTAR.enIyi, t);
      sil(ANAHTAR.resmi);
      $('turNot').textContent = (t > en ? 'Bu telefonda yeni en iyi tur. ' : 'Bu telefonda en iyi tur: ' + en + ' puan. ') + 'Gollerin otomatik kaydedildi.';
      if (kupaHak() > 1) { var ben = DT.live && DT.live.current && DT.live.current(); $('turNot').textContent = 'Oyun ' + ((d.oyunNo||0)+1) + '/' + kupaHak() + ' bitti' + (ben && typeof ben.puan === 'number' ? ' · 3 oyunun toplamı şimdilik: ' + ben.puan + ' puan' : '') + '. ' + (sonraki ? 'Sıradaki oyuna geçebilirsin.' : 'Tüm oyunlar bitti; sıralama Pazar 19:00\'da açıklanır.'); }
    } else if (d.mod === 'gunluk' && DT.modlar) {
      var gg = d.sonuclar.filter(function (x) { return x.gol; }).length, kay = DT.modlar.gunlukKaydet(d.gun, t, gg), du = DT.modlar.gunlukDurum(d.gun);
      $('turBaslik').textContent = 'Günlük #' + DT.modlar.gunSira(d.gun) + ': ' + gg + '/3 gol';
      $('turNot').textContent = kay.ilk ? 'Bugünkü sonucun kaydedildi' + (du.seri >= 2 ? ' · 🔥 ' + du.seri + ' gün üst üste' : '') + '. Gruba paylaş, sen kaç yaparsın?' : 'Bu bir deneme: bugünkü ilk denemen (' + kay.puan + ' puan) sayılır.';
      d.sonPaylas = DT.modlar.gunlukMetin(d.gun, kay.ilk ? t : kay.puan, kay.ilk ? gg : kay.goller, du.seri);
    } else if (d.mod === 'hayat' && DT.modlar) {
      var hg = d.hayatGol, hk = DT.modlar.hayatKaydet(hg); d.turRekor = hk.rekor;
      $('turBaslik').textContent = 'Seri bitti: ' + hg + ' gol';
      $('turKarakter').src = 'assets/menu/' + d.karakter + '_' + (hk.rekor ? 'sevinc' : 'kacirma') + '.png';
      $('turNot').textContent = hk.rekor ? '🏆 Yeni rekor! Önceki: ' + hk.onceki + ' gol.' : 'Rekorun: ' + hk.yeni + ' gol. ' + (hk.yeni - hg) + ' gol daha atsan geçerdin.';
      d.sonPaylas = 'Duran Top Hayatta Kal: ' + hg + ' gol üst üste!' + (hk.rekor ? ' 🏆 yeni rekor' : '') + '\nBakalım sen kaç atarsın?';
    } else if (kaleciMod()) {
      var ks2 = d.sonuclar.filter(function (x) { return x.gol; }).length, ad = d.karakter.toUpperCase(), eskiR = DT.kalecimod.rekor(), yeniR = DT.kalecimod.rekor(ks2); d.turRekor = yeniR;
      $('turBaslik').textContent = turSayisi() + ' penaltıda ' + ks2 + ' kurtarış';
      $('turKarakter').src = 'assets/menu/' + d.karakter + '_' + (ks2 >= 2 ? 'kacirma' : 'sevinc') + '.png';
      $('turNot').textContent = (yeniR ? '🏆 Yeni rekorun! ' : 'Rekorun: ' + eskiR + ' kurtarış. ') + (ks2 >= 2 ? ad + ' bunu unutmaz.' : ad + ' bu turu aldı.');
      d.sonPaylas = 'Duran Top: ' + ad + ' bana 5 penaltı attı, ' + ks2 + ' tanesini kurtardım!\nSen kaç kurtarırsın?';
    } else {
      $('turNot').textContent = 'Antrenman: skora yazılmadı.';
    }
  }

  /* ---------- çizim döngüsü ---------- */
  function dongu() {
    var now = simdi();
    if (d.ekran === 'oyun' || d.ekran === 'menu' || d.ekran === 'secim' || d.ekran === 'tursonu') {
      if (d.faz === 'nisan' && d.kilit && cubukAktif() && !$('alt').hidden) {
        var v = cubukDegeri(now);
        $('cubukImlec').style.left = (v * 100) + '%';
      }
      if (fifaMod() && d.faz === 'nisan' && d.kilit && !$('fifaKutu').hidden) fifaKare(now);
      if (!doc.hidden && d.pos && DT.cizim.kareOlc && d.sonKare) DT.cizim.kareOlc(now - d.sonKare);
      if (!doc.hidden && d.sonKare && DT.perf) DT.perf.kare(now - d.sonKare, d.ekran === 'oyun' ? d.faz : 'menu');   // faza göre kare süresi (gizli performans göstergesi)
      d.sonKare = now;
      if (d.pos) {
        var cd = d.faz === 'menu' || d.ekran !== 'oyun' ? { top: { x: d.pos.bx, y: A.kale.topYaricap, z: 0 }, kaleci: { x: Math.sin(now / 900) * 0.08, y: 1, ilerleme: 0, yon: 0, poz: 'bekle' } } : cizimDurumu(now);
        DT.cizim.ciz(cd);
      }
    }
    root.requestAnimationFrame(dongu);
  }

  /* ---------- başlat ---------- */
  function kadroDoldur() {
    var k = $('kadro'); k.innerHTML = '';
    DT.KARAKTER.forEach(function (c) {
      var im = doc.createElement('img'); im.alt = c.ad+' · '+c.numara+' numara';im.title=im.alt; im.src = 'assets/menu/' + c.id + '_bekle.webp'; k.appendChild(im);
    });
  }

  var kupaKod = '';
  function kupaKayit(){return DT.live ? DT.live.records() : oku('dt6_kupa_' + kupaKod,{});}
  function kimlikGoster(){
    var me=DT.live&&DT.live.identity&&DT.live.identity();$('kimlikForm').hidden=!!me;$('kimlikAcik').hidden=!me;$('kimlikAd').textContent=me?me.player.toUpperCase()+' ile giriş yaptın':'';
    var mine=DT.live&&DT.live.current&&DT.live.current();$('btnResmi').disabled=!me||!!(mine&&mine.idx>=kupaToplam())||kupaKapali();$('btnAntrenman').disabled=false;if($('btnHedef'))$('btnHedef').disabled=false;if($('btnGunluk'))$('btnGunluk').disabled=false;if($('btnHayat'))$('btnHayat').disabled=false;modDurumYaz();if(me)d.karakter=me.player;   // kupa dışı modlar girişsiz
  }
  function kupaGoster(){
    if(!kupaKod)return;var st=DT.live&&DT.live.getState()||null,r=kupaKayit(),T=kupaToplam(),hak=kupaHak(),acik=!st||st.aciklandi!==false;
    var rows=DT.KARAKTER.map(function(k){var x=r[k.id]||{};return {id:k.id,idx:x.idx||0,puan:x.puan||0,gol:x.gol||0,yesil:x.yesil||0,gizli:!!x.gizli};});
    function openRow(id){var node=doc.getElementById(id);return node&&node.open?' open=""':'';}
    if(!acik){   // GİZLİ SIRALAMA: kupa bitip Pazar 19:00'da açıklanana kadar yalnız kimin kaçıncı oyunda olduğu görünür
      var me0=DT.live&&DT.live.identity&&DT.live.identity();
      $('kupaTablo').innerHTML='<p class="gizli-sira">🔒 Sıralama gizli. Pazar 19:00\'da otomatik açıklanacak.</p>'+rows.map(function(x){var ben=me0&&me0.player===x.id;return '<div class="skor-satiri"><b>'+x.id.toUpperCase()+'</b><span>'+oyunMetni(x.idx)+(ben&&x.idx?' · senin puanın: '+x.puan:'')+'</span></div>';}).join('');
      if(st&&st.onceki&&st.onceki.siralama&&st.onceki.siralama.length){var on=st.onceki.siralama,ok=1;$('kupaTablo').innerHTML+='<details class="skor-satiri"><summary><b>Geçen haftanın sonucu</b></summary>'+on.map(function(x,i){if(i&&x.puan!==on[i-1].puan)ok=i+1;return '<p>'+ok+'. '+String(x.player).toUpperCase()+' · '+x.puan+' puan · '+x.gol+' gol</p>';}).join('')+'</details>';}
    }else{   // AÇIKLANDI: 3 oyunun toplam puanına göre sıralama (eşitlikte gol, sonra yeşil)
      rows.sort(function(a,b){return b.puan-a.puan||b.gol-a.gol||b.yesil-a.yesil;});
      var rank=1;$('kupaTablo').innerHTML=rows.map(function(x,i){if(i&&(x.puan!==rows[i-1].puan||x.gol!==rows[i-1].gol))rank=i+1;return '<details id="skor-hafta-'+x.id+'" class="skor-satiri"'+openRow('skor-hafta-'+x.id)+'><summary><b>'+rank+'. '+x.id.toUpperCase()+'</b><span>'+x.puan+' puan</span></summary><p>'+x.gol+' gol · '+oyunMetni(x.idx)+'</p></details>';}).join('');
      var bitti=(st&&st.aciklandi===true)||rows.every(function(x){return x.idx>=T;});
      if(bitti&&rows[0].idx){var best=rows[0],winners=rows.filter(function(x){return x.puan===best.puan&&x.gol===best.gol;});$('kupaTablo').innerHTML+='<p>🏆 '+winners.map(function(x){return x.id.toUpperCase();}).join(' & ')+' haftanın Juninho Kupası şampiyonu!</p>';}
    }
    if(st){var me=DT.live.identity(),mine=me&&r[me.player],kalan=mine?Math.max(0,T-(mine.idx||0)):T,takvim='Kupa her hafta Cumartesi 13:00 – Pazar 19:00 arası açık; sıralama Pazar 19:00\'da açıklanır.';
      $('haftaBaslik').textContent=!me?takvim:kupaKapali()?(acik?'Kupa kapandı, sıralama açıklandı. ':'')+takvim:(kalan<=0?(hak>1?hak+' oyununu tamamladın. ':'Bu haftanın vuruşlarını tamamladın. ')+'Sonuç Pazar 19:00\'da.':(hak>1?'Oyun '+(Math.floor((mine?mine.idx:0)/VURUS_SAYISI)+1)+'/'+hak+' · toplam '+kalan+' vuruş hakkın kaldı.':kalan+' vuruş hakkın kaldı.'));
      var genel=st.totals||[],grank=1;$('genelTablo').innerHTML=st.totals?genel.map(function(x,i){if(i&&(x.gol!==genel[i-1].gol||x.puan!==genel[i-1].puan))grank=i+1;return '<details id="skor-toplam-'+x.player+'" class="skor-satiri"'+openRow('skor-toplam-'+x.player)+'><summary><b>'+grank+'. '+x.player.toUpperCase()+'</b><span>'+x.gol+' gol</span></summary><p>'+x.puan+' puan · '+x.vurus+' vuruş</p></details>';}).join(''):'<p class="gizli-sira">🔒 Tüm zamanlar tablosu kupa sürerken gizli; Pazar 19:00\'da güncellenir.</p>';}
  }
  function paylas(text){if(root.navigator&&root.navigator.share)root.navigator.share({text:text}).catch(function(){});else if(root.navigator&&root.navigator.clipboard)root.navigator.clipboard.writeText(text).then(function(){root.alert('Kopyalandı. WhatsApp grubuna yapıştır.');}).catch(function(){root.prompt('Kopyala:',text);});else root.prompt('Kopyala:',text);}
  function kupaKur(){
    if(!DT.live)return;
    $('kupaKod').readOnly=true;
    DT.live.init(function(state){kimlikGoster();if(state){kupaKod=state.room.code;$('kupaKod').value=kupaKod;kupaGoster();}},function(message){$('canliDurum').textContent=message;}).catch(function(){});
    $('kimlikForm').addEventListener('submit',function(e){e.preventDefault();var btn=$('kimlikGiris');btn.disabled=true;$('kimlikNot').textContent='Giriş yapılıyor…';DT.live.login($('kimlikOyuncu').value,$('kimlikKod').value).then(function(){$('kimlikNot').textContent='';menuGoster();}).catch(function(e){$('kimlikNot').textContent=e.message;}).finally(function(){btn.disabled=false;$('kimlikKod').value='';kimlikGoster();});});
    $('kimlikCikis').addEventListener('click',function(){DT.live.logout().then(menuGoster).catch(function(e){root.alert(e.message);});});
    $('yeniKupa').addEventListener('click',function(){DT.live.create().catch(function(e){root.alert(e.message);});});
    $('kupaPaylas').addEventListener('click',function(){DT.live.ensure().then(function(){paylas('Juninho Kupası! Kendi oyuncunla haftalık 10 vuruşunu oyna. Goller otomatik birleşir.\n'+DT.live.link());}).catch(function(e){root.alert(e.message);});});
    $('sonucPaylas').addEventListener('click',function(){if(yeniModMu()&&d.sonPaylas){paylas(d.sonPaylas);return;}if(DT.live.getState())paylas(d.karakter.toUpperCase()+' · '+toplam()+' puan!\n'+DT.live.link());});
  }

  function temasCiz(){var cv=$('temasTop'),g=cv.getContext('2d'),x=110+d.contact.x*90,y=110-d.contact.y*90;
    g.clearRect(0,0,220,220);var fill=g.createRadialGradient(78,65,5,110,110,100);fill.addColorStop(0,'#fff');fill.addColorStop(1,'#aaa');g.fillStyle=fill;g.beginPath();g.arc(110,110,95,0,Math.PI*2);g.fill();g.strokeStyle='#555';g.lineWidth=2;for(var i=0;i<5;i++){var a=i*Math.PI*2/5;g.beginPath();g.moveTo(110,110);g.lineTo(110+Math.cos(a)*90,110+Math.sin(a)*90);g.stroke();}g.fillStyle='#111';g.beginPath();for(i=0;i<5;i++){a=i*Math.PI*2/5-Math.PI/2;g.lineTo(110+Math.cos(a)*25,110+Math.sin(a)*25);}g.closePath();g.fill();if(penaltiOyunu()){var PK=DT.ucus.PANENKA,pic=DT.ucus.panenkaMu(d.contact);g.beginPath();g.arc(110,110-PK.merkezY*90,PK.yaricap*90,0,Math.PI*2);g.fillStyle=pic?'rgba(70,170,255,.75)':'rgba(70,170,255,.38)';g.fill();g.setLineDash&&g.setLineDash([4,3]);g.strokeStyle='#1b6fc0';g.lineWidth=2;g.stroke();g.setLineDash&&g.setLineDash([]);}if(juninhoAcik()){var J=DT.ucus.JUNINHO,ic=DT.ucus.juninhoMu(d.contact);g.beginPath();g.arc(110,110-J.merkezY*90,J.yaricap*90,0,Math.PI*2);g.fillStyle=ic?'rgba(255,196,40,.55)':'rgba(255,196,40,.22)';g.fill();g.setLineDash([5,4]);g.strokeStyle='#d99a00';g.lineWidth=2.5;g.stroke();g.setLineDash([]);}g.strokeStyle='#3ddc84';g.lineWidth=4;g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.stroke();
    $('temasOnay').textContent=juninhoAcik()&&DT.ucus.juninhoMu(d.contact)?'Juninho vur':panenkaSecili()?'Panenka vur':'Ortadan vur';durYaz();
    $('temasNot').textContent=panenkaSecili()?'Panenka · en çok %62 güç: kaleci yatarsa gol':juninhoAcik()&&DT.ucus.juninhoMu(d.contact)?'Juninho vuruşu · en az %65 güç: top yalpalar':(Math.abs(d.contact.x)<.12?'Düz':d.contact.x<0?'Sağa falso':'Sola falso')+' · '+(d.contact.y<-.15?'Yükselen':d.contact.y>.15?'Öne dönüşlü':'Dengeli')+' şut';
  }
  /* Duruş (vücut yönü) ile nişan (topun gideceği yer) AYRI şeylerdir: ikisi aynı ekranda ama bağımsız oklarla seçilir.
   * Vücut okları: basılı tutulduğu sürece oyuncu -1..1 arasında döner (saniyede 0,9 birim ≈ 21°/sn) ve yerinde küçük adımlar atar.
   * Nişan okları topun hedefini değiştirir; vücut yönünü değiştirmez. Duruş yalnız görüntü ve kameradır: fizik ve puan değişmez
   * (sunucuya en yakın eski duruş -1/0/1 gider). Kamera, vücut oku bırakılınca bir kez yeni açıya geçer. */
  var YON_HIZ = 0.9;
  function yonYaz() { /* gösterge kaldırıldı: kumandada yalnız ok tuşları var */ }
  function kameraGuncelle() {
    if (Math.abs((d.durus || 0) - (d.kamDurus || 0)) < 0.01) return;
    d.kamDurus = d.durus || 0; DT.cizim.kameraDurus(d.durus || 0);
  }
  function yonIlerle(now) {
    if (!d.donus || d.faz !== 'nisan' || d.kilit) { d.donusSon = null; return; }
    if (d.donusSon == null) { d.donusSon = now; d.donusFaz = 0; return; }
    var dt = Math.max(0, Math.min(.1, (now - d.donusSon) / 1000)); d.donusSon = now;
    d.durus = Math.max(-1, Math.min(1, (d.durus || 0) + d.donus * YON_HIZ * dt)); d.donusFaz = ((d.donusFaz || 0) + dt / 0.55) % 1; yonYaz(); panelKonumu();
  }
  function yonBirak() {
    var donuyordu = !!d.donus; d.donus = 0; d.donusSon = null;
    ['yonSol', 'yonSag'].forEach(function (id) { var b = $(id); if (b && b.classList) b.classList.toggle('basili', false); });
    if (donuyordu && d.faz === 'nisan' && !d.kilit) { kameraGuncelle(); acikKaydet(); }
  }
  function yonKur() {
    [['yonSol', -1], ['yonSag', 1]].forEach(function (item) {
      var b = $(item[0]); if (!b) return;
      b.addEventListener('pointerdown', function (e) { if (d.faz !== 'nisan' || d.kilit) return; if (e && e.preventDefault) e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} d.donus = item[1]; if (b.classList) b.classList.toggle('basili', true); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { b.addEventListener(t, yonBirak); });
      b.addEventListener('contextmenu', function (e) { if (e && e.preventDefault) e.preventDefault(); });
    });
    if (root.addEventListener) {   // bilgisayar: A / D vücudu çevirir (oklar nişan içindir)
      root.addEventListener('keydown', function (e) { if (d.faz !== 'nisan' || d.kilit || $('fifaNisan').hidden) return; var k = String(e.key).toLowerCase(); if (k === 'a' || k === 'd') { if (e.preventDefault) e.preventDefault(); d.donus = k === 'a' ? -1 : 1; } });
      root.addEventListener('keyup', function (e) { var k = String(e.key).toLowerCase(); if (k === 'a' || k === 'd') yonBirak(); });
      root.addEventListener('blur', yonBirak);
    }
    yonYaz();
  }
  /* ---------- FIFA 2003 tarzı frikik ----------
   * Sıra: duruş → okla nişan (◀ ▶ yön, ▲ ▼ yükseklik; ya da kaleye dokun) → falso (topun neresine) →
   * VUR'u basılı tut: güç dolar, fazla tutarsan geri düşer; bırak → ibre geri döner, yeşilde tekrar bas.
   * Sunucuya giden girdiler aynı (nişan, temas, güç, zamanlama, duruş): kural sürümü değişmez (rules 9). */
  var FIFA = { gucSure: 1100, nisanX: 3.2, nisanY: 1.6, hazirSure: 650, minBasis: 140 };   // hazirSure: güç bırakılınca ibre BU kadar ms bekler (yanlışlıkla seçim olmasın); minBasis: bundan kısa basış güç seçimi sayılmaz   // m/sn; basılı tutuldukça 2,2 katına hızlanır
  /* Yer oku = topun GERÇEK uçuş yolu (tam güç, kusursuz zamanlama): falso verince ok eğilir, alt temasta ok havaya kalkar.
   * Hesap önbelleğe alınır ve en çok ≈14 kez/sn yenilenir (kural 10 hızlı entegrasyonla ≈7 ms). */
  var onizBel = { key: '', yol: null, t: -1e9 };
  function fifaOnizleme(now) {
    if (!d.aim || !d.pos) return null;
    var c = d.contact || { x: 0, y: 0 }, key = [d.pos.ad, d.aim.x.toFixed(2), d.aim.y.toFixed(2), (+c.x).toFixed(2), (+c.y).toFixed(2), k10() ? 1 : 0, penaltiOyunu() ? 1 : 0, juninhoAcik() ? 1 : 0, d.ruzgar ? d.ruzgar.vx + ',' + d.ruzgar.vz : ''].join('|');
    if (onizBel.key === key) return onizBel.yol;
    if (onizBel.yol && now - onizBel.t < 70) return onizBel.yol;   // en çok ≈14 kez/sn yenilenir (ok tuşu ya da falso sürüklemesi sırasında takılma olmasın)
    var f = DT.ucus.energyLaunch(d.pos, d.aim, c, 0, 1, function () { return 0; }, panenkaSecili() ? .5 : 1, true, k10() ? { hata: 0, bant: DT.zamanBandi(d.aim, 1, true), ruzgar: ruzgarDizi(), juninho: juninhoAcik(), panenka: penaltiOyunu() } : null,true,d.mod === 'resmi' && d.ruzgar ? ruzgarDizi() : undefined);   // ok, rüzgârla sapan gerçek yolu gösterir
    onizBel = { key: key, yol: f.yol, t: now }; return onizBel.yol;
  }
  // FIFA sistemi (yer oku + falso + basılı tut güç + geri dönen ibre) artık penaltı, frikik ve hedef ağında aynı.
  function fifaMod() { return !!d.pos; }
  function gucVeyaNisan() {
    if (!fifaMod()) { $('gucPanel').hidden = false; return; }
    d.gucHazir = true; d.guc = 1; if (!d.aim) d.aim = { x: 0, y: d.pos.tip === 'penalti' ? 1.3 : 1.6 };
    yonYaz(); $('fifaNisan').hidden = false; $('ipucu').hidden = true;
  }
  function nisanIlerle(now) {
    if (!d.nisanHiz || !fifaMod() || d.kilit || d.faz !== 'nisan' || !d.aim) { d.nisanSon = null; d.nisanTut = 0; return; }
    if (d.nisanSon == null) { d.nisanSon = now; d.nisanTut = 0; return; }
    var dt = Math.max(0, Math.min(.1, (now - d.nisanSon) / 1000)); d.nisanSon = now; d.nisanTut = (d.nisanTut || 0) + dt;
    var ivme = 1 + Math.min(1.2, d.nisanTut / 0.5 * 1.2);   // basılı tuttukça hızlanır: ince ayar başta, uzun yol sonra
    d.aim = { x: Math.max(-aimXMax(), Math.min(aimXMax(), d.aim.x + d.nisanHiz.x * FIFA.nisanX * ivme * dt)), y: Math.max(0.11, Math.min(3.1, d.aim.y + d.nisanHiz.y * FIFA.nisanY * ivme * dt)) };

  }
  function nisanBirak() { d.nisanHiz = null; d.nisanSon = null; ['nisanSol','nisanSag','nisanYukari','nisanAsagi'].forEach(function (id) { var b = $(id); if (b && b.classList) b.classList.toggle('basili', false); }); }
  function nisanKilitle() { if (!fifaMod() || d.faz !== 'nisan' || d.kilit || !d.aim || !d.gucHazir) return; nisanBirak(); yonBirak(); kameraGuncelle(); kilitle(false); }
  function fifaGuc(now) { var x = ((now - d.fifa.t0) / FIFA.gucSure) % 2, tri = x < 1 ? x : 2 - x; return Math.round((0.3 + 0.7 * tri) * 100) / 100; }
  // Kural 10: ibre güçle hızlanır (%30 güçte 0,80 sn, %100 güçte 0,62 sn); kupada eski hız.
  function ibreSure(){var t=Math.max(0,Math.min(1,((d.fifa&&d.fifa.guc||d.guc||1)-.3)/.7));return A.zamanCubuguSuresi*(k10()?1-.225*t:1)*1000;}
  /* İbre iki geçiş yapar: yeşilden aşağı iner (1. şans), sonra yukarı geri döner (2. şans). İkinci geçiş de bitince en kötü zamanlamayla vurulur.
   * x: 0→1 aşağı, 1→2 yukarı. Dönen değer ibrenin konumudur (0 = güç noktası, 1 = dip); yeşil bant konumun 0,5 çevresindedir. */
  function fifaIlerleme(now) { return Math.max(0, (now - d.fifa.t0) / ibreSure()); }
  /* İbre gidip gelir (0→1→0→1…) ve OYUNCU dokunana kadar durmaz: oyun kendiliğinden vurmaz. */
  function fifaIsabet(now) { var x = fifaIlerleme(now) % 2; return Math.max(0, Math.min(1, x <= 1 ? x : 2 - x)); }
  function fifaHazir() { return d.faz === 'nisan' && d.kilit && d.temasHazir && d.durusHazir && DT.cizim.hazir(); }
  function fifaAt(zaman) { d.fifa.atis = true; vur(zaman); }
  /* kaynak: 'vur' = VUR düğmesi (güç yalnız oradan başlar; ibreyi DURDURMAZ), 'tik' = ekran ortasındaki büyük ibre alanı, tuş = boşluk. Güç bırakılınca 'hazir' evresi: ibre sabit, dokunuşlar yok sayılır. */
  function fifaBas(kaynak) {
    if (d.guncelle) { root.location.reload(); return; }
    if (!fifaMod() || !fifaHazir()) return;
    var now = simdi();
    if (!d.fifa || !d.fifa.faz) { if (kaynak === 'tik') return; d.fifa = { faz: 'guc', t0: now }; fifaYaz(); return; }
    if (d.fifa.faz === 'isabet' && kaynak !== 'vur') fifaAt(fifaIsabet(now));
  }
  var fifaPointer = null;
  function fifaIptal() { fifaPointer=null;if(d.fifa&&d.fifa.faz){d.fifa={faz:null};fifaYaz();} }
  function fifaBirak() {
    if (!d.fifa || d.fifa.faz !== 'guc') return;
    var now = simdi();
    if (now - d.fifa.t0 < FIFA.minBasis) { d.fifa = { faz: null }; fifaYaz(); return; }   // çok kısa dokunuş: güç seçimi sayılmaz (kazara)
    d.guc = fifaGuc(now); bantGuncelle(); acikKaydet();
    if (!cubukAktif()) { fifaAt(null); return; }
    d.fifa = { faz: 'hazir', t0: now, guc: d.guc }; fifaYaz();   // ibre hemen başlamaz: önce kısa hazırlık, sonra hareketli imleç
  }
  function fifaYaz() {
    var el = $('fifaYazi'); if (!el) return; var f = d.fifa || {};
    var ibre = f.faz === 'hazir' || f.faz === 'isabet';
    el.textContent = f.faz === 'guc' ? (panenkaSecili()?'Panenka: mavi çizgiyi geçmeden bırak!':'Güç doluyor… bırak!') : f.faz === 'hazir' ? '%' + Math.round(f.guc * 100) + ' güç seçildi · ibre başlıyor…' : f.faz === 'isabet' ? '%' + Math.round(f.guc * 100) + ' güç · Ortadaki daireye dokun: yeşildeyken! İbre gidip gelir, sen dokunana kadar vurulmaz.' : "3/3 · Sertlik: VUR'u basılı tut, dolsun, bırak.";
    $('vurBtn').textContent = ibre ? '…' : 'VUR'; if (ibre) $('vurBtn').disabled = true; else if (d.faz === 'nisan') $('vurBtn').disabled = false;
    var ucusIpucu = doc.querySelector ? doc.querySelector('.ucus-ipucu') : null; if (ucusIpucu) ucusIpucu.style.visibility = ibre ? 'hidden' : '';   // ibre sırasında alttaki açıklama gizlenir (dairenin yazısıyla çakışmasın)
    var tik = $('fifaTik'); if (tik) { tik.hidden = !ibre; if (tik.classList && tik.classList.toggle) tik.classList.toggle('hazir', f.faz === 'hazir'); }
    var ty = $('fifaTikYazi'); if (ty) ty.textContent = f.faz === 'hazir' ? 'Hazırlan…' : 'Yeşile gelince dokun!';
  }
  function fifaKare(now) {
    var f = d.fifa || {};
    if (f.faz === 'hazir' && now - f.t0 >= FIFA.hazirSure) { d.fifa = { faz: 'isabet', t0: now, guc: f.guc }; f = d.fifa; fifaYaz(); }   // hazırlık bitti: hareketli imleç şimdi başlar
    var guc = f.faz === 'guc' ? fifaGuc(now) : (f.faz === 'isabet' || f.faz === 'hazir') ? f.guc : null, v = f.faz === 'isabet' ? fifaIsabet(now) : f.faz === 'hazir' ? 0 : null;
    var cv = $((f.faz === 'isabet' || f.faz === 'hazir') ? 'fifaSayacBuyuk' : 'fifaSayac'); if (!cv || !cv.getContext) return; var g = cv.getContext('2d'); if (!g || !g.arc) return;   // ibre evresi ekranın ortasındaki büyük dairede
    var W = 240, c = 120, R = 92, a0 = Math.PI * 0.75, tam = Math.PI * 1.5, oran = function (x) { return (x - 0.3) / 0.7; };
    g.clearRect(0, 0, W, W); g.lineCap = 'butt';
    g.lineWidth = 18; g.strokeStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(c, c, R, a0, a0 + tam); g.stroke();
    if (guc != null) {
      var P = oran(guc), grad = g.createLinearGradient(0, W, W, 0); grad.addColorStop(0, '#f2d04b'); grad.addColorStop(.6, '#f08a2c'); grad.addColorStop(1, '#d8253a');
      g.strokeStyle = grad; g.beginPath(); g.arc(c, c, R, a0, a0 + tam * P); g.stroke();
      if (v != null) {
        var bant = DT.zamanBandi(d.aim, d.guc, k10()), y0 = 1 - (0.5 + bant), y1 = 1 - (0.5 - bant);
        g.strokeStyle = '#3ad16b'; g.lineWidth = 24; g.beginPath(); g.arc(c, c, R, a0 + tam * P * y0, a0 + tam * P * y1); g.stroke();
        var ai = a0 + tam * P * (1 - v); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.moveTo(c + Math.cos(ai) * (R - 26), c + Math.sin(ai) * (R - 26)); g.lineTo(c + Math.cos(ai) * (R + 16), c + Math.sin(ai) * (R + 16)); g.stroke();
      }
    }
    if (panenkaSecili() && f.faz !== 'isabet' && f.faz !== 'hazir') { var pa = a0 + tam * oran(DT.ucus.PANENKA.maxGuc); g.strokeStyle = '#46aaff'; g.lineWidth = 6; g.beginPath(); g.moveTo(c + Math.cos(pa) * (R - 20), c + Math.sin(pa) * (R - 20)); g.lineTo(c + Math.cos(pa) * (R + 20), c + Math.sin(pa) * (R + 20)); g.stroke(); }   // Panenka güç sınırı
    // ortada top ve falso noktası (FIFA'daki top simgesi)
    g.fillStyle = '#f4f4f4'; g.beginPath(); g.arc(c, c, 46, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#222'; g.beginPath(); for (var k = 0; k < 5; k++) { var a = -Math.PI / 2 + k * Math.PI * 2 / 5; g.lineTo(c + Math.cos(a) * 14, c + Math.sin(a) * 14); } g.closePath(); g.fill();
    var ct = d.contact || { x: 0, y: 0 }; g.fillStyle = '#d8253a'; g.beginPath(); g.arc(c + ct.x * 40, c - ct.y * 40, 8, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 26px Arial'; g.textAlign = 'center'; if (guc != null) g.fillText('%' + Math.round(guc * 100), c, W - 14);
  }
  function fifaKur() {
    [['nisanSol', -1, 0], ['nisanSag', 1, 0], ['nisanYukari', 0, 1], ['nisanAsagi', 0, -1]].forEach(function (item) {
      var b = $(item[0]); if (!b) return;
      b.addEventListener('pointerdown', function (e) { if (!fifaMod() || d.kilit || d.faz !== 'nisan') return; if (e && e.preventDefault) e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} d.nisanHiz = { x: item[1], y: item[2] }; if (b.classList) b.classList.toggle('basili', true); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { b.addEventListener(t, nisanBirak); });
      b.addEventListener('contextmenu', function (e) { if (e && e.preventDefault) e.preventDefault(); });
    });
    var k = $('nisanKilit'); if (k) k.addEventListener('click', nisanKilitle);
    if (root.addEventListener) {
      var tus = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
      root.addEventListener('keydown', function (e) {
        if (fifaMod() && $('fifaNisan') && !$('fifaNisan').hidden) { if (tus[e.key]) { if (e.preventDefault) e.preventDefault(); d.nisanHiz = { x: tus[e.key][0], y: tus[e.key][1] }; } else if (e.key === 'Enter') { if (e.preventDefault) e.preventDefault(); nisanKilitle(); } return; }
        if (fifaMod() && e.key === ' ' && !e.repeat && !$('fifaKutu').hidden) { if (e.preventDefault) e.preventDefault(); fifaBas(); }
      });
      root.addEventListener('keyup', function (e) { if (tus[e.key]) nisanBirak(); if (e.key === ' ' && fifaMod()) fifaBirak(); });
    }
  }
  function temasKur(){var cv=$('temasTop'),down=false;function update(e){var r=cv.getBoundingClientRect(),x=((e.clientX-r.left)/r.width*220-110)/90,y=(110-(e.clientY-r.top)/r.height*220)/90,l=Math.hypot(x,y);if(l>.85){x*=.85/l;y*=.85/l;}d.contact={x:x,y:y};temasCiz();}
    cv.addEventListener('pointerdown',function(e){down=true;cv.setPointerCapture(e.pointerId);update(e);});cv.addEventListener('pointermove',function(e){if(down)update(e);});cv.addEventListener('pointerup',function(){down=false;});cv.addEventListener('pointercancel',function(){down=false;});
    function temasOnayla(){if(!d.kilit||!d.gucHazir||d.temasHazir)return;d.temasHazir=true;$('temasPanel').hidden=true;$('alt').hidden=false;bantGuncelle();d.cubukBasla=simdi();onizlemeHesapla();acikKaydet();}
    $('temasOnay').addEventListener('click',temasOnayla);
    if($('durSec'))$('durSec').addEventListener('click',function(){d.dur=!d.dur;durYaz();});
    [['durSol',-1],['durOrta',0],['durSag',1]].forEach(function(q){var b=$(q[0]);if(b)b.addEventListener('pointerdown',function(e){if(e&&e.preventDefault)e.preventDefault();durKose(q[1]);});if(b)b.addEventListener('click',function(){durKose(q[1]);});});
    cv.addEventListener('pointerup',function(){if(fifaMod()&&d.faz==='nisan')temasOnayla();});   // topa dokunup bırakınca doğrudan sertlik adımına geçer
    $('gucSec').addEventListener('input',function(){d.guc=Math.max(.3,Math.min(1,Number(this.value)/100));$('gucNot').textContent='%'+Math.round(d.guc*100)+' · '+(d.guc<.5?'Yumuşak':d.guc<.8?'Kontrollü':'Sert');onizlemeHesapla();acikKaydet();});
    $('gucOnay').addEventListener('click',function(){if(!d.durusHazir)return;d.gucHazir=true;$('gucPanel').hidden=true;$('ipucu').hidden=false;$('ipucu').textContent='Şimdi kalede hedefini seç. Sert vuruş ve hassas köşe daha zor.';if(d.kilit)kilitle(true);acikKaydet();});
    yonKur(); fifaKur();
  }

  var baslatildi = false;
  function baslat() {
    if (baslatildi) return;
    baslatildi = true;
    var kayit = oku(ANAHTAR.ayar, null);
    if (kayit) { ayar.cubuk = kayit.cubuk !== false; ayar.muzik = kayit.muzik !== false; ayar.solEl = !!kayit.solEl; ayar.buyuk = !!kayit.buyuk; ayar.hareketAz = !!kayit.hareketAz; ayar.titresim = kayit.titresim !== false; if (kayit.sv) ayar.sv = { muzik: +kayit.sv.muzik >= 0 ? Math.min(100, +kayit.sv.muzik) : 100, efekt: +kayit.sv.efekt >= 0 ? Math.min(100, +kayit.sv.efekt) : 100, tribun: +kayit.sv.tribun >= 0 ? Math.min(100, +kayit.sv.tribun) : 100 }; }
    // Bu sürümde bir kez ses ve müzik açık başlatılır; sonraki açık/kapalı tercihi korunur.
    if(kayit&&kayit.sesPolitika===2){ayar.ses=kayit.ses!==false;}else{ayar.ses=true;ayar.muzik=true;if(ayar.sv.muzik===0)ayar.sv.muzik=100;}
    function sesKilidiAc(){if(!ayar.ses)return;DT.ses.ayarla(true);if(DT.tezahurat)DT.tezahurat.ayarla(true);if(DT.muzik)DT.muzik.ayarla(true);}
    // Mobil tarayıcılar ses başlangıcını gerçek kullanıcı dokunuşu/tuşu içinde ister.
    doc.addEventListener('pointerdown',sesKilidiAc,true);
    doc.addEventListener('keydown',sesKilidiAc,true);
    DT.cizim.kur($('sahne'));
    if (DT.perf) DT.perf.baslat();
    if (DT.sestest) DT.sestest.baslat();   // adreste ?sestest=1 varsa ses test paneli ve cihaz raporu
    $('cubukBant').style.left = ((0.5 - A.zaman.bant) * 100) + '%';
    $('cubukBant').style.width = (A.zaman.bant * 200) + '%';
    kadroDoldur(); girisBagla(); ayarGuncelle();

    kupaKur(); temasKur();
    $('yukleme').addEventListener('click', function () { root.location.reload(); });
    $('btnAntrenman').addEventListener('click', function () { var me=DT.live.identity();if(me)turBaslat(me.player,'antrenman',null);else secimGoster('antrenman'); });
    if($('btnHedef'))$('btnHedef').addEventListener('click', function () { var me=DT.live.identity();if(!DT.hedef)return;if(me)turBaslat(me.player,'hedef',null);else secimGoster('hedef'); });
    if($('btnGunluk'))$('btnGunluk').addEventListener('click', function () { var me=DT.live.identity();if(!DT.hedef||!DT.modlar)return;if(me)turBaslat(me.player,'gunluk',null);else secimGoster('gunluk'); });
    if($('btnKaleci'))$('btnKaleci').addEventListener('click', function () { if(DT.kalecimod)secimGoster('kaleci'); });
    if($('kalHazir'))$('kalHazir').addEventListener('click', kalBasla);
    $('sahne').addEventListener('pointerdown', kalDal);
    if($('btnHayat'))$('btnHayat').addEventListener('click', function () { var me=DT.live.identity();if(!DT.hedef||!DT.modlar)return;if(me)turBaslat(me.player,'hayat',null);else secimGoster('hayat'); });
    $('btnResmi').addEventListener('click', function () {
      if (kupaKapali()) return;
      var k = oku(ANAHTAR.resmi, null);
      if (DT.live){DT.live.ensure().then(function(){var me=DT.live.identity();if(me)turBaslat(me.player,'resmi',null);}).catch(function(e){root.alert(e.message);});return;}
      if (k) turBaslat(k.karakter, 'resmi', k); else secimGoster('resmi');
    });
    $('btnSifirla').addEventListener('click', function () { sil(ANAHTAR.resmi); menuGoster(); });
    $('btnSes').addEventListener('click', sesDegistir);
    if ($('kartPaylas')) $('kartPaylas').addEventListener('click', function () { if (DT.kart) DT.kart.paylas(kartVeri()); });
    if ($('btnMuzik')) $('btnMuzik').addEventListener('click', function () { ayar.muzik = !ayar.muzik; ayarGuncelle(); });
    [['muzik', 'svMuzik'], ['efekt', 'svEfekt'], ['tribun', 'svTribun']].forEach(function (x) { var g = $(x[1]); if (g) g.addEventListener('input', function () { ayar.sv[x[0]] = Math.max(0, Math.min(100, +g.value || 0)); seviyeUygula(); yaz(ANAHTAR.ayar, ayar); }); });
    [['btnSolEl', 'solEl'], ['btnBuyuk', 'buyuk'], ['btnHareket', 'hareketAz'], ['btnTitresim', 'titresim']].forEach(function (x) { if ($(x[0])) $(x[0]).addEventListener('click', function () { ayar[x[1]] = !ayar[x[1]]; ayarGuncelle(); if (x[1] === 'titresim' && ayar.titresim) titret(40); }); });
    $('hudSes').addEventListener('click', sesDegistir);
    $('btnCubuk').addEventListener('click', function () { ayar.cubuk = !ayar.cubuk; ayarGuncelle(); });
    $('secimGeri').addEventListener('click', menuGoster);
    $('hudGeri').addEventListener('click', menuGoster);
    $('turMenu').addEventListener('click', menuGoster);
    $('turTekrar').addEventListener('click', function () { if (d.mod === 'resmi') sonrakiOyun(); else secimGoster(d.mod); });
    $('vurBtn').addEventListener('pointerdown', function (e) { if (e.isPrimary === false) return; if (fifaMod()) { if (e.preventDefault) e.preventDefault(); if(fifaPointer!==null)return;fifaBas('vur');if(d.fifa&&d.fifa.faz==='guc'){fifaPointer=e.pointerId;try { this.setPointerCapture(e.pointerId); } catch (x) {}} return; } vur(); });
    $('vurBtn').addEventListener('pointerup',function(e){if(fifaPointer!==null&&e.pointerId!==fifaPointer)return;fifaPointer=null;if(fifaMod())fifaBirak();});
    // Tarayıcı iptal ederse (pointercancel) güç sıfırlanır. Fare/parmak HÂLÂ basılıyken yakalama kaybolursa (lostpointercapture) seçim YAPILMAZ: yakalama yenilenir, basış sürer.
    $('vurBtn').addEventListener('pointercancel',function(e){if(fifaPointer!==null&&(e.pointerId===fifaPointer||e.pointerId===undefined))fifaIptal();});
    $('vurBtn').addEventListener('lostpointercapture',function(e){if(fifaPointer===null||(e.pointerId!==fifaPointer&&e.pointerId!==undefined))return;if(e.buttons&1){try{this.setPointerCapture(e.pointerId);}catch(x){fifaIptal();}}else fifaIptal();});
    // Düğme dışında bırakılan fare/parmak: bırakma olayı pencereye ulaşırsa güç seçilir; fare düğmesi pencere dışında bırakıldıysa (olay gelmediyse) ilk harekette bırakılmış sayılır.
    if(root.addEventListener){root.addEventListener('pointerup',function(e){if(fifaPointer!==null&&e.pointerId===fifaPointer){fifaPointer=null;if(fifaMod())fifaBirak();}});
     root.addEventListener('pointermove',function(e){if(fifaPointer!==null&&e.pointerId===fifaPointer&&e.pointerType==='mouse'&&e.buttons===0){fifaPointer=null;if(fifaMod())fifaBirak();}});}
    $('vurBtn').addEventListener('contextmenu',function(e){e.preventDefault();});
    if(root.addEventListener)root.addEventListener('blur',fifaIptal);
    doc.addEventListener('visibilitychange',function(){if(doc.hidden)fifaIptal();});
    $('vurBtn').addEventListener('click', function (e) { if (e.detail !== 0||fifaPointer!==null) return; if (fifaMod()) { if (d.fifa && d.fifa.faz === 'guc') fifaBirak(); else fifaBas('vur'); return; } vur(); });
    if ($('fifaTik')) $('fifaTik').addEventListener('pointerdown', function (e) { if (e.isPrimary === false) return; if (e.preventDefault) e.preventDefault(); fifaBas('tik'); });   // ibre: ekranın ortasındaki büyük daireye (yeni, ayrı bir basış) dokunulur
    $('cubukYol').addEventListener('pointerdown', vur);
    $('duzeltBtn').addEventListener('click', duzelt);
    $('devamBtn').addEventListener('click', function () { tekrarBitir(); devam(); });
    $('tekrarBtn').addEventListener('click', tekrarBaslat);
    $('sahne').addEventListener('pointerdown', function () { if (d.tekrar) tekrarBitir(); });   // tekrarı ekrana dokunarak bitir
    Array.prototype.forEach.call(doc.querySelectorAll('#falsoKutu button'), function (b) {
      b.addEventListener('click', function () { falsoSec(Number(b.getAttribute('data-falso'))); });
    });
    doc.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    menuGoster();
    root.requestAnimationFrame(dongu);
  }

  DT.oyun = { _sinema:{plan:yavasPlan,time:simSure,trail:alevIzi},baslat: baslat, _durum: d, _vur: vur, _devam: devam, _tekrar: tekrarBaslat, _tekrarBitir: tekrarBitir, _kilitle: kilitle, _nisan: function (x, y) { d.aim = { x: x, y: y }; } };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', baslat); else baslat();
})(typeof globalThis !== 'undefined' ? globalThis : window);
