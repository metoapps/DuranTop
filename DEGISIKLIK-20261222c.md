# Duran Top — 20261222c: gerçekçi kaleci

Esas: 20261222b. **Yalnız görsel.** Kalecinin kararı, hızı, kurtarışı, puan, kural (15) ve sunucu değişmedi.

- Kaleci artık futbolcularla aynı 3B bedeni kullanır (1,90 m, yeşil uzun kollu forma, beyaz eldiven): `js/kaleci-beden.js`.
- Dalış: itiş ayağı yerde sabit → üstteki diz öne çekilir → kollar uzanır → omuz/kalça üstüne iniş → diz üstü → ayağa kalkış. Hareket kaydı değildir, elle kurulmuştur.
- Eller artık tek karede yer değiştirmez; geçiş kurtarış anından önce biter. Kurtarış anında eldivenler fizik gövdesinin yerindedir.
- Yüz geneldir (eski Neuer dokusu yalnız yedek çizimde kalır).
- Hata düzeltmesi (`js/cizim.js`): top kaleye giderken arka file kalecinin önüne çiziliyordu.
- Kalite kademesi 2'de (yavaş telefon) ya da paket yüklenmezse eski kaleci çizilir.

Testler: 116 test geçti (yeni: `kaleci-beden`). **Denenmedi:** gerçek telefon.
