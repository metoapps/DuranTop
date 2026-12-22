# Duran Top — 20261222j: Juninho vuruşu ve hedef sesleri

Esas: 20261222i. **Yalnız Antrenman ve Hedef ağı.** Kupa, günlük meydan okuma, hayatta kal, puanlama ve sunucu değişmedi.

- **Juninho vuruşu:** temas ekranında topun ortasının altındaki sarı bölgeye dokunup en az %65 güçle vurunca top dönmeden gider ve yalpalar (penaltıda ortalama ≈0,25 m, 28 m'de ≈0,5 m, en çok ≈1 m). Sapma önceden gösterilmez; sonuç kartı kaç cm saptığını yazar. O bölgede eskiden "yükselen" vuruş çıkıyordu; daha alta dokununca hâlâ çıkar.
- Kaleci hilesizdir: topu eskisi gibi okur, yalpalama onu yanıltır.
- Model `abahodirov/freekick-simulator` projesinden uyarlandı (MIT; bkz. `UCUNCU-TARAF.md`). Hıza göre değişen hava direnci alınmadı: bütün vuruşların ayarını değiştirirdi.
- **Hedef sesleri:** delikten geçince çan (seri yaptıkça incelir, 5 puanlık delikte çift), halkada metal, ağda tok ses; altın bölgeden gole ayrı ses. Gol uğultusu sürer.

Testler: `tests/juninho.cjs` (bayraksız vuruşlar birebir aynı). **Denenmedi:** gerçek telefon; sesler kulakla dinlenmedi.
