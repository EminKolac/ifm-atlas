# İFM için harita kaynakları

## Yerleşimi başka haritalarda kontrol etme

[Google Earth için KML](https://eminkolac.github.io/ifm-atlas/ifm.kml) ve [QGIS için GeoJSON](https://eminkolac.github.io/ifm-atlas/ifm.geojson) her derlemede aynı yerel modelden üretilir. KML dosyasını Earth içinde yerel dosya olarak açın. Yapılar klasöründe konum noktaları, Model sınırları klasöründe yatay izler bulunur. Noktalar ve sınırlar rakım içermez. Sınırlar tapu veya kadastro verisi olarak kullanılamaz. Planla kaydırılan izler OSM'deki asıl geometriden farklı olabilir.

Koordinatlar WGS84 boylam ve enlem sırasındadır. Ters dönüşüm [arazi modülündeki](../terrain.js) yerel kaydı kullanır. Kaynaklar [© OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright) ve [SP Architects](https://spdo.com.tr/project/istanbul-financial-center/) planıdır. OSM türevi veriler [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) kapsamındadır.

## Overture Maps taraması

24 Aralık 2026 kontrolü. [2026-12-16.0 Buildings](https://stac.overturemaps.org/2026-12-16.0/buildings/catalog.json) kataloğundaki 512 bina ve bir bina parçası dosyasının coğrafi kapsamı tarandı. 29,102–29,115 doğu ve 40,996–41,006 kuzey aralığıyla dikdörtgeni kesişen [bina](https://stac.overturemaps.org/2026-12-16.0/buildings/building/00220/00220.json) ve [parça](https://stac.overturemaps.org/2026-12-16.0/buildings/building_part/00000/00000.json) dosyaları sorgulandı. Sonuçlar kampüs dışındaki komşuları da kapsar.

| Kontrol | Sonuç |
|---|---|
| Kayıt sayısı | 360 bina, 0 ayrı bina parçası |
| İlk kaynak | 188 OpenStreetMap, 172 Microsoft ML Buildings |
| Aynı OSM yol kimliğiyle eşleşen | 181 |
| Metre cinsinden yükseklik | 39 kaydın tamamı yerel OSM tablosunda aynı değerle var |
| Kat sayısı | 15 kaydın 14'ü yerel OSM tablosunda aynı kimlik ve değerle var |
| Kuzeydeki beş yapı | Beş kimlik de mevcut. Yükseklik ve kat alanları boş |

[VakıfBank I iç izi](https://www.openstreetmap.org/way/922036224/history) için Overture w922036224@2 sürümünde 40 kat bildiriyor. Yerel OSM alıntısında sonraki sürümde bina etiketi kalkmış. Atlas [dış sınırı](https://www.openstreetmap.org/way/922036225) kullanıyor ve İFM kaynaklı 40 kat bilgisini zaten gösteriyor. İki kaydı ayrı binalar olarak saymadık. TCMB için Overture'daki 352 m de yerel OSM kaydıyla aynı. Atlas'ın kullandığı 353,9 m mimari yükseklik ayrı bir [kaynağa](https://www.skyscrapercenter.com/building/central-bank-of-the-republic-of-turkiye/41146) dayanıyor. [Overture Buildings](https://docs.overturemaps.org/guides/buildings/) ODbL lisanslı birleştirilmiş veri sunar. Aynı OSM kaydının tekrarı bağımsız doğrulama sayılmadı.

## Görsel erişim ve kullanım koşulları

- [İBB 3B İstanbul](https://cbsakademi.ibb.istanbul/proje/3b-istanbul-uygulamasi) şehir modelini incelemek için bir aday. İFM'nin güncel sayısal yüksekliklerini indirip yeniden yayımlamaya açık bir veri seti doğrulanmadı.
- [Google Earth kuralları](https://www.google.com/permissions/geoguidelines/) görüntülerden üç boyutlu model üretimini kısıtlıyor. Bu nedenle dışa aktarılan KML, Google içeriği taşımıyor. [Maps Platform kapsamı](https://developers.google.com/maps/coverage) ülke düzeyinde. Tek başına İFM'de fotogerçekçi bina bulunduğunu göstermiyor.

## Tekrar üretim

Node bağımlılıkları kurulduktan sonra Python tarafında Shapely, DuckDB ve sistemde curl gerekir. DuckDB ilk kullanımda httpfs eklentisini indirir. Sorgu yalnız belirtilen sürüm ve bölge içindir. Yeni bir bölge veya sürüm için STAC dosya seçimi tekrar yapılmalıdır.

```sh
npm run build
python3 scripts/earth_test.py
python3 scripts/overture.py --cache /tmp/ifm-overture
```

## Bahçe katmanı

[Kuzey ve teras bahçelerini indir](https://eminkolac.github.io/ifm-atlas/gardens.geojson). GeoJSON içindeki `kind` alanı `beds` için bitki yataklarını, `paving` için alt döşemeyi ve `walk` için yürüyüş denemelerinde kullanılan hatları gösterir. Döşeme yer yer yatakların altına girer. Net yüzey için yatakların birleşimi döşemeden çıkarılmalıdır. Saha navigasyonu için doğrulanmadı.

## Genişletilmiş çevre

[Overture Buildings 2026-12-16.0, karo 00220](https://stac.overturemaps.org/2026-12-16.0/buildings/building/00220/00220.json) içinde 29,085–29,133° D ve 40,983–41,019° K aralığı tarandı. Yükseklik içeren 52 OSM bina kaydının 45’i ilk kesitte bulunuyordu. Yedi yeni sınır eklendi. Andromeda Gold’un mevcut sınırına ayrıca yükseklik atandı. [Ek veri](../public/skyline.json) içinde Overture kaynaklı kayıtların sürümü ve GERS kimliği bulunuyor. Bina verisi © [OpenStreetMap katkıcıları, ODbL](https://www.openstreetmap.org/copyright). Overture aynı kaydı aktardığında ikinci bağımsız ölçüm sayılmadı.

| OSM sınırı ve kayıt adı | Yükseklik (m) | Cephe kontrolü |
|---|---:|---|
| [Andromeda Gold](https://www.openstreetmap.org/way/462300705) | [181](https://www.skyscrapercenter.com/istanbul/andromeda-gold/13689) | [Güneyden görünüm](https://commons.wikimedia.org/wiki/File:Andromeda_Gold.jpg), iki açıklık ve kademeli tepe |
| [Palladium Tower](https://www.openstreetmap.org/way/399341138) | [180](https://www.skyscrapercenter.com/istanbul/palladium-tower/14348) | [Güneydoğudan görünüm](https://commons.wikimedia.org/wiki/File:Palladium_Tower.jpg), köşede buluşan iki yüz |
| [B Blok Beste](https://www.openstreetmap.org/way/1147869237) | 150 | Yok |
| [A Blok Arya](https://www.openstreetmap.org/way/1147869238) | 125 | Yok |
| [C Blok Opera](https://www.openstreetmap.org/way/1147869239) | 100 | Yok |
| [Güncel Harita Mühendislik](https://www.openstreetmap.org/way/621785107) | 11 | Yok |
| [İsimsiz yapı](https://www.openstreetmap.org/way/630135020) | 15 | Yok |
| [Krosgen Biyoteknoloji](https://www.openstreetmap.org/way/1031052660) | 15 | Yok |

Palladium için OSM ve Skyscraper Center 180 m değerinde uyuşuyor. [Demsar](https://demsar.com.tr/palladiumtower.html) 182 m ve 45 kat, [Tahincioğlu](https://www.tahincioglu.com/palladium-tower/hakkinda.php) 42 ofis katı veriyor. Model 180 m kullanıyor. Kat tanımları ve ölçüm başlangıçları eşit kabul edilmedi. İki fotoğrafın 500 piksel genişliğindeki sürümleri cephelere uyarlandı. Bu uyarlamalar da [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) kapsamındadır. Fotoğraf üzerindeki oranlar ve görünmeyen yüzler için saha ölçümü yok. Son altı satır yalnız harita kütlesi, adlar kaynak etiketleridir.

Proje kökünde Shapely 2 ve DuckDB 1.4.5 ile `python3 scripts/skyline.py /tmp/ifm-20261216-00220.json` çalıştırılır. İlk çalıştırma httpfs ile kayıtları indirir, sonraki çalıştırmalar aynı dosyayı okur. Sekiz Microsoft izinden çakışmalar çıkarılır ve kalan 14 parça alan korunumu açısından denetlenir. Parçalar ayrı bina sayılmaz. Ardından `npm run build` ve `npm test` çalıştırılır.
