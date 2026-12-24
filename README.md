# İFM Atlas · 2.0

[İstanbul Finans Merkezi’ni 3B keşfet](https://eminkolac.github.io/ifm-atlas/) · [Kontrol sonuçları](docs/validation.md)

![Kampüs panoraması](public/preview.jpg)

Bağımsız bir mimari görselleştirme. Panoramada sürükleyin, tekerlek veya iki parmakla yaklaşın. Dört banka grubundan birini seçin veya otomatik turu başlatın. Yön tuşları görünümü değiştirir.

- **Fotoğrafla karşılaştır** düğmesi beş fotoğrafı tahmini çekim açılarından gösterir. Ayırıcıyı kaydırarak modeli fotoğrafla karşılaştırın.
- **Vaziyet planı** düğmesi dik izdüşüme geçer. Bir noktayı seçerek koordinat, yumuşatılmış Copernicus yüzey yüksekliği ve Sentinel-2 bitki indeksi değerini okuyabilirsiniz. Görüntülenen yükseklik binanın yüksekliği veya güncel zemin kotu değildir.
- **Katmanlar** düğmesi kaynakta yükseklik veya kat bilgisi olan yapıları ve yüksekliği tahmin edilmiş yapıları farklı renklerde gösterir. Dekoratif elemanlar ve bazı çatı yüzeyleri malzeme renklerini korur.

![Kampüs planı](docs/plan.jpg)

## Kaynaklar ve sınırlar

Verilere 24 Aralık 2026 tarihinde erişildi. Koordinat başlangıcı 41.001° K, 29.109° D. Yerel ölçekte doğu X, güney Z, yukarı Y. Verilerin tarihleri ve hassasiyetleri farklıdır. Bu çalışma ölçüm, mülkiyet tespiti veya yön bulma amacı taşımaz.

| Katman | Veri ve yöntem |
| --- | --- |
| Bina ve ulaşım | [© OpenStreetMap katkıcıları](https://www.openstreetmap.org/copyright). [map.json](public/map.json) içindeki 2.413 yapı veya yapı parçası, 1.174 yol kesiti ve 120 yeşil alan poligonu [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) kapsamında. Bazı kampüs izlerinin yerine plan kütleleri kullanıldı. Yol genişlikleri sınıfa göre yaklaşık. |
| Çevre | [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) Türkiye 120323223 karosu, 23 Şubat 2026. [CDLA Permissive 2.0](docs/CDLA-Permissive-2.0.txt). OSM yolları ve yapıları ile kesişmeyen 9.753 ek iz. Seçilen Microsoft izlerinde geçerli yükseklik yoktu. OSM kesitinde 152 yükseklik veya kat kaydı var. Diğer çevre yapılarında alan ve konuma göre yakın OSM örneği kullanıldı. Bu örnekler bağımsız ölçüm sayılmaz. |
| Arazi | [Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/) 2021 sürümü N40E029 ve N41E029. 4×4 km, 25 m örnek aralığı, 161×161 hücre. Kaynak yaklaşık 30 m çözünürlüklü yüzey modelidir. Medyan ve Gauss süzgeçleri uygulanmıştır. Merkezde 83,9 m kabul edilen platforma yumuşak geçiş yapılır. Bu kot için [Ömer Tekin’in proje notları](https://github.com/omertekin2002/ifm#campus-builder) esas alındı. Özgün arazinin her noktası bilinmiyor. |
| Yeşil alanlar | [SP Architects](https://spdo.com.tr/project/istanbul-financial-center/) vaziyet planında 13 kontrol noktasıyla yerel dönüşüm. Renk sınıflandırmasından yaklaşık 33.310 m² aday alan çıkarıldı. Bu değer tasarım planına aittir. [Onur Peyzaj](https://www.onurpeyzaj.com/projeler/istanbul-finans-merkezi) uygulama fotoğrafları görsel kontrol için incelendi. Plan ve firma fotoğrafları dağıtılmıyor. |
| Bitki indeksi | [Sentinel-2 L2A](https://registry.opendata.aws/sentinel-2-l2a-cogs/) S2A_35TPF_20250722_0_L2A, 22 Temmuz 2025, B04 ve B08. 10 m çözünürlükte NDVI, 0–1 aralığına kırpılmış. Contains modified Copernicus Sentinel data 2025. |
| Ağaçlar | [Meta ve World Resources Institute, High Resolution Canopy Height Maps, 2024](https://registry.opendata.aws/dataforgood-fb-forests/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). 120323223 karosundan en az 3 m yerel tepe, NDVI ≥ 0,27 ve yol/yapı filtreleriyle 4.225 aday çıkarıldı. Merkezin 300 m çevresinde 10 aday var. Her nokta tek bir ağaca karşılık gelmeyebilir. Türler ve taç çapları ölçülmedi. |

Produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

### Mimari

[İFM ofis ve blok bilgileri](https://ifm.gov.tr/ofisler-blok?propertyType=), [SP Architects yerleşim planı](https://spdo.com.tr/project/istanbul-financial-center/) ve [Skyscraper Center](https://www.skyscrapercenter.com/complex/3354) birlikte kullanıldı. Yüksekliklerin hangi kotlardan ölçüldüğü tüm kaynaklarda aynı açıklıkta verilmediği için modelde tek yerel başlangıç kabul edildi.

| Kuleler | Kullanılan boy | Kontrol |
| --- | --- | --- |
| TCMB | 354 m | OSM 352 m bildiriyor. Modelde kademeli ana taç, dört köşe kulesi ve düşey taş elemanlar var. |
| Ziraat | 219 ve 193 m | [Ziraat Katılım raporu s. 63](https://kap.org.tr/tr/api/file/download/4028328c919f164a0191eb4b37643256#page=63) esas alındı. Skyscraper Center ikinci kuleyi 194 m veriyor. İFM’de belirtilen 40 m avlu, yatay bantlar ve ayrık çatı kanatları işlendi. |
| Halkbank | 208 ve 156 m | Kuzeydoğudaki ikinci kulenin konumu yeniden eşlendi. Taş köşe çerçeveleri, mekanik katlar ve cam kanatlar ayrıldı. |
| VakıfBank | 221 ve 152 m | [Aldağ proje bilgileri](https://www.aldag.com.tr/tr/medya-merkezi/istanbul-finans-merkezi-ifm-vakifbank-kulelerinde-aldag-iklimlendirme-sistemleri-tercih-edildi_) 221,30 ve 151,60 m. Sekiz köşeli yıldız kesiti, daralan gövde ve çapraz cephe işlendi. |

Kampüsün diğer kütlelerinde plan, kat sayıları ve fotoğrafta görülen oranlar kullanıldı. Cephe modülleri, ışık, podyumlar, köprüler, cam yansımaları ve gölgeler yaklaşık. Ömer Tekin’in modeli veya kodu bu depoda yer almıyor. Fotoğraflı kontrol bütün çevre binalarını kapsamıyor.

## Fotoğraflar

Wikimedia Commons’tan alınan 960 piksel genişlikte önizlemeler. Fotoğraflar ayrı dosyalar olarak saklanır. Karşılaştırma sırasında ekranda kısmen gösterilir. [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) ve [CC0](https://creativecommons.org/publicdomain/zero/1.0/) koşulları ilgili görsellere uygulanır.

| Dosya | Eser sahibi ve kaynak | Lisans |
| --- | --- | --- |
| south.jpg ve docs/compare.jpg içindeki fotoğraf | [Hello40339, Istanbul Finance Center skyscraper area, 2025](https://commons.wikimedia.org/wiki/File:Istanbul_Finance_Center_skyscraper_area.jpg) | CC BY-SA 4.0, karşılaştırma görüntüsü aynı lisansla |
| north.jpg | [Ail Subway, Finans Merkezi, 2024](https://commons.wikimedia.org/wiki/File:Finans_Merkezi.jpg) | CC BY-SA 4.0 |
| west.jpg | [Acode37, IFM Görsel, 2023](https://commons.wikimedia.org/wiki/File:IFM_Görsel.jpg) | CC0 |
| ziraat.jpg | [Hello40339, IFC towers of Istanbul, 2025](https://commons.wikimedia.org/wiki/File:IFC_towers_of_Istanbul.jpg) | CC BY-SA 4.0 |
| vakif.jpg | [Hello40339, Vakıf Bank Headquarters Tower, 2025](https://commons.wikimedia.org/wiki/File:Vakıf_Bank_Headquarters_Tower.jpg) | CC BY-SA 4.0 |

## Geliştirme

Node.js 24, Chrome ve WebGL 2 gerekir. Hazır veriler depodadır. Sunucu tarafı uygulama yoktur.

```sh
npm ci
npm run dev
npm run build
npm test
```

Ana dala gönderilen değişiklikler GitHub Actions ile Pages’e çıkar. Three.js sahnesi etkileşim sırasında çizilir. Fotoğraflar karşılaştırma açıldığında yüklenir. [Verileri yeniden üretme ve doğrulama](docs/validation.md).
