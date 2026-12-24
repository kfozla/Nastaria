![Nastaria • Villa kiralama yönetim paneli](./docs/nastaria.svg)

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-152B46?style=flat-square&logo=nextdotjs&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-18566B?style=flat-square&logo=react">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-147D80?style=flat-square&logo=tailwindcss&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-152B46?style=flat-square&logo=javascript">
</p>

<p align="center">
  <a href="#panel">Panel</a> ·
  <a href="#kurulum">Kurulum</a> ·
  <a href="#mimari">Mimari</a> ·
  <a href="#testler">Testler</a>
</p>

Nastaria, villa kiralama ekiplerinin portföylerini, müsaitlik takvimlerini ve rezervasyonlarını yönettiği web uygulamasıdır. Ekipler bir ilanı bağlantıdan içe aktarabilir, müşteriye uygun villaları tek bir teklifte paylaşabilir ve rezervasyonun acente ile ev sahibi arasındaki gelir dağılımını takip edebilir.

Bu depo yönetim panelinin **Next.js frontend** kodunu içerir. Oturum yönetimi, kalıcı kayıtlar ve harici servis entegrasyonları ayrı bir ASP.NET Core API üzerinden çalışır.

## Panel

### İlandan rezervasyona

1. **Villayı portföye ekleyin.** Villa Ekleme Asistanı ilan bağlantısından özellikleri ve fiyat dönemlerini çıkarır. Önerileri düzenleyin, Google Drive klasöründen fotoğrafları seçin ve villayı taslak olarak kaydedin.
2. **Takvimi bağlayın.** Düzenli eşitleme için iCal bağlantısı ekleyin. İlan sayfasından alınan kapalı tarihleri tek seferlik aktarım için inceleyin.
3. **Teklif hazırlayın.** Giriş ve çıkış tarihine, bölgeye, kapasiteye ve özelliklere göre arama yapın. Farklı sonuç sayfalarından seçtiğiniz villaları tek bağlantıyla müşteriye gönderin.
4. **Rezervasyonu onaylayın.** Gecelik fiyatları, indirimleri, temizlik ücretini ve komisyonu kontrol edin. Onay sırasında müşteriye SMS gönderilip gönderilmeyeceğini seçin.

> [!TIP]
> Panelde bir sayfaya hızlıca geçmek için macOS’te **⌘ K**, Windows ve Linux’ta **Ctrl K** kullanın.

### Modüller

| Modül | Ekip ne yapabilir? |
| --- | --- |
| **Portföy** | Genel portföy sağlığını izler. Villaları Excel’e aktarır ve içe aktarımda geçerli satırları önizleyerek seçer. |
| **Toplu işlemler** | Seçilen villaların fiyatlarını ve bilgilerini günceller. Takvimde bloke ve indirim uygular. |
| **Boşluk Avcısı** | Rezervasyonların arasında kalan boş geceleri bulur ve fırsat olarak değerlendirir. |
| **Operasyon Merkezi** | WhatsApp ve Instagram konuşmalarını aynı ekranda takip eder. |
| **SMS** | Rezervasyon onay şablonunu düzenler ve gönderim geçmişini inceler. |
| **Muhasebe ve raporlar** | Rezervasyon gelirlerini, komisyonları, tek seferlik ve sabit giderleri karşılaştırır. |
| **Ayarlar** | İşletme bilgilerini, müşteri sitesi içeriklerini, banka hesaplarını ve entegrasyonları yönetir. |

> [!NOTE]
> İlan analizi düzenlenebilir öneriler üretir. Boş bir doluluk listesi, tüm tarihlerin müsait olduğunu göstermez. Kaydetmeden önce fiyat dönemlerini ve kapalı tarihleri kaynakla karşılaştırın.

## Kurulum

**Gereksinimler** — Node.js 20.9 veya üzeri, npm ve erişilebilir bir backend. Panel Node.js 24.24.0 ile test edildi.

Proje kökünde bağımlılıkları kurun. Mevcut bir `.env.local` dosyanız varsa ikinci komutu atlayın.

```bash
npm ci
cp .env.example .env.local
```

> [!WARNING]
> Varsayılan [Next.js yönlendirmesi](./next.config.mjs) yerel `/api` isteklerini **canlı Göksoft API’sine** iletir. Deneme kayıtları oluşturmadan önce hedefi ve ortam değişkenlerini test sunucunuza göre düzenleyin.

