# Kurumsal teklif e-postaları (Aliağa firmaları)

Aliağa Ticaret Odası üyelerinden çıkarılan iletişim listesine (`C:\temp\Aliaga-Firmalar-Iletisim-Listesi.xlsx`, 17 Kasım 2026) gönderilecek araç kiralama teklif e-postaları. Liste kişisel/firma iletişim bilgisi içerdiği için bu depoya eklenmedi.

**26 Kasım 2026'dan beri e-postalarda fiyat yok** (sahibi: "fiyat belirtmeden ilerleyeceğiz"). Firma araç tipini, adedini ve süreyi yazınca özel teklif verilir. 1. partideki 39 firmaya 17 Kasım fiyatlarıyla (sitedeki `/arac-kiralama-fiyatlari`) giden metin gitti. Metindeki her avantaj sitede zaten yazan bir bilgi (depozito yok, şirkete fatura, bakım ve muayene takibi, havalimanı teslimi, 7/24 açık ofis, toplu kiralama). Bağlantı verilen site sayfaları fiyatları göstermeye devam ediyor.

## Gönderim planı (17 Kasım 2026)

- **Alıcılar:** "İletişim Bulunanlar" sayfasından e-postası olan, önceliği Düşük olmayan firmalar; aynı adresi paylaşan şubeler birleştirildi; perakende zincirleri, Rentwin'in kendi şirketleri (Şair Turizm, Movilo) ve araç kiralama rakipleri (NACE 77.1) çıkarıldı. Sonuç: **175 adres** (45 büyük tesis şablonu, 130 KOBİ şablonu).
- **Takvim:** iş günlerinde günde en fazla 40: 18, 19, 20, 23 Kasım (40'ar) ve 24 Kasım (15).
- **Gönderen:** info@rentwin.com.tr, webmail https://webmail.maillb.com (Atak Domain "Mail LB"; 26 Kasım itibarıyla yeni arayüz `/app/`); oturumu sahibi açar. Gönderim Claude in Chrome ya da uygulamanın kendi tarayıcısıyla yapılır. İmza: Ali Koçan.
- **Akış:** Zamanlanmış görev `rentwin-b2b-teklif-epostalari` her iş günü ~09:30'da o günün partisini ve örnek metinleri gösterir, webmail'e kendi adresine örnek taslak kaydeder, **sahibinin sohbette açık onayını bekler**, sonra tek tek gönderir. Geri dönen ve "çıkmak istiyorum" diyen adresleri işaretler; yanıtlara cevap vermez.
- **Dosyalar (depoda değil):** `C:\temp\rentwin-b2b\send-plan.json` (alıcı, konu, metin, durum), `Gonderim-Plani.xlsx` (takip tablosu), `mark.cjs` (durum kaydı).
- Tüm partiler bitince görev kendini kapatır ve yanıt vermeyenlere tek bir hatırlatma (Şablon 3) için ayrı görev önerir.

18 Kasım 2026: sahibinin isteğiyle Citroën C3, Isuzu NPR3D ve Fiat Ducato tekliflerden çıkarıldı (şablonlar ve bekleyen tüm e-postalar).

26 Kasım 2026: sahibinin isteğiyle fiyatlar çıkarıldı. Bekleyen 136 e-posta (40 büyük tesis, 96 KOBİ) yeni metinlere geçirildi; fiyat listesi yerine "Filomuzdan bazı araçlar", sonunda "Fiyat; araç tipine, adedine ve süreye göre belirleniyor". Şablon 1'in konusundan "teklifi" çıktı, bağlantısı fiyat sayfası yerine `/uzun-donem-arac-kiralama`. Hatırlatma (Şablon 3) her iki gruba uyacak şekilde fiyattan bahsetmiyor. Eski plan `send-plan.before-fiyatsiz.json` olarak saklandı.

**26 Kasım 2026, 1. partinin sonuçları (gelen kutusu):** 40 e-postanın 34'ü teslim edildi. 6'sı ulaşmadı:
- Tüpraş: posta kutusu dolu.
- Ege Hurda: alan adı yok.
- Erdem İnşaat: adres yok.
- Ege Gemi, İnaltaş İnşaat ve GDK Endüstriyel: alıcının sunucusu e-postayı spam saydı (cPanel filtresi, skor 152–164).

Rentwin tarafı temiz: gönderen sunucu (smx2.atakmail.com, 185.46.43.50) SPF aralığında, ters DNS doğru, DKIM (`mail` seçicisi) ve DMARC var, Spamhaus/SpamCop/Barracuda'da değil. **Güneş Paslanmaz 19 Kasım'da yanıt verdi** (HGS'nin faturaya nasıl yansıdığı ve iki kez KDV eklenip eklenmediği, km sınırı, Egea'da iskonto var mı); 26 Kasım itibarıyla yanıtlanmadı.

**26 Kasım 2026, 2. parti:** Tüpraş (kurumsal.iletisim@) dahil 40 e-posta, fiyatsız metinle, sahibinin onayıyla uygulamanın tarayıcısından gönderildi; hepsi Gönderilenler'de. Webmail'in arayüzü değişti (`/app/`, Svelte), 18 Kasım'daki IceWarp seçicileri artık geçersiz. Görevdeki teknik notlar yenilendi.

Aynı gün 2 geri dönüş:
- Demar Marine: adres yok (Office 365).
- Ark Halat: spam reddi, skor 164.

Ark Halat ve Ege Gemi aynı barındırma firmasında (aysima.net) ve ikisi de aynı skorla reddetti; metin farklı olduğu hâlde (fiyatlı ve fiyatsız) skor değişmedi. Sebep büyük ihtimalle o sunucunun kendi kuralı. Gönderen IP'si 10 küçük kara listede daha (UCEPROTECT, SORBS, PSBL, Mailspike vb.) sorgulandı, hiçbirinde yok. Bu firmalara telefonla ulaşmak daha doğru.

**Güneş Paslanmaz'a yanıt (26 Kasım, 11:36, sahibinin onayıyla, muhasebe@ bilgide):**
- HGS ödenen tutarla, kapsadığı tarih aralığı yazılarak yansıtılır, üstüne KDV eklenmez.
- Aylık kiralamada araç başına 3.000 km dahil, aşım km başına 6 TL + KDV.
- Adet ve süreye göre iskonto var; net teklif için araç sayısı ve süre soruldu.

Sahibine ayrıca telefonla aranması önerildi.

**Gönderim kaydı:** 18 Kasım 2026, 1. parti: 40 e-posta gönderildi (sabahki görev webmail oturumu kapalı olduğu için durdu; sahibinin onayıyla ana oturumdan gönderildi). 1 geri dönüş: info@tupras.com.tr (alıcının posta kutusu dolu; alternatif kurumsal.iletisim@tupras.com.tr, sahibinin onayı gerekir). 1 otomatik yanıt ("ilgili ekiplere iletildi"). Kalan 135 firma iş günü partileriyle (19, 20, 23, 24 Kasım).

## Gönderirken

- **Kimden:** Mümkünse `info@rentwin.com.tr` adresinden. Gmail gibi ücretsiz adresler firmalarda daha sık spam'e düşer.
- **Kime:** Her firmaya ayrı e-posta. Toplu gönderecekseniz adresleri **Gizli (BCC)** alanına yazın; "Kime"ye toplu yazılırsa herkes birbirinin adresini görür.
- **Hız:** Yeni bir adresten günde 30–50 e-postayla başlayın, tepki geldikçe artırın. Bir günde yüzlerce e-posta spam sayılabilir.
- **Sıra:** Excel'de "Öncelik" sütunu "Çok yüksek" ve "Yüksek" olanlarla başlayın. "Kontrol Edilecekler" sayfasındakilere göndermeden önce sitesine bakın.
- **Listeden çıkma:** Her e-postanın sonunda çıkma cümlesi var. "Almak istemiyorum" diyen firmayı Excel'de işaretleyin ve bir daha yazmayın.
- **Takip:** Yanıt vermeyenlere 7–10 gün sonra bir kez "Hatırlatma" e-postası gönderin, daha fazla değil.
- **Kişiselleştirme:** `[Firma Adı]` yerine firmanın kısa adını yazın (ör. "Ege Gübre"), uzun ticari unvanı değil. Büyük firmalarda e-postayı satın alma birimine yönlendirmelerini isteyin (şablon 1).

Site bağlantılarındaki `utm_` kodu, bu e-postalardan siteye gelenleri Google Analytics'te ayrı görmek içindir.

---

## Şablon 1: Büyük tesisler (rafineri, petrokimya, liman, çelik)

**Konu:** Aliağa'dan kurumsal araç kiralama — Rentwin Araç Kiralama

```
Sayın Yetkili,

[Firma Adı] Satın Alma / İdari İşler birimine iletilmesini rica ederim.

Aliağa'da faaliyet gösteren Rentwin Araç Kiralama olarak tesisinizin binek ve ticari araç ihtiyaçları için günlük ve aylık kiralama hizmeti sunuyoruz. Ofisimiz Aliağa merkezde; araç teslimi, değişimi ve sözleşme işlemleri için İzmir'e gitmenize gerek kalmıyor.

Filomuzdan bazı araçlar:
- Binek: Fiat Egea, Renault Clio, Renault Taliant ve Skoda Octavia (otomatik)
- Ticari: Fiat Fiorino, Fiat Doblo, Ford Transit Çift Kabin
- Personel taşıma: Citroën Jumpy SpaceTourer (otomatik)

Kurumsal kiralamalarda:
- Depozito almıyoruz; fatura şirket ünvanınıza düzenlenir.
- Periyodik bakım ve muayene takibi bizde.
- Aynı modelden birden fazla araçla ekipler için toplu kiralama yapabiliyoruz.
- Kilometre limiti ve aşım ücreti sözleşmede açıkça yazılır.
- Ofisimiz 7/24 açık; talep ederseniz İzmir Adnan Menderes Havalimanı'nda da teslim ediyoruz.

Kurumsal ve uzun dönem kiralama:
https://rentwin.com.tr/uzun-donem-arac-kiralama?utm_source=email&utm_medium=b2b&utm_campaign=aliaga-kurumsal

Fiyat; araç tipine, adedine ve kiralama süresine göre belirleniyor. İhtiyacınızı iletirseniz size özel teklifimizi aynı gün gönderelim.

Saygılarımla,

[Ad Soyad]
Rentwin Araç Kiralama
0507 350 31 35 · info@rentwin.com.tr
Atatürk Mah. 356 Sk. No: 16/31, Aliağa / İzmir
rentwin.com.tr

Bu e-postayı almak istemiyorsanız yanıt olarak bildirmeniz yeterlidir; size tekrar yazmayız.
```

---

## Şablon 2: KOBİ'ler (inşaat, gemi söküm, makina, lojistik, hizmet müteahhitleri)

**Konu:** [Firma Adı] için aylık ticari araç kiralama — Aliağa

```
Merhaba [Firma Adı] ekibi,

Aliağa'dan Rentwin Araç Kiralama olarak yazıyorum. Şantiye, saha ve servis işleriniz için panelvan, çift kabin kamyonet ve binek araçları günlük ya da aylık kiralıyoruz.

Filomuzdan bazı araçlar:
- Fiat Fiorino
- Fiat Doblo
- Ford Transit Çift Kabin
- Binek: Fiat Egea ve diğer modeller

Depozito almıyoruz, faturayı şirketinize kesiyoruz. Aynı modelden birden fazla aracımız olduğu için ekibinize toplu araç verebiliyoruz. Bakım ve muayene takibi bizde; ofisimiz Aliağa'da ve 7/24 açık.

Ticari araçlarımız:
https://rentwin.com.tr/ticari-arac-kiralama?utm_source=email&utm_medium=b2b&utm_campaign=aliaga-kobi

Fiyat; araç tipine, adedine ve süreye göre belirleniyor. Kaç araca, ne kadar süreyle ihtiyacınız olduğunu yazarsanız size özel teklif hazırlayayım. Telefonla da ulaşabilirsiniz: 0507 350 31 35.

İyi çalışmalar,

[Ad Soyad]
Rentwin Araç Kiralama
0507 350 31 35 · info@rentwin.com.tr · rentwin.com.tr

Bu tür e-postaları almak istemiyorsanız yanıt olarak bildirmeniz yeterli.
```

---

## Şablon 3: Hatırlatma (yanıt gelmeyenlere bir kez)

1 Aralık 2026'da yenilendi. Eski taslak konuya "Ynt:" yazıyordu; bu, e-postayı bir yanıtmış gibi gösterdiği için kaldırıldı. Yeni metin sahibinin sonraki kurallarına uyuyor: fiyat yok, önce Ford Transit Çift Kabin ve binek, yalnızca model adları, çıkma cümlesi ve tam imza var. Asıl metin `C:\temp\rentwin-b2b\hatirlatma-sablon.cjs` dosyasında. `{F}` firmanın kısa adı, `{D}` ilk e-postanın tarihi ("18 Kasım'da"). Konu: **"Hatırlatma: " + ilk e-postanın konusu**, alıcı ilk e-postayı kolayca bulsun diye.

**Büyük tesis:**

```
Sayın Yetkili,

{D} {F} için araç kiralama hizmetimizi tanıtan bir e-posta göndermiştim. Gözden kaçmış olabileceğini düşünerek kısaca hatırlatmak istedim.

Rentwin Araç Kiralama olarak Aliağa'da tesisinizin araç ihtiyaçları için günlük ve aylık kiralama yapıyoruz:
- Ford Transit Çift Kabin
- Binek: Fiat Egea, Renault Clio, Renault Taliant, Skoda Octavia
- Depozito yok, fatura şirket ünvanınıza; bakım ve muayene takibi bizde; ofisimiz 7/24 açık.

Araç ihtiyacınız olduğunda araç tipini, adedini ve süreyi yazmanız yeterli; size özel teklifimizi aynı gün iletelim. E-posta doğru birime ulaşmadıysa Satın Alma / İdari İşler birimine iletmenizi rica ederim.

Kurumsal ve uzun dönem kiralama:
https://rentwin.com.tr/uzun-donem-arac-kiralama?utm_source=email&utm_medium=b2b&utm_campaign=aliaga-hatirlatma

Saygılarımla,

Ali Koçan
Rentwin Araç Kiralama
0507 350 31 35 · info@rentwin.com.tr
Atatürk Mah. 356 Sk. No: 16/31, Aliağa / İzmir
rentwin.com.tr

Bu e-postayı almak istemiyorsanız yanıt olarak bildirmeniz yeterlidir; size tekrar yazmayız.
```

**KOBİ:**

```
Merhaba {F} ekibi,

{D} size araç kiralama hizmetimizle ilgili yazmıştım; gözden kaçmış olabilir diye kısaca hatırlatıyorum.

Aliağa'da şantiye, saha ve servis işleri için günlük ya da aylık araç kiralıyoruz. Öne çıkan araçlarımız Ford Transit Çift Kabin ve binek araçlar (Fiat Egea, Renault Clio, Renault Taliant, Skoda Octavia). Depozito almıyoruz, faturayı şirketinize kesiyoruz; ofisimiz 7/24 açık.

Kaç araca, ne kadar süreyle ihtiyacınız olduğunu yazarsanız size özel teklif hazırlayayım. Telefonla da ulaşabilirsiniz: 0507 350 31 35.

Tüm araçlarımız:
https://rentwin.com.tr/vehicles?utm_source=email&utm_medium=b2b&utm_campaign=aliaga-hatirlatma

İyi çalışmalar,

Ali Koçan
Rentwin Araç Kiralama
0507 350 31 35 · info@rentwin.com.tr · rentwin.com.tr

Bu tür e-postaları almak istemiyorsanız yanıt olarak bildirmeniz yeterli.
```

---

## Takip tablosu önerisi

Excel'in "İletişim Bulunanlar" sayfasına üç sütun ekleyin: **Gönderim tarihi**, **Yanıt** (Olumlu / Olumsuz / Çıkmak istedi), **Not**. Olumlu dönenleri admin panelinde müşteri olarak açın; ilk kontrattan sonra onlara da "Google Yorumu İste" mesajı gönderilebilir.

**30 Kasım 2026, kalan firmalar (Parti 3–5):**
- **Onay ve metin:** Sahibi "listedeki tüm şirketlere gönder, geciktirme" dedi ve metinlerin Ford Transit Çift Kabin ile binek araçları öne çıkarmasını istedi, yalnızca model adlarıyla. Konu satırları:
  - Büyük tesis: "Ford Transit Çift Kabin ve binek araç kiralama — Rentwin Araç Kiralama, Aliağa"
  - KOBİ: "[Firma] için Ford Transit Çift Kabin ve binek araç kiralama — Aliağa"
- **Model listesi:** Ford Transit Çift Kabin; binek: Egea, Clio, Taliant, Octavia; diğer: Fiorino, Doblo (büyük tesislerde Jumpy SpaceTourer de var).
- **Bağlantılar:** Büyük tesis e-postası uzun dönem kiralama sayfasına, KOBİ e-postası araç listesine gidiyor.
- **Atlanan:** Sh Lojistik'in KEP adresi (KEP normal e-posta kabul etmez); "çıkarıldı" olarak işaretlendi.
- **Gönderilen:** Uygulamanın tarayıcısından 75 e-posta. Hepsi Gönderilenler'de ve plan dosyasında.
- **Kesintiler:**
  - Webmail oturumu bir kez gönderim ortasında düştü. Polser'e giden o sıradaki e-posta gitmemişti; yeniden gönderildi.
  - Sunucu, günün 75. e-postasından sonra göndermeyi kabul etmedi. Goldenstone ve Liberty Marine Taslaklar'a düştü. Büyük ihtimalle sağlayıcının saatlik ya da günlük gönderim sınırı.
- **Kalan 20 (aynı akşam):** Sahibi "şimdi gönder" dedi. Saat 23:03'te önce tek e-posta denendi; gittiği için sınırın saatlik olduğu anlaşıldı. 23:04–23:07 arasında 20 firmanın 20'sine de gitti, hepsi Gönderilenler'de. Taslaklar'a yeni bir şey düşmedi. Yani sınır günlük değil: ~75 e-postadan sonra yaklaşık bir saat beklemek yetiyor.
- **Akşamın geri dönmeleri:** Ray Port, Şimşekoğlu Otomotiv, Teknopet (destek@) adresleri yok → "geçersiz". Uzmar'ın (izmir@) sunucusu "relaying blocked" ile reddetti → "hata" (alıcı tarafında yapılandırma sorunu).
- **Liste bitti:** 161 gönderildi, 7 hata, 6 geçersiz, 1 olumlu (Güneş Paslanmaz), 1 çıkarıldı, **0 bekliyor**.

**1 Aralık 2026, "Kontrol edilecekler" listesinden 6. parti (henüz gönderilmedi):**
- **Neden:** İlk liste bitince sahibi, Excel'deki doğrulanmamış 303 adresin kontrol edilip yeni liste hazırlanmasını istedi.
- **Yöntem:** Her satırın web sitesi indirildi (242 site). Sitede firma adı, Aliağa/İzmir adresi ve e-posta arandı; sonra adaylar tek tek okundu.
- **Sonuç (303 satır):**
  - 41 firma doğrulandı ve plana 6. parti olarak eklendi (14 büyük tesis, 27 KOBİ; metin 30 Kasım'daki Transit + binek metni, fiyatsız).
  - 93 satırda site başka bir firmaya ait (aynı adlı başka şehir firması, hukuk bürosu, kişisel site vb.).
  - 27 satırda e-posta alan adı satıcısına/web ajansına ait ya da site park sayfası.
  - 20 satır ŞOK Market şubesi (zincir; elendi). 38 satırda e-posta yok.
  - Ad tutan ama konumu doğrulanamayan 63 satırdan yalnızca ünvanı sitede birebir geçen 3 firma alındı; İzmir'e bağlanan 27 satırdan 8'i alındı.
- **Adres seçimi:** Satırdaki kişisel adres sitede yoksa sitedeki genel adres kullanıldı (Abuturab, Viensco, Makpet). KEP adresleri kullanılmadı.
- **Dikkat:** Efeser Turizm'in ünvanında "otomotiv kiralama" geçiyor (sitesi personel taşımacılığı); rakip sayılırsa çıkarılabilir.
- **Firmalar:** Olwen Gıda, Albayım Grup, Prebeton, Ecopolymer, Kutlutaş, Medfer Metal, Sabırlılar, Egelioğlu Petrol, Omkas, DemirStorm İnşaat, Metalance, Bartek Elektrik, Evakim, Maritica, Ramçelik, Bagosan Kimya, Ceon Kimya, Aliağatank, Efeser Turizm, Egebot Denizcilik, Egeliport Lojistik, Leyport, Makpet Enerji, Petlojistik, Ultrans, Abuturab, Ferromas Demir Çelik, Bahçedent, Wemosis Yazılım, Yılmazer, Frigoduman, Zenweld, Reysaş Lojistik, Biyodem Kimya, Usteel, Viensco Yazılım, DNZ Taşımacılık, İçkale, Altın Güç Çelik Yapı, Shaya Kahve, Toreks Enerji.
- **Gönderim:** Sahibinin o günkü onayıyla. Saatte en fazla ~70; önce tek e-postayla dene.
- **Gönderim (1 Aralık, 10:44–10:52):** Sahibinin onayıyla 41 firmanın 41'ine de gönderildi. Önce tek e-postayla denendi, sonra 5–6'lık partilerle; her parti Gönderilenler'de doğrulandı. Taslaklar'a düşen olmadı.
- **Geri dönmeler:**
  - Usteel: adres yok → "geçersiz".
  - Dün geceden Mavi Belge: alıcının cPanel filtresi spam dedi (skor 153) → "hata".
  - Kimtar: alıcının Microsoft 365 alanında posta kutusu yok (451, gecikme) → "hata".
- **Toplam plan (217 kayıt):** 199 gönderildi, 9 hata, 7 geçersiz, 1 olumlu, 1 çıkarıldı, 0 bekliyor.

**1 Aralık 2026, 7. parti (14 firma, henüz gönderilmedi):**
- **Kaynak:** "İletişim Bulunanlar" sayfasında ilk planın dışında kalanlar.
  - Düşük öncelik diye alınmayan 11 firma.
  - E-postası olmayan 40 satır (Şair Turizm ve yanlış adresli İş Bankası hariç).
- **Telefonlu firmalar nasıl tarandı:**
  - Kayıtlı sitesi olanların iletişim sayfaları tarandı; gizlenmiş adresler de çözüldü (Cloudflare, mailto).
  - Sitesi olmayanlar için firma adından alan adı tahmin edildi. ALTO'daki telefon sitede geçiyorsa site o firmanın sayıldı.
- **Eklenenler:**
  - Düşük öncelikli listeden 9: Ege Ata Sigorta, Anılan Ekmek, Bağ Yağları, Dream Farm, Freezeva, Sütse, ND Tesbih, DTM Denizcilik, Paksoy Kuyumculuk.
  - Telefonlu listeden 5: SOM Kömür, EMA Elektrik, TP Petrol Dağıtım (genel müdürlük adresi), Ege Dizayn, Efes Dekor.
- **Elenenler:**
  - Öz Erdem Sigorta ve Cemdağ: adres başka firmaya ait.
  - LAM Kara: sitedeki adres web ajansının.
  - Yaşar Akbulut/Saral/Tarhan: kayıtlı site Yaşar Holding'in, yanlış eşleşme.
- **Hâlâ e-postası bulunamayanlar (telefonla aranabilir):**
  - Siteleri var ama e-posta yok: Habaş (5 şube), Kubilay Boya, Mayplus Kimya, Beş Kardeşler, LAM Kara, Şahin Kömür, BTA Harita, Ege Aliağa, Ege Tekno, Faco Petrol.
  - Sitesi bulunamadı: Ege NKM, Batu Yapıhan, Önal Gemi, HLM, Denizciler Dökümcülük, Ege Raspa, Fer Hasır, Kenan Döküm, Türkbakır, Orient Gemi, Aliağa Mete Yapı, S.K.Y. Petrol, Karhan.
- **7. parti gönderimi (1 Aralık 11:00–11:02):** 9'u gitti (Ege Ata, Anılan, Bağ Yağları, Dream Farm, Freezeva, Sütse, ND Tesbih, DTM, Paksoy). 10. e-postada (SOM Kömür) sunucu durdu: e-posta Taslaklar'a düştü, yeniden açılan pencere gönderilmeden kapatıldı. **Gerçek sınır saatte ~50 e-posta** (10:44–11:02 arasında tam 50 gitti). Kalan 5 bir saat sonra.

**1 Aralık 2026, 8. parti: ALOSBİ firmaları (55 firma):**
- **Kaynak:** Sahibinin isteğiyle https://www.alosbi.org.tr/firmalar.php. Listede 131 firma var: 109'unun sitesi kayıtlı, 22'sinin yok (3'ü şahıs).
- **Yöntem:** Siteyi ALOSBİ kendisi verdiği için firma eşleşmesi kesin. E-posta, firmanın kendi sitesinin ana sayfası ve iletişim sayfalarından alındı (gizlenmiş adresler de çözüldü). Öncelik sırası: satın alma, info, bilgi, iletişim. KVKK, İK, destek ve muhasebe adresleri kullanılmadı.
- **Elenenler:**
  - Daha önce yazılmış 31 firma (Akon, Avşar, Dalan, Eltaş, İzmir Demir Çelik, Polser, Zey Demir…).
  - Yalnızca yabancı merkez ya da alakasız adresi olanlar: Sun Chemical, Turboden, Hailo.
  - Hosting, hukuk ya da kişisel Gmail adresi çıkanlar: Ece Polimer, CS Wind, Honda, Sarıkılıç.
  - Bostek: adresi zaten yazılan Endo'nun.
  - Adresi bulunamayan 18 firma ve sitesi olmayan 22 kayıt.
- **Metin:** Hepsi fabrika olduğu için büyük tesis metni (Transit + binek, fiyatsız). Evergreen ve JTFP aynı siteyi paylaşıyor; tek e-posta.
- **Gönderim:** Sahibi aynı mesajda göndermeyi istedi. Saatte en fazla ~45 e-posta, her parti Gönderilenler'de doğrulanarak.
- **Gönderim tamamlandı (1 Aralık 11:53–13:01):** 7. partinin kalan 5'i ve ALOSBİ'nin 55 firmasının hepsi gitti. Hepsi Gönderilenler'de doğrulandı, Taslaklar'a yeni bir şey düşmedi. Saatte en fazla ~46 e-posta gönderildi, aralarına bir saatlik bekleme konuldu.
- **Gün içi geri dönmeler ve yanıtlar:**
  - Adresi yok → "geçersiz": ND Tesbih, Ecopolymer, Altın Güç, Ravago Petrokimya.
  - Spam / yapılandırma → "hata":
    - Biyodem: cPanel spam skoru 162.
    - Cemdağ (cemlight): relay access denied.
    - Ravago EPS: adres, dışarıdan e-posta kabul etmeyen bir gruba yönleniyor.
    - Sayfiye: kesin bounce.
  - Otomatik yanıtlar: Anatolia Porselen ("en kısa sürede dönülecek"), Shaya Kahve ("mesajınız ulaştı").
- **Toplam plan (286 kayıt):** 261 gönderildi, 12 hata, 11 geçersiz, 1 olumlu, 1 çıkarıldı, **0 bekliyor**.

**DKIM sorunu (1 Aralık'ta bulundu, 3 Aralık'ta düzeltildi):**
- **3 Aralık 2026, düzeltildi:** Sahibinin yetkisiyle Cloudflare'de `mail._domainkey` TXT kaydının içeriği aşağıdaki MailLB anahtarıyla değiştirildi (Claude in Chrome, sahibinin oturumu). Eski değer önce Cloudflare'in sunucusundan yedeklendi (depoda değil). Kontrol: ajay.ns.cloudflare.com, 1.1.1.1 ve 8.8.8.8 yeni kaydı döndürüyor; `p=` 392 karakter, 2048 bit RSA, maillb.com'daki anahtarla aynı. `dkim-durum.cjs` "DKIM DÜZELTİLDİ" diyor. Alıcı tarafında `dkim=pass` görmek için düzeltmeden sonra gönderilen ilk e-postanın başlıklarına bakılmalı.
- **Ne görüldü:** Ravago'nun Microsoft 365 sunucusundan dönen bildirimde `dkim=fail (invalid public key)` ve `dkim=fail (no key for signature)` yazıyor. SPF ve DMARC geçiyor.
- **Asıl sebep, Cloudflare'de yanlış anahtar:** `mail._domainkey.rentwin.com.tr` TXT kaydındaki `p=` değeri (391 karakter, `…AQEAraltGCo…`) MailLB'nin anahtarı değil. İlk 45 karakterden sonrası tamamen farklı ve okunamıyor. Sorun bir karakterin düşmesi değil, kayıtta başka bir anahtar olması.
- **Doğru anahtar ve kanıtı:**
  - Doğru anahtar, Atak Domain'in "Mail DNS Kayıtlarımız" rehberindeki ortak MailLB anahtarı (atakdomain.com/bilgi-bankasi/mail-dns-kayitlarimiz).
  - Aynı anahtar maillb.com'da ve DNS'i Atak'ta olan kayavidanjor.com.tr'de de yayında.
  - Ravago bildirimindeki orijinal başlıklarda, Atak'ın gönderim sunucusunun (smx2.atakmail.com) attığı `s=mail`, `c=relaxed/relaxed` imzası bu anahtarla doğrulandı (WebCrypto, 1 Ara).
- **İkinci imza:** Webmail yazılımı (MailEnable) ayrıca `s=mail._domainkey`, `c=simple` imzası atıyor. Bu seçicide kayıt yok, "no key" hatası oradan geliyor. DMARC için tek geçerli hizalı imza yeterli, buna dokunmaya gerek yok.
- **Etkisi:** Şu an hiçbir alıcı imzayı doğrulayamıyor. cPanel spam reddetmelerinin (skor 153–164) bir kısmı buna bağlı olabilir.
- **Düzeltme (tek adım):** Cloudflare → rentwin.com.tr → DNS → Records → TXT `mail._domainkey` → Edit. Content'i tamamen silip aşağıdaki değeri yapıştır, Save'e bas. Yeni kayıt ekleme, mevcut kaydı düzenle.

  ```
  v=DKIM1; h=sha256; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEArlJRGghtIM/oXhSsMsdEKO4hrc95bKVqynVj3YfcFoaPNVMgKuibzOKC5u0ddndiaWNvm++jIZvbtZs67MLTDeedoumOHR06JJeG4jAbXzKSe3jTv3z6UhK6A3M/C62FMB99lX4hLK5Q/+r4xPEJmnV4maNidTRqzpEfpersUcP+q/1QfHlsSwlPleHYdYiswEXJU8dd7rLiUkrQOKbt/E0v9l7Sq6uPAu/wDjXguvPmhrMKgdFpVLW+QJrGaTRDD/EfI+9QaUU9flXohD7F5X6/Oml1sbjZAaOqaPhjikBQe4khlSFhwKWnlxpCErpx6C1+hgHxY5p5WF/8QehGxwIDAQAB
  ```
- **Neden 1–3 Aralık arasında yapılmadı:**
  - Cloudflare girişi, uygulamanın gömülü tarayıcısında bot kontrolüne takılıyor ("There was a problem with verification").
  - Sahibinin kendi Chrome'unda oturum açık. Claude in Chrome uzantısı bağlanınca ya da sahibi değeri kendisi yapıştırınca iş biter.
  - Sahibi 1 Aralık akşamı "şimdilik kalsın" dedi.
- **Sonrasında kontrol:** Kaydı Cloudflare'in yetkili sunucusundan (ajay.ns.cloudflare.com) sorgula. Yeni `p=` 392 karakter olmalı, 2048 bit RSA olarak okunmalı ve yukarıdaki değerle aynı olmalı.

**Hatırlatma (7–10 Aralık 2026) — planlandı 1 Aralık:**
- **İstek:** Sahibi 1 Aralık'ta "maillere dönüş alamadım, önümüzdeki hafta tüm şirketlere tekrar bir hatırlatma maili göndereceğiz" dedi. Aynı gün metinleri ve takvimi onayladı ("Uygun"). Gönderim için her gün ayrıca onay gerekir.
- **Alıcılar:** İlk e-postası ulaşan 261 firma (ilk planda durumu "gönderildi" olanlar). Geri dönenler (hata, geçersiz), yanıt verenler (Güneş Paslanmaz) ve çıkarılan KEP adresi dahil değil. Gönderim günü liste yeniden süzülür; o güne kadar geri dönen, yanıt veren ya da "çıkarın" diyen firmaya hatırlatma gitmez. Her firmaya en fazla bir hatırlatma.
- **Takvim** (her firma ilk e-postadan ~1–3 hafta sonra alır; saatte en fazla 45, sonra bir saat ara):
  - Pzt 7 Ara: 70 (1. ve 2. parti, 18 ve 26 Kasım'da gidenler)
  - Sal 8 Ara: 73 (3. ve 4. parti, 30 Kasım)
  - Çar 9 Ara: 66 (5., 6. ve 7. parti, 30 Kasım–1 Aralık)
  - Per 10 Ara: 52 (8. parti, ALOSBİ, 1 Aralık)
  - Cum 11 Ara: yedek gün, kalanlar için.
- **Akış:** Zamanlanmış görev `rentwin-b2b-hatirlatma` 7–11 Aralık'ta 09:30'da çalışır. Önce DKIM kaydının durumuna ve gelen kutusundaki yeni geri dönüşlere bakar, o günün sayısını ve iki örnek metni gösterir. **Sahibinin o günkü açık onayını bekler**, sonra gönderir, Gönderilenler'den doğrular ve kaydeder. Liste bitince görev kendini siler.
- **Dosyalar (`C:\temp\rentwin-b2b`, depoda değil):** `hatirlatma-plan.json` ve Excel'de "Hatırlatma" sayfası (durum takibi), `hatirlatma-sablon.cjs` (metinler), `hatirlatma-list.cjs` (günün listesi ve sayfa betiği), `webmail-helpers.js` (webmail gönderim yardımcıları), `mark-hatirlatma.cjs` (kayıt), `dkim-durum.cjs` (DKIM düzeldi mi).
- **DKIM:** 3 Aralık'ta düzeltildi (yukarıda). Görev her sabah yine de kontrol eder; bozulursa gönderimden önce sahibine söyler.
- **Sonuç (10 Aralık 2026, tamamlandı):** 261 firmadan 255'ine hatırlatma gitti, 5'i geri dönen eski adres olduğu için atlandı, 1'i (Ceon Kimya) gönderimden sonra geri döndü. 7–10 Aralık'ta her gün sahibinin onayıyla gönderildi; 11 Aralık yedek günü gerekmedi. Aliağa'dan yanıt veren çıkmadı (İlaslan İnşaat nazik bir otomatik yanıt gönderdi). Zamanlanmış görev işini bitirdi.
- **Son durum (11 Aralık 2026, yedek gün):** Bekleyen hatırlatma kalmadığı için bugün hiçbir şey gönderilmedi. Kayıtlara göre hatırlatmalardan sonra: 2 adres geri döndü (alan adı bulunamadı; Ceon Kimya ve bir firma daha), 1 e-posta gecikmede kaldı (alıcı sunucusu yeniden deniyor), 2 firma kibarca "şimdilik ihtiyacımız yok, gerekirse döneriz" dedi (9 ve 10 Aralık). Olumlu yanıt gelmedi, hiçbir yanıta cevap verilmedi. Webmail oturumu kapalı olduğu için 11 Aralık'ta gelen kutusuna bakılamadı. Görevin klasörü 11 Aralık'ta kaldırıldı; zamanlayıcıdaki `rentwin-b2b-hatirlatma` kaydını silmek sahibinin onayını istediği için kayıt sahibi tarafından uygulamadan silinecek (bir sonraki çalışması Aralık 2027'de, yapacak işi yok).

## Telefonla arama (13 Aralık 2026)

**Neden:** Aliağa'da 261 firmaya ilk e-posta ve hatırlatma gitti; yalnızca 1 soru ve 2 "şimdilik ihtiyacımız yok" yanıtı geldi (~%1). Manisa'da 125 e-posta gitti, yanıt yok. E-postalar çoğunlukla info@ gibi genel adreslere gidiyor; araç kiralamaya karar veren satın alma / idari işler sorumlusuna ulaşmıyor. Bundan sonra ilk temas telefonla, e-posta ise adı alınan kişiye arkadan gidiyor.

**Liste:** `C:\temp\rentwin-b2b\Arama-Listesi.xlsx` (firma verisi olduğu için git'e girmez). Aliağa 295, Manisa 147 firma. Numaraların çoğu sabit hat: Aliağa'da 55 firmanın cep numarası var, Manisa'da hiç yok. Sıra: A sıcak (yanıt veren) → B cep numarası → C yerel sabit hat → D genel merkez / 444-850 → E "ihtiyaç yok" diyenler (Mart 2027). Grup içinde araç kullanan sektörler (inşaat, bakım-montaj, iskele, lojistik, gemi, liman, mühendislik) ve e-postası hiç ulaşmamış firmalar önce. Dosyada konuşma metni ve sonuç sütunları (açılır liste) var. Üretici: `C:\temp\rentwin-b2b\build-arama-listesi.cjs` (yeniden üretmek elle yazılan sonuçları siler).

**Bergama sayfası (16 Aralık 2026):** Sahibinin isteğiyle Bergama OSB'de e-posta adresi bulunamayan firmalar eklendi.
- **Kapsam:** 46 firma. 2 firma Aliağa ve Manisa sayfalarında zaten olduğu için eklenmedi.
- **Numaralar:** Firma sitelerinden ve web aramasından bulundu. BOSBİ'nin firma sayfalarında yalnızca adres var.
- **Gruplar:**
  - B, cep numarası: 2
  - C, yerel sabit hat: 15
  - D, genel merkez: 9 (Bergama tesisinin numarası istenecek)
  - F, numara bulunamadı: 20 (BOSBİ 0232 631 50 05'ten istenebilir)
- **Teyit:** 8 numaranın firma adı tam tutmayabilir; açılışta firma adı doğrulanır.
- **Dosyalar:** Sayfayı ekleyen betik `C:\temp\rentwin-bergama\ekle-bergama.cjs`; diğer sayfalara dokunmaz.

**Kurallar:** Aramayı sahibi ya da çalışanı yapar. "Aramayın" diyen bir daha aranmaz, e-posta da gitmez. Cep numaralarına toplu SMS / WhatsApp atılmaz (İYS). Aramadan sonra adı alınan kişiye giden e-posta da her gün sahibinin onayıyla gönderilir; telefonda fiyat konuşulabilir.

**Akış:** Sahibi sonuçları dosyaya yazıp "aramalar işlendi" der → Claude adı alınan kişilere kısa e-postaları hazırlar, onaydan sonra gönderir ve planı günceller.

## Manisa hatırlatmaları (16–19 Aralık 2026)

Sahibi 13 Aralık'ta "planlandığı gibi" dedi: telefon aramalarıyla birlikte Manisa hatırlatmaları da gidecek. 9–10 Aralık'ta ilk e-postası ulaşan 122 firmaya bir kez hatırlatma; günde ~31 (16, 17, 18, 19 Aralık). 13 Aralık'ta ilk kez yazılan 5 firma çok yeni olduğu için bu turda yok. Metin Aliağa hatırlatmasının Manisa uyarlaması: Yunusemre ofisi, fiyat yok, 7/24 vaadi yok, çıkma cümlesi var. Telefonda "aramayın / ihtiyaç yok" diyen ya da yetkilisine ulaşılan firmaya genel hatırlatma gitmez.

Zamanlanmış görev `rentwin-manisa-hatirlatma` her gün 09:30'da listeyi ve iki örnek metni gösterir, **sahibinin o günkü açık onayını bekler**, sonra gönderir ve Gönderilenler'den doğrular. Dosyalar `C:\temp\rentwin-manisa\` (hatirlatma-plan.json, hatirlatma-sablon.cjs, hatirlatma-list.cjs, mark-hatirlatma.cjs).

Gönderim kaydı:

- **Tamamlandı (21 Aralık 2026):** 122 firmadan 120'sine hatırlatma gitti, 2 firma atlandı. Webmail oturumu sık sık kapandığı için gönderim takvimin gerisinde kaldı. Kalanlar sahibinin onayıyla 20 Aralık'ta (44) ve 21 Aralık'ta (76) gönderildi. 20 Aralık'ta paralel bir oturum bir firmaya aynı hatırlatmayı iki kez gönderdi. Her parti Gönderilenler'den doğrulandı.

## Yeni firma listesi (14 Aralık 2026; hepsi 15 Aralık'ta gönderildi)

**Neden:** Sahibi 14 Aralık'ta Aliağa ve Manisa'da daha önce ulaşılmamış firmalara da yazılmasını istedi.

**Dışlama:** Önceki tüm planlar, hatırlatmalar, arama listesi, ALTO ve Manisa OSB kaynak listeleri tarandı. E-postası, alan adı ya da adı daha önce yazılan, geri dönen, çıkmak isteyen ya da aranan firmalarla eşleşen her firma çıkarıldı.

**Kaynaklar (daha önce kullanılmamış resmi listeler):**
- Manisa: Turgutlu, Akhisar ve Salihli OSB'lerinin firma rehberleri; Akhisar TSO'nun 2025 ihracatçı listesi.
- Aliağa ve çevresi: Bergama OSB firma listesi, GEMİSANDER (gemi söküm) üye listesi.
- E-posta yalnızca firmanın kendi sitesinden ya da OSB rehberinden alındı. Kişisel, İK, muhasebe ve KEP adresleri alınmadı.

**Sonuç:** 349 adaydan 97 firma kaldı: Manisa 89, Aliağa çevresi 8 (4 gemi söküm, 4 Bergama OSB). 52'si büyük tesis (A.Ş.), 45'i KOBİ. 20'si Transit kullanabilecek sektörlerden (makine, metal, inşaat, enerji, maden, gemi söküm); bunlar listenin başında. Gerisi çoğunlukla gıda ve tarım.

**Neden Aliağa'dan az çıktı:** Aliağa Ticaret Odası listesi zaten tüm üyeleri kapsıyordu. Yeni firmalar daha çok komşu ilçelerden çıkıyor. Bergama OSB listesinde e-posta yok ve çoğunun sitesi bulunamadı. Bunlar telefonla aranabilir.

**Metin:** 30 Kasım'daki Transit + binek metni temel alındı. Fiyat yok, 7/24 vaadi yok, çıkma cümlesi var. İki telefon numarası (telefon ve WhatsApp) yazılı. Aliağa ve Manisa ofisine göre ayrı metinler var. UTM: `aliaga-yeni`, `manisa-yeni`.

**İlk takvim (sonra değişti, aşağıya bakın; sahibi 14 Aralık'ta "Evet, planla" demişti):** 21 Aralık 33, 22 Aralık 32, 23 Aralık 32 e-posta.
- Zamanlanmış görev `rentwin-yeni-firmalar` her gün 09:30'da çalışır.
- Önce gelen kutusuna (geri dönen, yanıt veren, çıkmak isteyen) ve arama listesine bakar.
- O günün sayısını ve iki örnek metni gösterir, **sahibinin o günkü açık onayını bekler**.
- Önce tek bir e-postayla dener, sonra gönderir (saatte en fazla ~45) ve Gönderilenler'den doğrular.
- Liste bitince görev kendini siler.

**Dosyalar (depoda değil):** `C:\temp\rentwin-yeni-firmalar\`:
- `yeni-firmalar-plan.json` (alıcı, konu, metin, planlanan gün, durum)
- `Yeni-Firmalar.xlsx` (Yeni Firmalar, Elenenler, Metinler, Özet)
- `dislama.json`
- `scripts\` (sablon.cjs, build.cjs ve toplama betikleri)
- `gonder-list.cjs` (günün listesini webmail yardımcılarıyla birleştirir), `mark-yeni.cjs` (durum kaydı)

Gönderim kaydı:
- **15 Aralık:** Sahibi sohbette "bugün tüm mailleri gönder" dedi; 21–23 Aralık takvimi yerine 97 e-postanın hepsi aynı gün üç partide gönderildi (13:17–13:22 44, 14:24–14:29 44, 15:29–15:30 9). Hepsi Gönderilenler'de doğrulandı, Taslaklar'a düşen olmadı.
- **Geri dönen (aynı gün, 10):** 7 adres ya da alan adı yok (geçersiz), 2 posta kutusu dolu, 1 alıcı sunucusu gönderen sunucunun IP'sini kara listede (RBL) gördüğü için reddetti. Plana işlendi. Gelen 1 otomatik yanıta cevap verilmedi.
- Planda "bekliyor" kalmadığı için `rentwin-yeni-firmalar` zamanlanmış görevi 16 Aralık'ta silindi.

## İzmir OSB listesi (16 Aralık 2026; gönderim 17–24 Aralık)

**Neden:** Sahibi 16 Aralık'ta İzmir merkez ve çevresindeki, uzun dönem araç kiralama ihtiyacı olabilecek tüm şirketlere yazılmasını istedi.

**Kaynaklar (daha önce kullanılmamış resmi listeler):**
- Kemalpaşa OSB (KOSBİ) faaliyet gösteren firma listesi: e-posta listede var.
- İzmir Atatürk OSB (İAOSB, Çiğli) firma sayfaları: e-posta ve site firma sayfasında.
- Torbalı OSB (TOSBİ) firma listesi: yalnızca site; e-posta firmanın kendi sitesinden.
- İTOB OSB (Menderes): firma sayfalarında e-posta yok, yalnızca telefon. 324 firma e-postaya girmedi.
  - Sahibinin isteğiyle 16 Aralık'ta arama listesine `İTOB Menderes` sayfası olarak eklendi: 271 firma.
  - Aynı firmanın 48 şubesi birleştirildi; daha önce e-posta giden ya da İzmir listesinde olan 5 firma çıkarıldı.
  - Gruplar: cep 2, yerel sabit hat 214, genel merkez 11, numara yok 44.
  - Sayfayı ekleyen betik: `C:\temp\rentwin-genis\ekle-itob.cjs`; diğer sayfalara dokunmaz.

**Sonuç:** 1.581 adaydan 780 firma kaldı: Çiğli 391, Kemalpaşa 349, Torbalı 40. 435 büyük (A.Ş.), 345 KOBİ. 446'sı araç kullanan sektörlerden (lojistik, inşaat, enerji, makine, otomotiv, metal, gıda dağıtımı); bunlar önce.
- Çıkarılanlar: daha önce ulaşılan 63, tekrar 150, e-posta ve site yok 427, yalnızca kişisel / ücretsiz / İK adresi 58, kişi adı ya da yazım hatası 9.
- Yalnızca kurumsal adresler alındı. Kişisel, İK, muhasebe, KVKK ve KEP adresleri alınmadı.

**Metin:** 14 Aralık metninin İzmir uyarlaması. Uzun dönem kiralama öne çıkıyor, ofis Aliağa, fiyat ve 7/24 vaadi yok, çıkma cümlesi var. UTM: `izmir-osb`.

**Takvim (sahibi 16 Aralık'ta "Evet, planla" dedi):** 17, 18, 19, 22, 23 ve 24 Aralık'ta günde 130 e-posta.
- (Görev, kampanya bittiği için 29 Aralık’ta silindi.) Zamanlanmış görev `rentwin-izmir-osb` her gün 11:00'de çalışır. 17–19 Aralık'ta 09:30'daki Manisa hatırlatmalarından sonraya denk gelir.
- Önce gelen kutusuna (geri dönen, yanıt veren, çıkmak isteyen) ve arama listesine bakar. Geri dönenler çoğalırsa ya da kara liste uyarısı gelirse durmayı önerir.
- O günün sayısını ve iki örnek metni gösterir, **sahibinin o günkü açık onayını bekler**.
- Önce tek bir e-postayla dener. Sonra yaklaşık bir saat arayla ~43'lük 3 partide gönderir (saatte en fazla ~45) ve Gönderilenler'den doğrular.
- Liste bitince görev kendini siler.

**Dosyalar (depoda değil):** `C:\temp\rentwin-genis\`: `plan.json`, `Izmir-OSB-Firmalar.xlsx`, `sablon.cjs`, `topla.cjs`, `temizle.cjs`, `siteden.cjs`, `plan.cjs`, `gonder-list.cjs`, `mark.cjs`, `dislama.json`, `elenenler.json`.

Gönderim kaydı:
- **17 Aralık (1. gün):** Sahibinin onayıyla 130 e-posta gönderildi; hepsi Çiğli, 70 büyük ve 60 KOBİ. Partiler: 14:52–14:57 43, 16:00–16:05 43, 17:09–17:14 44. Hepsi Gönderilenler'de doğrulandı, Taslaklar'a düşen olmadı. Aynı gün 7 geri dönüş (%5,4) oldu: 3 adres yok ya da reddedildi, 1 alan adı yok, 2 Microsoft 365 grubu dışarıdan posta almıyor, 1 posta kutusu dolu. Kara liste uyarısı yok. Gelen 1 otomatik yanıta cevap verilmedi. Kalan 650.
- **18–19 Aralık:** Gönderim yapılmadı (onay gelmedi / webmail oturumu kapalıydı). 17 Aralık'tan geç gelen 4 geri dönüş daha plana işlendi (17 Aralık toplamı 11, %8,5).
- **20 Aralık (Pazar):** Sahibinin o günkü onayıyla 18 Aralık'tan kalan 130'un 86'sı gönderildi: 19:17–19:22 43, 21:49–21:53 43. Hepsi Gönderilenler'de doğrulandı. Webmail oturumu ~30–45 dakikada kapandığı için 3. parti (44) gönderilemedi. Aynı akşam 9 geri dönüş (%10,5): adres yok / reddedildi 5, posta kutusu dolu 2, alan adı yok 2. Kara liste uyarısı yok, yanıt yok. Kalan 564.
- **21 Aralık:** 18 Aralık listesinden 12 e-posta daha gönderildi (plan kaydı 17:21). Kalan 552.
- **22 Aralık:** Sahibinin o günkü onayıyla 129 e-posta gönderildi; hepsi Kemalpaşa, 63 büyük ve 66 KOBİ (18 Aralık'tan kalan 32, 19 Aralık'tan 97). Partiler: 12:00–12:05 43, 13:07–13:12 43, 16:32–16:37 43. Hepsi Gönderilenler'de doğrulandı. 1 firma atlandı: metnine kaynak listeden vergi no ve alan bilgisi karışmış. Gönderim bitene kadar 1 geri dönüş (alan adı yok) ve 1 gecikme uyarısı geldi; kara liste uyarısı yok. Gelen kutusu 4 dakikada bir yenilenince oturum partiler arasında açık kaldı. Kalan 422.
- **21 Aralık:** Sahibinin o günkü onayıyla 18 Aralık'tan kalan 44'ün 12'si 17:19–17:21'de gönderildi, Gönderilenler'de doğrulandı. Manisa hatırlatmaları aynı kutudan 17:04–17:09'da 32 e-posta gönderdiği için kalan 32 saat sınırına takıldı; bilgisayar uykuya geçtiği için o gün gönderilemedi ve 22 Aralık listesine devretti. İki görev aynı hesaba aynı anda girince webmail oturumu kapanıyor. Kalan 552.
- **23 Aralık:** Sahibinin o günkü onayıyla 130 e-posta gönderildi: 77 büyük ve 53 KOBİ; Kemalpaşa 57, Çiğli 49, Torbalı 24 (19 Aralık listesinden 29, 22 Aralık listesinden 101). Partiler: 17:13–17:18 43, 18:20–18:24 43, 19:27–19:31 44. Hepsi Gönderilenler'de doğrulandı. 19:31'e kadar 7 geri dönüş (%5,4), 2 otomatik yanıt; bugünkülerde kara liste uyarısı yok. 22 Aralık gönderiminin geri dönüşü 10'a çıktı (%7,8); 1'i posta sunucusunun IP'si bir kara listede (Abusix) olduğu için reddedilmiş. Kişisel / İK / finans gibi görünen ya da yazımı şüpheli 8 adres ve alan adı çalışmayan 4 adres gönderilmeden bekletildi. Kalan 292.
- **24 Aralık:** Sahibinin o günkü onayıyla 86 e-posta gönderildi; hepsi Çiğli, 49 büyük ve 37 KOBİ. Partiler: 19:19–19:29 43, 20:36–20:46 43. Hepsi Gönderilenler'de doğrulandı. 3. parti (44) o gün gönderilemedi, 25 Aralık'a devretti. 7 geri dönüş (%8,1), kara liste uyarısı yok. 23 Aralık'ta yazılan 2 firma teklif istedi (12 ay Transit; 4 araç uzun dönem); sahibine iletildi. Kişisel görünen 8 adres ve alan adı çalışmayan 3 adres bekletildi.
- **25 Aralık:** Sahibinin o günkü onayıyla 130'luk listenin 74'ü gönderildi: Kemalpaşa 51, Çiğli 23; 48 büyük ve 26 KOBİ. Partiler: 11:21–11:31 43, 12:36–12:46 31. 2. partinin ortasında webmail oturumu kapandı; gidenlerin hepsi 26 Aralık sabahı Gönderilenler'de doğrulandı, kalan 56 ertesi güne devretti. 3 geri dönüş (%4,1), 1 otomatik yanıt, kara liste uyarısı yok. Kalan 132 (37'si bekletilen adres).
- **26 Aralık (son gün):** Sahibinin o günkü onayıyla 95 e-posta gönderildi: Kemalpaşa 80, Torbalı 15; 53 büyük ve 42 KOBİ. Partiler: 07:04–07:09 43, 11:06–11:11 43, 12:23–12:24 9. Hepsi Gönderilenler'de doğrulandı. 12:24'e kadar 12 geri dönüş (%12,6): olmayan adres, dolu kutu, dışarıdan posta almayan kutular; kara liste uyarısı yok. Webmail oturumu partiler arasında iki kez kapandı.
- **Toplam (17–26 Aralık):** 780 firmanın 742'sine gönderildi, 63'ü geri döndü (%8,5), 2 firma teklif istedi. 38 firma atlandı: 1'inin metni hatalıydı, 37'sinin adresi kişisel, yanlış birime ait, hatalı yazılmış ya da alan adı çalışmıyordu (sahibinin 26 Aralık kararı). Planda "bekliyor" kalmadı; `rentwin-izmir-osb` zamanlanmış görevi 26 Aralık'ta kapatıldı.

**Bağlantı değişikliği (20 Aralık 2026):** Sahibinin kararıyla bekleyen B2B e-postalarındaki bağlantı `/uzun-donem-arac-kiralama` yerine yeni `/kurumsal-arac-kiralama` sayfasına gidiyor; satır etiketi "Kurumsal araç kiralama:" oldu. İzmir OSB'de bekleyen 607 e-posta ve Manisa'da bekleyen 54 hatırlatma (büyük tesis şablonu) güncellendi; KOBİ hatırlatmaları araçlar sayfasına gitmeye devam ediyor. UTM etiketleri aynı. Eski planlar `*.before-kurumsal.*` olarak saklandı.
