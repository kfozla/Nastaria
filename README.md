![Nastaria • Villa kiralama yönetim paneli](./docs/nastaria.svg)

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-152B46?style=flat-square&logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-18566B?style=flat-square&logo=react">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-147D80?style=flat-square&logo=tailwindcss&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-152B46?style=flat-square&logo=javascript">
</p>

<p align="center">
  <a href="#panel">Panel</a> ·
  <a href="#katalog">Katalog</a> ·
  <a href="#seo">SEO</a> ·
  <a href="#web-sitesi">Web sitesi</a> ·
  <a href="#asistanlar">Asistanlar</a> ·
  <a href="#mesajlar">Mesajlar</a> ·
  <a href="#faturalar">Faturalar</a> ·
  <a href="#kurulum">Kurulum</a> ·
  <a href="#mimari">Mimari</a> ·
  <a href="#testler">Testler</a>
</p>

# Nastaria · Villa kiralama yönetim paneli

Nastaria’da bir acente çalışanı, WhatsApp’tan gelen “14–20 Temmuz’da Kalkan’da hangi villalar boş?” sorusunu takvim ve fiyatlarla yanıtlayabilir. Seçtiği villaları tek bağlantıda paylaşabilir, rezervasyonu onaylayabilir ve komisyon faturasını takip edebilir.

