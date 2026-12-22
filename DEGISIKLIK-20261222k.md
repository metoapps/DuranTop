# Duran Top — 20261222k: Gerçekçi baraj ve kalecinin kapanan görüşü

## Görsel (bütün modlar)
- Baraj oyuncuları futbolcu ve kaleciyle aynı 3B bedenle çizilir (`js/baraj-beden.js`): altı ayrı yüz, ten, saç ve sakal; eller önde kenetli; çömelme ve zıplama duruşu. Yüzler kodla çizilir, gerçek kişi değildir.
- Her oyuncunun resmi bir kez üretilir, sonra tek resim olarak konur. 3B paket hazır değilse eski çizim sürer.
- Baraj, ekran kartında kendi yuvasını kullanır; şutçunun yüklenmiş bedenini silmez.
- Çarpışma geometrisi (`parcalar`, `ilkTemas`) aynıdır.

## Oynanış (yalnız antrenman)
- `barajGorus`: kaleci gözünden topa çizilen doğru bir baraj oyuncusunun bedeninden geçiyorsa kaleci topu görmez. Top görününce normal tepki süresi (0,24 sn, antrenmanda +0,035) işlemeye başlar. Kupa, günün atışı, hayatta kalma ve hedef ağında bu bayrak yoktur; sonuçlar bire bir aynıdır.
- Fikir: github.com/abahodirov/freekick-simulator (MIT). Kod alınmadı, hesap baştan yazıldı.
- Ölçüm (düz vuruş; 192 nişan/güç birleşimi × 30 tohum; zamanlama hatası ±0,12): gol oranı 28 m yandan %1,7 → %5,4 ve %1,3 → %4,3; 28 m ortadan %2,9 → %13,8; 18 m %17,5 → %22,3 ve %15,7 → %23,3.

## Arayüz
- Sarı bölge seçiliyken düğme "Juninho vur" yazar.
