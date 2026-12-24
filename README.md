# İFM Atlas · 4.0 · geliştirme sürümü

[İstanbul Finans Merkezi’ni 3B keşfet](https://eminkolac.github.io/ifm-atlas/?model=1) · [Fotoğraf turu](https://eminkolac.github.io/ifm-atlas/?photo=1) · [V4 karşılaştırması](docs/v4.md)

[Andromeda Gold](https://eminkolac.github.io/ifm-atlas/?way=462300705) · [Palladium Tower](https://eminkolac.github.io/ifm-atlas/?way=399341138)

[Google Earth için KML](https://eminkolac.github.io/ifm-atlas/ifm.kml) · [GeoJSON](https://eminkolac.github.io/ifm-atlas/ifm.geojson) · [Overture ve harita kaynakları](docs/geodata.md)

![Kampüs panoraması](public/preview.jpg)

Bağımsız bir mimari görselleştirme. Açılışta 3B model gösterilir. Fotoğraf düğmesiyle gerçek batı fotoğrafına geçin. Modelde sürükleyin, tekerlek veya iki parmakla yaklaşın. On altı yapıdan birini seçin veya otomatik turu başlatın. Yön tuşları görünümü değiştirir.

- **Yürüyüş** için ayak izine dokunun. Üst menüden 11 başlangıç noktası seçilebilir. [Batı bahçeleri](https://eminkolac.github.io/ifm-atlas/?walk=1) · [Orta geçit](https://eminkolac.github.io/ifm-atlas/?walk=2) · [Doğu bahçeleri](https://eminkolac.github.io/ifm-atlas/?walk=3) · [Kuzey bahçesi](https://eminkolac.github.io/ifm-atlas/?walk=7) · [Kuzey geçidi](https://eminkolac.github.io/ifm-atlas/?walk=8) · [Teras bahçesi](https://eminkolac.github.io/ifm-atlas/?walk=9) · [Teras ara yolu](https://eminkolac.github.io/ifm-atlas/?walk=10) · [Teras güney yolu](https://eminkolac.github.io/ifm-atlas/?walk=11). Bakmak için sürükleyin, WASD veya ekrandaki düğmelerle yürüyün. Esc ile dönün.
- **Fotoğrafla karşılaştır** düğmesi sekiz fotoğrafı tahmini çekim açılarından gösterir. Ayırıcıyı kaydırarak modeli fotoğrafla karşılaştırın. VakıfBank için [2024](https://eminkolac.github.io/ifm-atlas/?way=922036226&compare=dogu), [2025](https://eminkolac.github.io/ifm-atlas/?way=922036225&compare=vakif) ve [2026](https://eminkolac.github.io/ifm-atlas/?way=922036225&compare=vakif26) açılarını açabilirsiniz.
- **[Saçaklı ofis kanadı](https://eminkolac.github.io/ifm-atlas/?way=1238012473)** için [2024](https://eminkolac.github.io/ifm-atlas/?way=1238012473&compare=dogu-wing) ve [2025](https://eminkolac.github.io/ifm-atlas/?way=1238012473&compare=vakif-wing) fotoğraflarını karşılaştırın. [Güney çatı görünümü](https://eminkolac.github.io/ifm-atlas/?way=1238012473&compare=south-roof) banka kulelerinin çatılarına göre hizalanır.
- **Halkbank B** için [doğu cephesini](https://eminkolac.github.io/ifm-atlas/?way=922036232&compare=east-halk) ve [kuzeydoğudan taş çerçeveyi](https://eminkolac.github.io/ifm-atlas/?way=922036232&compare=north-halk) büyüterek karşılaştırın. Doğudaki yakın görünümün kamerası yalnız bu cepheye göre ayarlandı.
- **Deneysel baza eşlemesi** [2024](https://eminkolac.github.io/ifm-atlas/?way=922036225&compare=dogu-base), [2025](https://eminkolac.github.io/ifm-atlas/?way=922036225&compare=vakif-base) ve [2026](https://eminkolac.github.io/ifm-atlas/?way=922036225&compare=vakif26-base) fotoğraflarında cam kanadı incelemek içindir. Yatay ve düşey ölçekler farklıdır. Kule karşılaştırması için standart açıları kullanın.
- **Halkbank podyumları** için [A Blok batı](https://eminkolac.github.io/ifm-atlas/?way=883278828&wing=1), [A Blok güney](https://eminkolac.github.io/ifm-atlas/?way=883278828&wing=2) ve [B Blok](https://eminkolac.github.io/ifm-atlas/?way=922036232&wing=1) yakın görünümlerini açın. [Üç kanadın GeoJSON dosyası](https://eminkolac.github.io/ifm-atlas/halk-podiums.geojson) fotoğraftan çıkarılan yaklaşık kotları ve kaynak bağlantılarını içerir.
- **VakıfBank bazaları** için [yüksek kulenin](https://eminkolac.github.io/ifm-atlas/?way=922036225&base=1) veya [kısa kulenin](https://eminkolac.github.io/ifm-atlas/?way=922036226&base=1) alt bölümünü açın. Kotlar fotoğraf üzerinden çıkarılmıştır.
- **Vaziyet planı** düğmesi dik izdüşüme geçer. Bir noktayı seçerek koordinat, yumuşatılmış Copernicus yüzey yüksekliği ve Sentinel-2 bitki indeksi değerini okuyabilirsiniz. Görüntülenen yükseklik binanın yüksekliği veya güncel zemin kotu değildir.
- **Katmanlar** görünümünde turkuaz, yüksekliği kayıtlı yapıları, mor fotoğraftan kotu çıkarılan bölümleri, turuncu ise yalnızca izi gösterilen yapıları belirtir. Planda bir yapıya tıklayınca varsa kat ve yükseklik bilgisini görebilirsiniz.

![Yürüyüş](docs/walk.jpg)

![Kampüs planı](docs/plan.jpg)

## Kaynaklar ve sınırlar

Verilere 24 Aralık 2026 tarihinde erişildi. Koordinat başlangıcı 41.001° K, 29.109° D. Yerel ölçekte doğu X, güney Z, yukarı Y. Verilerin tarihleri ve hassasiyetleri farklıdır. Bu çalışma ölçüm, mülkiyet tespiti veya yön bulma amacı taşımaz.

| Katman | Veri ve yöntem |
| --- | --- |
| Bina ve ulaşım | [© OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright). [map.json](public/map.json) içindeki 2.413 yapı veya yapı parçası, 1.174 yol kesiti ve 120 yeşil alan poligonu [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) kapsamında. Yol çizgilerinde genişlik kaydı yok. 11 köprü tabliyesi ayrıca [OSM poligonlarından](model/decks.json) çizilir. Viyadüğün sekiz bağlantısındaki çizim kalınlığı bitişik tabliyeden gelir. Diğer çizgiler simgeseldir. Kampüs çevresinde ayrıca mimari plandan elle çizilen yol yüzeyleri bulunur. Yol sınıfına göre değişen filtre mesafesi yalnızca çevre verisini ayıklamada kullanılır. |
| Çevre | [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) Türkiye 120323223 karosu, 23 Şubat 2026. [CDLA Permissive 2.0](docs/CDLA-Permissive-2.0.txt). OSM yolları ve yapıları ile kesişmeyen 9.753 ek iz. Seçilen Microsoft izlerinde geçerli yükseklik yoktu. OSM kesitinde 45 metre kaydı ve bunların dışında 107 pozitif kat sayısı var. Ek çevre katmanıyla metre kaydı bulunan yapı sayısı 45’ten 53’e çıktı. Kat sayısından yükseklik türetilmedi. |
| Arazi | [Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/) 2021 sürümü N40E029 ve N41E029. 4×4 km, 25 m örnek aralığı, 161×161 hücre. Kaynak yaklaşık 30 m çözünürlüklü yüzey modelidir. Medyan ve Gauss süzgeçleri uygulanmıştır. Merkezde 83,9 m kabul edilen platforma yumuşak geçiş yapılır. Bu kot için [Ömer Tekin’in proje notları](https://github.com/omertekin2002/ifm#campus-builder) esas alındı. Özgün arazinin her noktası bilinmiyor. |
| Yeşil alanlar | [SP Architects](https://spdo.com.tr/project/istanbul-financial-center/) vaziyet planında 13 kontrol noktasıyla yerel dönüşüm. Renk sınıflandırmasından yaklaşık 33.310 m² aday alan çıkarıldı. Bu değer tasarım planına aittir. [Onur Peyzaj](https://www.onurpeyzaj.com/projeler/istanbul-finans-merkezi) uygulama fotoğrafları görsel kontrol için incelendi. Plan ve firma fotoğrafları dağıtılmıyor. |
| Bitki indeksi | [Sentinel-2 L2A](https://registry.opendata.aws/sentinel-2-l2a-cogs/) S2A_35TPF_20250722_0_L2A, 22 Temmuz 2025, B02, B03, B04 ve B08. Renkler görüntüleme için ölçeklendi. 10 m çözünürlükte NDVI, 0–1 aralığına kırpılmış. Contains modified Copernicus Sentinel data 2025. |
| Ağaçlar | [Meta ve World Resources Institute, High Resolution Canopy Height Maps, 2024](https://registry.opendata.aws/dataforgood-fb-forests/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). 120323223 karosundan en az 3 m yerel tepe, NDVI ≥ 0,27 ve yol/yapı filtreleriyle 4.225 aday çıkarıldı. Merkezin 300 m çevresinde 10 aday var. Her nokta tek bir ağaca karşılık gelmeyebilir. Türler ve taç çapları ölçülmedi. Adaylar arşivde tutuluyor. Sahnede aynı yükseklik modelinden filtrelenmiş 162.956 taç örtüsü örneği gösteriliyor. |

Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

### Köprüler

[Rıdvan Dedeoğlu Viyadüğü](https://eminkolac.github.io/ifm-atlas/?way=944569018) · [Ataşehir Köprüsü](https://eminkolac.github.io/ifm-atlas/?way=1286104167) · [Güney bağlantısı](https://eminkolac.github.io/ifm-atlas/?way=1286104165) · [Yaya köprüsü](https://eminkolac.github.io/ifm-atlas/?way=1286104164)

Modelde bir tabliyeye dokununca haritada ölçülen boyutlar ve OSM kaydı görünür. Sarı katman köprü ve yaklaşım çizimlerini gösterir. Copernicus yüzeyinden türetilen düşey profil, geçiş yüksekliği veya yapım projesi olarak kullanılamaz.

### Kuzeydeki ofisler

[Batı avlusu](https://eminkolac.github.io/ifm-atlas/?way=922036231) · [Kuzey ucu](https://eminkolac.github.io/ifm-atlas/?way=1312251985) · [İç avlu](https://eminkolac.github.io/ifm-atlas/?way=1132948420) · [Çapraz kule](https://eminkolac.github.io/ifm-atlas/?way=1312251998)

Bu adlar konum tarifidir. Fotoğraftan çıkarılan kotlar ve cephe yorumları için [ölçüm günlüğüne](docs/v4.md) bakın. OSM kimliği olan bir yapıyı doğrudan açmak için bağlantıya `?way=OSM_KİMLİĞİ` ekleyin.

### Mimari

[İFM ofis ve blok bilgileri](https://ifm.gov.tr/ofisler-blok?propertyType=), [SP Architects yerleşim planı](https://spdo.com.tr/project/istanbul-financial-center/) ve [Skyscraper Center](https://www.skyscrapercenter.com/complex/3354) birlikte kullanıldı. Yüksekliklerin hangi kotlardan ölçüldüğü tüm kaynaklarda aynı açıklıkta verilmediği için modelde tek yerel başlangıç kabul edildi.

| Kule ve yükseklik kaydı | Metre | Cephe örneği | OSM izi |
| --- | ---: | --- | --- |
| [TCMB Kulesi](https://www.skyscrapercenter.com/building/central-bank-of-the-republic-of-turkiye/41146) | 353,9 | [merkez](public/photos/merkez.jpg) | [1238012472](https://www.openstreetmap.org/way/1238012472) |
| [Ziraat Kulesi I](https://www.skyscrapercenter.com/building/ziraat-tower-i/30597) | 219,2 | [ikiz](public/photos/ikiz.jpg) | [1132948418](https://www.openstreetmap.org/way/1132948418) |
| [Ziraat Kulesi II](https://www.skyscrapercenter.com/building/ziraat-tower-ii/30678) | 193,5 | [ikiz](public/photos/ikiz.jpg) | [1132948419](https://www.openstreetmap.org/way/1132948419) |
| [Halkbank Kulesi A](https://www.skyscrapercenter.com/building/halk-bank-headquarters-tower-1/42304) | 208 | [south](public/photos/south.jpg) | [883278828](https://www.openstreetmap.org/way/883278828) |
| [Halkbank Kulesi B](https://www.skyscrapercenter.com/building/halk-bank-headquarters-tower-2/42305) | 156 | [north](public/photos/north.jpg) | [922036232](https://www.openstreetmap.org/way/922036232) |
| [VakıfBank Kulesi I](https://www.skyscrapercenter.com/building/vakif-bank-headquarters-tower-1/42302) | 221,3 | [vakif](public/photos/vakif.jpg) | [922036225](https://www.openstreetmap.org/way/922036225) |
| [VakıfBank Kulesi II](https://www.skyscrapercenter.com/building/vakif-bank-headquarters-tower-2/42303) | 151,6 | [dogu](public/photos/dogu.jpg) | [922036226](https://www.openstreetmap.org/way/922036226) |


TCMB için OSM 352 m bildiriyor. Ziraat için [banka raporunda](https://kap.org.tr/tr/api/file/download/4028328c919f164a0191eb4b37643256#page=63) değerler yuvarlanmış. Yedi kulede aynı yayın dizisini kullandık. [VakıfBank proje bilgileri](https://www.aldag.com.tr/tr/medya-merkezi/istanbul-finans-merkezi-ifm-vakifbank-kulelerinde-aldag-iklimlendirme-sistemleri-tercih-edildi_) iki değeri de destekliyor. Kayıtlar saha ölçümü garantisi vermez.

Kule silüetleri fotoğraflardan yorumlandı. Aynı fotoğraf parçası birden fazla yüze uygulanır. Görünmeyen cephelerin gerçek deseni, çatı kesitleri, zemin geçişi ve ışık doğrulanmış değildir. [İş GYO için bildirilen 115 m](https://www.perspektifgrup.com/projeler/is-gyo-istanbul-finans-merkezi/) ile bitmiş yapının kot ve iz eşleşmesi doğrulanamadığı için bu değer kullanılmadı. Ömer Tekin’in modeli veya kodu bu depoda yer almıyor.

## Fotoğraflar

Wikimedia Commons görselleri web için küçültülmüştür. Cephelerde kırpma, perspektif ve renk uyarlaması yapılmıştır. Uyarlanmış fotoğraf dokuları ve bunları içeren ekran görüntüleri [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) ile paylaşılır. Batı fotoğrafının kaynağı [CC0](https://creativecommons.org/publicdomain/zero/1.0/).

| Dosya | Eser sahibi ve kaynak | Lisans |
| --- | --- | --- |
| south.jpg | [Hello40339, 10 Kasım 2025](https://commons.wikimedia.org/wiki/File:Istanbul_Finance_Center_skyscraper_area.jpg) | CC BY-SA 4.0 |
| north.jpg | [Ail Subway, 12 Ekim 2024](https://commons.wikimedia.org/wiki/File:Finans_Merkezi.jpg) | CC BY-SA 4.0 |
| west.jpg | [Acode37, 23 Eylül 2023](https://commons.wikimedia.org/wiki/File:IFM_Görsel.jpg) | CC0 |
| ziraat.jpg | [Hello40339, 10 Kasım 2025](https://commons.wikimedia.org/wiki/File:IFC_towers_of_Istanbul.jpg) | CC BY-SA 4.0 |
| vakif26.jpg | [Hello40339, 11 Nisan 2026](https://commons.wikimedia.org/wiki/File:VakıfBank_Headquarters,_Istanbul_Finance_Center.jpg) | CC BY-SA 4.0 |
| vakif.jpg | [Hello40339, 10 Kasım 2025](https://commons.wikimedia.org/wiki/File:Vakıf_Bank_Headquarters_Tower.jpg) | CC BY-SA 4.0 |
| merkez.jpg | [Hello40339, 10 Nisan 2026](https://commons.wikimedia.org/wiki/File:Central_Bank_of_The_Repubilc_of_Turkey_Tower.jpg) | CC BY-SA 4.0 |
| dogu.jpg | [Erişim, 11 Ağustos 2024](https://commons.wikimedia.org/wiki/File:Vakıfbank_genel_müdürlüğü.jpg) | CC BY-SA 4.0 |
| ikiz.jpg | [Ail Subway, 12 Ekim 2024](https://commons.wikimedia.org/wiki/File:TCZB_Kuleleri.jpg) | CC BY-SA 4.0 |
| east.jpg | [Hello40339, 10 Kasım 2025](https://commons.wikimedia.org/wiki/File:IFM_skyline.jpg) | CC BY-SA 4.0 |
| k3.jpg | [Hello40339, 16 Mart 2026](https://commons.wikimedia.org/wiki/File:IFC_K3_Block.jpg) | CC BY-SA 4.0 |
| gold.jpg | [Artemco, 2 Kasım 2020](https://commons.wikimedia.org/wiki/File:Andromeda_Gold.jpg) | CC BY-SA 4.0 |
| palladium.jpg | [Maurice Flesier, 26 Nisan 2021](https://commons.wikimedia.org/wiki/File:Palladium_Tower.jpg) | CC BY-SA 4.0 |
| construction.jpg | [Metuboy, 14 Ekim 2021](https://commons.wikimedia.org/wiki/File:İstanbul_Finance_Center.jpg) | CC BY-SA 4.0 |

## Geliştirme

Node.js 24, Chrome ve WebGL 2 gerekir. Hazır veriler depodadır. Sunucu tarafı uygulama yoktur.

```sh
npm ci
npm run dev
npm run build
npm test
```

Ana dala gönderilen değişiklikler GitHub Actions ile Pages’e çıkar. Three.js sahnesi etkileşim sırasında çizilir. Cephe fotoğrafları modelle birlikte yüklenir. [Verileri yeniden üretme ve doğrulama](docs/validation.md).
