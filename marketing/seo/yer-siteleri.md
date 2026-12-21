# Yer siteleri ve dizinler: kayıt bilgi seti

Yerel aramada Google, işletmenin adının, adresinin ve telefonunun başka sitelerde de **birebir aynı** yazıldığını görmek istiyor. Aşağıdaki bilgiler her yere aynen kopyalanır. Ada "Aliağa" eklenmez, telefon başka biçimde yazılmaz.

3 Aralık 2026'da sitenin kendi kaynağından (`backend/src/lib/site.js`) ve Google İşletme Profili'nden alındı.

## Kopyalanacak bilgiler

| Alan | Değer |
|---|---|
| İşletme adı | Rentwin Araç Kiralama |
| Adres | Atatürk Mah. 356 Sk. No: 16/31, 35800 Aliağa / İzmir |
| Telefon | 0507 350 31 35 (uluslararası: +90 507 350 31 35). Birincil numara budur. |
| İkinci telefon | 0552 961 50 50 (+90 552 961 50 50), 14 Aralık 2026. Arama ve WhatsApp. Formda "ek telefon" alanı varsa oraya yazılır, birincil numara değiştirilmez. |
| E-posta | info@rentwin.com.tr |
| Web sitesi | https://rentwin.com.tr |
| Çalışma saatleri | Her gün 24 saat açık |
| Ana kategori | Araç kiralama (İngilizce sitelerde: Car rental agency) |
| Ek kategoriler | Minibüs kiralama, Kamyonet / kamyon kiralama |
| Konum | 38.7928859, 26.9683881 |
| Google Haritalar | https://maps.google.com/?cid=3109543909970773042 |
| Instagram | https://www.instagram.com/rentwin_tr/ |
| Facebook | https://www.facebook.com/rentwin.aliaga |
| YouTube | https://www.youtube.com/@rentwin_tr |

**Kısa açıklama (160 karaktere kadar):**

```
Aliağa'da günlük ve aylık araç kiralama: binek, panelvan ve çift kabin kamyonet. Depozitosuz, 7/24 açık ofis, İzmir Havalimanı teslimi.
```

**Uzun açıklama** (Google profilindeki onaylı metin):

```
Rentwin, Aliağa'da günlük ve aylık araç kiralama hizmeti veren yerel bir işletmedir. Filomuzda binek araçların yanı sıra Fiorino, Doblo ve Ducato gibi panelvanlar ile Transit Çift Kabin kamyonet bulunur. Depozitosuz kiralama, İzmir Adnan Menderes Havalimanı'nda araç teslimi ve karşılama, şirketlere fatura ve aynı modelden birden fazla araçla toplu kiralama sunuyoruz. Atatürk Mahallesi'ndeki ofisimiz haftanın 7 günü açık; araçları ve fiyatları web sitemizden inceleyip online rezervasyon yapabilirsiniz.
```

**Görseller (depoda):**
- Logo: `marketing/google/gorseller/logo-rentwin-1080.png`
- Kapak: `marketing/google/gorseller/kapak-skoda-octavia-cami-1200x675.jpg`
- Araç fotoğrafları (plakalar bulanık): `marketing/google/gorseller/gercek-2026-12-03/`

## Manisa ofisi (6 Aralık 2026'dan beri)

Sahibinin verdiği bilgiler. Telefon, e-posta, web sitesi ve çalışma saatleri Aliağa ile aynı. Manisa ofisini MOVİLO işletiyor; araçlar çoğunlukla rezervasyona göre Aliağa'dan getiriliyor. Sitedeki sayfa: https://rentwin.com.tr/lokasyonlar/manisa

| Alan | Değer |
|---|---|
| İşletme adı | Rentwin Araç Kiralama (Aliağa ile aynı ad; Google kuralı gereği tabelada da bu ad yazmalı, "Manisa" eklenmez) |
| Adres | Muradiye Mah. 89 Sk. Tevfik Çiftçi No: 27A, 45140 Yunusemre / Manisa |
| Telefon | 0507 350 31 35 |
| Çalışma saatleri | Her gün 24 saat açık |
| Konum | Henüz kesin değil. Google adresi yaklaşık yerleştiriyor (Muradiye, 23 Nisan Parkı civarı). Kesin iğne Google profili açılınca belli olur; sonra sitedeki ofis bilgisine (`website.offices.manisa`, `backend/src/lib/site.js`) konum ve harita bağlantısı eklenir. |

**Kısa açıklama (160 karaktere kadar):**

```
Manisa Yunusemre'de günlük ve aylık araç kiralama: binek, panelvan ve çift kabin kamyonet. Depozitosuz, 7/24 açık, araç rezervasyona göre hazır.
```

**Manisa için Google İşletme Profili** (en büyük etki):

7 Aralık 2026'da sahibinin isteğiyle ("Haritalarda ayrı bir şube olarak yine rentwin adı altında gösteririz") aynı Google hesabında ikinci profil açıldı. Doğrulanana kadar herkese görünmüyor.

