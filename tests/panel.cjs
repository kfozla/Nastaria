// Yerel derlemede çalıştırılır. Harici trafik ve gerçek API çağrıları engellenir.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const base = "http://127.0.0.1:" + (process.env.TEST_PORT || 3000);
const routes = [
  "/",
  "/dashboard",
  "/emlak-ara",
  "/emlaklar",
  "/emlaklar/yeni",
  "/emlaklar/76",
  "/emlaklar/76/duzenle",
  "/emlaklar/76/fotograflar",
  "/emlaklar/76/takvim",
  "/emlaklar/otomasyon",
  "/emlak-sahipleri",
  "/ozellikler",
  "/bolgeler",
  "/toplu-islemler",
  "/rezervasyonlar",
  "/rezervasyonlar/yeni",
  "/rezervasyonlar/takvim",
  "/firsatlar",
  "/operasyon-merkezi",
  "/sms-ayarlari",
  "/muhasebe",
  "/raporlar",
  "/portfoy",
  "/kullanicilar",
  "/ayarlar",
  "/teklif/test",
  "/login",
];
const villa = {
  id: 76,
  emlakAdi: "Villa Bahar",
  emlakAdı: "Villa Bahar",
  emlakTipi: 0,
  kapasite: 4,
  yatakOdasiSayisi: 2,
  banyoSayisi: 2,
  bolgeId: 3,
  bolgeAdi: "Kalkan",
  komisyonOrani: 20,
  girisSaati: "16:00",
  cikisSaati: "10:00",
  minimumKonaklamaSuresi: 3,
  temizlikUcreti: 3500,
  minimumKonaklamaTemizlik: 5,
  emlakOzellikleri: [],
  havuzBilgileri: [],
  yayinda: true,
};
const owner = { id: 5, ad: "Deniz", soyad: "Yılmaz", telefon: "05550000000" };
const paged = (items) => ({
  items,
  totalCount: 28,
  page: 1,
  pageSize: 10,
  totalPages: 3,
});
function sample(path) {
  switch (path.toLowerCase()) {
    case "/auth/refresh":
      return { accessToken: "mock-token" };
    case "/auth/me":
      return { username: "Yusuf", role: "Yönetici" };
    case "/dashboard/summary":
      return {
        toplamEmlak: 82,
        aktifRezervasyon: 36,
        bekleyenRezervasyon: 7,
        buAyRezervasyonTutari: 1475000,
      };
    case "/emlakpaylasim/public/test":
      return { baslik: "Kalkan tatili", emlaklar: [villa] };
    case "/emlak/76":
      return villa;
    case "/emlakfiyat/emlak/76":
      return [
        {
          id: 12,
          baslangicTarihi: "2097-01-01",
          bitisTarihi: "2097-01-31",
          gecelikFiyat: 8000,
        },
      ];
    case "/emlakbloketarih/emlak/76":
      return [
        { id: 1, baslangicTarihi: "2097-01-08", bitisTarihi: "2097-01-11" },
      ];
    case "/dashboard/reservations/last-six-months":
      return ["Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"].map((ayAdi, i) => ({
        ayAdi,
        rezervasyonSayisi: [19, 28, 16, 23, 10, 14][i],
      }));
    case "/emlak/advanced-search":
      return paged([villa]);

    case "/emlak/paged":
    case "/emlak/filter":
      return paged([villa]);
    case "/emlak/search":
      return [villa];
    case "/emlaksahibi/search":
    case "/emlaksahibi":
      return [owner];
    case "/emlaksahibi/paged":
      return paged([owner]);
    case "/emlaksahibi/5":
      return owner;
    case "/bolge":
      return [
        { id: 3, ad: "Kalkan", parentBolgeId: null },
        { id: 4, ad: "Kalamar", parentBolgeId: 3 },
      ];
    case "/emlakozellik":
      return [
        { id: 2, ad: "Jakuzili", ozellikAdi: "Jakuzili", kategori: "Genel" },
      ];
    case "/portfoy/emlaklar":
      return {
        kayitlar: [
          {
            id: 76,
            ad: "Villa Bahar",
            tip: "Villa",
            bolge: "Kalkan",
            kapasite: 4,
            yayinda: true,
          },
        ],
        toplam: 1,
      };
    case "/portfoy/import/onizleme":
      return {
        sha256: "test",
        satirlar: [
          { excelSatiri: 2, villaAdi: "Bahar", gecerli: true },
          {
            excelSatiri: 3,
            villaAdi: "Eksik",
            gecerli: false,
            hatalar: ["Bölge eksik"],
          },
          { excelSatiri: 4, villaAdi: "Yaz", gecerli: true },
        ],
      };
    case "/rezervasyon/paged":
      return paged([]);
    case "/sms-ayarlari":
      return {
        aktif: true,
        sender: "TEST",
        ortam: "sandbox",
        onayMesajSablonu: "Sayın {Musteri}",
      };
    default:
      return [];
  }
}
async function scan(browser, width) {
  const page = await browser.newPage({
    viewport: { width, height: width === 390 ? 844 : 900 },
  });
  page.setDefaultTimeout(5000);
  const issues = [],
    requests = [],
    reservations = [];
  let route;
  page.on("pageerror", (e) => issues.push([route, e.message]));
  await page.route("**/*", (r) => {
    const url = new URL(r.request().url());
    if (url.origin !== base) return r.abort();
    if (url.pathname.includes("/hubs/operations")) return r.abort();
    if (!url.pathname.startsWith("/api/")) return r.continue();
    if (
      url.pathname === "/api/Rezervasyon" &&
      r.request().method() === "POST"
    ) {
      reservations.push(r.request().postDataJSON());
      return r.fulfill({ json: { id: 97 } });
    }
    requests.push(url.pathname + url.search);
    return r.fulfill({ json: sample(url.pathname.slice(4)) });
  });
  for (route of routes) {
    try {
      await page.goto(base + route, { waitUntil: "domcontentloaded" });
      await page.locator("h1:visible,main h2:visible").first().waitFor();
      await page.waitForTimeout(140);
      const status = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        active: document.querySelectorAll("aside nav a[aria-current='page']")
          .length,
        heading: document.querySelector("main h1")?.innerText,
        error: document.body.innerText.includes("Application error"),
      }));
      if (
        status.overflow > 1 ||
        status.error ||
        (!["/login", "/teklif/test"].includes(route) &&
          (!status.heading || status.active !== 1))
      )
        issues.push([route, status]);
      if (process.env.SCREENSHOTS) {
        const dir = process.env.SCREENSHOTS;
        fs.mkdirSync(dir, { recursive: true });
        await page.screenshot({
          path: dir + "/" + width + route.replaceAll("/", "-") + ".png",
        });
      }
      const button = (name) => page.getByRole("button", { name, exact: true });
      const closeDialog = () =>
        page.getByRole("dialog").getByRole("button", { name: "Kapat" }).click();
      if (route === "/muhasebe") {
        await button("Giderler").click();
        await button("Gider Ekle").click();
        await closeDialog();
        await button("Sabit Giderler").click();
        await button("Sabit Gider Ekle").click();
        await closeDialog();
      }
      if (route === "/ayarlar") {
        for (const label of [
          "Anasayfa Yönetimi",
          "Sayfa İçerikleri",
          "Sıkça Sorulan Sorular",
          "Banka Hesapları",
          "Entegrasyonlar",
          "İşletme",
        ]) {
          await button(label).click();
          await page.waitForTimeout(130);
        }
      }
      if (route === "/portfoy") {
        await page
          .locator("input[type=file]")
          .setInputFiles({
            name: "liste.xlsx",
            mimeType:
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            buffer: Buffer.from("Mock"),
          });
        await button("Dosyayı Önizle").click();
        const valid = page.getByLabel("Bahar seç", { exact: true });
        await valid.waitFor();
        assert(await valid.isChecked());
        assert(
          await page.getByLabel("Eksik seç", { exact: true }).isDisabled(),
        );
        await valid.uncheck();
        assert(await page.getByLabel("Yaz seç", { exact: true }).isChecked());
        assert(!requests.includes("/api/portfoy/import/onayla"));
      }
      if (route === "/toplu-islemler") {
        await page.getByLabel("Villa Bahar", { exact: true }).check();
        for (const label of [
          "Toplu Fiyatlandırma",
          "Toplu Emlak Düzenleme",
          "Toplu Takvim Yönetimi",
        ]) {
          await button(label).click();
          await closeDialog();
        }
      }
      if (route === "/sms-ayarlari") {
        await button("Gönderim Geçmişi").click();
        await button("Yenile").waitFor();
        await page
          .getByRole("navigation", { name: "SMS ayarları sekmeleri" })
          .getByRole("button", { name: "SMS Ayarları" })
          .click();
      }
      if (route === "/emlak-sahipleri") {
        const input = page.getByLabel("Gitmek istediğiniz sayfa numarası");
        await input.fill("8");
        await input.press("Enter");
        await page.waitForFunction(
          () =>
            document.querySelector('input[inputmode="numeric"]')?.value === "3",
        );
        assert(
          requests.some(
            (x) =>
              x.startsWith("/api/EmlakSahibi/paged?") && x.includes("page=3"),
          ),
        );
        await page.getByRole("button", { name: "İlk sayfa" }).click();
        await page.waitForFunction(
          () =>
            document.querySelector('input[inputmode="numeric"]')?.value === "1",
        );
        const add = page.getByRole("button", { name: "Yeni Emlak Sahibi" });
        await add.click();
        const first = page.getByPlaceholder("Ad giriniz", { exact: true });
        await first.fill("Test");
        await page.keyboard.press("Escape");
        await add.click();
        assert.equal(await first.inputValue(), "");
        await page.getByRole("dialog").getByLabel("Kapat").click();
      }
      if (route === "/emlaklar/yeni") {
        await page.getByPlaceholder("Ad veya soyad ile ara...").fill("den");
        await page.getByRole("option", { name: /Deniz Yılmaz/ }).click();
        await page.getByLabel("Emlak sahibini değiştir").click();
      }
      if (route === "/rezervasyonlar/yeni") {
        await page.getByPlaceholder("Villa adı ile ara...").fill("bah");
        await page.getByRole("option", { name: /Villa Bahar/ }).click();
        await page.fill("#rez-giris", "2097-01-04");
        await page.fill("#rez-cikis", "2097-01-09");
        await page.fill("#rez-ad", "Deneme");
        await page.fill("#rez-soyad", "Kullanıcı");
        await page.fill("#rez-tel", "05550000000");
        const save = page.getByRole("button", {
          name: "Rezervasyon Oluştur",
          exact: true,
        });
        assert(await save.isDisabled());
        await page.fill("#rez-cikis", "2097-01-06");
        await page.fill("#rez-kisi", "6");
        assert(await save.isDisabled());
        await page.fill("#rez-kisi", "2");
        await save.click();
        await page.getByRole("alertdialog").waitFor();
        assert.equal(reservations.length, 0);
        await page.getByText("Yine de oluştur", { exact: true }).click();
        await page.waitForURL(base + "/rezervasyonlar");
        assert.equal(reservations.length, 1);
        const record = reservations[0];
        assert.equal(record.minimumSureIstisnasiOnaylandi, true);
        assert.equal(record.emlakId, 76);
        assert.equal(record.girisTarihi, "2097-01-04");
        assert.equal(record.cikisTarihi, "2097-01-06");
        assert.equal(record.temizlikUcretiAlinsin, true);
      }
      if (route === "/dashboard") {
        if (width > 1000) {
          await page.getByRole("button", { name: "Menüyü daralt" }).click();
          await page.getByRole("button", { name: "Menüyü genişlet" }).click();
        } else {
          await page.getByRole("button", { name: "Menüyü aç" }).click();
          await page
            .getByRole("dialog")
            .getByText("Emlak Ekle", { exact: true })
            .waitFor();
          await page.keyboard.press("Escape");
        }
        await page
          .getByRole("button", { name: "Sayfa ara", exact: true })
          .click();
        await page.getByPlaceholder("Bir sayfa adı yazın…").fill("firsatlar");
        await page
          .getByRole("dialog")
          .getByText("Fırsatlar", { exact: true })
          .waitFor();
        await page.keyboard.press("Escape");
      }
    } catch (err) {
      issues.push([route, err.message.slice(0, 310)]);
    }
  }
  await page.close();
  console.log(width + "px", routes.length, "sayfa", issues);
  if (issues.length) process.exitCode = 1;
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    headless: true,
  });
  try {
    await Promise.all([scan(browser, 390), scan(browser, 1440)]);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
