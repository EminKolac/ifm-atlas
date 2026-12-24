# İFM Atlas

![İFM Atlas gün batımı panoraması](public/preview.jpg)

[İstanbul Finans Merkezi’ni keşfet](https://eminkolac.github.io/ifm-atlas/)

Kampüs panoramasından dört banka grubuna geçiş yapan bağımsız 3B mimari çalışma. Sürükleyerek dönün, tekerlek veya iki parmakla yaklaşın, etiketlerden bir kule seçin. Sağ ve sol oklar görünümler arasında gezinir. Esc panoramaya döner.

## Veriler ve kapsam

- [© OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright). [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) kapsamındaki türetilmiş veri tabanı [public/map.json](public/map.json) aynı lisansla sunulur. 2.413 yapı veya yapı parçası, 1.174 yol kesiti ve 120 yeşil alan poligonu. Yerel düzlemde X doğu, Z güney. Merkez 41.001° K, 29.109° D.
- [Skyscraper Center](https://www.skyscrapercenter.com/complex/3354) verisinden TCMB 354 m, VakıfBank 221 ve 152 m, Halkbank 208 ve 156 m. TCMB için OSM 352 m gösteriyor. Ziraat için [2023 Ziraat Katılım raporundaki](https://kap.org.tr/tr/api/file/download/4028328c919f164a0191eb4b37643256#page=63) 219 ve 193 m seçildi. Skyscraper Center ikinci kuleyi 194 m veriyor.
- Bina grubu eşlemeleri, özellikle ikinci Halkbank kulesinin konumu ve VakıfBank podyumu yaklaşık. Yükseklikler tasarım girdisi. Çatı ekipmanı, cam ve cephe ritmi, gölgeler, ışık, peyzaj, uzak silüet ve eksik bina yükseklikleri temsili. Düz arazi kullanılır. Fotoğrafla kamera kalibrasyonu yapılmadı. Ölçüm veya navigasyon amacıyla kullanılamaz.
- [Ömer Tekin’in İFM çalışması](https://github.com/omertekin2002/ifm) görsel referans oldu. Kod, model ve verileri bu depoya alınmadı.

## Çalıştırma

Node.js 24 ve Chrome ile `npm ci`, ardından `npm run dev`. Üretim çıktısı için `npm run build`, iki ekran boyutunda kontrol için `npm test`. Ana dala gönderilen değişiklikler GitHub Actions üzerinden Pages’e çıkar.

Haritayı güncellemek için [OSM kesitini](https://api.openstreetmap.org/api/0.6/map.json?bbox=29.096,40.991,29.122,41.011) kaydedip `python3 scripts/map.py /dosya/yolu.json` çalıştırın. OSM kimlikleri değişebildiği için city.js içindeki eşlemeleri denetleyin.

Three.js ile tarayıcıda üretilen geometri tek bir indeksli kent ağına dönüştürülür. Cepheler GLSL ile çizilir. Sahne hareket durduğunda yeniden çizilmez. Kareler yavaşlarsa çizim çözünürlüğü düşer. WebGL 2 gerekir.