| Değişken | Kullanım |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Axios temel adresi. Next.js yönlendirmesi için `/api` kullanılır. |
| `NEXT_PUBLIC_SIGNALR_URL` | Gerçek zamanlı mesajlaşma için sunucu kökü. İstemci `/hubs/operations` yolunu ekler. |
| `NEXT_PUBLIC_MEDIA_URL` | Göreli fotoğraf yollarının sunulduğu alan adı. Tam CDN bağlantıları korunur. |
| `NEXT_PUBLIC_CUSTOMER_SITE_URL` | Paylaşılan tekliflerin açıldığı site. Tanımsızsa panelin alan adı kullanılır. |

`NEXT_PUBLIC_` ile başlayan değerler tarayıcıda görünür. OpenAI, Google Drive ve SMS sağlayıcısı anahtarlarını backend’de tutun.

```bash
npm run dev
```

[localhost:3000](http://localhost:3000) adresini açın ve API’nin tanıdığı bir kullanıcıyla giriş yapın.

<details>
<summary><strong>Üretim derlemesi</strong></summary>

Ortam değişkenlerini derlemeden önce ayarlayın. Aynı portu kullanan geliştirme sunucusunu kapatın.

```bash
npm run lint
npm run build
npm start
```

</details>

## Mimari

Uygulama **Next.js App Router** ve **React** üzerine kurulu. Arayüzde Tailwind CSS ve Lucide, formlarda React Hook Form ile Zod, grafiklerde Recharts kullanılır. Operasyon Merkezi mesajları TanStack Query ile sayfalar ve SignalR üzerinden yeni olayları dinler.

| Dizin | Sorumluluk |
| --- | --- |
| [src/app/(admin)](./src/app/%28admin%29) | Yönetim rotaları ve sayfa düzeni |
| [src/components/layout](./src/components/layout) | Kenar menüsü, üst çubuk ve hızlı sayfa araması |
| [src/components/common](./src/components/common) | Ortak başlıklar, sekmeler, uyarılar, arama ve sayfalama |
| [src/components/emlak](./src/components/emlak) | Villa formu, otomasyon, galeri, arama ve takvim |
| [src/components/rezervasyon/form](./src/components/rezervasyon/form) | Konaklama, müşteri, indirim ve fiyat hesapları |
| [src/app/services](./src/app/services) | Modüllere ait API çağrıları |
| [src/app/lib](./src/app/lib) | HTTP istemcisi, oturum yenileme ve SignalR bağlantısı |
| [src/hooks](./src/hooks) ve [src/utils](./src/utils) | Paylaşılan React davranışları ve veri yardımcıları |

Yeni bir sayfayı menüye eklemek için [navigation.js](./src/components/layout/navigation.js) içindeki ilgili grubu güncelleyin. Masaüstü menüsü, mobil menü ve hızlı arama aynı listeyi kullanır.

## Testler

Tarayıcı testleri Playwright ile yerel panel üzerinde çalışır. API istekleri örnek yanıtlarla karşılanır. Canlı servis bağlantıları ayrıca doğrulanmalıdır.

<details>
<summary><strong>Tarayıcı testlerini çalıştırma</strong></summary>

İlk terminalde `NEXT_PUBLIC_API_URL=/api` ayarıyla paneli derleyip başlatın.

```bash
npm run build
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
```

Varsayılan port `3000`. Farklı bir port için `TEST_PORT`, kurulu Chromium için `CHROME_PATH` tanımlayabilirsiniz.

</details>

| Senaryo | Kapsam |
| --- | --- |
| [Panel](./tests/panel.cjs) | 27 rota, mobil ve masaüstü görünüm, menü, rezervasyon, Excel önizlemesi ve toplu işlemler |
| [Emlak asistanı](./tests/emlak-asistan.cjs) | Elle kayıt, ilandan doldurma, fiyat çakışması, bloke ve iCal |
| [Villa otomasyonu](./tests/villa-smoke.cjs) | İlan takvimi, iCal ve başarısız işlem sonrası yeniden deneme |
| [Fotoğraf galerisi](./tests/drive-gallery.cjs) | Drive seçimi, sıralama, boyut sınırı, yerel yükleme ve kısmi aktarım |

<p align="center"><a href="#panel">↑ Panel özelliklerine dön</a></p>
