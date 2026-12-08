# obilet'te araç kiralama: Foça

3 Aralık 2026'da sahibinin isteğiyle başlandı: "obilet üzerinden Foça bölgesinde araç kiralama için kendi aracımızı koymak istiyoruz."

## Özet

- **Foça'da obilet'te hiç araç yok.** obilet Foça'yı alış noktası olarak tanıyor ("Foça, İzmir", kod 232), ama arama boş dönüyor: 4–5 Aralık 2026'da da, 15–22 Temmuz 2027'de de sonuç 0. obilet yakındaki bir noktadan araç da önermiyor. Rentwin Foça'ya girerse orada tek firma olur.
- **Aliağa obilet'te bir nokta değil.** "Aliağa" yazınca yalnızca Alaçatı çıkıyor. Bölgede obilet'in tanıdığı en yakın nokta Foça.
- **Küçük firmalar kabul ediliyor.** obilet 2022'den beri araç kiralıyor ve 150'den fazla firma listeliyor. İzmir Havalimanı listesinde büyük markaların yanında yorumu az ya da hiç olmayan küçük firmalar da var (NoktAutos, Alsac, EMR, Eser, Mgn, Grirent).
- **Firmalar obilet'e yazılım bağlantısıyla giriyor.** Araç, fiyat ve müsaitlik firmanın kiralama yazılımından XML/web servisiyle obilet'e gidiyor; obilet'te yapılan rezervasyon ve iptaller firmanın sistemine düşüyor. Eganis ve Rentrom gibi kiralama yazılımları obilet'i bağlandıkları platformlar arasında sayıyor; aynı listede Yolcu360, Renticar, Enuygun, Turna, Rentalcars da var.
- **Firmalar için başvuru sayfası yok.** obilet'in sitesinde tedarikçi başvurusu ya da iş ortaklığı adresi bulunamadı. Yayımlanan tek iletişim adresi `destek@obilet.com`. Komisyon oranı ve sözleşme koşulları obilet'ten öğrenilecek.

## Müşteri ve ödeme akışı (obilet yardım merkezi)

- Kira bedeli obilet'te ödeniyor. Kampanya indirimleri de obilet tarafında (ör. Aralık'ta "ARALIK" kodu, %30).
- **Ofiste ödenen:** alış ve bırakış noktası farklıysa tek yön ücreti, varsa "ofis hizmet bedeli".
- **Depozito:** aracı teslim ederken sürücünün kendi adına kredi kartından alınıyor. Tutarı firma ve araç grubuna göre firma belirliyor. Banka kartıyla depozito alınmıyor.
- **Yaş ve ehliyet yılı şartını firma belirliyor;** obilet bunları listede gösteriyor.

## Pazar: obilet, İzmir Adnan Menderes Havalimanı

| Dönem | Firma / araç | Egea günlük | Fiorino, Doblo, Courier günlük |
|---|---|---|---|
| 4–5 Aralık 2026 | 26 firma, 330 araç | ~900–1.300 TL | ~920–1.280 TL |
| 15–22 Temmuz 2027 | 25 firma, 466 araç | 2.158 TL en düşük, 3.382 TL ortanca | 2.099 TL en düşük, 3.463 TL ortanca |

- **Aralık'taki diğer modeller:** Clio ~1.000–1.500 TL, Sandero ~990–1.600 TL, Taliant ~1.190–1.720 TL. Jumpy tek firmada var: ~4.480 TL.
- **Koşullar:** depozito çoğunlukla 3.000–10.000 TL, km sınırı günde 250–500. Firmaların çoğunda en düşük yaş 21, ehliyet 1–2 yıl.
- **Rentwin'in fiyatı:** sitedeki günlük fiyat 2.500 TL + KDV (yaklaşık 3.000 TL). Bu, kışın obilet'teki fiyatların 2–3 katı; yazın ortalamanın içinde.
- **Foça için:** Foça'da rakip olmasa da müşteri havalimanı fiyatlarını görüyor. obilet için ayrı, sezona göre değişen bir fiyat listesi gerekir. Foça'da talep yaz aylarında (Haziran–Eylül).

## Seçenekler

1. **obilet ile doğrudan anlaşma ve Rentwin'e obilet bağlantısı (seçildi, 6 Aralık 2026).** Sahibi: "broker programını biz kendi yazılımımıza yapamaz mıyız kendimiz". Broker programı kullanılmayacak.
   - obilet'ten tedarikçi entegrasyon dokümanı istenir.
   - Rentwin backend'ine araç grupları, fiyat, müsaitlik, rezervasyon ve iptal bağlantısı yazılır.
   - obilet rezervasyonu panelde rezervasyon olarak düşer; aynı aracın iki kez kiralanması engellenir.
   - Rentwin kendi yazılımını kullandığı için ikinci bir yazılıma gerek kalmaz.
