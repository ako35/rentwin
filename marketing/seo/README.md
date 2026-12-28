# Google sıralaması: teşhis ve plan

Rentwin'in "Aliağa araç kiralama" ve benzeri aramalardaki yeri sık sık değişiyor; bazen ilk sayfada, bazen geride. Bu dosya 15 Kasım 2026'daki ölçümü, nedenleri ve yapılacakları tutar.

## 1. Bugünkü durum (15 Kasım 2026)

**Search Console, son 3 ay (12 Eylül – 13 Kasım):** 62 tıklama, 345 gösterim, ortalama konum 12,5.

| Sorgu | Tıklama | Gösterim | Ort. konum |
|---|---|---|---|
| rentwin | 27 | 46 | 1,4 |
| aliağa araç kiralama | 7 | 43 | 6,9 |
| aliaga rent a car | 0 | 5 | 8,4 |
| aliağa rent a car | 0 | 4 | 45,5 |
| aliağa araç kiralama fiyatları | 0 | 3 | 20,3 |
| izmir havalimanı araç kiralama | 0 | 6 | 80,8 |

"Aliağa" geçen aramalarda günlük konum 7 ile 60 arasında gidip geliyor ve günde ancak birkaç gösterim var. Hacim bu kadar düşükken birkaç arama bile ortalamayı oynatıyor; dalgalanmanın bir kısmı bundan.

