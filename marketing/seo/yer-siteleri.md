# Yer siteleri ve dizinler: kayıt bilgi seti

Yerel aramada Google, işletmenin adının, adresinin ve telefonunun başka sitelerde de **birebir aynı** yazıldığını görmek istiyor. Aşağıdaki bilgiler her yere aynen kopyalanır. Ada "Aliağa" eklenmez, telefon başka biçimde yazılmaz.

3 Aralık 2026'da sitenin kendi kaynağından (`backend/src/lib/site.js`) ve Google İşletme Profili'nden alındı.

## Kopyalanacak bilgiler

| Alan | Değer |
|---|---|
| İşletme adı | Rentwin Araç Kiralama |
| Adres | Atatürk Mah. 356 Sk. No: 16/31, 35800 Aliağa / İzmir |
| Telefon | 0507 350 31 35 (uluslararası: +90 507 350 31 35) |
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
| İşletme adı | Tabeladaki adla aynı olmalı (Google kuralı); tabela "Rentwin Araç Kiralama" ise öyle yazılır |
| Adres | Muradiye Mah. 89 Sk. Tevfik Çiftçi No: 27A, 45140 Yunusemre / Manisa |
| Telefon | 0507 350 31 35 |
| Çalışma saatleri | Her gün 24 saat açık |
| Konum | Henüz kesin değil. Google adresi yaklaşık yerleştiriyor (Muradiye, 23 Nisan Parkı civarı). Kesin iğne Google profili açılınca belli olur; sonra sitedeki ofis bilgisine (`website.offices.manisa`, `backend/src/lib/site.js`) konum ve harita bağlantısı eklenir. |

**Kısa açıklama (160 karaktere kadar):**

```
Manisa Yunusemre'de günlük ve aylık araç kiralama: binek, panelvan ve çift kabin kamyonet. Depozitosuz, 7/24 açık, araç rezervasyona göre hazır.
```

**Manisa için Google İşletme Profili** (en büyük etki; sahibinin işi):
- Ayrı bir profil açılır. Profilde yazan saatlerde dükkânda biri olmalı ve kalıcı bir tabela bulunmalı. Değilse Google profili askıya alabiliyor. 7/24 personel yoksa profile gerçek saatler yazılmalı; o zaman sitedeki saatler de değişir, bana haber verin.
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
| Bing Places | — | |
| Apple Business Connect | — | |
| Yandex Business | — | |
| Bulurum.com | — | |
| İzmir İş Rehberi | — | |
| Foursquare | — | |
| Google İşletme Profili, Manisa | — | |
