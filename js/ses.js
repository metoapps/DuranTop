/* Duran Top - ses. Dosya gerekmez: sesler tarayıcıda üretilir. Ses KAPALI başlar. */
(function (root) {
  'use strict';
  var DT = (root.DT = root.DT || {});
  var ctx = null, acik = false, ana = null, carpan = 1;   // carpan: kullanıcının efekt ses düzeyi (0..1)

  function baslat() {
    if (ctx) return true;
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    ana = ctx.createGain(); ana.gain.value = 0.8 * carpan; ana.connect(ctx.destination);
    return true;
  }
  function gurultu(sure) {
    var n = Math.floor(ctx.sampleRate * sure), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = ctx.createBufferSource(); s.buffer = b; return s;
  }
  function zarf(g, t0, a, tepe, bitis) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(a, 0.0002), t0 + tepe);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + bitis);
  }
  function gurultuSes(sure, tip, frek, q, ses, tepe) {
    var t = ctx.currentTime, s = gurultu(sure), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = tip; f.frequency.value = frek; f.Q.value = q;
    zarf(g, t, ses, tepe, sure);
    s.connect(f); f.connect(g); g.connect(ana); s.start(t); s.stop(t + sure);
  }
  function ton(tip, frek, sure, ses, bitisFrek) {
    var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tip; o.frequency.setValueAtTime(frek, t);
    if (bitisFrek) o.frequency.exponentialRampToValueAtTime(bitisFrek, t + sure);
    zarf(g, t, ses, 0.005, sure);
    o.connect(g); g.connect(ana); o.start(t); o.stop(t + sure);
  }

  // A short impact excites damped metal modes; net impact has no pitched ringing.
  /* Hedef sesleri (metal/çan sentezi: her titreşim ayrı ayrı söner). [frekans oranı, şiddet, sönüm sn]
   * cin: delikten geçiş (perde seriyle yükselir), halka: halkaya çarpma, agbom: gergin ağdan dönüş, altin: altın bölgeden gol. */
  var CAN=[[1,.50,.95],[2.0,.22,.60],[2.76,.20,.42],[5.40,.10,.20],[8.93,.05,.09]],DEMIR=[[1,.34,.30],[1.52,.28,.24],[2.31,.22,.17],[3.47,.14,.11],[5.13,.08,.06]];
  var GAM=[0,2,4,7,9,12,14,16,19,21,24];
  function hedefSes(ad,rate,o){rate=rate||44100;o=o||{};var nota=[],sure=1.5,mod=CAN,i,j;
    if(ad==='cin'){var b=784*Math.pow(2,GAM[Math.min(GAM.length-1,Math.max(0,(o.seri||1)-1))]/12);nota=[[0,b,1]];if((o.puan||0)>=5)nota.push([.11,b*1.4983,.85]);}
    else if(ad==='altin'){nota=[[0,1047,.7],[.075,1319,.7],[.15,1568,.75],[.225,2093,.9]];sure=1.8;}
    else if(ad==='halka'){mod=DEMIR;nota=[[0,620,1]];sure=.75;}
    else{mod=[[1,.7,.11],[1.6,.3,.07]];nota=[[0,92,1]];sure=.4;}
    var n=Math.ceil(rate*sure),d=new Float32Array(n),tepe=0,st=91;
    nota.forEach(function(q){var i0=Math.floor(q[0]*rate);mod.forEach(function(m){var w=2*Math.PI*q[1]*m[0]/rate,k=Math.exp(-1/(m[2]*rate)),a=q[2]*m[1];if(q[1]*m[0]>rate*.45)return;for(i=i0,j=0;i<n;i++,j++){d[i]+=a*Math.sin(w*j)*(ad==='agbom'?1:1+.12*Math.sin(j*2*Math.PI*5.5/rate));a*=k;}});});
    for(i=0;i<n;i++){st=(Math.imul(st,1664525)+1013904223)|0;var t=i/rate,g=((st>>>0)/4294967296)*2-1;d[i]+=g*(ad==='halka'?.30:ad==='agbom'?.22:.06)*Math.exp(-t/(ad==='agbom'?.03:.006));d[i]*=Math.min(1,t/.0012)*Math.min(1,(sure-t)/.04);tepe=Math.max(tepe,Math.abs(d[i]));}
    for(i=0;i<n;i++)d[i]*=.72/tepe;return d;}
  function hedefCal(ad,o){var v=hedefSes(ad,ctx.sampleRate,o),b=ctx.createBuffer(1,v.length,ctx.sampleRate),s=ctx.createBufferSource(),g=ctx.createGain();b.getChannelData(0).set(v);s.buffer=b;g.gain.value=ad==='agbom'?.8:ad==='halka'?.6:.62;s.connect(g);g.connect(ana);s.start(ctx.currentTime);s.onended=function(){s.disconnect();g.disconnect();};}
  function ornekUret(ad,rate,seed){rate=rate||44100;var duration=ad==='direk'?1.15:.43,n=Math.ceil(rate*duration),data=new Float32Array(n),state=seed||37;
    function noise(){state=(Math.imul(state,1664525)+1013904223)|0;return ((state>>>0)/4294967296)*2-1;}
    var modes=[[482,.23,.43],[781,.18,.31],[1193,.13,.20],[1741,.075,.14],[2637,.035,.075]],low=0,peak=0;
    for(var i=0;i<n;i++){var t=i/rate,w=noise(),v=0;
      if(ad==='direk'){
        v=w*.27*Math.exp(-t/ .009);
        modes.forEach(function(m){v+=m[1]*Math.sin(2*Math.PI*m[0]*t)*Math.exp(-t/m[2]);});
        v+=.20*Math.sin(2*Math.PI*105*t)*Math.exp(-t/.025);
      }else{
        low+=.20*(w-low);var high=w-low;
        var flutter=(.5+.5*Math.sin(2*Math.PI*31*t))*(.7+.3*Math.sin(2*Math.PI*47*t));
        v=.34*Math.sin(2*Math.PI*(110*t-38*t*t))*Math.exp(-t/.022)+.18*low*Math.exp(-t/.027);
        v+=high*.12*flutter*Math.exp(-t/.085)*(1-Math.exp(-t/.006));
        for(var j=0;j<3;j++){var start=.025+j*.028;if(t>=start)v+=low*.04*Math.exp(-(t-start)/.025);}
      }
      var attack=Math.min(1,t/.0007),release=Math.min(1,(duration-t)/.015);v*=attack*release;
      data[i]=v;peak=Math.max(peak,Math.abs(v));
    }
    if(peak>.70)for(i=0;i<n;i++)data[i]*=.70/peak;
    return data;
  }
  /* Gerçek kayıt (isteğe bağlı): assets/ses/<ad>.mp3 varsa o çalınır, yoksa sentez. Kaynaklar: assets/ses/KAYNAKLAR.txt
   * Karşılaştırma için adrese ?ses=sentez eklemek kayıtları devre dışı bırakır (telefonda A/B dinleme). */
  var KAYITLAR = ['direk', 'file', 'vurus', 'islik', 'gol'];
  var kayit = {}, yukleniyor = {}, kayitDenendi = false, zorlaSentez = !!(root.location && /[?&]ses=sentez/.test(root.location.search || ''));
  function kayitlariYukle() {
    if (kayitDenendi || zorlaSentez || !ctx || !root.fetch) return; kayitDenendi = true;
    KAYITLAR.forEach(function (ad) {
      yukleniyor[ad] = root.fetch('assets/ses/' + ad + '.mp3?v=20261006a').then(function (r) { return r.ok ? r.arrayBuffer() : null; })
        .then(function (b) { return b ? ctx.decodeAudioData(b) : null; })
        .then(function (buf) { if (buf) kayit[ad] = buf; }).catch(function () { /* dosya yok ya da çözülemedi: sentez kullanılır */ })
        .then(function () { delete yukleniyor[ad]; });
    });
  }
  // Uzun kayıtlar (gol uğultusu) bir sonraki vuruşa taşmasın diye takip edilir; sustur() yumuşakça keser.
  var calanUzun = [];
  function kayitCal(ad, kazanc, perde, uzun) {
    var t = ctx.currentTime, source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = kayit[ad]; if (perde) source.playbackRate.value = .97 + .06 * Math.random();
    gain.gain.value = kazanc; source.connect(gain); gain.connect(ana); source.start(t);
    var kayitli = { source: source, gain: gain, level: kazanc };
    if (uzun) calanUzun.push(kayitli);
    source.onended = function () { source.disconnect(); gain.disconnect(); calanUzun = calanUzun.filter(function (x) { return x !== kayitli; }); };
  }
  function sustur() {
    if (!ctx) return;
    var t = ctx.currentTime;
    calanUzun.forEach(function (x) {
      try {
        if (x.gain.gain.setValueAtTime && x.gain.gain.linearRampToValueAtTime) { if(x.gain.gain.cancelScheduledValues)x.gain.gain.cancelScheduledValues(t); x.gain.gain.setValueAtTime(x.gain.gain.value, t); x.gain.gain.linearRampToValueAtTime(0.0001, t + 0.3); }
        x.source.stop(t + 0.32);
      } catch (e) { /* zaten durmuş */ }
    });
    calanUzun = [];
  }
  function darbe(ad,options){var t=ctx.currentTime,hiz=Math.max(.45,Math.min(1.05,((options&&options.hiz)||24)/24));
    if(kayit[ad]){kayitCal(ad,hiz,true,false);return;}   // gerçek kayıt: hıza göre ses şiddeti, küçük perde farkı
    var source=ctx.createBufferSource(),gain=ctx.createGain();
    var values=ornekUret(ad,ctx.sampleRate,1+Math.floor(Math.random()*100000)),buffer=ctx.createBuffer(1,values.length,ctx.sampleRate);buffer.getChannelData(0).set(values);
    source.buffer=buffer;gain.gain.value=hiz;source.connect(gain);gain.connect(ana);source.start(t);
    source.onended=function(){source.disconnect();gain.disconnect();};
  }
  var sentez = {
    vurus: function () { gurultuSes(0.09, 'lowpass', 900, 0.7, 0.9, 0.004); ton('sine', 140, 0.12, 0.8, 60); },
    gol: function () { gurultuSes(1.7, 'bandpass', 780, 0.5, 0.28, 0.45); },
    islik: function () { ton('sine', 2800, 0.45, 0.15, 3000); }
  };
  // Kayıt seviyeleri: dosyalar -3 dB tepeye ayarlı; gol uğultusu uzun ve geniş bantlı olduğu için daha kısık çalınır.
  var KAZANC = { vurus: 0.9, islik: 0.6, gol: 0.55 };
  function kayitliYaDaSentez(ad, uzun) {
    if (kayit[ad]) { kayitCal(ad, KAZANC[ad], ad === 'vurus', uzun); return; }
    if (ad === 'islik' && yukleniyor.islik) {   // sesi ilk açışta kayıt henüz inmemiş olabilir: kısa süre bekle
      var bitti = false, calis = function () { if (bitti) return; bitti = true; if (!acik) return; try { if (kayit.islik) kayitCal('islik', KAZANC.islik, false, false); else sentez.islik(); } catch (e) { /* ses hatası oyunu durdurmasın */ } };
      yukleniyor.islik.then(calis); root.setTimeout(calis, 700); return;
    }
    sentez[ad]();
  }
  var sesler = {
    vurus: function () { kayitliYaDaSentez('vurus', false); },
    file: function (options) { darbe('file',options); },
    direk: function (options) { darbe('direk',options); },
    kurtaris: function () { gurultuSes(0.14, 'lowpass', 400, 0.7, 0.9, 0.004); ton('sine', 110, 0.14, 0.6, 70); },
    baraj: function () { gurultuSes(0.16, 'lowpass', 300, 0.7, 0.9, 0.004); ton('sine', 90, 0.16, 0.6, 55); },
    gol: function () { sustur(); kayitliYaDaSentez('gol', true); },
    ah: function () { gurultuSes(1.0, 'bandpass', 420, 0.6, 0.4, 0.3); },
    islik: function () { kayitliYaDaSentez('islik', false); },
    cin: function (o) { hedefCal('cin',o); }, halka: function (o) { hedefCal('halka',o); }, agbom: function (o) { hedefCal('agbom',o); }, altin: function (o) { hedefCal('altin',o); }
  };

  DT.ses = {
    ornekUret:ornekUret,hedefSes:hedefSes,acikMi: function () { return acik; },kayitVarMi: function (ad) { return !!kayit[ad]; },
    seviyeAyarla: function (v) { carpan = Math.max(0, Math.min(1, +v || 0)); if (ana) ana.gain.value = 0.8 * carpan; },   // efektler (vuruş, direk, ağ, düdük, gol uğultusu) ses düzeyi
    ayarla: function (v) {                       // kullanıcı dokunuşuyla çağrılmalı
      acik = !!v;
      if (acik && baslat() && ctx.state === 'suspended') ctx.resume();
      if (acik) kayitlariYukle(); else sustur();
    },
    spikerOncelik: function (sure) {
      if(!ctx)return;var t=ctx.currentTime,d=Math.max(.1,Math.min(8,sure||4));
      calanUzun.forEach(function(x){var p=x.gain.gain;if(p.cancelScheduledValues)p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(x.level*.18,t+.04);p.setValueAtTime(x.level*.18,t+d);p.linearRampToValueAtTime(x.level,t+d+.35);});
    },
    sustur: sustur,                              // bir sonraki vuruşa geçerken uzun sesleri (gol uğultusu) keser
    cal: function (ad,options) {
      if (!acik || !ctx || !sesler[ad]) return;
      try { sesler[ad](options); } catch (e) { /* ses hatası oyunu durdurmasın */ }
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
