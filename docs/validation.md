# Görsel doğrulama günlüğü

Başlangıç 582edeb. Düz arazi, rastgele çevre, elle verilmiş konik taç ve dört prizma cephe tipi. Doğrulanmış konumlu ağaç sayısı sıfır. Öncelikler sırasıyla coğrafi veri kapsamı, fotoğraftaki kule tepelerinin piksel hatası ve silüet özellikleri. Kamera ayarı için kullanılan resimler bağımsız test sayılmaz. Kontrol ekranları 1280×800 ve 390×844. Boş sahne, konsol hatası veya çalışmayan tur kabul edilmez.

## İkinci sürüm

![Güney karşılaştırması](compare.jpg)

Fotoğraf Hello40339, [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Istanbul_Finance_Center_skyscraper_area.jpg). Karşılaştırma ekranı [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Beş karede çatı, anten ve podyum gibi elle işaretlenmiş 32 nokta var. Python betiği odak uzaklığı, yön, konum ve düşey görüntü kaymasını en küçük karelerle kestiriyor. Son sütunlar 960 piksel genişlikte fotoğrafa geri yansıtılan noktaların Öklid uzaklığıdır.

| Açı | Nokta | Ortanca hata (px) | En büyük hata (px) |
| --- | ---: | ---: | ---: |
| Güney | 7 | 16,0 | 82,4 |
| Batı | 6 | 10,3 | 13,9 |
| Kuzeydoğu | 5 | 6,0 | 25,7 |
| Ziraat | 6 | 28,8 | 63,3 |
| VakıfBank | 8 | 38,2 | 131,1 |

Genel ortanca 17,1 piksel. Kamera ve kontrol noktaları aynı örnekler üzerinde ayarlandı. Bu sayılar modelin tamamının hata payını ölçmez. Birinci sürümde eşlenmiş kamera yoktu. Referans proje için aynı ölçüm yapılmadı. VakıfBank kısa kule tabanında, güneyden kısa kule çatısında ve Ziraat açısından TCMB anteninde belirgin sapmalar sürüyor. Bazı konum ve lens parametreleri optimizasyon sınırına ulaştı. Perspektif düzeltmesi uygulanmış olabilecek fotoğraflardan mutlak yapı ölçüsü çıkarılmadı.

Planın 13 noktasında yaklaşık 1–14,4 m eşleme kalıntısı var. Fotoğraftaki yeni dikimlerin tümü eski taç örtüsü haritasında görünmüyor. Bina maskeleri ve küçük peyzaj hücreleri örtüşebilir. Plan sınıflandırması yeşil dekoratif yüzeyleri de kapsayabilir.

## Hazır verileri kontrol etme

Python ortamında numpy, scipy, rasterio, pyproj, shapely ve Pillow kurulu olmalı. Proje kökünde `python3 scripts/check.py` ile veri boyutları ve kamera kalıntılarını kontrol edin. `npm run build && npm test` Chrome ile hem 1280×800 hem 390×844 görünümünde fotoğraf, plan, katman, kamera ve gece modu kontrollerini çalıştırır. Gerçek telefon donanımında performans ölçülmedi.

## Kaynaklardan yeniden üretme

Ham verileri depo dışında bir klasörde tutun. Aşağıdaki işlemler kaynakların güncel durumuna bağlıdır.

1. [OSM kesitini](https://api.openstreetmap.org/api/0.6/map.json?bbox=29.096,40.991,29.122,41.011) kaydedin. Proje kökünde `python3 scripts/map.py /dosya/yolu.json` çalıştırın. Harita güncellenirse OSM kimliklerini denetleyin.
2. Ham veri klasörüne [N40](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N40_00_E029_00_DEM/Copernicus_DSM_COG_10_N40_00_E029_00_DEM.tif) ve [N41](https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N41_00_E029_00_DEM/Copernicus_DSM_COG_10_N41_00_E029_00_DEM.tif) dosyalarını 40.tif ve 41.tif olarak indirin. [Microsoft dizinindeki](https://minedbuildings.z5.web.core.windows.net/global-buildings/dataset-links.csv) Turkey,120323223 satırını ms.gz olarak kaydedin.
3. Aynı klasörden projenin scripts/sentinel.py ve scripts/canopy.py dosyalarını çalıştırın. GDAL üzerinden uzak TIFF aralıklarını okurlar. Ardından proje kökünde `python3 scripts/geodata.py /ham/veri/klasörü` komutunu çalıştırın.
4. [SP Architects vaziyet planı](https://spdo.com.tr/wp-content/uploads/2025/10/ISTANBUL-FINANCIAL-CENTER_SitePlan.jpg) için `python3 scripts/plan.py /plan.jpg` kullanın. Koordinatlar 1920×1014 sürümüne aittir.
5. Kamera verisini `python3 scripts/fit.py` ile yenileyin. Kamera işaretleri görsel gözleme dayanır. Değişiklikten sonra beş açıyı tekrar değerlendirin.