2. **Hazır kanal yazılımı (Rentrom, Eganis vb.).**
   - obilet, Yolcu360, Renticar ve Enuygun'u tek panelden yönetir.
   - Ancak filo, fiyat ve müsaitlik ikinci bir yazılımda tutulur. Bu ücretli ve Rentwin paneliyle çakışma riski taşır.
3. **obilet'in elle yönetilen bir paneli varsa onunla başlamak.** Varsa en hızlı yol; obilet'e sorulacak.

## Foça için verilecek kararlar (sahibi)

- **Teslim şekli:** Foça'da sabit bir teslim noktası mı (ör. bir otel ya da otoparkla anlaşma), yoksa Foça içinde adrese teslim mi? Aliağa ofisinden Foça yaklaşık 25–30 km.
- **Araçlar:** Turist talebi için binek (Egea, Clio, Sandero, Taliant, C3, Octavia). Otomatik vitesli araç sayısı önemli, obilet'te ayrı bir filtre var. Ticari araçlar (Transit Çift Kabin) Foça'da turistten çok iş için.
- **Fiyat:** sezona göre, obilet komisyonu düşülerek hesaplanır.
- **Koşullar:** depozito (sitede "depozitosuz" yazıyor; obilet'te 0 TL depozito öne çıkabilir ama risk kararı sahibinde), km sınırı, yaş ve ehliyet yılı.
- **Takvim:** yaz sezonundan önce, en geç Mayıs 2027'de listede olmak.

## Sıradaki adımlar

1. ~~obilet'e yazmak~~: 3 Aralık'ta `destek@obilet.com`'a gönderildi. 4 Aralık'ta yanıt geldi; 6 Aralık'ta başvuru `arackiralama@obilet.com`'a gönderildi. 8 Aralık'ta obilet bilgi formu istedi, aynı gün dolduruldu ve gönderildi (aşağıda). Değerlendirme sonucu bekleniyor.
2. obilet'in isteyeceği belgeler hazırlanır. Kesin liste obilet'ten gelecek; platformların genelde istedikleri: vergi levhası, ticaret sicil gazetesi veya faaliyet belgesi, imza sirküleri, IBAN, filo listesi, sigorta ve kasko bilgisi, ofis adresi, kiralama koşulları.
3. obilet'in teknik dokümanı gelince Rentwin'e bağlantı yazılır ve önce test ortamında denenir.
4. Siteye "Foça" teslim noktası ve sayfası eklenir; Google'da Foça aramalarında da görünür.

## obilet'e e-posta

**3 Aralık 2026, 15:08:** sahibinin onayıyla ("Evet, gönder") info@rentwin.com.tr'den `destek@obilet.com` adresine gönderildi; Gönderilenler'de doğrulandı. İmza Ali Koçan, şirket unvanı eklenmedi. Yanıt gelince bu bölüme yazılacak; yanıtlara sahibinin onayı olmadan cevap verilmez.

Gönderilen metin (imzanın son hâli: Ali Koçan, Rentwin Araç Kiralama, telefon ve e-posta, Atatürk Mah. 356 Sk. No: 16/31, Aliağa / İzmir, rentwin.com.tr):

> **Konu:** Araç kiralama tedarikçisi olarak obilet'e katılım – Rentwin Araç Kiralama (Aliağa / Foça)
>
> Merhaba,
>
> İzmir Aliağa'da faaliyet gösteren Rentwin Araç Kiralama olarak obilet'in araç kiralama bölümünde tedarikçi olarak yer almak istiyoruz.
>
> obilet'te Foça kayıtlı bir alış noktası, ancak şu anda Foça için araç sunulmuyor. Foça'da teslimle bu boşluğu doldurmak istiyoruz.
>
> - Filomuzda 39 araç var; aralarında binek (Fiat Egea, Renault Clio, Dacia Sandero, Renault Taliant, Skoda Octavia), hafif ticari (Fiat Fiorino, Doblo, Ford Courier), minibüs (Citroën Jumpy SpaceTourer) ve kamyonet (Ford Transit Çift Kabin) bulunuyor.
> - Kendi kiralama yazılımımız var; araç, fiyat ve müsaitliği API/XML ile bağlayabiliriz.
>
> Tedarikçi başvuru süreci, istenen belgeler, komisyon ve ödeme modeli ile teknik entegrasyon dokümanı hakkında bilgi verebilir misiniz? İlgili ekibinizin iletişim bilgisini de rica ederiz.
>
> Saygılarımızla,
> [Ad Soyad]
> [Şirket unvanı]
> Rentwin Araç Kiralama
> 0507 350 31 35 · info@rentwin.com.tr · rentwin.com.tr

## obilet'in yanıtı ve başvuru (4–6 Aralık 2026)

**4 Aralık 17:39, obilet Müşteri Deneyim Ekibi** (talep no 6DXD1Y-04ZG2): başvuru `arackiralama@obilet.com` adresine e-postayla yapılmalı. E-postada yetkilinin adı soyadı, e-posta adresi ve telefonu olmalı, talep kısaca anlatılmalı. Broker (aracı firma) programı kullanılıyorsa belirtilmeli. Talep alınınca ilgili ekip değerlendirecek.

**6 Aralık, başvuru e-postası** `arackiralama@obilet.com`'a gönderildi (sahibinin onayıyla, "Evet, gönder"):
- Konu: "Araç kiralama tedarikçi başvurusu – Rentwin Araç Kiralama (Aliağa / Foça)".
- Yetkili Ali Koçan, info@rentwin.com.tr, 0507 350 31 35, firma adresi.
- Foça'da teslim, havalimanı teslimi, 39 araçlık filo listesi, 7/24 ofis.
- "Broker programı kullanmıyoruz. obilet bağlantısını, obilet'in tedarikçi dokümanına göre kendi kiralama yazılımımızda yapacağız."
- İstenen: belgeler, komisyon ve ödeme modeli, teknik entegrasyon dokümanı.

**Gönderim hatası:** İlk gönderim (19:06) Outlook'taki bir hata yüzünden info@rentwin.com.tr yerine sahibinin kişisel e-posta adresinden çıktı. Sahibinin onayıyla aynı e-posta 19:12'de info@rentwin.com.tr'den yeniden gönderildi. En üstüne şu not eklendi: "Bu başvuru az önce yanlışlıkla kişisel e-posta adresimden gitti. Lütfen yazışmalar için bu adresi (info@rentwin.com.tr) esas alınız." obilet'in yanıtı kişisel adrese de gelebilir; ikisi de kontrol edilmeli.

Yanıtlara sahibinin onayı olmadan cevap verilmez.

## Bilgi formu (8 Aralık 2026)

**8 Aralık 08:37, `arackiralama@obilet.com`:** başvuruyu değerlendirmeye almak için şu bilgiler istendi: firma unvanı, web sitesi, kullanılan yazılım sistemi, hizmet verilen lokasyonlar, hizmet verilen bölge, filo araç adedi, yetkili kişi ve telefon.

**8 Aralık 18:44, yanıt** info@rentwin.com.tr'den gönderildi (sahibinin onayıyla, "Evet, gönder"; Gönderilenler'de doğrulandı). Sahibinin kararları:
- Firma unvanı: ŞAİR TURİZM OTO KİRALAMA NAKLİYAT İLETİŞİM İNŞAAT TAAHHÜT SANAYİ VE TİCARET LİMİTED ŞİRKETİ (Rentwin Araç Kiralama markasıyla). MOVİLO değil.
- Lokasyonlara Manisa ofisi (Yunusemre) de eklendi.

Gönderilen bilgiler: rentwin.com.tr; kendi web tabanlı kiralama yazılımı, broker yok, obilet bağlantısı tedarikçi dokümanına göre bu yazılımda yapılacak; Aliağa ofisi (7/24), Manisa ofisi, Foça'ya teslim, İzmir Adnan Menderes Havalimanı'na teslim; bölge İzmir (Aliağa, Foça, havalimanı) ve Manisa; 39 araç (binek, hafif ticari, panelvan, minibüs, kamyonet); yetkili Ali Koçan ve telefonu.

## Kaynaklar

- obilet araç arama: Foça (`/araclar/232-232/...`) ve İzmir Adnan Menderes Havalimanı (`/araclar/26-26/...`), 3 Aralık 2026.
- obilet yardım merkezi: "Ofiste Ödenecek Tutar", "Depozito nedir", "Banka kartı ile depozito", "Ehliyet yılı" makaleleri.
- blog.obilet.com/kurumsal/hakkimizda (iletişim: destek@obilet.com; araç kiralama 2022'de başladı).
- obilet.com/en/rentacar (150'den fazla firma).
- eganisyazilim.com (broker API, obilet listede), rentrom.com (broker entegrasyonu, obilet listede).
