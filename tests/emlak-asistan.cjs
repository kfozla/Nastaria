// Çalışan yerel panelde Playwright testi. Tüm API çağrıları örnek yanıtlarla karşılanır.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const base = "http://127.0.0.1:" + (process.env.TEST_PORT || 3000);

const villa = {
  kaynakUrl: "https://example.org/villa",
  bilgiler: {
    emlakAdi: "Villa Bahar",
    emlakTipi: 0,
    kapasite: 4,
    yatakOdasiSayisi: 2,
    banyoSayisi: 2,
    latitude: 36.25,
    longitude: 29.43,
    temizlikUcreti: 3000,
    hasarDepozitosu: 5000,
    minimumKonaklamaSuresi: 3,
    minimumKonaklamaTemizlik: 5,
    belgeNo: "07-653",
    aciklama: "Deniz manzaralı villa",
    genelBilgiler: "Geniş bahçe",
    havuzlar: [
      {
        havuzTipi: "Dış Havuz",
        boy: 8,
        en: 3,
        derinlik: 1.5,
        havuzKorunakTipi: 2,
      },
    ],
  },
  bolgeId: 3,
  ozellikIds: [2],
  eslesmeyenOzellikler: ["TV"],
  fiyatlar: [
    {
      baslangicTarihi: "2030-01-01",
      bitisTarihi: "2030-02-01",
      gecelikFiyat: 8000,
      paraBirimi: "TRY",
    },
    {
      baslangicTarihi: "2030-02-01",
      bitisTarihi: "2030-03-01",
      gecelikFiyat: 9000,
      paraBirimi: "TRY",
      kanit: "[KONTROL GEREKİYOR] Örnek",
    },
  ],
  blokeler: [{ baslangicTarihi: "2030-01-30", bitisTarihi: "2030-02-06" }],
  uyarilar: ["DEBUG: test", "Fiyatları incele"],
};

