# Duran Top — 20261222b: gerçek hareketle koşu ve vuruş

Esas: canlı `main` acb8951. **Yalnız görsel.** Fizik, puan, kural (15), kupa ve sunucu değişmedi; Edge yüklemesi gerekmez.

- Koşu, vuruş ve devam hareketi artık hareket yakalama kaydından gelir (CMU mocap "soccer - kick ball": 10_05, 10_06, 11_01). Temas anı yine `shot.windup`.
- Üç farklı vuruş kaydı var; atışın sayılarından seçilir, köşeyle ilgisi yoktur (600 atışta iki tarafa dengeli). Aynı atışın tekrarı aynı kaydı oynatır.
- Koşu köşeyi ele vermez: temastan 0,40 sn öncesine kadar yerleşim bütün köşelerde aynı, atış yönüne son adımda dönülür.
- Havadan topta bacak yükseğe çıkar ve gövde geriye yaslanır; yerden topta gövde topun üstünde kalır (yalnız temastan sonra).
- Vuruştan önceki hızlı geri kayma kaldırıldı: oyuncu topun yaklaşık 2,6 m gerisinde, solunda bekler ve oradan koşar.
- Beş oyuncu da aynı 3B bedeni kendi forma rengi, adı ve numarasıyla kullanır (`js/vurus3d.js` içindeki `KIT`). Fero saçsız ve gözlüksüz.
- Paket yüklenmezse eski çizim çalışmaya devam eder.
- Kaleci, sevinçler ve menü resimleri bu sürümde DEĞİŞMEDİ.

## Dosyalar
Yeni: `js/vurus3d.js`, `assets/meto3d/vurus-frikik.{json,bin}`, `tests/vurus-mocap.cjs`. Değişen: `js/meto3d.js`, `js/cizim.js`, `index.html`, `tests/meto-webgl.cjs` (artık yedek çizimi sınar).

## Testler
Eski 114 test ve yeni `vurus-mocap` geçti.
**Denenmedi:** gerçek telefon (akıcılık, yükleme süresi). Beden modeli artık yalnız Meto için değil her oyuncu için iner (yaklaşık 2–2,5 MB, bir kez).

## Kaynak
The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