| Alan | Girilen |
|---|---|
| Ad | Rentwin Araç Kiralama (yeni işletme olarak; Google'ın önerdiği Rentwin Aliağa ve Garenta Manisa Şehir kayıtları için "Bunların hiçbiri" seçildi) |
| Kategori | Araba Kiralama Şirketi |
| Adres | Muradiye Mah. 89 Sk. No: 27A, Tevfik Çiftçi, 45140 Yunusemre/Manisa |
| Hizmet bölgesi | Yok (müşteri dükkândan teslim alıyor; eve/ofise teslimat seçilmedi) |
| Telefon | 0507 350 31 35 |
| Web sitesi | https://rentwin.com.tr/lokasyonlar/manisa |
| Saatler | Her gün 24 saat açık |
| Boş bırakılanlar | Vitrin fotoğrafı, işletme fotoğrafları, ek kategoriler, sosyal profiller. Google Ads kredisi ve Workspace denemesi reddedildi. |
| Doğrulama | Yalnızca video seçeneği var; "Daha sonra doğrula" ile geçildi. Doğrulama bağlantısı: business.google.com/verify/l/08184779363015792789 |

Doğrulama videosu (sahibi, dükkânda, telefondan tek çekim, kesintisiz):
1. Dışarıdan başla: sokak tabelası veya bina numarası (89 Sk. No 27A) ve çevredeki bir işaret, sonra dükkânın önü ve **"Rentwin Araç Kiralama" tabelası**.
2. Kapıyı anahtarla aç, içeri gir.
3. İçeride işletmeye ait olduğunu gösteren şeyler: masa, Rentwin kontratları veya ruhsat/vergi levhası, araç anahtarları; mümkünse kapıda bir Rentwin aracı.
4. Telefonda Google Haritalar veya İşletme Profili uygulamasından "Doğrula" → "Video kaydet" ile çekilir. Kişisel bilgi (TCKN, müşteri adı) kadraja girmesin.

Tabela yoksa doğrulama büyük ihtimalle reddedilir; Google kalıcı tabela istiyor. Doğrulama birkaç gün sürebilir.

Profil açıklaması (sahibinin onayıyla 13 Aralık 2026'da profile eklendi; Google açıklamada fiyat ve bağlantı istemiyor):

```
Rentwin Araç Kiralama'nın Manisa ofisi, Yunusemre Muradiye Mahallesi'nde günlük ve aylık araç kiralama hizmeti verir. Filomuzda Fiat Egea, Renault Clio ve Skoda Octavia gibi binek araçların yanı sıra Fiorino, Doblo ve Ducato panelvanlar, Transit Çift Kabin ve Isuzu kamyonet bulunur. Depozitosuz kiralama, şirketlere fatura ve Manisa OSB'deki işler için aylık kiralama sunuyoruz. Araçlar çoğunlukla rezervasyona göre ofise getirildiği için önceden rezervasyon öneririz; araçları ve fiyatları web sitemizden inceleyip online rezervasyon yapabilirsiniz.
```

Kurallar:
- Ayrı profil. Profilde yazan saatlerde dükkânda biri olmalı ve kalıcı bir tabela bulunmalı. Değilse Google profili askıya alabiliyor. 7/24 personel yoksa profile gerçek saatler yazılmalı; o zaman sitedeki saatler de değişir, bana haber verin.
- Doğrulama genelde video ile yapılıyor: tabela, dükkânın içi ve işletmenin size ait olduğunu gösteren bir şey (anahtarla açılan kapı, kasa, belge).
- Aliağa profilindeki gönderiler Manisa profiline kopyalanmaz; her profil kendi fotoğrafını ve gönderisini kullanır.
- Profil açılınca web sitesi alanına `https://rentwin.com.tr/lokasyonlar/manisa` yazılır (ana sayfa değil).

## Kaydolunacak yerler (öncelik sırasıyla)

Hesapları sahibi açar ve şifreleri kendisi girer. Giriş yapıldıktan sonra formları ben doldurabilirim; her gönderimden önce onay alırım.

| # | Yer | Neden | Nasıl |
|---|---|---|---|
| 1 | **Bing Places** (bingplaces.com) | Bing, Copilot ve ChatGPT'nin arama sonuçları Bing verisini kullanıyor | Microsoft ya da Google hesabıyla giriş → "Google İşletme Profili'nden içe aktar"; bilgiler otomatik gelir |
| 2 | **Apple Business Connect** (businessconnect.apple.com) | iPhone'daki Apple Haritalar | Apple kimliğiyle giriş → konumu talep et; telefonla ya da belgeyle doğrulama |
| 3 | **Yandex Business** (yandex.com.tr/sprav) | Türkiye'de Yandex Haritalar kullanılıyor; Google "Yer siteleri"nde Yandex'i gösteriyor | Yandex hesabıyla giriş → işletme ekle |
| 4 | **Bulurum.com** | Google "Yer siteleri" kutusunda çıkıyor | Firma ekle formu |
| 5 | **İzmir İş Rehberi** | Google "Yer siteleri" kutusunda çıkıyor | Firma ekle formu |
| 6 | **Foursquare** (foursquare.com/business) | Birçok uygulamaya konum verisi sağlıyor | Konumu ekle ya da sahiplen |

**Yanlış bilgiyle kayıtlı olanlar (düzeltilmeli):**
- `rentacarss.com`: Rentwin kaydında Şair Turizm'in numarası (0544 150 30 30) görünüyor.
- `hizmetx.com.tr`: eski adres (Kültür 260 Sk. No 3E).

**Rezervasyon platformları** (hem bağlantı hem rezervasyon getirir; aynı yazılım bağlantısıyla):
- obilet: 3 Aralık'ta başvuru e-postası gönderildi (`marketing/obilet/README.md`).
- Yolcu360, Renticar, Enuygun, Turna: obilet bağlantısı yazılınca aynı altyapıyla eklenebilir.

## Kayıt takibi

| Yer | Durum | Tarih |
|---|---|---|
| Google İşletme Profili | Var, doğrulanmış | — |
| Facebook, Instagram, YouTube | Var | Kasım 2026 |
| Bing Places | **Doğrulandı, yayın bekliyor** (Bing: 7–12 gün). Google İşletme Profili'nden içe aktarıldı, haftada bir otomatik eşitleniyor. Ad, adres, telefon, site, kategori (Araç kiralama acentesi, Kamyon kiralama), 7/24, açıklama, 13 fotoğraf ve sosyal profiller Google'dan geldi; e-posta boş. Bing hesabı sahibinin "Ali Koçan" hesabı. İçe aktarma hesaptaki **üç** profili de aldı: Kaya Temizlik Vidanjör ve WebWheel de yayın bekliyor; sahibi 9 Aralık'ta "kalsınlar" dedi. **21 Aralık:** Bing Haritalar'da "Rentwin" aramasında henüz çıkmıyor; panel durumuna bakmak için sahibinin Bing Places'e Google hesabıyla girmesi gerekiyor (açılır pencere otomasyonla açılmadı). | 9 Aralık 2026 |
| Apple Business Connect | Adı artık **Apple İşletme** (business.apple.com). 21 Aralık: sahibinin onayıyla kayıt başlatıldı. 1. adım dolduruldu: kuruluş adı "Rentwin Araç Kiralama" (sahibinin kararı), e-posta info@rentwin.com.tr, site, Türkiye, Atatürk Mah. 356 Sk. No: 16/31, 35800, Aliağa, İzmir; Apple tanıtım e-postaları kapalı. 2. adım ("Yönetilen Apple Hesabı oluşturun": ad, şifre, telefon doğrulaması) otomasyonla açılmadı, sürekli yükleniyor; **sahibi kendi tarayıcısında tamamlayacak**. Sonra Harita → konum ekle formunu ben doldururum. | 21 Aralık 2026 |
| Yandex Haritalar | Sahiplenilmemiş eski kayıt (Kültür Mah. 260 Sok. 3D, "Leasing hizmetleri", saat yok). Hesapsız düzeltme gönderildi: doğru adres, Oto kiralama, her gün 24 saat, Instagram. Yandex inceliyor. Kaydı sahiplenmek için Yandex hesabı gerekir: yandex.com.tr/rehber/search?permalink=174764375389 | 8 Aralık 2026 |
| Yandex Haritalar (21 Aralık kontrolü) | **Düzeltme yayında:** "Rentwin Araç Kiralama", Oto kiralama, Atatürk Mah. 356 Sok. 16, +90 507 350 31 35, rentwin.com.tr, 24 saat açık, 4,3 (3 puan). Hâlâ sahiplenilmemiş. Sahibi yeni Yandex hesabı açacak (21 Aralık kararı), sonra "Bu kurumun sahibi misiniz?" ile sahiplenilir. | 21 Aralık 2026 |
| com.com.tr | Ücretsiz "Standart" kayıt. 9 Aralık'ta sahibinin Google hesabıyla giriş yapıldı ve form dolduruldu: Araç Kiralama, İzmir/Aliağa, pin 38.79287/26.96838, saatler her gün 00:00–23:59 (Google ile aynı), açıklama Google'daki metin. **Gönderilmedi:** iki doğrulama fotoğrafı gerekiyor. Biri ofisin önünde "Rentwin Araç Kiralama" yazılı kâğıtla çekilecek, diğeri tabelanın fotoğrafı. Sahibi ofise geçince ilgilenecek. Form taslak kaydetmiyor, yeniden doldurmak gerekebilir: com.com.tr/isletme/ekle | 9 Aralık 2026 |
| Bulurum.com | — | |
| İzmir İş Rehberi | — | |
| Foursquare | — | |
| Google İşletme Profili, Manisa | Açıldı; video doğrulaması bekliyor (sahibi, dükkânda) | 7 Aralık 2026 |