async function test(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 960 },
  });
  page.setDefaultTimeout(7000);
  const requests = [];
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", (dialog) => dialog.accept());

  const root = "/villa-otomasyon/emlak/76/";
  const ai = "/villa-otomasyon/web/analiz";
  const listing = "https://example.org/villa";
  let priceSaved = false,
    blocked = false;
  await page.route("**/*", async (route) => {
    const req = route.request(),
      url = new URL(req.url());
    if (url.origin !== base) return route.abort();
    if (!url.pathname.startsWith("/api/")) return route.continue();
    const path = url.pathname.slice(4);
    const body = req.headers()["content-type"]?.includes("application/json")
      ? req.postDataJSON()
      : null;
    requests.push({ path, body });
    const reply = (json) => route.fulfill({ json });
    switch (path) {
      case "/auth/refresh":
        return reply({ accessToken: "mock-token" });
      case "/auth/me":
        return reply({ username: "Test" });
      case "/Bolge":
        return reply([{ id: 3, ad: "Kalkan", parentBolgeId: null }]);
      case "/EmlakOzellik":
        return reply([{ id: 2, ad: "Jakuzili", kategori: "Genel" }]);
      case "/Emlak/76":
        return reply({ emlakAdı: "Villa Bahar" });
      case "/EmlakFiyat/emlak/76":
        return reply(priceSaved ? [{ ...villa.fiyatlar[0], id: 23 }] : []);
      case "/EmlakBlokeTarih/emlak/76":
        return reply(blocked ? [{ ...villa.blokeler[0], id: 14 }] : []);
      case root + "kaynaklar":
        return reply({ otomasyonKaynakUrl: listing });
      case ai:
        if (body.url.endsWith("error"))
          return route.fulfill({
            status: 500,
            json: { message: "Sunucu hatası" },
          });
        return reply({
          ...villa,
          blokeler: [
            ...villa.blokeler,
            { baslangicTarihi: "2030-03-02", bitisTarihi: "2030-03-04" },
          ],
        });
      case "/Emlak":
      case "/villa-otomasyon/emlak":
        return reply({ id: 76 });
      case root + "fiyat/onizleme": {
        const replace = body.mevcutFiyatlariDegistir;
        return reply({
          plan: {
            emlakId: 76,
            yeni: replace ? body.fiyatlar : [],
            mevcut: villa.fiyatlar.slice(0, 1),
            atlanan: replace ? [] : body.fiyatlar,
            silinecekIds: replace ? [4] : [],
          },
          onizlemeToken: "fiyat-1",
        });
      }
      case root + "fiyat/uygula":
        priceSaved = true;
        return reply({ eklenenKayit: 1 });
      case root + "bloke/onizleme":
        return reply({
          plan: {
            emlakId: 76,
            donemler: body.blokeler.map((r, i) => ({
              ...r,
              cakisma: i === 1,
              zatenAktarilmis: false,
            })),
          },
          onizlemeToken: "takvim-" + body.blokeler.length,
        });
      case root + "bloke/uygula":
        blocked = true;
        return reply({ eklenen: 1, atlanan: 0 });
      default:
        return reply([]);
    }
  });
  const btn = (name) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const sent = (path) => requests.filter((x) => x.path === path).at(-1)?.body;
  const snap = async (name) => {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    if (process.env.SCREENSHOTS)
      await page.screenshot({
        path: "test-" + name + (mobile ? "-m" : "") + ".png",
      });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + " overflow",
    );
  };
  try {
    await page.goto(base + "/emlaklar/yeni");
    await page.waitForSelector("#emlakAdi");
    await snap("new");
    await page.fill("#ai-url-info", "http://example.org");
    await btn("İlanı analiz et").click();
    await page.getByText(/Geçerli bir HTTPS/).waitFor();
    assert.equal(sent(ai), undefined);
    await page.fill("#ai-url-info", listing);
    await page.fill("#emlakAdi", "Özel ad");
    await btn("İlanı analiz et").click();
    await page.getByText(/alan dolduruldu/).waitFor();
    assert.deepEqual(sent(ai), {
      url: listing,
      bilgileriCek: true,
      fiyatlariCek: false,
      takvimiCek: false,
    });
    assert.equal(await page.inputValue("#emlakAdi"), "Özel ad");
    assert.equal(await page.inputValue("#kapasite"), "4");
    await page.getByText(/eşleşmeyen özellikler/).waitFor();
    await page.fill("#ai-url-info", listing + "error");
    await btn("İlanı analiz et").click();
    await page.getByText(/HTTP 500/).waitFor();
    assert.equal(await page.inputValue("#kapasite"), "4");
    await page.fill("#ai-url-info", listing);
    if (mobile) await page.getByLabel(/İlan bağlantısını taslakla/).uncheck();
    await btn("Emlak Oluştur").click();
    await page.waitForURL("**/emlaklar");
    if (mobile) assert.equal(sent("/Emlak").emlakAdı, "Özel ad");
    else {
      const create = sent("/villa-otomasyon/emlak");
      assert.equal(create.emlak.emlakAdı, "Özel ad");
      assert.equal(create.kaynakUrl, listing);
      assert.equal(create.emlak.yayinda, false);
    }
    await page.goto(base + "/emlaklar/76/takvim");
    await page.getByText("Villa Bahar", { exact: true }).first().waitFor();
    await page.waitForFunction(() =>
      document.querySelector("#ai-url-bloke")?.value.includes("example"),
    );
    await snap("calendar");
    await btn("Dolulukları analiz et").click();
    await btn("Çakışmaları kontrol et").waitFor();
    assert.deepEqual(sent(ai), {
      url: listing,
      bilgileriCek: false,
      fiyatlariCek: false,
      takvimiCek: true,
    });
    await btn("Fiyat listesi").first().click();
    await btn("Fiyatları analiz et").click();
    await page.getByText("Kontrol gerekiyor", { exact: true }).waitFor();
    assert.deepEqual(sent(ai), {
      url: listing,
      bilgileriCek: false,
      fiyatlariCek: true,
      takvimiCek: false,
    });
    await snap("price");
    await page.getByRole("spinbutton").first().fill("8100");
    await btn("Çakışmaları kontrol et").click();
    await page.getByText(/Mevcut fiyatla çakıştığı için/).waitFor();
    assert.equal(await btn("Fiyatları kaydet").count(), 0);
    assert.equal(sent(root + "fiyat/onizleme").mevcutFiyatlariDegistir, false);
    await btn("Seçimi düzenle").click();
    await page.getByLabel(/Çakışan fiyatları değiştir/).check();
    await btn("Çakışmaları kontrol et").click();
    await btn("Fiyatları kaydet").waitFor();
    assert(await btn("Fiyatları kaydet").isDisabled());
    await snap("changes");
    await page.getByLabel(/Mevcut fiyatların değiştirilmesini/).check();
    await btn("Fiyatları kaydet").click();
    await page.getByText(/1 fiyat dönemi kaydedildi/).waitFor();
    assert.equal(sent(root + "fiyat/uygula").fiyatlar.length, 1);
    assert.equal(sent(root + "fiyat/uygula").fiyatlar[0].gecelikFiyat, 8100);
    assert.equal(
      sent(root + "fiyat/uygula").fiyatlar[0].bitisTarihi,
      "2030-02-01",
    );
    assert.equal(sent(root + "fiyat/uygula").onizlemeToken, "fiyat-1");
    await btn("Takvim").click();
    await btn("Çakışmaları kontrol et").click();
    await btn("Çakışanları çıkar ve tekrar kontrol et").waitFor();
    assert.equal(sent(root + "bloke/uygula"), undefined);
    await btn("Çakışanları çıkar ve tekrar kontrol et").click();
    await btn("Blokeleri kaydet").click();
    await page.getByText(/1 bloke eklendi/).waitFor();
    assert.equal(sent(root + "bloke/uygula").onizlemeToken, "takvim-1");
    assert.equal(sent(root + "bloke/uygula").blokeler.length, 1);
    assert.equal(
      sent(root + "bloke/uygula").blokeler[0].bitisTarihi,
      "2030-02-06",
    );
    await btn("iCal").click();
    await page.getByPlaceholder(/calendar.ics/).waitFor();
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      mobile ? "mobil" : "masaüstü",
      "form, manuel kayıt, fiyat, çakışma, bloke, iCal",
    );
  } catch (e) {
    console.log(
      errors,
      requests.slice(-7).map((x) => x.path),
      (await page.locator("body").innerText()).slice(-900),
    );
    throw e;
  } finally {
    await page.close();
  }
}
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
  });
  try {
    await test(browser, false);
    await test(browser, true);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