**Canlı Google sonuçları (15 Kasım, Aliağa'dan):**

- "aliağa araç kiralama" ve "aliağa rent a car" aramalarında rentwin.com.tr ilk 20 organik sonuçta yok. Üstte sahibinden, enuygun, turna, yolcu360 gibi platformlar ve aliagarentacar.com, aliagaarackiralama.com gibi adında "Aliağa" geçen yerel siteler var.
- Haritalar'da "aliağa araç kiralama": Rentwin reklamsız sonuçlarda **8. sırada**. İlk üç: Aliağa Ensar Rent A Car (34 yorum, 4,6), Aliağa Acar Araç Kiralama (8 yorum, 5,0), Aliağa Gümüş Araç Kiralama (9 yorum, 5,0). Rentwin: 7 yorum, 5,0.
- Arama sayfasında Haritalar kutusu (ilk 3 işletme) organik sonuçların üstünde çıkıyor; tıklamaların çoğu orada.

**Sitenin kendisi:**

- Teknik altyapı tamam: sayfa başlıkları, açıklamalar, yapısal veri, site haritası, botlar için hazır sayfalar. Ana sayfa başlığı "Aliağa Araç Kiralama | Rentwin", tek H1 "Aliağa Araç Kiralama".
- Dizinde 31 sayfa var, 65 sayfa dizin dışında. Dizin dışı olanların çoğu aynı modelin farklı araçlarına ait, birbirinin aynısı olan araç sayfaları ve `/en` kopyaları; bunlar zaten başka bir sayfaya yönlendirilmiş durumda, ciddi bir sorun değil.
- **Dış bağlantı: 6 adet, yalnızca 2 siteden** (kolaybull.com, yandex.com). Asıl zayıflık bu: Google'ın gözünde sitenin güvenilirliği henüz çok düşük.

## 2. Neden geride kalıyoruz

1. **Bilinirlik (otorite) zayıf.** Rakiplerin ve platformların yıllardır biriken bağlantıları var; Rentwin'e 2 site bağlantı veriyor. Site de yeni.
2. **Haritalar'da öne çıkma sinyalleri az.** Yorum sayısı (7), fotoğraf (1 dış cephe), gönderi ve dizin kayıtları (Yandex, Apple, Bing vb.) rakiplere göre az. Kategoriler, hizmetler ve açıklama 13 Kasım'da düzeltildi; etkisi birkaç haftada görülür.
3. **"Fiyat" aramalarına cevap veren bir sayfa yok.** "aliağa araç kiralama fiyatları" aramasında rakibin `/fiyat-listesi` sayfası çıkıyor; bizim böyle bir sayfamız yok (konum 20).
4. **Arama hacmi çok düşük.** Bu yüzden konum her gün oynuyor; tek başına bir sorun değil, ama ilerlemeyi haftalık ve aylık ortalamayla izlemek gerekiyor.

## 3. Plan

Sıralama etkiye göre. **Sahibi** sütunu işin kimde olduğunu gösterir.

| # | İş | Etki | Sahibi | Durum |
|---|---|---|---|---|
| 1 | **Düzenli yorum toplamak:** her teslimden sonra müşteriye yorum bağlantısını göndermek. Admin panelinde kontrat kapanınca WhatsApp'tan hazır "yorum rica" mesajı açan bir düğme. | Çok yüksek (Haritalar) | Kod: Claude · Gönderme: işletme | Düğme yayında (15 Kas): tamamlanan kontratta "Google Yorumu İste"; her teslimden sonra kullanılmalı |
| 2 | **Google profiline gerçek fotoğraflar:** ofis, tabela, araçlar, teslim anı (en az 10). | Yüksek (Haritalar) | İşletme | Bekliyor |
| 3 | **Haftalık Google gönderisi** (her gönderi onayla). | Orta | Claude | 1. gönderi 12 Kasım'da, 2. (Skoda Octavia) 21 Kasım'da |
| 4 | **Dizin kayıtları:** Bing Places (Google profilinden içe aktarılabilir), Apple Business Connect, Yandex Business, Foursquare ve yerel rehberler. Adres, telefon ve site her yerde birebir aynı yazılmalı. | Yüksek (Haritalar + otorite) | Hesaplar: işletme · Doldurma: Claude | Önerildi |
| 5 | **Fiyat listesi sayfası** (`/arac-kiralama-fiyatlari`): model bazında günlük ve aylık fiyat (aralık) tablosu. "aliağa araç kiralama fiyatları" aramasını hedefler. Fiyatlar admin panelindeki araç kayıtlarından otomatik gelir. | Orta-yüksek | Kod: Claude · Fiyat onayı: işletme | Yayında (16 Kas, ca1e92f), sahibi onayladı |
| 5b | **Havalimanı sayfası** (`/lokasyonlar/izmir-havalimani`): ayrı yeni sayfa yerine mevcut sayfa güçlendirildi (iki sayfa aynı aramada yarışmasın diye). Yeni başlık "İzmir Havalimanı Araç Kiralama", yeni metin, 6 soruluk SSS, fiyat sayfasına bağlantı. | Orta (rekabet çok yüksek) | Claude | Yayında (16 Kas, ca1e92f) |
| 6 | **Bağlantı kazanmak:** yolcu360 / enuygun gibi platformlara tedarikçi olarak katılmak (hem bağlantı hem rezervasyon), yerel haber sitelerinde tanıtım haberi (DM'ler atıldı, bkz. `marketing/facebook/README.md` §7), ALOSBİ ve Aliağa Ticaret Odası üye rehberleri. | Yüksek (organik) | İşletme + Claude | Kısmen başladı |
| 7 | **Blog yazıları:** "Aliağa rent a car" (konum 45) ve uzun kuyruk aramalar için ayda 2 yazı. | Orta | Claude (taslak) · İşletme (onay) | Önerildi |
| 8 | **Model sayfaları:** her araç için ayrı, birbirinin aynısı sayfalar yerine her model için tek, zengin bir sayfa. | Düşük-orta | Claude | Sonra |

## Search Console uyarıları (15 Kasım 2026)

"Kopya, Google kullanıcıdan farklı bir standart sayfa seçti" (26) ve "Tarandı - şu anda dizine eklenmiş değil" (3) doğrulamaları başarısız oldu. URL denetimi: İngilizce araç sayfaları o kadar kalıptı ki Google farklı modelleri bile kopya saydı (İngilizce Doblo → Isuzu). Düzeltme (aa1651b): `/en/vehicles/:id` artık `noindex, follow`, araç sayfalarında TR/EN hreflang yok, site haritası yalnız Türkçe araç sayfalarını listeliyor (59 → 46 adres). Canlıda doğrulandı, site haritası yeniden gönderildi.

Aynı modelin birden fazla aracına ait sayfaların "Kopya" ya da "Alternatif sayfa" grubunda kalması beklenen durum. Doğrulama erken başlatılmadı; **1 Aralık 2026 10:00'da zamanlanmış görev** (`rentwin-gsc-indexing-followup`) raporlara bakacak, yalnızca güvenliyse doğrulamayı başlatacak ve ölçümleri aşağıya yazacak.

## 16 Kasım 2026 ölçümü

Sahibi "yine aşağı düştük" dedi. Search Console, son 28 gün: "aliağa araç kiralama" 22 gösterim, 7 tıklama, ortalama konum 11,4. "aliağa" geçen aramalarda günlük konum 9–14 Kasım arasında 10,8 → 59,6 → 52,2 → 19 → 32,5 → 2 oldu; günde 1–17 gösterim var. Düşüş kalıcı değil, düşük hacimden gelen dalgalanma. Havalimanı aramalarının hepsi `/lokasyonlar/izmir-havalimani` sayfasına düşüyordu (15 gösterim, konum 82,5); "fiyat" aramaları ana sayfaya (konum 2,5) ve `/vehicles` sayfasına (konum 56).

Yayından sonra (16 Kasım) URL denetimi: `/arac-kiralama-fiyatlari` "URL Google'da yok" (yeni sayfa). `/lokasyonlar/izmir-havalimani` **dizinde değildi**: Google onu `/lokasyonlar/bursa` sayfasının kopyası saymış (son tarama 15 Kasım, yani yeni metinden önce). İkisi için de sahibinin onayıyla "Dizine eklenmesini iste" gönderildi. Sonuç 1 Aralık'taki zamanlanmış görevde (`rentwin-gsc-indexing-followup`) kontrol edilecek.

## 19–20 Kasım 2026: asıl teknik sorun bulundu

Sahibi, "aliağa araç kiralama" aramasında Dinç Oto Kiralama'nın Instagram sayfasının bizim sitemizin üstünde çıktığını gösterdi. Search Console, son 28 gün (20 Eki – 16 Kas): "aliağa araç kiralama" 38 gösterim, 7 tıklama, ortalama konum 10,5; "aliağa rent a car" konum 40,4.

**Bulgu 1: Google lokasyon sayfalarını boş görüyordu.** `robots.txt` dosyası `/api/` yolunu tamamen kapatıyordu. Sayfalar içeriklerini (lokasyon, araç, blog, kampanya, görsel) bu yoldan çekiyor ve uygulama açılırken bot için hazırlanan HTML'i silip yerine çektiği veriyi koyuyor. Google sayfayı JavaScript ile açtığında veriye ulaşamıyor, her lokasyon sayfası "Lokasyon bilgileri şu anda yüklenemedi" ekranına dönüşüyordu. Search Console canlı testinin ekran görüntüsü (19 Kasım) tam olarak bunu gösterdi. `/lokasyonlar/aliaga` ve `/lokasyonlar/izmir-havalimani` sayfalarının `/lokasyonlar/bursa` sayfasının kopyası sayılmasının nedeni buydu (metin değişiklikleri bu yüzden işe yaramadı). Araç ve blog sayfalarındaki "Kopya" uyarılarının bir kısmı da büyük ihtimalle aynı nedenden.

**Bulgu 2: `www.rentwin.com.tr` yönlendirilmiyordu.** Site www'lu adreste de 200 ile açılıyordu; Google bazı sayfaları (örneğin `/uzun-donem-arac-kiralama`) www'lu adresle dizine almıştı.

**Düzeltme (20 Kasım, 93158e1, sahibinin onayıyla yayında):** `robots.txt` herkese açık, salt okunur veri yollarına izin veriyor (`/api/locations`, `/api/branches`, `/api/campaigns`, `/api/blog`, `/api/reviews`, `/api/car/visitors/`, `/api/files/display/`); yönetim yolları (`/api/*/admin/`) ve geri kalan `/api/` kapalı. `vercel.json`: `www.rentwin.com.tr` → `https://rentwin.com.tr` (308).

**Bulgu 3: Şair Turizm'in ayrı Google profili.** "Şair Turizm Oto Kiralama" profili: 4,9 puan, 36 yorum, kategori "Araba Kiralama Şirketi", adres İzpek ofis, 356. Sk. Kat 2 No 17 (artı kodu QXV9+62; Rentwin QXV9+59), telefon 0544 150 30 30, çalışma saati girilmemiş. Aynı binada, aynı kategoride iki profil var; Google bu durumda genelde birini yerel sonuçlarda gizler, iki profil birbirinin önünü keser. sairturizm.com da "aliağa araç kiralama" aramasında çıkıyor ama rentwin.com.tr'ye bağlantı vermiyor. rentacarss.com'daki Rentwin kaydında görünen 0544 150 30 30 numarası da Şair Turizm'in numarası. **Karar sahibinde:** (a) Şair Turizm'in ana kategorisini transfer/turizm yönüne çekmek (sitesinde VIP transfer hizmeti var), (b) sairturizm.com'dan rentwin.com.tr'ye bağlantı vermek.

**Dinç'in Instagram'ı neden üstte:** Instagram'ın alan adı çok güçlü; profil adında "Oto Kiralama", açıklamasında "Aliağa/İZMİR" geçiyor, 700+ takipçisi var. Bizim sitemiz yeni, dış bağlantısı az ve ana lokasyon sayfası yukarıdaki hata yüzünden dizinde değildi.

## 22 Kasım 2026: "yine aşağıdayız" ölçümü ve kalıcı plan

Sahibi: "Hem Haritalar'da hem aramada aşağıdayız; bazen yukarı çıkıp bazen düşüyoruz, kalıcı olarak üstte durmamız lazım."

**Search Console ("aliağa" geçen bütün aramalar, günlük):** 16–21 Kasım arasında günde 6–21 gösterim. Bu, önceki haftaların 3-4 katı. Konum 17–20 Kasım'da 4,0 → 2,8 → 1,8 → 2,0, 21 Kasım'da 11,0. Son 28 günde "aliağa araç kiralama" 74 gösterim, 7 tıklama, konum 7,0. Önemli sayfaların 10'u da dizinde (`/`, `/lokasyonlar/aliaga`, `/lokasyonlar/izmir-havalimani` dahil); 20 Kasım'daki robots düzeltmesi tuttu.

**Canlı Google (sahibinin Chrome'u, "Aliağa, Samurlu"):**

- Arama sayfası: Haritalar kutusunda Ensar (34 yorum, 24 saat), Acar (8), Gümüş (9, 24 saat). "Yerler" listesinin ilk 10'unda Rentwin yok; organik sonuçların ilk 30'unda da yok.
- Google Haritalar: 2 reklamdan sonra Rentwin **6.** (Ensar, Acar, Gümüş, Bulut, Baran, Rentwin). Profil: 9 yorum, 5,0. Pazar günü 17:00'de kapanıyor; Ensar ve Gümüş 24 saat açık.

Search Console'da konum 2 görünürken canlı aramada sitenin olmaması çelişki değil. O günlerde Haritalar kutusunda çıkıyorduk; kutudaki sıra yer değiştirince gösterim de konum da düşüyor. Dalgalanmanın büyük kısmı Haritalar kutusundan geliyor.

**Dalgalanmanın nedenleri:**

1. **Yorum sayısı az, gelişi düzensiz.** Rentwin 9, Ensar 34, Dinç 36, Şair Turizm 38. Admin → "Google Yorumu İste" listesinde aracı teslim etmiş 67 müşterinin **yalnızca 3'üne** istek gönderilmiş; 64'üne hiç gönderilmemiş.
2. **Aynı binada aynı kategoride iki profil (Şair Turizm).** Google aynı adresteki benzer işletmelerden birini yerel sonuçlarda sık sık gizler; hangisini gizlediği aramadan aramaya değişir. Bu, "bazen var bazen yok" durumunun klasik nedeni. Karar hâlâ sahibinde (Bulgu 3, 19–20 Kasım).
3. **Çalışan yorumu riski.** Ekip bölümünde Operasyon Direktörü olarak görünen Emre Can Çetin'in 17 Kasım tarihli 5 yıldızlı yorumu var. Google çalışan yorumlarını kaldırıyor (Rumeysa Koçan'ın yorumu da böyle gitti) ve tekrar eden durumlarda profili filtreleyebiliyor. Yorumu kendisinin silmesi daha güvenli.
4. **Ana sayfa ile `/vehicles` aynı aramada yarışıyordu.** "aliağa araç kiralama" için Google bazen `/` (66 gösterim, konum 3,0), bazen `/vehicles` (39 gösterim, konum 8,9) sayfasını seçiyordu. İkisinin başlığı ve açıklaması neredeyse aynıydı.
5. **Ana sayfa içerik olarak zayıftı.** Botlara giden HTML'de yalnızca hero vardı (~60 kelime). Tarayıcıdaki hâlinde de "En İyi Tekliflerimiz" bölümü hazır şablondan kalmaydı ve filoda olmayan SUV, off-road, lüks sedan, elektrikli ve spor araç anlatıyordu.

**Sitede yapılanlar (22 Kasım, yayın bekliyor):**

- Ana sayfaya "Aliağa'da Araç Kiralama" bölümü: ofis, sanayi bölgesi (STAR, Petkim, ALOSBİ, Nemrut limanları), havalimanı teslimi, yakın ilçeler, kiralama şartları ve Aliağa ofisi, fiyat listesi, aylık kiralama, ticari araç ve havalimanı sayfalarına açıklayıcı bağlantılar.
- "En İyi Tekliflerimiz" gerçek hizmetlerle yeniden yazıldı (günlük binek, aylık, panelvan, çift kabin, havalimanı, şirketlere faturalı). "Ne Yapıyoruz"daki "Premium Otomobil Kiralama" yerine "Minibüs ve Yolcu Vanı Kiralama". Popüler araçlar ve araç listesi metinlerinden SUV ve lüks sedan çıkarıldı.
- `/vehicles` başlığı "Kiralık Araçlar: Binek, Panelvan ve Kamyonet | Rentwin" oldu; "Aliağa araç kiralama" artık yalnızca ana sayfanın hedefi.
- Botlara giden ana sayfa HTML'i artık hero'nun altında bütün bölümleri (Aliağa bölümü dahil) içeriyor.
- Yapısal veride (AutoRental) `areaServed` listesinin başına Aliağa (City) eklendi.

**Kalıcı üst sıra için yapılacaklar (sıra etkiye göre):**

| # | İş | Kim | Not |
|---|---|---|---|
| 1 | 64 müşteriye yorum isteği: günde 8–10 kişi, 1 hafta içinde bitecek şekilde. Sonra her teslimde aynı gün. | İşletme | Hepsi bir günde gönderilmez; ani yorum yığılması Google'ın filtresine takılabilir. Hedef: Aralık sonunda 30+ yorum. |
| 2 | Şair Turizm profili kararı: ana kategoriyi transfer/turizm yapmak ya da profilleri ayrıştırmak; sairturizm.com'dan rentwin.com.tr'ye bağlantı. | Karar: işletme | **22 Kasım: sahibi Şair'e dokunulmamasını istedi;** Şair çıktığında müşteri yine aynı işletmeye geliyor. Odak yorum toplamak (madde 1). |
| 3 | Emre Can Çetin'in yorumunu kendisinin silmesi. Aile, çalışan ve tanıdıktan yorum istenmez. | İşletme | |
| 4 | Gerçek fotoğraflar: tabela, ofis, araçlar, teslim anı (10+), sonra her ay birkaç yeni. | İşletme çeker · Claude yükler | Hâlâ bekliyor. |
| 5 | Çalışma saatleri: telefon ve WhatsApp'tan gerçekten hizmet veriliyorsa saatler uzatılır (özellikle Pazar). Gerçek olmayan saat yazılmaz. | Karar: işletme | "Şu an açık" olanlar öne çıkıyor. **22 Kas: sahibinin isteğiyle Google profili her gün 24 saat açık yapıldı** (Google incelemesinde). |
| 6 | Haftalık Google gönderisi. | Claude (onayla) | |
| 7 | Dizin kayıtları ve hatalı kayıtların düzeltilmesi: Bulurum.com ve İzmir İş Rehberi (ikisi de bu aramada ilk sayfada), Yandex, Bing Places, Apple Business Connect; rentacarss.com'daki yanlış telefon. | Hesaplar: işletme · Doldurma: Claude | Ad, adres, telefon her yerde birebir aynı. |
| 8 | Ayda 2 blog yazısı (ör. "Aliağa'da aylık araç kiralama rehberi", "Petkim/STAR projeleri için araç"). | Claude taslak · İşletme onay | 22 Kas: 3 yazı sahibinin onayıyla yayında (gezi rotaları, ticari araç seçimi, proje ekipleri için araç planlama). Taslaklar ve konu seçimi: `marketing/blog/taslaklar-kasim-2026.md`. Dizine ekleme isteği 23 Kasım görevinde. |

### 22 Kasım akşam ölçümü (Pazar ~22:00, sahibinin Chrome'u)

Google Haritalar, reklamlar hariç sıra:

| Arama | Rentwin | Önündekiler |
|---|---|---|
| aliağa araç kiralama | **6.** | Ensar (34 yorum, 24 saat), Gümüş (9, 24 saat), Dinç (36), Acar (8), Şair (38) |
| araç kiralama (ofis çevresi) | **7.** | Ensar, Baran (1, 24 saat), Dinç, Gümüş (24 saat), Cemak (9), Acar |
| aliağa rent a car | ilk 8'de yok | Adında "Aliağa" ya da "Rent a Car" geçenler ve 24 saat açıklar |

Profil 10 yorum, 5,0; cevapsız yorum yok. Cemal Eyüboğlu'nun 2 hafta önceki yorumu (o zaman cevaplanmış) sayıya yeni eklendi. Google'ın "profilinizi tamamlayın" listesinde kalan tek madde **vitrin fotoğrafı** (ofisin dışarıdan görünüşü). Yorum isteği hâlâ 68 müşteriden yalnızca 3'üne gitmiş.

Bu ölçümden çıkanlar:

- **Gece saatinde 24 saat açık olanlar öne geçiyor.** Ensar, Gümüş ve Baran Rentwin'in önünde. Saat uzatma ancak telefon ya da WhatsApp'tan gerçekten hizmet veriliyorsa yapılabilir.
- **Adında "Aliağa" ve "Rent a Car" geçen rakipler kelime avantajı alıyor.** Bu bizim için yasak; ada kelime eklemek profilin askıya alınmasına yol açar.
- **Kalan en büyük fark yorum sayısı.** Ensar 34, Dinç 36, Şair 38; Rentwin 10.
- **Hatalı rehber kaydı:** "rentwin aliaga" aramasında rentacarss.com, Rentwin adının yanında Şair'in telefonunu (0544 150 30 30) gösteriyor. Kayıt düzeltilmeli.
- **Listedeki iki satır:** Şair Turizm şirketi ve Emre Can Çetin de yorum isteği listesinde. İkisine istek gönderilmemeli.

## 25 Kasım 2026: 28 günde 40 tıklama, tıklama oranı çalışması

Search Console bildirimi: 22 Kasım itibarıyla son 28 günde Google Arama'dan **40 tıklama** (15 Kasım'daki 3 aylık toplam 62'ydi). Sahibi: "daha yukarı taşıyalım." Chrome eklentisi bağlı olmadığı için o gün sorgu verisine bakılamadı; veriye bağlı olmayan iyileştirmeler yapıldı (80da650, yayında, canlıda doğrulandı):

- **Araç sayfaları (14 adet):** başlık "FIAT EGEA Kiralama | Rentwin" yerine "Fiat Egea Kiralama Aliağa | 2.500 TL+KDV/gün – Rentwin". Model adı düzgün yazılıyor (Fiat, Citroën, Isuzu NPR3D, Jumpy SpaceTourer), konum ve modelin en düşük günlük fiyatı başlıkta. Açıklama kalıp cümle yerine vites/yakıt seçenekleri, günlük ve aylık "…'den" fiyatları, depozitosuz, havalimanı teslimi. Fiyatlar admin panelindeki araç kayıtlarından otomatik gelir (fiyatı olmayan Ford Courier'de fiyat yazmaz). Hedef: "egea/fiorino/doblo kiralama aliağa" gibi model aramaları ve daha yüksek tıklama oranı.
- **Ana sayfa:** başlık "Aliağa Araç Kiralama & Rent a Car | 7/24, Depozitosuz – Rentwin" ("aliağa rent a car" aramasında geride kalıyorduk); açıklama "binek, panelvan, kamyonet. 7/24 açık ofis, depozito yok, havalimanı teslimi" ile başlıyor.
- Not: bilinmeyen adresler (ör. `/iletisim`) 200 ile sitenin kabuğunu döndürüyor ama canonical ana sayfa; Google bunları ayrı dizinlemez, şimdilik dokunulmadı.

**Search Console, 27 Ekim – 23 Kasım (aynı gün, uygulama tarayıcısında okundu):** 43 tıklama, 404 gösterim, tıklama oranı %10,6, ortalama sıra 12,2. 39 sorgu.

| Sorgu | Tıklama | Gösterim | TO | Sıra |
|---|---|---|---|---|
| rentwin | 19 | 41 | %46 | 1,3 |
| aliağa araç kiralama | 8 | 102 | %7,8 | 5,5 |
| aliağa rent a car | 1 | 24 | %4,2 | 12,2 |
| aliaga rent a car | 0 | 6 | %0 | 7,2 |
| izmir havalimanı araç kiralama (ve 10+ benzeri) | 0 | ~30 | %0 | 46–97 |

"aliağa araç kiralama" iki sayfaya bölünmüş: **ana sayfa** 56 gösterim, sıra 3,0 ama TO yalnızca **%3,6**; **/vehicles** 46 gösterim, sıra 8,3, TO %13. Ana sayfanın 3. sırada bu kadar az tıklanması eski, sıradan başlıktan (bugün değişti); iki sayfanın yarışması 22 Kasım'da ayrıştırıldı (veri 23 Kasım'da bittiği için etkisi henüz görünmüyor). `/lokasyonlar` (52 gösterim), `/kampanyalar` (34) ve `/about` (73) gösterimlerinin neredeyse tamamı "rentwin" aramasından (ana sayfanın altında yan sonuç); sorun değil. Havalimanı aramalarında 35–97. sıradayız; rekabet çok yüksek, öncelik değil. `www.rentwin.com.tr/uzun-donem-arac-kiralama` hâlâ 19 gösterim alıyor (20 Kasım'daki www yönlendirmesi zamanla birleştirecek).

**Dizine ekleme isteği (25 Kasım, URL denetimi):** `/`, `/vehicles`, `/arac-kiralama-fiyatlari` ve Fiat Egea, Fiat Fiorino, Fiat Doblo, Ford Transit Çift Kabin, Renault Clio araç sayfaları öncelikli tarama sırasına alındı. Etki 7–14 gün içinde ölçülmeli: ana sayfanın "aliağa araç kiralama" tıklama oranı (%3,6 → hedef %10+) ve araç sayfalarına gelen model aramaları.

## 4. Nasıl ölçülecek

- Her 2 haftada bir Search Console: "aliağa araç kiralama", "aliaga rent a car", "aliağa araç kiralama fiyatları" sorgularının 28 günlük ortalama konumu ve gösterimi.
- Haritalar'da "aliağa araç kiralama" sırası (bugün 8).
- Google profilindeki yorum sayısı (bugün 7) ve dış bağlantı sayısı (bugün 6 bağlantı, 2 site).

## 30 Kasım 2026: "Neden kalıcı olamıyoruz?"

Sahibi: "Aşağılara düşmüşüz, neden kalıcı olamıyoruz anlamadım."

**Search Console, 12 Eylül – 28 Kasım:** 84 tıklama, 812 gösterim, tıklama oranı %10,3, ortalama sıra 14,5. "aliağa araç kiralama" sorgusu: 10 tıklama, 143 gösterim, ortalama sıra 5,1.

**Günlük seyir ("aliağa araç kiralama"):**
- Eylül sonu – 7 Kasım: neredeyse hiç gösterim yok (25 Ekim'de 32. sıra).
- 8 Kasım'dan sonra hızlı yükseliş: 16,5 → 11,5 → 5,8.
- 17–25 Kasım: 2.–3. sıra.
- 26–28 Kasım: 5,7 / 5,8 / 4,8.

Günlük gösterim 1–20 arasında. Bu kadar az veride ortalama sıra bir iki aramayla büyük oynuyor.

**Asıl neden: Google iki sayfa arasında gidip geliyor.** Aynı sorguda:
- Ana sayfa: 3 ayda 86 gösterim, ortalama 2,6. 25–28 Kasım'da 8 gösterim, sıra **1,0**.
- Fiyat sayfası: 3 ayda 11 gösterim, ortalama 8,4. 25–28 Kasım'da 9 gösterim, sıra **8,2**.
- /vehicles: 46 gösterim, ortalama 8,3.

Google ana sayfayı seçtiğinde 1. sıradasınız, fiyat sayfasını seçtiğinde 8. sıradasınız; ortalama bu yüzden düştü.

**Canlı kontrol (30 Kasım, oturumsuz Google, ofisteki bilgisayar):**

| Arama | Rentwin | Öndekiler |
|---|---|---|
| aliağa araç kiralama | 4 (fiyat sayfası) | sahibinden, enuygun, Dinç'in Instagram'ı |
| aliağa araç kiralama fiyatları | 3 | sahibinden, enuygun |
| aliağa kiralık araç | 4 | sahibinden, enuygun, Dinç Instagram |
| aliağa oto kiralama | 5 | + sairturizm.com (4.) |
| aliağa rent a car | 7 (ana sayfa) | + aliagarentacar.com, sairturizm.com |

Gerçek kiralama firmalarının kendi siteleri arasında çoğu aramada Rentwin en üstte. sairturizm.com (Şair Turizm Oto Kiralama) hep hemen yanında. Haritalar kutusunun ilk üçü: Dinç (36 yorum), Ensar (34, 24 saat), Acar (8). Rentwin bu üçün içinde değil.

**Neden kalıcı değil (özet):**
1. Aynı aramada iki Rentwin sayfası yarışıyor.
2. Arama hacmi küçük; günlük sıra birkaç aramayla oynuyor.
3. Site yeni (Eylül 2026) ve dış bağlantı az (15 Kasım'da 6 bağlantı, 2 site). Google yeni siteleri aylarca dener; sıra bağlantı ve zamanla oturur.
4. Sık değişiklik: 22 Kasım'da sayfa ayrımı yapıldı, 25 Kasım'da başlıklar değişti. Her değişiklikten sonra Google sayfayı yeniden değerlendirir.
5. Herkes aynı sonucu görmüyor: konum, oturum ve geçmiş sonucu değiştiriyor. Haritalar kutusu organik sonuçların üstünde.

**Yapılan (950dee9):** Fiyat, ticari ve uzun dönem sayfalarının sonuna ana sayfaya "Aliağa Araç Kiralama" bağlantısı eklendi. React sayfasında da botlara giden sayfada da aynı. Google'a bu aramanın asıl sayfasının ana sayfa olduğunu söyler. Başlıklara bu kez dokunulmadı: dört hafta yeni başlık değişikliği yok. Aynı gün canlıda doğrulandı ve fiyat sayfası için Search Console'dan "Dizine eklenmesini iste" gönderildi ("Dizine eklenmesi istendi").

**Sıradakiler (sitenin dışında, asıl kalıcılığı sağlayacak olanlar):**
- **Yer siteleri:** Google aramada "Yer siteleri" kutusunda şu dizinleri gösteriyor: Bulurum.com, İzmir İş Rehberi, Yolcu360, Yandex, Armut. Rentwin'in bu dizinlerde aynı ad, adres ve telefonla kaydı olmalı. Yolcu360'ta tedarikçi olmak hem bağlantı hem rezervasyon getirir. Hesapları sahibi açar.
- **sairturizm.com:** Şair Turizm de sahibinin şirketi ama ayrı bir işletme olarak kalacak. 30 Kasım'da sahibi yine söyledi (22 Kasım'daki kararla aynı): iki site ve profil karıştırılmaz, birbirine bağlantı verilmez, öneri olarak da getirilmez.
- **Google yorumları:** Haritalar kutusuna girmenin yolu. "Google Yorumu İste" listesindeki müşterilere mesaj.

## 1 Aralık 2026: Haritalar'da ilk 3, organikte 8.

Sahibi: "Haritalar'da ilk 3'e girmişiz, bu güzel haber. Sitemiz biraz aşağılara mı düşmüş?"

**Canlı arama ("aliağa araç kiralama", ofisteki bilgisayar, sahibinin Google oturumu açıkken):**
- **Haritalar kutusu (Yerel Sonuçlar): 3.** Önde Aliağa Ensar Rent A Car (34 yorum, 4,6) ve Aliağa Gümüş (9 yorum, 5,0) var. Rentwin 10 yorum, 5,0; 30 Kasım'da 7 yorumla kutuda yoktu. Kutu organik sonuçların üstünde, reklamların hemen altında. Oturum sahibinin hesabı olduğu için Google kişiselleştirmiş olabilir; başkaları farklı görebilir.
- **Organik: 8.** Çıkan sayfa `/uzun-donem-arac-kiralama`. Önde sahibinden, enuygun, Dinç'in Instagram'ı, sairturizm.com, aliagarentacar.com, turna, aliagaarackiralama.com var. 30 Kasım'da organikte 4. sıradaydık (fiyat sayfası).

**Search Console (son 7 gün, 23–29 Kasım; veri 2 gün geriden geliyor), "aliağa araç kiralama":** 30 gösterim, 2 tıklama, ortalama konum 4,3.
- Ana sayfa: 17 gösterim, konum **1,1**.
- Fiyat sayfası: 13 gösterim, konum 8,0.
- `/lokasyonlar/aliaga` ve `/uzun-donem-arac-kiralama`: 1'er gösterim.
- Son 28 gün: 127 gösterim, 10 tıklama, ortalama konum 5,4. Günlük konum 20–29 Kasım: 2,5 / 2,0 / 3,4 / 2,8 / 1,0 / 1,0 / 5,7 / 5,8 / 4,8 / 4,0.

**Yorum:**
- Search Console, Haritalar kutusundaki işletmenin "Web sitesi" bağlantısını kutunun sırasıyla sayar. Ana sayfanın 1,1'lik konumu büyük ihtimalle bu kutu. Yani site aşağı düşmedi; Rentwin artık organik sonuçların üstündeki kutuda görünüyor.
- Organikte Google hâlâ hangi Rentwin sayfasını göstereceğini deniyor: 30 Kasım'da fiyat sayfasını (4.), bugün uzun dönem sayfasını (8.) seçti. Ana sayfa organik listede yok. 30 Kasım'da eklenen "ana sayfaya bağlantı" düzeltmesi (950dee9) Google sayfaları yeniden taradıkça etkisini gösterir.

**Karar:**
- Başlıklara ve sayfa yapısına dokunulmadı; 30 Kasım'daki "dört hafta yeni başlık değişikliği yok" kuralı sürüyor.
- Ölçüm haftalık ortalamayla yapılır, günlük sıraya bakılmaz.
- Asıl kaldıraç Haritalar kutusu: yorum sayısı (Ensar 34'te) ve profil güncelliği.

## 3 Aralık 2026: "Sitemizi yukarı çıkaralım, ne gerekiyorsa"

**Search Console (son 28 gün, veri 30 Kasım'a kadar):**
- 47 tıklama; önceki 28 güne göre +%262.
- "aliağa araç kiralama": 130 gösterim, ortalama konum 5,3.
- "aliağa rent a car": 36 gösterim, konum 9, tıklama oranı %2,8.
- Havalimanı sayfası: konum 54. Rekabet çok yüksek; öncelik değil.
- Ticari araç bilgi aramaları tıklama getiriyor: "hafif ticari araç nedir", "en iyi panelvan araç". Son 90 günde hepsi `/blog/hangi-ticari-arac-isinize-uygun` yazısına geliyor.
- URL denetimi: 8 ana sayfanın hepsi dizinde.

**Hız (PageSpeed, mobil):**
- Ana sayfa bugün 76 puan: LCP 3,3 sn, TBT 670 ms, CLS 0,001. Önceki ölçüm 57 idi; puan ölçümden ölçüme oynuyor.
- **Gerçek kullanıcı verisi: "Veri Yok".** Google sıralamada hız için yalnızca gerçek Chrome kullanıcılarının verisini kullanır. Sitenin trafiği bu veri için henüz az. Googlebot da hazır HTML'i alıyor (prerender). Hız bugün sıralamayı değil ziyaretçi deneyimini etkiliyor; büyük işler bu yüzden sonraya.
- En büyük öğe (LCP) ana sayfadaki araç çizimi (`/img/hero-car.svg`).
- Render'ı engelleyen iki dosya var: site CSS'i (54 KB) ve Google Fonts CSS'i.
- Ana JavaScript dosyası 315 KB (sıkıştırılmış).

**Bugün yapılanlar:**
- Ana sayfa çizimine `fetchpriority="high"` ve genişlik/yükseklik eklendi. Tarayıcı çizimi JavaScript'ten önce indiriyor; sayfa yüklenirken kayma olmuyor.
- `vertical_car.png` (95 KB) WebP'ye çevrildi (13 KB). Ana sayfada ve Hakkımızda'da kullanılıyor; görünüm aynı.
- `/llms.txt` eklendi. Bu dosya ChatGPT, Perplexity gibi yapay zeka aramalarına siteyi, adresi, telefonu, şartları ve ana sayfaları tanıtıyor. Önceden bu adres ana sayfanın HTML'ini döndürüyordu; PageSpeed'in "Ajan Tabanlı Tarama" denetimi bunu hata sayıyordu.
- `yer-siteleri.md`: dizinlere birebir kopyalanacak ad, adres, telefon ve açıklamalar. Kaydolunacak yerler sırasıyla listelendi.
- `marketing/blog/taslaklar-aralik-2026.md`: ticari araç yazısına "Hafif ticari araç nedir?", "Panelvan ne demek?" bölümleri ve sık sorulanlar eklemesi. Yeni yazı açılmadı; açılsaydı aynı aramalarda iki yazı yarışırdı. Sahibinin onayını bekliyor.

**Filo verisinde bulunanlar** (aynı gün sahibinin isteğiyle admin panelinden düzeltildi: "Courier ve Combo'yu panelvan yap, Transitleri de düzelt"):
- Ford Courier ve Opel Combo "binek" kayıtlı. Bu yüzden `/ticari-arac-kiralama` sayfasında görünmüyorlar. Panelvan iseler gövde tipi "Panelvan / Minibüs" olmalı.
- 10 Transit Çift Kabin'in 4'ü "binek" kayıtlı. Sayfalar model bazında olduğu için SEO'ya etkisi yok. Ancak sözleşme çıktısındaki hasar krokisi bu 4 araçta binek araç çizimi gösteriyor.
- Bir Transit'in model adının sonunda boşluk var ("TRANSİT ÇİFT KABİN "). Site bunu aynı model sayıyor, sorun değil; düzeltmek temizlik olur.

**Yapılan (3 Aralık):** Courier ve Combo "Panelvan / Minibüs", 4 Transit "Kamyonet" yapıldı. Model adındaki boşluk silindi. `/ticari-arac-kiralama` sayfasında Courier ve Combo artık listeleniyor; sayfadaki bütün araç bağlantıları açılıyor. **Kalan:** Courier'in günlük fiyatı, model yılı ve rengi panelde boş; sayfada fiyatsız görünüyor. Fiyatı sahibi girecek.

**Sıradakiler:**

| # | İş | Kim | Not |
|---|---|---|---|
| 1 | Google yorumları: her teslimde yorum isteği | Sahibi | Haritalar kutusundaki asıl kaldıraç. 1 Aralık'ta Rentwin 10 yorum, Ensar 34. |
| 2 | Bing Places (Google profilinden içe aktarma), Apple Business Connect, Yandex | Sahibi giriş yapar, formları Claude doldurur | `yer-siteleri.md` |
| 3 | rentacarss.com (yanlış telefon) ve hizmetx.com.tr (eski adres) düzeltmesi | Sahibi | Sitelerin iletişim formundan ya da kayıt sahiplenerek |
| 4 | Ticari araç yazısı eklemesi | Onaydan sonra admin paneli | Taslak hazır |
| 5 | Foça, Çandarlı, Dikili'ye teslim var mı? | Sahibi karar verir | Varsa her yer için gerçek bilgili ayrı sayfa; yoksa sayfa açılmaz (boş şablon sayfa zarar verir) |
| 6 | ~~Courier ve Combo gövde tipi~~ | Yapıldı (3 Aralık) | Courier'in fiyatı boş, sahibi girecek |
| 7 | Başlıklar: "aliağa rent a car" tıklama oranı | Claude | 28 Aralık'tan sonra (başlık değişikliği yasağı bitince) |
| 8 | JavaScript'i bölmek ve Google Fonts'u engellemez yapmak | Claude | Gerçek kullanıcı verisi oluşunca ya da TBT ziyaretçiyi etkilerse |

**Ölçüm:** 17 Aralık'ta Search Console (14 gün) ve PageSpeed tekrar.

## 6 Aralık 2026: Manisa ofisi

Sahibinin isteği: "Manisa'da da bir dükkânımız var, orada da lokasyon oluşturup araç kiralama noktası oluşturacağız."

**Sahibinin verdiği bilgiler:**
- Adres: Muradiye Mah. 89 Sk. Tevfik Çiftçi No: 27A, Yunusemre / Manisa (posta kodu 45140)
- Telefon ve çalışma saatleri Aliağa ile aynı.
- Sitede "Manisa" olarak görünecek.
- Şirket olarak MOVİLO üzerinden.
- Araçlar genelde rezervasyona göre getirilecek.

**Yapılanlar:**
- `/lokasyonlar/manisa` sayfası için kendi metni: giriş, neden Rentwin, nasıl işler, Manisa hakkında iki paragraf ve 4 soruluk SSS. Metin Türkçe ve İngilizce. Başlık: "Manisa Araç Kiralama | Rentwin Yunusemre Ofisi".
  - Sayfa şablon metinle açılsaydı Google onu diğer lokasyon sayfalarının kopyası sayabilirdi. Ekim'de Aliağa ve Havalimanı sayfaları Bursa'ya katlanmıştı. Testler Manisa sayfasının diğerlerine benzemediğini de ölçüyor.
- Sayfada ofisin kendi yapısal verisi var: ayrı bir `AutoRental` kaydı (adres, telefon, 7/24), Aliağa'daki ana kayda `parentOrganization` ile bağlı. Konum (geo) yok; Google adresi kesin yerleştirmiyor.
- Harita Manisa adresini gösteriyor.
- **Hata düzeltmesi:** Aliağa dışındaki lokasyonların haritası "<ad> İzmir" diye aranıyordu. Bu yüzden Bursa sayfası yanlış şehri arıyordu. Artık yalnızca lokasyonun adı aranıyor; ofisi olan yerlerde adresi.
- İletişim sayfasına ve alt bilgiye "Manisa Ofisi" adresi eklendi; bağlantı Manisa sayfasına gidiyor. Böylece her sayfadan bu sayfaya bağlantı var.
- `llms.txt`: Manisa ofisi ve sayfası eklendi.
- Kontrat ekranı: yeni kontratta alış yeri Manisa seçilince "Kiralayan Şirket" boşsa MOVİLO seçilir. KABİS portalı da buna göre gelir. Seçim elle değiştirilebilir.
- Admin panelinde "Manisa" lokasyonu eklendi (Lokasyon ekranı). Rezervasyon ve kontrat formlarındaki alış/bırakış listelerinde artık Manisa var; site haritasına kendiliğinden girdi.
- Canlıda kontrol edildi (6 Aralık, commit e10d9f3): sayfa TR/EN açılıyor; botlara giden sürümde başlık, H1 ve ofis kaydı var; site haritasında iki adres var; ana sayfadaki Alış Yeri listesinde Manisa görünüyor.

**Sahibinde kalanlar:**

| # | İş | Not |
|---|---|---|
| 1 | Manisa için Google İşletme Profili | `yer-siteleri.md` "Manisa ofisi" bölümü. Saatler gerçeği yansıtmalı. |
| 2 | Dükkânın fotoğrafı (dış cephe, tabela) | Admin → Lokasyon → Manisa'ya yüklenince sayfanın üst görseli olur. |
| 3 | KABİS | Manisa kiralamaları MOVİLO'nun KABİS portalından mı bildirilecek, yoksa ayrı bir işyeri kaydı mı gerekiyor? Emniyet tarafında teyit. |

**Karar (6 Aralık):** Manisa kontratlarının çıktısında da Aliağa adresi yazmaya devam edecek (sahibi: "Aliağa kalsın"). Kontrat çıktısında değişiklik yok.

## 6 Aralık 2026: "manisa araç kiralama" aramasında üstte çıkmak

Sahibi: "Google'da 'manisa araç kiralama' diye aradığımda orada da üstlerde çıkmam lazım."

**Canlı arama (6 Aralık akşam, sahibinin Chrome'u, konum Yunusemre):**
- En üstte reklamlar var: Enterprise, obilet, Enuygun.
- **Haritalar kutusu:**

  | İşletme | Puan | Yorum | Adres | Saat |
  |---|---|---|---|---|
  | Öz-Aptur Oto Kiralama | 4,8 | 76 | Erler Cd. | 24 saat |
  | BTL Car Rental | 5,0 | 102 | — | 24 saat |
  | Manisa Tuğra Oto Kiralama | 4,5 | 51 | Erler Cd. | 24 saat |

- **"Yer siteleri" kutusu:** Enuygun, obilet, Yolcu360, sahibinden, VIP Cars, Skyscanner, Facebook, Miniyol, Bilet, Armut.
- **Organik:** Enuygun, obilet, Garenta, Avis, Enterprise, sahibinden, Yaman Filo (yerel firma), Budget, Almira (Instagram), Gri Rent.
- Rentwin yok. Manisa sayfası bugün açıldı; Search Console'a göre Google sayfayı henüz tanımıyor ("URL is unknown to Google").

**Bu aramada iki ayrı yarış var:**
1. **Haritalar kutusu.** En hızlı yol bu. Yerel firmalar burada; Aliağa'da Rentwin'i ilk 3'e çıkaran da buydu. Şart: Manisa dükkânı için doğrulanmış bir Google İşletme Profili. Sonrasında sıra yorum sayısına, profilin dolu olmasına ve arayanın dükkâna uzaklığına göre belirlenir. Rakiplerde 51–102 yorum var.
2. **Organik liste.** Burayı ulusal markalar ve karşılaştırma siteleri tutuyor. Yeni bir sayfanın buraya çıkması aylar sürer. Organikteki tek yerel firma Yaman Filo.

**Bugün yapılanlar:**
- Site haritası Search Console'a yeniden gönderildi. Manisa sayfasının TR ve EN adresleri için "Dizine eklenmesini iste" yapıldı.
- Manisa sayfasına **"Manisa'ya getirebileceğimiz araçlar ve fiyatlar"** bölümü eklendi (commit fb51a5e).
  - Filo binek ve ticari diye ikiye ayrılıyor. Her model kendi sayfasına bağlı ve en düşük günlük fiyatıyla görünüyor; liste filodan kendiliğinden geliyor.
  - Bölümün başında "Manisa rent a car" ifadesi geçiyor.
  - Rakip sayfaların hepsinde fiyat var; bizim sayfamızda yoktu. Bölüm aynı zamanda araç sayfalarına 13 iç bağlantı veriyor.
  - Botlara giden sürümde de var. Yalnızca Manisa'da açık; diğer lokasyon sayfaları değişmedi.
- Adres Google'da arandı. Haritalar'da bu adreste bir işletme kaydı yok, yalnızca düz adres çıkıyor. Firma rehberlerinde bu adreste MOVİLO Ulaşım Teknoloji A.Ş. kayıtlı (Find, Yandex). Manisa profili sıfırdan açılacak.

**Sıradakiler:**

| # | İş | Kim | Not |
|---|---|---|---|
| 1 | **Manisa Google İşletme Profili** | Sahibi doğrular, formu Claude doldurur | 7 Aralık: profil "Rentwin Araç Kiralama" adıyla açıldı (Araba Kiralama Şirketi, Manisa adresi, her gün 24 saat, web sitesi Manisa sayfası). Doğrulanana kadar Haritalar'da görünmüyor. Sıradaki: sahibi dükkânda doğrulama videosunu çeker (adımlar `yer-siteleri.md` "Manisa ofisi"); tabelada "Rentwin Araç Kiralama" yazmalı. 13 Aralık: açıklama sahibinin onayıyla eklendi. Profil hâlâ doğrulanmamış. |
| 2 | Profil açılınca ilk yorumlar | Sahibi | Manisa'da teslim alan her müşteriden yorum istenir. Kutuya girmek için yorum sayısı belirleyici. |
| 3 | Dükkânın fotoğrafı | Sahibi | Hem profile hem Admin → Lokasyon → Manisa'ya. Sayfanın üst görseli olur. |
| 4 | Profil açılınca kesin konum | Claude | Sitedeki ofis kaydına konum ve harita bağlantısı eklenir (`website.offices.manisa`, `backend/src/lib/site.js`). |
| 5 | Yandex, Bing, Apple kayıtları (Manisa adresiyle) | Sahibi giriş yapar, Claude doldurur | `yer-siteleri.md`. Yandex Haritalar bu adreste MOVİLO'yu zaten gösteriyor. |
| 6 | Karşılaştırma sitelerine Manisa noktası | obilet bağlantısı yazılınca | obilet, Enuygun, Yolcu360 Manisa aramasında hem reklamda hem organikte en üstte. Rentwin oralarda Manisa ofisiyle listelenirse bu aramada dolaylı olarak üste çıkar. |
| 7 | Ölçüm | Claude | 20 Aralık: Search Console'da "manisa" içeren aramalar (gösterim, konum), sayfanın dizin durumu. |

## 8 Aralık 2026: "Rentwin'i en üste taşıyalım"

**Canlı arama ("aliağa araç kiralama", oturumsuz Google, konum Aliağa Samurlu):**
- **Haritalar kutusu: 3.** Önde Dinç Oto Kiralama (36 yorum, 4,8) ve Aliağa Ensar Rent A Car (34 yorum, 4,6). Rentwin 10 yorum, 5,0. Yorum sayısı 22 Kasım'dan beri 10'da duruyor.
- **Organik: 9.** Çıkan sayfa artık **ana sayfa**. Önceki ölçümlerde organikte fiyat sayfası ya da uzun dönem sayfası çıkıyordu. 30 Kasım'daki "ana sayfaya bağlantı" düzeltmesi (950dee9) işe yaramış görünüyor.
- Organikte öndekiler: enuygun, sahibinden, Dinç'in Instagram'ı, aliagarentacar.com, sairturizm.com, turna, Yandex Haritalar'daki Dinç kaydı, aliagaarackiralama.com. Bizden sonra yolcu360.

**Search Console, 1–7 Aralık ("aliağa araç kiralama"):** 26 gösterim, 3 tıklama, ortalama konum 9,0. Günlük konum: 1 Ara 1,4 / 2 Ara 20 / 3 Ara 4,6 / 4 Ara 37,5 / 6 Ara 4,5. Haritalar kutusuna bazı günler giriyoruz, bazı günler çıkıyoruz; ortalamayı oynatan bu. "aliağa rent a car": 11 gösterim, konum 6,4.

**Bugün yapılanlar:**
- **Yandex Haritalar düzeltmesi gönderildi** (sahibinin onayıyla, hesapsız "Hatayı düzelt" formu). Yandex'teki Rentwin kaydı sahiplenilmemişti. Kayıtta eski adres (Kültür Mah. 260 Sok. 3D) ve "Leasing hizmetleri" kategorisi vardı; çalışma saati yoktu. Gönderilen düzeltme:
  - Ad: Rentwin Araç Kiralama
  - Adres: Atatürk Mah. 356 Sok. 16, Aliağa
  - Kategori: Oto kiralama
  - Çalışma saatleri: her gün 24 saat
  - Instagram bağlantısı (telefon ve site zaten doğruydu)

  Yandex "düzeltme kontrol ediliyor" dedi. Bu önemli, çünkü Google bu aramada Yandex Haritalar sayfalarını organik ilk sayfada gösteriyor.
- **com.com.tr:** ücretsiz "Standart" kayıt var. Aliağa araç kiralama listesinde 38 firma var, Rentwin yok. Form Google ile giriş ve **iki fotoğraf** istiyor. Uygulamanın tarayıcısı dosya yükleyemiyor, Chrome eklentisi de bağlı değil. Bu yüzden kayıt Chrome bağlanınca ya da sahibi kendisi açınca yapılacak. Bilgiler `yer-siteleri.md`'de.
- **Bing Places:** giriş seçenekleri Facebook, Microsoft hesabı ya da iş hesabı; Google ile giriş yok. Sahibi giriş yapınca "Google İşletme Profili'nden içe aktar" ile açılacak.
- **rentacarss.com** (Şair'in telefonu, site bağlantısı yok): sahibi bugün düzeltme e-postasını seçmedi; kayıt olduğu gibi kaldı.

**Haritalar'da 1. olmak için:** Dinç ve Ensar'ın 34–36 yorumu var, Rentwin'in 10. Kutuya girmemizi sağlayan da yorumlardı (30 Kasım'da 7 yorumla yoktuk, 1 Aralık'ta 10 yorumla 3. olduk). Admin → Sistem → "Google Yorumu İste" listesinde bekleyen müşterilere günde 8–10 mesaj gitmeli. Hedef: Aralık sonunda 25–30 yorum.

**9 Aralık:** Bing Places kaydı açıldı. Sahibi kendi hesabıyla giriş yaptı ve Google izin penceresini kendisi onayladı; Rentwin bilgileri Google İşletme Profili'nden aktarıldı. Bing kaydı doğruladı, yayın 7–12 gün sürecek. Eşitleme haftada bir yapılıyor, yani Google profilinde değişen bilgi Bing'e de geçecek. İçe aktarma hesaptaki diğer iki profili de aldı: Kaya Temizlik Vidanjör ve WebWheel. **Dikkat:** WebWheel'in Google profilinde telefon 0507 350 31 35, web sitesi rentwin.com.tr yazıyor, adres ise Buca. Aynı telefon ve site başka adresteki ikinci bir işletmede görününce, Google ve Bing'in Rentwin'in ad-adres-telefon tutarlılığına verdiği güven azalır. WebWheel'in telefon ve sitesini düzeltmek sahibinin kararında. Sahibi Kaya Temizlik ve WebWheel'in Bing'de kalmasını istedi ("Kalsınlar").

## 20 Aralık 2026: ölçüm ve kurumsal kiralama sayfası

**Search Console, son 28 gün (20 Kasım – 17 Aralık):** 48 tıklama (+%37), 1.129 gösterim (önceki 28 günde 288), tıklama oranı %4,3, ortalama sıra 20,6. Gösterimdeki artışın çoğu, arka sıralarda çıktığımız havalimanı aramalarından geliyor: `/lokasyonlar/izmir-havalimani` 190 gösterim, 68. sıra; havalimanı blog yazısı 62 gösterim, 24. sıra.

| Sorgu | Tıklama | Gösterim | Sıra |
|---|---|---|---|
| aliağa araç kiralama | 8 | 130 | 5,5 |
| aliağa rent a car | 2 | 63 | 4,4 (TO %3,2) |
| araç kiralama | 0 | 31 | 5,5 |
| aliağa araba kiralama | 1 | 20 | 7,3 |
| aliağa oto kiralama | 1 | 17 | 7,8 |
| aliağa kiralık araç | 0 | 12 | 15,2 |

- "aliağa" geçen aramalarda Aralık boyunca günlük sıra çoğunlukla 2 ile 8 arasında. Kasım'daki 2–60 arası dalgalanmaya göre daha istikrarlı.
- **Manisa:** `/lokasyonlar/manisa` 22 gösterim, 7,2. sıra; "manisa araç kiralama" aramasında yalnızca 1 gösterim, 27. sıra. İngilizce sayfa yabancı aramalardan gösterim alıyor ("car rental manisa" 9 gösterim, 17,8. sıra). Manisa Google profili hâlâ doğrulanmadı.
- **Uzun dönem ve kurumsal:** `/uzun-donem-arac-kiralama` 47 gösterim, 0 tıklama; gösterimler "aliağa" aramalarından. "Kurumsal", "filo", "İzmir/Manisa uzun dönem" aramalarında tek gösterim yok. Şirketlere yönelik bir sayfa yoktu.
- **Dizin (URL denetimi API'si):** site haritasındaki 52 adresin 44'ü dizinde. Dizin dışı olanlar: `/contact` ve "araç kiralarken dikkat edilmesi gereken 10 nokta" yazısı "Bulundu, dizine eklenmedi"; "günlük mü uzun dönem mi" yazısı havalimanı yazısının, Ducato sayfası Isuzu sayfasının, `/en/lokasyonlar/izmir-havalimani` `/en/lokasyonlar/aliaga` sayfasının kopyası sayılmış. Bu kopya kararlarının hepsi Ekim'deki taramadan, yani 20 Kasım'daki robots.txt düzeltmesinden önce; bugün botlara giden HTML'de başlık ve canonical doğru. Yeniden taranmaları için Search Console'dan "Dizine eklenmesini iste" gerekiyor (yalnızca arayüzden yapılabiliyor).

**Yapılan: `/kurumsal-arac-kiralama` (ve `/en/kurumsal-arac-kiralama`).** Sahibi bugün öncelik olarak kurumsal ve uzun dönem kiralamayı seçti.

- Başlık "Kurumsal Araç Kiralama İzmir ve Manisa | Şirketlere Filo – Rentwin", H1 "Kurumsal Araç Kiralama: İzmir, Aliağa ve Manisa". Hedef aramalar: "kurumsal araç kiralama izmir/manisa", "şirketlere araç kiralama", "filo kiralama".
- İçerik: hangi şirketlere uygun (sanayi tesisleri ve OSB'ler, proje ve şantiye ekipleri, satış ve saha personeli), hizmet bölgeleri (Aliağa, İzmir, Manisa ayrı ayrı), neler var, nasıl işler, 6 soruluk SSS. Altında aylık fiyatlı araçlar, uzun dönem sayfasıyla aynı liste.
- **Sahibinin bugün teyit ettiği hizmetler:** ikame araç (arıza, kaza, bakım), kiralama süresince araç tipi ya da adedi değişimi, HGS ve trafik cezalarının dökümle şirkete faturalanması. **Firmanın tesisine teslim yapılmıyor**; sayfada yok. Sayfada "7/24" vaadi yok.
- Yapısal veri: `Service` (areaServed: Aliağa, İzmir, Manisa), `FAQPage`, `BreadcrumbList`, `ItemList`. Botlara giden sürümde aynı metin (`seo-ld.js` `LANDING_PAGES`, metin `landing.json` `corporate` bloğundan okunuyor).
- İç bağlantılar: alt bilgi, `/vehicles` sayfasındaki "ayrıca bakın" satırı, ana sayfa ve Hakkımızda'daki "Kurumsal Filo Çözümleri" hizmeti, uzun dönem sayfasının sonundaki bağlantı (önceden ticari sayfaya gidiyordu). `llms.txt` ve site haritasına eklendi.
- Uzun dönem sayfasının başlığına ve açıklamasına dokunulmadı. İki sayfa aynı aramada yarışmasın diye uzun dönem sayfası "Aliağa aylık kiralama", kurumsal sayfa "İzmir/Manisa şirketler" hedefinde.

**Sıradakiler:**

| # | İş | Kim | Not |
|---|---|---|---|
| 1 | ~~`/kurumsal-arac-kiralama`, iki blog yazısı, Ducato sayfası ve `/contact` için "Dizine eklenmesini iste"~~ | Yapıldı (20 Aralık, sahibinin onayıyla) | Beşinde de "Dizine eklenmesi istendi" çıktı. Kurumsal sayfa o an "URL Google'da yok" durumundaydı. |
| 2 | B2B e-postalarındaki bağlantıyı `/uzun-donem-arac-kiralama` yerine `/kurumsal-arac-kiralama` yapmak (UTM aynı kalır) | Karar: sahibi | Bundan sonraki gönderimler için |
| 3 | "aliağa rent a car" tıklama oranı: ana sayfa başlığı ve açıklaması | Claude | 28 Aralık'tan sonra (başlık değişikliği yasağı bitince) |
| 4 | Manisa Google profilinin doğrulanması | Sahibi | "manisa araç kiralama" için asıl kaldıraç |
| 5 | Ölçüm | Claude | 10 Ocak: kurumsal sayfanın dizin durumu ve "kurumsal/filo" aramalarında gösterim |

## 20 Aralık 2026: havalimanı sayfası güçlendirildi

**Neden:** `/lokasyonlar/izmir-havalimani` son 28 günde (20 Kas–17 Ara) 190 gösterim aldı, ortalama sıra 68, tıklama yok. Aramalar: "izmir havalimanı araç kiralama" 60 gösterim (sıra 59,7), "araba kiralama" 21 (52), "iç hatlar" 5 (81,8), "dış hatlar" 4 (69,3), "depozitosuz" 1 (42), "fiyatları" 4 (54,5). Havalimanı blog yazısı daha iyi sırada (62 gösterim, sıra 24), ama sayfa ile yazı birbirine bağlanmıyordu. Sayfada araç ve fiyat listesi yoktu, bot HTML'inde yalnızca 3 iç bağlantı vardı.

**Sahibinin teyit ettiği bilgiler (20 Aralık):** teslim iç hatlar ve dış hatlar terminalinin ikisinde de yapılıyor; havalimanı teslimi ücretli (tutar sayfaya yazılmaz, rezervasyon teyidinde bildirilir); araç müsaitse aynı gün teslim olur; dönüşte araç havalimanında iade edilebilir.

**Yapılanlar (TR + EN, sayfa ve bot HTML'i aynı):**
- Araçlar ve en düşük günlük fiyatları listesi (Manisa'daki bölüm; `fleetTitle` ile açılıyor, veri araç kayıtlarından geliyor).
- "Neden Rentwin" maddeleri: iç/dış hatlar, havalimanında iade, aynı gün teslim.
- 5 yeni SSS (toplam 11): hangi terminal, havalimanında iade, aynı gün, teslim ücreti, depozitosuz.
- "İlgili sayfalar": havalimanı blog rehberi, fiyatlar, uzun dönem, Aliağa ofisi (`detail.local.<slug>.related`).
- Meta açıklaması iç/dış hatlar ve iade ile güncellendi; başlık değişmedi.

**Search Console (20 Aralık, sahibinin onayıyla):** sayfa "URL Google'da mevcut"; yeni içerik için "Dizine eklenmesini iste" gönderildi, "Dizine eklenmesi istendi" onayı geldi.

**21 Aralık:** sahibinin onayıyla havalimanı blog rehberinin giriş paragrafındaki "havalimanına araç teslimi ve karşılama hizmeti" ifadesi `/lokasyonlar/izmir-havalimani` sayfasına bağlandı (admin → Blog, Quill bağlantı aracı). Quill kaydederken yazıdaki tüm bağlantılara `target="_blank"` ekledi; SEO açısından sorun değil.

**Sıradaki:** Ölçüm 10 Ocak'ta, kurumsal sayfayla birlikte.

## 21 Aralık 2026: Manisa sayfası güçlendirildi

**Search Console (20 Kas–17 Ara):** `/lokasyonlar/manisa` 22 gösterim, 1 tıklama, sıra 7,2; `/en/lokasyonlar/manisa` 29 gösterim, sıra 29,6. Aramaların çoğu yabancı dilde: "car rental manisa" 9 (sıra 17,8), "location voiture manisa" 6, "autovermietung manisa" 5. "manisa araç kiralama" 1 gösterim, sıra 27. Sayfada araç ve fiyat listesi, ofis şeması ve 4 soru zaten vardı; eksik olan ilgili sayfalar ve ilçe/kurumsal soruları.

**Sahibinin teyidi (21 Aralık):** Manisa'da teslim yalnızca Muradiye'deki ofiste (ilçelere ya da adrese teslim yok). Aracın ofise getirilme süresi sayfaya yazılmayacak.

**Yapılanlar (TR + EN, sayfa ve bot HTML'i aynı):**
- 4 yeni SSS (toplam 8): Turgutlu/Akhisar/Salihli/Saruhanlı'dan gelenler aracı nereden alır (ofisten), aylık kiralama, şirketler için birden fazla araç (ikame araç, araç değişimi, HGS/ceza dökümü; teslim ofiste), belgeler ve depozito.
- "İlgili sayfalar": kurumsal, ticari, uzun dönem, fiyatlar.
- Kurumsal sayfanın "Hizmet Verdiğimiz Bölgeler" kartları artık Aliağa ofisi, İzmir Havalimanı ve Manisa ofisi sayfalarına bağlanıyor (`regions[].path`).
- Başlık değişmedi.

**Asıl kaldıraç hâlâ sitenin dışında:** Manisa Google İşletme Profili doğrulaması (sahibi, dükkânda video) ve ardından ilk yorumlar.

**Search Console (21 Aralık, sahibinin onayıyla):** `/lokasyonlar/manisa`, `/en/lokasyonlar/manisa` ve `/kurumsal-arac-kiralama` için "Dizine eklenmesini iste" gönderildi; üçü de "Dizine eklenmesi istendi" onayını verdi. Üçü de "URL Google'da mevcut" durumunda. **Kurumsal sayfa bir gün içinde dizine girdi** (20 Aralık'ta "URL Google'da yok" idi).

## 23 Aralık 2026: ticari araç yazısına ekleme

**Search Console (23 Kas–20 Ara):** 1.160 gösterim (önceki 28 günde 370), 42 tıklama (değişmedi), ortalama sıra 20,4. `/blog/hangi-ticari-arac-isinize-uygun` 76 gösterim, 5 tıklama, sıra 15,2. Bursa: `/en/lokasyonlar/bursa` 53 gösterim, sıra 33,9 ("car rental bursa" 32, "car hire bursa" 10). `/uzun-donem-arac-kiralama` 40 gösterim, 0 tıklama, sıra 16,2. "aliağa rent a car" 62 gösterim, 2 tıklama, sıra 3,4.

**Yapılanlar (admin → Blog, sahibinin onayıyla):**
- Yeni bölümler: "Hafif ticari araç nedir?", "Panelvan ne demek?" ve 5 soruluk "Sık sorulanlar". Başlık ve adres değişmedi.
- Aylık fiyatlar fiyat listesine göre düzeltildi: Fiorino 40.000, Ducato 84.000, Transit Çift Kabin 80.000'den başlayan.
- Citroen Jumpy bölümü kaldırıldı (araç listede yok). Başlıkta hâlâ "Yolcu Vanı" geçiyor; 28 Aralık'tan sonra ana sayfa başlığıyla birlikte ele alınacak.

**Eski bilgiler de aynı gün düzeltildi (sahibinin onayıyla):** proje ekipleri yazısı (Jumpy çıkarıldı; aylık Fiorino 40.000, Clio 47.500, Transit Çift Kabin 80.000 TL'den), gezilecek yerler yazısı (Jumpy çıkarıldı), ana sayfa (Opel Combo yerine Ford Courier), ana sayfa + araç listesi + bot metni + `llms.txt` ("yolcu vanı" çıkarıldı). **Araç filodan çıkınca ya da fiyat değişince bu metinler kendiliğinden güncellenmez;** elle kontrol edilmeli.

**Sıradaki:** Bursa sayfası (teslim şartları sahibinden teyit edilecek), uzun dönem sayfası. Ölçüm 10 Ocak.

## 23 Aralık 2026: Bursa sayfası yeniden yazıldı

**Sahibinin teyidi:** Bursa'ya araç teslimi **yalnızca aylık ve uzun dönem kiralamalarda** yapılıyor. Teslim ücreti, ön süre ve iade yeri sayfaya yazılmayacak. Eski metin her kiralamada adrese teslim vaat ediyordu.

**Yapılanlar (TR + EN, sayfa ve bot HTML'i aynı):**
- Metin aylık/uzun döneme göre yeniden yazıldı; günlük isteyenler Aliağa ve Manisa ofislerine ya da İzmir Havalimanı'na yönlendiriliyor.
- **Aylık** fiyat listesi (`detail.local.<slug>.fleetPeriod: "monthly"`), 5 soruluk SSS, "İlgili sayfalar", yeni meta açıklaması. Başlık değişmedi.

**Beklenti:** "car rental bursa" aramaları çoğunlukla günlük turist kiralaması; bu sayfa artık onları hedeflemiyor. İzlenecek olan aylık/kurumsal aramalar.

**Rezervasyon (sahibinin onayıyla):** Bursa artık yalnızca aylık kiralamada seçiliyor. Ana sayfada sadece "Aylık" sekmesinde çıkıyor; araç sayfasında ve sunucuda en az 28 gün şartı var. Yönetim panelinden girilen rezervasyonlar etkilenmiyor.

**Search Console (23 Aralık, sahibinin onayıyla):** `/lokasyonlar/bursa`, `/en/lokasyonlar/bursa` ve `/blog/hangi-ticari-arac-isinize-uygun` için "Dizine eklenmesini iste" gönderildi; üçü de "Dizine eklenmesi istendi" onayını verdi. Üçü de "URL Google'da mevcut" durumunda.

## 23 Aralık 2026: uzun dönem kiralama sayfası güçlendirildi

**Başlangıç:** `/uzun-donem-arac-kiralama` 28 günde 40 gösterim, 0 tıklama, ortalama sıra 16,2.

**Sahibinin teyidi:** en fazla 24 ay; kilometre sınırı rakamla yazılmaz; ikame araç bireysel ve kurumsal herkese; birkaç aylık ve daha uzun kiralamada fiyat süreye göre teklifle.

**Yapılanlar (TR + EN, sayfa ve bot HTML'i aynı):**
- "Aracı Nerede Teslim Alırsınız?" bölümü: Aliağa, Manisa, İzmir Havalimanı, Bursa (ilgili sayfalara bağlantılı). Eski metin yalnızca Aliağa ofisini söylüyordu.
- SSS 4'ten 9'a çıktı: süre, fiyatın belirlenmesi, ikame araç, teslim yeri, gerekli belgeler.
- Giriş metni ve meta açıklaması yenilendi. Başlıklar değişmedi (28 Aralık kuralı).
- Arama formundaki süre sınırı 36 aydan 24 aya indi.

**Bilinmesi gereken:** sunucu online rezervasyonu 90 günle sınırlıyor; sayfa bu yüzden "3 aya kadar online, daha uzunu teklifle" diyor.

**Ölçüm:** 10 Ocak, diğer sayfalarla birlikte.

**Search Console (23 Aralık, sahibinin onayıyla):** `/uzun-donem-arac-kiralama` ve `/en/uzun-donem-arac-kiralama` için "Dizine eklenmesini iste" gönderildi; ikisi de "Dizine eklenmesi istendi" onayını verdi ve "URL Google'da mevcut" durumunda.

## 24 Aralık 2026: Foça ve Çandarlı sayfaları

**Sahibinin teyidi:** adrese teslim **en az 1 aylık** kiralamalarda yapılıyor. Foça ve Çandarlı'ya teslim var, araç aynı yerde geri bırakılabiliyor. Dikili'ye teslim yok. Teslim ücreti sayfaya yazılmayacak.

**Yapılanlar (TR + EN):**
- `/lokasyonlar/foca` ve `/lokasyonlar/candarli`: kendi metinleri, aylık fiyat listesi, 5'er soru. Günlük isteyenler Aliağa ofisine yönlendiriliyor.
- Rezervasyonda ikisi de Bursa gibi yalnızca aylık kiralamada (28+ gün) seçiliyor.
- Uzun dönem sayfasına iki teslim kartı eklendi. Genel SSS ve Aliağa sayfasındaki "adrese teslim" cevabına en az 1 ay şartı yazıldı.
- Adres üreten `slugify` büyük Ç, Ğ, Ö, Ş, Ü harflerini siliyordu ("Çandarlı" → `andarli`); düzeltildi. Mevcut adresler değişmedi.

**Beklenti:** bu yerler için henüz arama verisi yok; "foça araç kiralama" arayanların çoğu günlük araç istiyor olabilir. Ölçüm 10 Ocak'ta değil, Ocak sonunda anlamlı olur.

**Search Console (24 Aralık, sahibinin onayıyla):** `/lokasyonlar/foca`, `/lokasyonlar/candarli` ve `/en` karşılıkları için "Dizine eklenmesini iste" gönderildi; dördü de "Dizine eklenmesi istendi" onayını verdi. O an dördü de "URL Google'da yok" durumundaydı (sayfalar yeni).

**24 Aralık, iç bağlantılar:** Aliağa sayfasına (TR + EN) "İlgili sayfalar" bölümü eklendi; "Gezilecek yerler" yazısına Foça ve Çandarlı sayfalarının bağlantısı kondu (yönetim panelinden). Havalimanı rehberindeki adrese teslim cümlesine "en az 1 aylık kiralamalarda" şartı yazıldı.

## 28 Aralık için başlık önerileri (sahibi 24 Aralık'ta onayladı; 28 Aralık 2026'da uygulandı, commit 7ed5b79)

**Veri (23 Kas–20 Ara, yalnızca ana sayfa):** "aliağa araç kiralama" 95 gösterim, 5 tıklama, sıra 5,5; "aliağa rent a car" 59 gösterim, 1 tıklama, sıra 4,1. Sayılar küçük; Haritalar kutusu ve reklamlar organik sonuçların üstünde olduğu için düşük tıklamanın tek nedeni başlık değil.

| Sayfa | Şimdi | Öneri |
|---|---|---|
| Ana sayfa (TR) | Aliağa Araç Kiralama & Rent a Car \| 7/24, Depozitosuz – Rentwin | **Aliağa Araç Kiralama \| Depozitosuz Rent a Car – Rentwin** |
| Ana sayfa (EN) | Car Rental in Aliağa \| 24/7, No Deposit – Rentwin | **Aliağa Car Rental \| Rent a Car, No Deposit – Rentwin** |
| Ticari araç yazısı | Hangi Ticari Araç İşinize Uygun? Panelvan, Çift Kabin ve Yolcu Vanı Rehberi | **Hafif Ticari Araç Nedir? Panelvan ve Çift Kabin Seçme Rehberi** |

Ana sayfa açıklaması (TR): "Aliağa rent a car: Egea, Clio, Octavia, Fiorino ve çift kabin Transit. Depozito yok, günlük ve aylık fiyatlar açık. İzmir Havalimanı teslimi, online rezervasyon" (sondaki nokta, 160 karakter sınırı için uygulamada kaldırıldı).

Yazının adresi (slug) değişmez. Ana sayfa başlıkları ve açıklamaları iki yerde: `src/i18n/locales/{tr,en}/home.json` ve `backend/src/lib/seo-ld.js`. EN açıklama değişmez. Yazının başlığı yönetim panelinden değişir (`/admin/blog`). Değişiklikten sonra dört hafta başlıklara dokunulmaz; ölçüm 25 Ocak.

**28 Aralık, dizine ekleme:** `/`, `/en` ve `/blog/hangi-ticari-arac-isinize-uygun` için Search Console'dan istendi, üçü de onaylandı ("Dizine eklenmesi istendi"). Üçü de zaten dizindeydi.

**24 Aralık, "minibüs" çıkarıldı:** Sahibi filoda yolcu taşıyan minibüs olmadığını söyledi. Ana sayfa hizmet kartı, ticari araç ve fiyat sayfaları, araç kategorisi etiketi ("Panelvan") ve `llms.txt` düzeltildi (TR + EN). Yeni metinlerde minibüs / yolcu vanı yazılmaz. Ticari araç yazısının başlığındaki "Yolcu Vanı" 28 Aralık'ta değişecek.

**24 Aralık, `/depozitosuz-arac-kiralama` (TR + EN):** Yeni tanıtım sayfası. Sahibinin teyidi: kartta bloke ya da provizyon yok; **kredi kartı şart değil** (kimlik + ehliyet yeter); kural bütün araçlarda ve kiralamalarda geçerli; hasar, HGS ve cezalar sözleşmeye göre sonradan, belgesiyle tahsil edilir. SSS, konum ve uzun dönem sayfalarındaki "kiralayan adına kredi kartı gerekli" cümleleri kaldırıldı; bir test geri gelmesini engeller. Bağlantılar: alt menü, ana sayfa, Aliağa ve havalimanı sayfaları. Arama verisi başlangıçta 1 gösterim ("izmir havalimanı depozitosuz araç kiralama", sıra 42); ölçüm ocak sonu.

**25 Aralık:** `/depozitosuz-arac-kiralama` ve `/en/depozitosuz-arac-kiralama` için Search Console'dan dizine ekleme istendi, ikisi de onaylandı ("Dizine eklenmesi istendi"). O sırada ikisi de dizinde değildi.

## 25 Aralık 2026: ölçüm ve iç bağlantılar

**Ölçüm (25 Kas–22 Ara, önceki 28 güne göre):** gösterim 1.179 (444 idi), tıklama 42 (43 idi), ortalama sıra 20 (14 idi). Yeni sayfalar daha çok aramada, ama çoğunda henüz alt sıralarda çıkıyor; ortalama sıra bu yüzden düştü. "aliağa araç kiralama" 6., "aliağa rent a car" 3. sırada. Havalimanı sayfası 46 farklı aramada çıktı ama ortalama 72. sırada; bu aramalar çok rekabetli, 20 Aralık güçlendirmesinin etkisi 10 Ocak ölçümünde görülecek. Ticari araç yazısı, yapay zekâya sorulan türden uzun sorularda 5–11. sırada.

**Tarama (site haritasındaki 59 adres, Googlebot gibi):** hepsi 200, kırık iç bağlantı yok, yinelenen başlık ya da açıklama yok.

**Bulunan eksik:** Tarayıcılara verdiğimiz hazır sayfada (prerender) alt menü yoktu. `/blog`, `/lokasyonlar`, `/kampanyalar`, `/about` ve `/yorumlar` sayfalarına (TR + EN) o HTML içinde hiçbir iç bağlantı gelmiyordu; ziyaretçi ise alt menüde hepsini görüyordu.

**Yapılan:** Alt menünün 15 bağlantısı bütün hazır sayfalara eklendi (`renderSiteFooter`, `backend/src/lib/seo-ld.js`). Alt menüye yeni bağlantı eklenirse oraya da eklenmeli; bir test ikisini karşılaştırıyor. `/lokasyonlar` kartlarına her yerin kendi sayfasındaki giriş cümlesi kondu (ziyaretçi de görüyor). Blog listesinin hazır sayfasına yazı özetleri eklendi.

**Aynı gün, blog ve Bursa:** Her blog yazısının altına "Diğer yazılar" listesi eklendi (en yeni 5 yazı, otomatik; `blog.shared.js`). Aliağa ve Manisa sayfalarının "İlgili sayfalar" bölümüne "Bursa'da aylık araç kiralama" bağlantısı kondu (TR + EN); Bursa sayfasına daha önce yalnızca iki sayfadan bağlantı geliyordu.

**Bekleyen küçük işler:** 20 sayfanın açıklaması 160 karakterden uzundu; 19’u 26 Aralık’ta kısaltıldı (aşağıda).

## 26 Aralık 2026: ticari araç yazısına karşılaştırma bölümleri

**Neden:** `/blog/hangi-ticari-arac-isinize-uygun` yazısı uzun, soru biçimindeki aramalarda 5–11. sırada çıkıyor (kompakt mı orta boy mu, panelvan mı çift kabin mi, gün boyu sürüş konforu, uzun dönem kiralama). 25 Kas–22 Ara: 81 gösterim, 5 tıklama, sıra 14,3.

**Eklenen (admin → Blog, sahibinin onayıyla):**
- "Kompakt mı, orta boy mu, büyük panelvan mı?": yaklaşık yük hacimleri (Fiorino 2,5 m³, Doblo 3,3–4,4 m³, orta boy 6–9 m³, Ducato 8–17 m³). Rakamlar yabancı araç incelemelerinden; Türkiye’deki resmî teknik föyle karşılaştırılmadı, yazıda "yaklaşık" deniyor. Filoda orta boy panelvan olmadığı açıkça yazıyor.
- "Panelvan mı, çift kabin kamyonet mi?" ve "Gün boyu direksiyondaysanız nelere bakmalısınız?"
- Sık sorulanlara "Uzun dönem kiralamada hangi hafif ticari araç daha uygun?" (uzun dönem sayfasına bağlantılı).
- Opel Combo yeniden yayında olduğu için eklendi: günlük 3.500, aylık 47.500 TL + KDV.

**Dikkat:** fiyat ya da filo değişirse bu yazı elle güncellenmeli (Fiorino, Combo, Doblo, Ducato, Transit Çift Kabin, NPR fiyatları yazıyor). Başlık 28 Aralık’ta zamanlanmış görevle değişecek. Ölçüm 25 Ocak.

## 26 Aralık 2026: ana sayfaya "rent a car / oto kiralama / araba kiralama"

**Canlı arama (26 Aralık, oturumsuz Google, uygulamanın tarayıcısı):**

| Arama | Haritalar kutusu | Organik |
|---|---|---|
| aliağa araç kiralama | 3. (Ensar 34 yorum, Gümüş 9, Rentwin 10) | 6. (fiyat sayfası) |
| aliağa rent a car | kutuda yok | ilk 9 sonuçta yok |

**Neden:** Ana sayfanın görünen metninde "rent a car", "oto kiralama", "araba kiralama", "kiralık araba" ve "kiralık araç" hiç geçmiyordu; "rent a car" yalnızca başlık etiketindeydi. Aynı aramada üstte çıkan aliagarentacar.com ve sairturizm.com bu kelimeleri ara başlıklarında kullanıyor. 28 Kas–24 Ara’da bu kelimelerle ana sayfa: rent a car 57 gösterim (1 tıklama, sıra 6), oto kiralama 19 (0), araba kiralama 18 (1), kiralık araba 11 (1).

**Yapılan (TR + EN, `home.json` → `localGuide`):**
- "Aliağa’da Araç Kiralama" bölümü iki paragrafa indi; altına "Aliağa rent a car: sık sorulanlar" (4 soru) geldi. Yaş, ehliyet, havalimanı bilgisi paragraflardan cevaplara taşındı, tekrar yok.
- "Popüler Araçlar" → "Popüler Kiralık Araçlar"; "Günlük Binek Araç" → "Günlük Araba Kiralama".
- Bir test bu kelimelerin botlara giden ana sayfada bulunduğunu kontrol ediyor.
- Başlık etiketine dokunulmadı; 28 Aralık’ta zaten değişecek. İki değişiklik iki gün arayla olduğu için etkileri ayrı ayrı ölçülemez.

**Dizinler:** 8 Aralık’taki Yandex düzeltmesi yayında (ad, "Oto kiralama", yeni adres, 24 saat açık). Bing’de "rentwin" aramasında site, Aliağa sayfası, Yandex, Facebook, Instagram ve YouTube çıkıyor.

**Hız:** PageSpeed günlük kotası doluydu, ölçülemedi. Ana paket 1.006 KB (sıkıştırılmış ~320 KB); en kolay kazanç yalnızca tanıtım ve lokasyon sayfalarının kullandığı metinleri (sıkıştırılmış ~23 KB) o sayfalarla birlikte yüklemek. Sıralamaya etkisi yok (gerçek kullanıcı verisi yok), acele değil.

**Ölçüm:** 10 Ocak ara bakış, 25 Ocak karşılaştırma ("aliağa rent a car", "oto kiralama", "araba kiralama", "kiralık araba").

## 26 Aralık 2026: lokasyon sayfaları ve havalimanı yazısı

**Bulunan:** Ana sayfadaki kelime eksiği başka sayfalarda da vardı. Havalimanı, Bursa, Foça ve Çandarlı sayfalarında "rent a car", "oto kiralama", "araba kiralama" ve "kiralık" hiç geçmiyordu; Manisa’da yalnızca "rent a car" vardı. Havalimanı sayfasında "havaalanı" da yoktu, oysa bu yazımla 27 günde 43 gösterim var. "araba kiralama" 26, "rent a car" 14 gösterim getiriyor (havalimanı sayfası).

**Yapılan:**
- Bu sayfalarda birkaç soru ve cümle bu kelimelerle yeniden yazıldı (yeni bilgi yok). İngilizce Bursa, Manisa ve havalimanı sayfalarına "car hire" eklendi ("car hire bursa" 10 gösterim).
- Fiyat sayfasına bilerek dokunulmadı: Aliağa aramalarında ana sayfayla yarışıyor.
- **Havalimanı yazısı** (`/blog/izmir-adnan-menderes-havalimani-nda-arac-kiralama-rehberi`, admin → Blog) 198 kelimeden 419 kelimeye çıktı: terminal, aynı gün teslim, fiyatı oluşturan kalemler, iade, Aliağa’ya süre, iki soru. Lokasyon sayfası, fiyat listesi, depozitosuz sayfası ve iki yazıya bağlantı veriyor.

**Neden yazı:** Aynı aramalarda yazı sayfadan çok önde. "izmir havalimanı araç kiralama": yazı 18. (11 gösterim), lokasyon sayfası 73. (32 gösterim). "adnan menderes havalimanı rent a car": yazı 14. Rekabet yüksek; ilk sayfa garanti değil.

**Ölçüm:** 10 Ocak ara bakış, 25 Ocak karşılaştırma.

## 26 Aralık 2026: uzun sayfa açıklamaları kısaltıldı

160 karakterden uzun açıklama 20 sayfadan 1 sayfaya indi (370621d). Google uzun açıklamanın sonunu kesiyordu.

- **Kod:** araçlar (TR/EN), Aliağa ve havalimanı lokasyonu (TR/EN), kurumsal (EN) ve tüm araç modeli sayfaları. Model sayfalarında sondaki "online rezervasyon" çıktı, "Depozito yok, havalimanı teslimi." kaldı. Aliağa açıklamasından "24 saat açık" da çıktı.
- **Blog (admin → Blog, özet alanı):** proje ekipleri, gezilecek yerler, günlük mü uzun dönem mi, havalimanı rehberi. Başlık ve içerik değişmedi.
- **Bilerek bırakılan:** ticari araç yazısı (170 karakter). Başlığı 28 Aralık’ta değişecek; aynı anda ikisi değişirse ölçüm karışır. Ana sayfanın açıklaması da 28 Aralık’ta değişiyor.
- Yeni test: sabit sayfalarda ve lokasyonlarda açıklama 160 karakteri geçemez.

Sayfa açıklaması sıralamayı doğrudan etkilemez; sonuçta görünen metni, dolayısıyla tıklamayı etkiler.

## 26 Aralık 2026: çift kabin kamyonet sayfası

**Neden:** Transit Çift Kabin filonun en kalabalık modeli (45 aracın 14’ü), ama "çift kabin kamyonet kiralama" için ayrı sayfa yoktu. Search Console’da bu konudan 3 ayda yalnızca 7 gösterim vardı. Google ise "kiralık çift kabin transit", "çift kabin transit kiralama", "günlük kamyonet kiralama izmir", "şoförsüz kiralık kamyonet izmir" aramalarını öneriyor.

**Yapılan (9fceebe):** `/cift-kabin-kamyonet-kiralama` ve `/en/cift-kabin-kamyonet-kiralama`.
- Landing bileşeninin yeni varyantı (`crewCab`): önce Transit Çift Kabin, sonra kapalı alan isteyenler için panelvanlar. "Başlayan fiyat" yalnızca Transit’ten hesaplanır (`priceOf`).
- Isuzu NPR bilerek listede yok: sahibi satacak (26 Aralık). Sistemde "panelvan" olarak kayıtlı, bu yüzden kodda adıyla dışarıda bırakıldı.
- Bağlantılar: her sayfanın alt menüsü, ticari sayfadaki "Çift Kabin Kamyonet" kartı, ticari araç yazısı.
- Sahibinin teyit ettiği bilgiler: şoförsüz kiralanır, bireysel müşteri bir günlüğüne eşya taşımak için kiralayabilir, kasa açık, 7 kişi (3 + 4), B sınıfı ehliyet.

**Aynı gün fiyat:** Transit günlük 9.000 TL’den 4.500 TL’ye indi, aylıklar aynı kaldı; Taliant günlük 5.000 TL’den 3.000 TL’ye indi. Ticari araç yazısındaki Transit fiyatı ve 30 günlük hesap da güncellendi.

**Dizine ekleme:** Türkçe sayfa için 26 Aralık’ta Search Console’dan istendi (sahibinin onayıyla), öncelikli tarama sırasına alındı. İngilizce sayfa için istek gönderilmedi; Google onu site haritası ve hreflang ile bulur.

**Ölçüm:** 25 Ocak’ta bu sayfanın gösterimleri ve "çift kabin / kamyonet / transit" aramaları.

## 27 Aralık 2026: haftalık SEO ajanı

Sahibinin isteğiyle her Pazartesi sabahı çalışan bir görev kuruldu (`rentwin-seo-haftalik`). Yetkisi, dokunma takvimi, iş listesi ve haftalık kayıtları: [ajan-gunlugu.md](ajan-gunlugu.md).

Ölçüm araçları (`backend/` klasöründen):
- `npm run seo:audit`: canlı sitenin bütün sayfalarını Googlebot gibi gezer; kırık bağlantı, kopya başlık, H1, canonical, açıklama uzunluğu.
- `npm run gsc -- queries --match kamyonet` ya da `--page /lokasyonlar/bursa`: hangi arama hangi sayfayı gösteriyor, önceki dönemle yan yana.
- `npm run gsc -- performance`, `inspect`, `sitemaps submit`: önceki gibi.