Bu depo **Next.js yönetim panelini** içerir. [Nastaria API](https://github.com/kfozla/api-kiralama) oturumları, fiyat hesaplarını, kayıtları ve dış servis bağlantılarını yönetir. Panel, müşteri sitesinde kullanılacak villa ve sayfa içeriklerini de hazırlar.

## Panel

### İlandan faturaya

1. **Villayı portföye ekleyin.** Villa Ekleme Asistanı ilan bağlantısından özellikleri ve fiyat dönemlerini çıkarır. Önerileri düzenleyin, Google Drive klasöründen fotoğrafları seçin ve villayı taslak olarak kaydedin.
2. **Takvimi bağlayın.** Düzenli eşitleme için iCal bağlantısı ekleyin. İlan sayfasından alınan kapalı tarihleri tek seferlik aktarım için inceleyin.
3. **Teklif hazırlayın.** Giriş ve çıkış tarihine, bölgeye, kapasiteye ve özelliklere göre arama yapın. Farklı sonuç sayfalarından seçtiğiniz villaları tek bağlantıyla müşteriye gönderin.
4. **Rezervasyonu onaylayın.** Gecelik fiyatları, indirimleri, temizlik ücretini ve komisyonu kontrol edin. Onay sırasında müşteriye SMS gönderilip gönderilmeyeceğini seçin.
5. **Faturayı hazırlayın.** Uygun rezervasyonun **Fatura** işleminden taslağı açın. Alıcıyı sorgulayın, hizmet bedelini ve belge türünü doğrulayın. Gönderimden sonra belgeyi **Muhasebe → Faturalar** ekranından izleyin.

> [!TIP]
> Panelde bir sayfaya hızlıca geçmek için macOS’te **⌘ K**, Windows ve Linux’ta **Ctrl K** kullanın.

### Modüller

| Menü                            | Yapılabilecek işlemler                                                                                                     |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| **Dashboard**                   | Bekleyen talepleri, son rezervasyonları ve aylık rezervasyon tutarını takip edin.                                          |
| **Emlak işlemleri**             | Villa, ev sahibi, bölge, özellik, fotoğraf ve fiyat dönemlerini yönetin. Takvimde indirim ve bloke uygulayın.              |
| **Portföy ve toplu işlemler**   | Eksikleri inceleyin, Excel içe aktarımını önizleyin, seçili kayıtları dışa aktarın veya birden çok villayı güncelleyin.    |
| **Rezervasyonlar ve fırsatlar** | Rezervasyon takvimini izleyin. Boşluk Avcısı ile rezervasyonlar arasındaki boş geceleri bulun.                             |
| **Yapay zekâ araçları**         | İlanları analiz edin, satış asistanını deneyin, kullanım ve maliyeti takip edin.                                           |
| **Operasyon**                   | WhatsApp ve Instagram mesajlarını yanıtlayın. SMS şablonlarını, Netgsm bağlantısını ve gönderimleri yönetin.               |
| **Muhasebe**                    | Gelir, komisyon, tek seferlik ve sabit giderleri karşılaştırın. Excel raporları alın. Gelen ve giden belgeleri takip edin. |
| **Web Sitesi Yönetimi**         | Ana sayfayı, menüleri, özel listeleri, içerikleri, SEO ayarlarını ve iletişim taleplerini yönetin.                         |
| **Yönetim**                     | Kullanıcıları, işletme bilgilerini, banka hesaplarını ve entegrasyonları düzenleyin.                                       |

## Katalog

### Villa formu ve ortak tanımlar

Önce **Emlak işlemleri → Emlak Tanımları** (`/emlak-tanimlari`) ekranında portföyün ortak seçeneklerini oluşturun. Villa eklerken veya düzenlerken bölüm menüsünden ilgili alana geçin. Yeni villanın kurallarını ve hizmetlerini kaydetmeden önce gözden geçirin.

| Sekmeler                                      | Portföydeki karşılığı                                                                                                                                         |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Emlak Özellikleri** ve **Özellik Grupları** | Örneğin “Isıtmalı havuz” özelliğini “Havuz ve Bahçe” grubuna alın. Özellikler aramada ve otomatik kategori seçiminde kullanılabilir.                          |
| **Mesafe Türleri** ve **Çevredeki Yerler**    | “Market” türünü oluşturup marketleri haritada işaretleyin. Villa konumuna göre en yakın aktif marketin kuş uçuşu mesafesi hesaplanır.                         |
| **Ev Kuralları**                              | İkonu, varsayılan görünürlüğü ve durumu belirleyin. Villa bazında hangi kuralların gösterileceğini ve hangilerinin izinli, yasak veya koşullu olduğunu seçin. |
| **Hizmetler**                                 | Her hizmeti fiyata dahil, ek ücretli veya dahil değil olarak işaretleyin. Temizlik ücreti ayrı fiyat alanından hesaplanır.                                    |

Varsayılan kurallar ve hizmetler yeni villa kaydıyla saklanır. Villa Ekleme Asistanı’nın bulduğu konum ve özellikler formu besler. Mesafeler koordinatlardan, otomatik kategoriler ise eşleşme kurallarından hesaplanır. Bu iki işlem için ek yapay zekâ çağrısı yapılmaz.

### Fotoğraflar ve listeler

Kapak fotoğrafı emlak, rezervasyon, arama ve toplu işlem tablolarında villayı tanımayı kolaylaştırır. Galeride kapağı ve fotoğraf sırasını değiştirebilirsiniz. Yeni yüklemelerde API en boy oranını koruyarak küçük resim, galeri ve büyük görünüm için üç WebP dosyası üretir. Eski fotoğraflar mevcut adresleriyle açılmaya devam eder.

### Bütçeye göre villa arama

**Emlak Ara** (`/emlak-ara`) ekranında giriş ve çıkış tarihlerini seçin. **En yüksek fiyat** alanının yanında gecelik veya toplam sınır belirleyin. Sonuç tablosundan villanın takvimini ve detayını açabilirsiniz.

**Örnek** — 14 Temmuz girişli, 20 Temmuz çıkışlı bir konaklama altı gece sürer. İndirimlerden sonra beş gece 4.000 TL, bir gece 5.000 TL olsun. Rezervasyona 1.000 TL temizlik ücreti uygulansın.

| Seçim   | Karşılaştırılan fiyat                     | Sonuç                                                             |
| ------- | ----------------------------------------- | ----------------------------------------------------------------- |
| Gecelik | En pahalı gece **5.000 TL**               | 4.500 TL sınırında villa elenir. 5.000 TL sınırında listelenir.   |
| Toplam  | 5 × 4.000 + 5.000 + 1.000 = **26.000 TL** | 25.000 TL sınırında villa elenir. 26.000 TL sınırında listelenir. |

## SEO

Villayı eklerken veya düzenlerken **SEO ve Arama Görünümü** bölümünü açın. Emlak detayındaki SEO sekmesi salt okunurdur.

| Sekme            | Düzenlenebilen alanlar                                                                                                        |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **Genel SEO**    | Adres (`slug`), SEO başlığı, meta açıklaması, sayfa başlığı (H1), odak anahtar kelime, anahtar kelimeler, kısa özet ve içerik |
| **Sosyal Medya** | Paylaşım başlığı, açıklama, galeri görseli ve X kartı. Görsel seçmezseniz villa kapağı kullanılır.                            |
| **Gelişmiş**     | Tercih edilen adres (`canonical`), indeksleme, site haritası ve görsel önizleme tercihleri                                    |

**SEO Yönetimi** (`/seo`) tüm portföyü listeler. Adres, SEO başlığı, meta açıklaması ve H1 alanları dolu olduğunda temel bilgiler tamamlanmış sayılır. Eksikleri filtreleyin, seçili villaların alanlarını tamamlayın veya sonuçları Excel’e aktarın. İndekslemeyi kapattığınızda villa site haritası seçiminin de dışında kalır.

> [!TIP]
> Mevcut metinleri korumak için **AI ile eksikleri tamamla** seçeneğini kullanın. Yenileme işlemi dolu alanları da değiştirebilir. Tek villa formunda öneriyi inceleyip uyguladıktan sonra formu kaydedin. SEO önerileri ortak yapay zekâ bütçesinden düşer.

## Web sitesi

### Kalkan Balayı Villaları sayfasını hazırlama

1. **Villa Kategorileri** (`/villa-kategorileri`) ekranında “Balayı Villaları” kategorisini açın. **Karma** modunu seçin, “Balayı” özelliğini işaretleyin ve eşleşen villaları inceleyin. İstisnaları dahil edin veya hariç tutun. Kategoriyi etkinleştirip kaydedin.
2. **Bölgeler** (`/bolgeler`) ekranında Kalkan’ı seçin. Bölge rehberini, galeriyi, harita merkezini ve SSS’yi düzenleyin. Harita merkezi haritanın nerede açılacağını belirler. Villa seçimi bölge ağacına göre yapılır.
3. **Web Sitesi Yönetimi → Özel Listeleme Sayfaları** bölümünde `kalkan-balayi-villalari` adresini oluşturun. Kalkan ve alt bölgelerini, Balayı Villaları kategorisini ve Balayı özelliğini seçin.
4. **En az biri** ile Kalkan ağacında kategoriye veya özelliğe uyan villaları görün. **Tümü** her ikisini de gerektirir. Kapasite, oda, havuz, kural ve mesafe koşulları ayrıca uygulanır.
5. Listeyi etkinleştirip kaydedin. **Ana Sayfa** ekranında bu listeyi kaynak olarak seçin. **İçeriği önizle** ile yayındaki villaları kontrol edin. Son olarak **Menüler** üzerinden listeye bağlantı ekleyin.

| Seçim biçimi | Nasıl çalışır?                                                           |
| ------------ | ------------------------------------------------------------------------ |
| Manuel       | Yalnızca elle dahil edilen villalar seçilir.                             |
| Otomatik     | Eşleşen villalar kurallardan hesaplanır. Boş filtre hiçbir villa seçmez. |
| Karma        | Otomatik sonuçlara elle dahil etme ve hariç tutma kararları uygulanır.   |

> [!NOTE]
> Kategoriden çıkardığınız bir villa, “Balayı” özelliği sayesinde **En az biri** koşuluyla özel listeye yeniden girebilir. Listeye kesinlikle girmemesi gerekiyorsa o listede de **Hariç tut** seçin.

### Web Sitesi Yönetimi

Aşağıdaki yollar `/web-sitesi/` ile başlar. İşletme bilgileri, banka hesapları ve entegrasyonlar **Ayarlar** altında kalır.

| Ekran                      | Yol             | İşlev                                                                                                                                               |
| -------------------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Genel Ayarlar              | `genel`         | Marka, görünüm, iletişim ve takip kimliklerini düzenleyin.                                                                                          |
| Ana Sayfa                  | `ana-sayfa`     | Açılış görselini veya videosunu seçin. Bölümleri sürükleyerek veya oklarla sıralayın. Mobil görünümü, ızgara ve kaydırıcı düzenlerini kontrol edin. |
| Menüler                    | `menuler`       | Üst ve alt menüyü düzenleyin. Açılır gruplara bağlantı ekleyin.                                                                                     |
| Özel Listeleme Sayfaları   | `ozel-listeler` | Bölge, kategori ve özellikleri birleştirin. Sonuçları önizleyip öne çıkan villaları sıralayın.                                                      |
| Sayfalar                   | `sayfalar`      | Kurumsal sayfaların içeriğini, görsellerini ve arama görünümünü hazırlayın.                                                                         |
| Blog                       | `blog`          | Yazıyı, kapağını ve içerik tarihini düzenleyin. Tarih seçimi otomatik yayın başlatmaz.                                                              |
| Sıkça Sorulan Sorular      | `sss`           | Mevcut soru ve cevapları yönetin.                                                                                                                   |
| Yorumlar                   | `yorumlar`      | Yorumları inceleyin ve gösterilecek olanları onaylayın.                                                                                             |
| Site SEO ve Yönlendirmeler | `seo`           | Site genelindeki SEO ayarlarını, eski adresleri ve elle eklenen yönlendirmeleri yönetin.                                                            |
| İletişim Talepleri         | `talepler`      | Elle talep oluşturun, durumunu güncelleyin ve takip notu ekleyin.                                                                                   |

Villa, kategori, bölge, özel liste, sayfa ve blog adresleri ortak bir kayıt alanı kullanır. Bir adresi değiştirdiğinizde eski adres geçmişte tutulur. Elle yönlendirme ekleme ve silme işlemleri hemen kaydedilir. Diğer alanlarda **Kaydet** düğmesini kullanın.

> [!IMPORTANT]
> Bu sürümde panel içerikleri hazırlar ve önizler. Müşteriye açık katalog API’si, sunucuda HTML üreten müşteri sitesi, gerçek HTTP 301 yanıtları, otomatik site haritası, ziyaretçi formu ve çevrim içi tahsilat sonraki aşamadadır.

## Asistanlar

**Yapay zekâ araçları → Yapay Zekâ Ayarları** sayfası asistanların ve SEO önerilerinin ortak ayarlarını içerir. Yetkili yönetici aşağıdaki dört sekmeyi kullanır.

| Sekme                     | Ne zaman kullanılır?                                                                                                        |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **OpenAI bağlantısı**     | Anahtarı değiştirmek, bağlantıyı sınamak ve varsayılan modeli seçmek için.                                                  |
| **Villa Ekleme Asistanı** | Villa modelini, Google Drive bağlantısını, dinamik sayfa okumasını, takvim kapsamını ve analiz sınırlarını düzenlemek için. |
| **AI Satış Asistanı**     | Satış modelini, servis durumunu, canlı gönderimi, izinli sohbetleri ve müşteri sitesi adresini belirlemek için.             |
| **Kullanım ve Maliyet**   | Günlük grafiği, aylık harcamayı ve token dağılımını incelemek, model fiyatlarını ve bütçeyi değiştirmek için.               |

### Villa Ekleme Asistanı

`/emlaklar/otomasyon` ekranında ilan adresini girin ve ihtiyaç duyduğunuz bilgileri, fiyatları veya takvimi seçin. Analizden sonra eşleşmeyen özellikleri, fiyat dönemlerini ve tarihleri gözden geçirin. Düzenli takvim güncellemeleri için villaya ayrıca iCal bağlantısı ekleyin.

> [!NOTE]
> İlan analizi düzenlenebilir öneriler üretir. Boş bir doluluk listesi tüm tarihlerin müsait olduğunu göstermez. Dinamik sayfa okunamadığında fiyatlar ve kapalı tarihler eksik kalabilir.

### AI Satış Asistanı

`/ai-satis` ekranında WhatsApp ve Instagram için çalışma modunu ayrı seçin. **Kapalı** modda ekip yanıtlar. **Öneri** modunda asistan taslak hazırlar ve personel gönderir. **Otomatik** modda asistan, canlı gönderim izni olan sohbetlere doğrudan yanıt verebilir.

1. **Asistan ayarları** sekmesinde önerilecek villa sayısını, teklif bağlantılarını ve rezervasyon talebi tercihini belirleyin.
2. **Deneme sohbeti** ile tarih, kişi sayısı ve bölge içeren bir talebi deneyin. Deneme gerçek portföyü kullanır. Meta’ya mesaj göndermez, teklif bağlantısı veya rezervasyon kaydetmez. Model çağrısı ücretli olabilir.
3. Canlı denemeyi önce yalnızca izin verdiğiniz bir sohbetle yapın. Ekip **Operasyon Merkezi** üzerinden görüşmeyi devralabilir. Müşterinin onayladığı rezervasyon talebi beklemeye alınır. Kesin onay ekibe aittir.

### Kullanım ve Maliyet

Satış ekranındaki **Kullanım raporu** asistanın görevlerini ve sonuçlarını gösterir. `/yapay-zeka-ayarlari?tab=maliyet` ise **ilan, satış ve SEO işlemlerinin toplam OpenAI kullanımını** gösterir. Tek ilan analizi veya konuşma birden fazla çağrı üretebilir.

- Ayı seçerek günlük grafiği maliyet veya token görünümünde inceleyin. Tabloyu işlem ya da model bazında gruplayın.
- Giriş, önbellekli giriş ve çıkış ayrı fiyatlanır. Önbellekteki tokenlar giriş toplamına dahildir. USD tutarları kayıtlı fiyatlara göre tahmin edilir. Eski görevler geriye dönük fiyatlandırılmaz.
- **Bütçe ve fiyatlar** bölümünde aylık sınır koyabilirsiniz. Başlangıçta otomatik durdurma kapalıdır. Açıldığında devam eden ve sonucu belirsiz istekler için ayrılan pay da hesaba katılır. Kalan bütçe yeni istek için yetersizse çağrı başlamaz.
- Dönem Türkiye saatine göre ay başında yenilenir. Bütçe nedeniyle personele devredilen görüşmeleri yeniden otomatiğe almadan önce kontrol edin.

## Mesajlar

**Operasyon Merkezi** (`/operasyon-merkezi`) WhatsApp ve Instagram konuşmalarını aynı yerde gösterir. SignalR yeni mesajları ve asistan durumundaki değişiklikleri iletir. Hesap bağlantılarını **Ayarlar → Entegrasyonlar** bölümünden yönetin.

**Meta bağlantı ayarları** ortak uygulama kimliğini, uygulama sırrını ve Graph API sürümünü yönetir. Instagram ve WhatsApp için ayrı yapılandırma kimliklerini ve webhook doğrulama değerlerini kontrol edin. Instagram hesabını giriş akışıyla bağlayın. WhatsApp’ta hesap durumuna göre bağlantı akışını veya telefon numarası kimliğiyle manuel erişim belirtecini kullanın.

**SMS Ayarları** (`/sms-ayarlari`) üç bölümden oluşur.

| Sekme                 | İşlem                                                                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **SMS Ayarları**      | Rezervasyon onayı, iptal, giriş ve çıkış hatırlatması şablonlarını düzenleyin. Önizlemeyi, hatırlatma gününü ve saatini kontrol edin. |
| **Gönderim Geçmişi**  | Gönderim durumlarını ve başarısız işlemleri inceleyin.                                                                                |
| **Netgsm Bağlantısı** | Test ve canlı profillerini, gönderici başlığını ve hesap bilgilerini yönetin. Bağlantıyı sınayın veya kesin.                          |

Canlı SMS için sunucudaki üretim izni ve paneldeki canlı gönderim seçeneği birlikte açık olmalıdır. Testte **Sandbox** profilini kullanın.

## Faturalar

**Muhasebe → Faturalar** (`/faturalar`) yönetici hesabı gerektirir. **NES ayarları** sekmesinde test ve canlı profillerini, satıcıyı, KDV oranını, serileri, gönderici etiketini ve gelen belge erişimini kontrol edin.

| Başlangıç                                                         | Taslak nasıl hazırlanır?                                                                                                |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Rezervasyonlar → Fatura** veya **Faturalanacak rezervasyonlar** | Onaylı ya da tamamlanmış, komisyonu sıfırdan büyük bir rezervasyon seçin. Mevcut uygulama KDV dahil komisyonu kullanır. |
| **Yeni fatura**                                                   | Rezervasyona bağlı olmayan hizmet için alıcıyı, hizmeti ve tutarı girin.                                                |

1. Alıcıyı VKN veya TCKN ile sorgulayın. e-Fatura için posta kutusunu ve senaryoyu, e-Arşiv için teslim bilgilerini kontrol edin.
2. Taslağı kaydedin. **Önizle** ve **Gönderimi incele** adımlarında ortamı, alıcıyı, toplamı ve ETTN’yi doğrulayın.
3. **Giden faturalar** üzerinden iletim, raporlama ve e-posta durumlarını izleyin. PDF veya XML indirin. Uygun e-Arşiv belgeleri için iptal talebi oluşturabilirsiniz.
4. **Gelen faturalar** bölümünde belgeleri görüntüleyin. Yanıt bekleyen ticari e-Faturalara kabul veya gerekçeli ret ile yanıt verin.

> [!IMPORTANT]
> **İşleniyor** veya **Sonuç belirsiz** durumundaki belgeyi tekrar göndermeyin. Önce **Durumu sorgula** ile mevcut kaydı kontrol edin. Canlı gönderimden önce fatura muhatabını, komisyonu ve KDV uygulamasını işletmeniz için doğrulayın.

## Kurulum

Node.js 20.9 veya üzeri, npm ve erişilebilir bir Nastaria API gerekir. Projede [package-lock.json](./package-lock.json) bulunur.

> [!WARNING]
> [next.config.mjs](./next.config.mjs) içindeki `/api` yönlendirmesi varsayılan olarak **canlı Göksoft API’sine** gider. Yerel denemeden önce `rewrites` içindeki `apiUrl` değerini kendi test API’nizle değiştirin. Sadece `NEXT_PUBLIC_API_URL=/api` yazmak hedef sunucuyu değiştirmez.

```bash
npm ci
test -f .env.local || cp .env.example .env.local
```

Örneğin backend’in `http` profili yerelde `5007` portunda çalışıyorsa yönlendirme hedefini `http://localhost:5007` yapın. [.env.example](./.env.example) dosyasından oluşturduğunuz `.env.local` içinde adresleri aynı ortama göre ayarlayın.

```dotenv
NEXT_PUBLIC_API_URL=/api
NEXT_PUBLIC_SIGNALR_URL=http://localhost:5007
NEXT_PUBLIC_MEDIA_URL=http://localhost:5007
NEXT_PUBLIC_CUSTOMER_SITE_URL=http://localhost:3000
```

| Değişken                        | Kullanım                                                                      |
| ------------------------------- | ----------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`           | Axios temel adresi. `/api` değeri Next.js yönlendirmesini kullanır.           |
| `NEXT_PUBLIC_SIGNALR_URL`       | API sunucusunun kök adresi. İstemci `/hubs/operations` yolunu ekler.          |
| `NEXT_PUBLIC_MEDIA_URL`         | Göreli fotoğraf yollarının kökü. Tam CDN bağlantıları korunur.                |
| `NEXT_PUBLIC_CUSTOMER_SITE_URL` | Teklif bağlantılarının açıldığı site. Tanımsızsa panelin alan adı kullanılır. |

`NEXT_PUBLIC_` değerleri tarayıcıda görünür. OpenAI, Drive, NES, Meta ve Netgsm kimlik bilgilerini bu değişkenlere koymayın. Bağlantı ayarlarını ilgili yönetim ekranından veya backend yapılandırmasından yönetin.

```bash
npm run dev
```

[Paneli açın](http://localhost:3000) ve test API’sinde kayıtlı kullanıcıyla giriş yapın. Yetki hatasında API’nin izin verdiği origin listesini, kullanıcı rolünü ve ilgili modülün yönetici kimliğini kontrol edin.

<details>
<summary><strong>Üretim derlemesi</strong></summary>

Derlemeden önce hedef adresleri ayarlayın. Aynı portu kullanan geliştirme sunucusunu kapatın.

```bash
npm run lint
npm run build
npm start
```

</details>

## Mimari

Arayüz **Next.js App Router**, **React**, Tailwind CSS ve Lucide kullanır. Formlarda React Hook Form ve Zod, raporlarda Recharts, içerik düzenlemede Tiptap kullanılır. Operasyon Merkezi konuşmaları TanStack Query ile sayfalar ve SignalR olaylarını dinler.

Erişim belirteci bellekte tutulur. [HTTP istemcisi](./src/app/lib/apiClient.js), oturumu yenilemek için API’nin `HttpOnly` çerezini kullanır ve aynı anda gelen yenileme isteklerini birleştirir.

| Dizin                                                                  | Sorumluluk                                                                    |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [src/app/(admin)](./src/app/%28admin%29)                               | Yönetim rotaları ve sayfa düzeni                                              |
| [src/components/layout](./src/components/layout)                       | Kenar menüsü, üst çubuk ve hızlı arama                                        |
| [src/components/common](./src/components/common)                       | Ortak başlıklar, sekmeler, uyarılar ve sayfalama                              |
| [src/components/emlak](./src/components/emlak)                         | Villa formu, otomasyon, galeri, arama ve takvim                               |
| [src/components/tanim](./src/components/tanim)                         | Ortak tanımlar, konum seçimi ve villaya özgü kurallar                         |
| [src/components/seo](./src/components/seo)                             | Villa SEO düzenleyicisi ve önizlemeler                                        |
| [src/app/(admin)/web-sitesi](./src/app/%28admin%29/web-sitesi)         | Web Sitesi Yönetimi rotaları                                                  |
| [src/components/web](./src/components/web)                             | Sayfa düzenleyicisi, kategori eşleşmeleri, ana sayfa bölümleri ve site SEO’su |
| [MetaAyarlari.js](./src/components/ayarlar/MetaAyarlari.js)            | Ortak Meta uygulaması ve kanal bağlantı ayarları                              |
| [src/components/rezervasyon/form](./src/components/rezervasyon/form)   | Konaklama, müşteri, indirim ve fiyat hesapları                                |
| [src/components/ai-satis](./src/components/ai-satis)                   | Sohbet desteği, simülatör, rapor ve maliyet ekranı                            |
| [src/components/operasyon-merkezi](./src/components/operasyon-merkezi) | Mesaj listesi ve görüşme ekranı                                               |
| [src/components/sms](./src/components/sms)                             | SMS şablonları, geçmiş ve Netgsm ayarları                                     |
| [src/components/fatura](./src/components/fatura)                       | Taslaklar, gelen ve giden belgeler, NES yönetimi                              |
| [src/app/services](./src/app/services)                                 | Modüllere ait API çağrıları                                                   |
| [src/app/lib](./src/app/lib)                                           | HTTP istemcisi, oturum yenileme, mesajlar ve SignalR                          |
| [src/hooks](./src/hooks) ve [src/utils](./src/utils)                   | Paylaşılan React davranışları ve yardımcılar                                  |

Yeni sayfaları [navigation.js](./src/components/layout/navigation.js) içinde ilgili gruba ekleyin. Masaüstü menüsü, mobil menü ve hızlı arama bu listeyi kullanır.

## Testler

Tarayıcı senaryoları yerel paneli örnek API yanıtlarıyla çalıştırır. NES, Meta, Netgsm ve OpenAI bağlantılarını ayrıca kendi test ortamınızda doğrulayın.

<details>
<summary><strong>Tarayıcı testlerini çalıştırma</strong></summary>

İlk terminalde `NEXT_PUBLIC_API_URL=/api` ayarıyla paneli derleyip başlatın.

```bash
NEXT_PUBLIC_API_URL=/api npm run build
npm start -- -H 127.0.0.1
```

İkinci terminalde test araçlarını kurup senaryoları çalıştırın.

```bash
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium

node tests/panel.cjs
node tests/emlak-asistan.cjs
node tests/villa-smoke.cjs
node tests/drive-gallery.cjs
node tests/photos.cjs
node tests/emlak-tanim.cjs
node tests/web.cjs
```

Varsayılan port `3000`. Farklı bir port için `TEST_PORT`, kurulu Chromium için `CHROME_PATH` tanımlayabilirsiniz.

</details>

| Senaryo                                        | Kapsam                                                                                          |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| [Panel](./tests/panel.cjs)                     | 27 temel rota, mobil ve masaüstü görünüm, menü, rezervasyon, Excel önizlemesi ve toplu işlemler |
| [Emlak asistanı](./tests/emlak-asistan.cjs)    | Elle kayıt, ilandan doldurma, fiyat çakışması, bloke ve iCal                                    |
| [Villa otomasyonu](./tests/villa-smoke.cjs)    | İlan takvimi, iCal ve başarısız işlem sonrası yeniden deneme                                    |
| [Fotoğraf galerisi](./tests/drive-gallery.cjs) | Drive seçimi, sıralama, boyut sınırı, yerel yükleme ve kısmi aktarım                            |
| [Fotoğraf boyutları](./tests/photos.cjs)       | Küçük resim, galeri, tam ekran, eski fotoğraflar ve başarısız yüklemeleri yeniden deneme        |
| [Emlak tanımları](./tests/emlak-tanim.cjs)     | Özellik grupları, varsayılanlar, harita seçimi, villa tercihleri ve temizlik ücreti             |
| [Web sitesi](./tests/web.cjs)                  | Kategori ve bölge dahil 12 rota, form işlemleri, önizlemeler ve mobil görünüm                   |

**Elle kontrol** — Bir test villasının özelliğini değiştirin. Otomatik kategori eşleşmesini, özel listeyi ve ana sayfa önizlemesini sırayla karşılaştırın. Ardından villayı yayından kaldırıp önizlemede artık yer almadığını doğrulayın.

<p align="center"><a href="#panel">↑ Panel özelliklerine dön</a></p>
