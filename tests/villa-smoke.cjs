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
  let sync = 0;
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("dialog", (dialog) => dialog.accept());

  await page.route("**/*", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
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
        return reply([{ id: 2, ozellikAdi: "Jakuzili", kategori: "Genel" }]);
      case "/villa-otomasyon/web/analiz":
        return reply(villa);
      case "/villa-otomasyon/drive/onizleme":
        return reply({
          dosyalar: [{ id: "photo", ad: "havuz.jpg", boyut: 12000 }],
        });
      case "/villa-otomasyon/emlak":
        return reply({ id: 76 });
      case "/villa-otomasyon/emlak/76/fiyat/onizleme":
        return reply({ plan: { yeni: body.fiyatlar }, onizlemeToken: "token" });
      case "/villa-otomasyon/emlak/76/fiyat/uygula":
        return reply({ eklenenKayit: 1 });
      case "/villa-otomasyon/emlak/76/bloke/onizleme":
        return reply({
          plan: { donemler: body.blokeler },
          onizlemeToken: "bloke",
        });
      case "/villa-otomasyon/emlak/76/bloke/uygula":
        return reply({ eklenen: 1, atlanan: 0 });
      case "/villa-otomasyon/emlak/76/drive/aktar":
        return reply({ id: "job" });
      case "/villa-otomasyon/drive/is/job":
        return reply({
          durum: "Tamamlandi",
          eklenen: 1,
          atlanan: 0,
          basarisiz: 0,
        });
      case "/EmlakIcal":
        return reply({ id: 31 });
      case "/EmlakIcal/31/sync":
        if (++sync === 1)
          return route.fulfill({
            status: 422,
            json: { message: "Örnek eşitleme hatası" },
          });
        return reply({ eklenen: 2 });
      default:
        return reply([]);
    }
  });
  const button = (name) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const count = (p) => requests.filter((r) => r.path === p).length;
  const sent = (p) => requests.find((r) => r.path === p)?.body;
  try {
    await page.goto(base + "/emlaklar/otomasyon");
    await page.waitForSelector("#emlakAdi");
    assert.equal(await page.inputValue("#emlakAdi"), "");
    assert(await button(/^Takvim/).isDisabled());
    if (process.env.SCREENSHOTS)
      await page.screenshot({ path: mobile ? "mobile.png" : "desktop.png" });
    await page.fill("#listing-url", villa.kaynakUrl);
    await page.fill("#emlakAdi", "Benim Villam");
    if (mobile)
      await page.fill("#ical-url", "https://example.org/calendar.ics");
    else await button("İlandan al").click();
    await page.fill(
      "#drive-url",
      "https://drive.google.com/drive/folders/sample",
    );
    await button("İlanı analiz et").click();
    await button("Yeniden analiz et").waitFor();
    assert.equal(sent("/villa-otomasyon/web/analiz").takvimiCek, !mobile);
    assert.equal(await page.inputValue("#emlakAdi"), "Benim Villam");
    assert.equal(await page.inputValue("#kapasite"), "4");
    assert.equal(await page.inputValue("#emlakTipi"), "0");
    assert.equal(await page.inputValue("#belgeNo"), "07-653");
    if (mobile) {
      await button("İlandan al").click();
      await button(/^Takvim/).click();
      await button("iCal bağla").click();
      assert(await button(/^Takvim/).isDisabled());
      assert.equal(
        await page.inputValue("#ical-url"),
        "https://example.org/calendar.ics",
      );
    }
    await button(/^Fiyat listesi/).click();
    await page.getByText("Kontrol gerekiyor", { exact: true }).waitFor();
    await page.locator('input[value="8000"]').first().fill("8100");
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (!mobile) {
      await button(/^Takvim/).click();
      await button("Takvimde göster").click();
      await button("Blokeyi kaldır").first().waitFor();
      if (process.env.SCREENSHOTS) {
        await page.evaluate(() => window.scrollBy(0, 306));
        await page.screenshot({ path: "calendar.png" });
      }
    }
    await button(/^Fotoğraflar/).click();
    await page.getByText("havuz.jpg").waitFor();
    await page.locator("input[type=file]").setInputFiles({
      name: "oda.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
        "base64",
      ),
    });
    await page.getByText("2 / 99 fotoğraf").waitFor();
    await button("İncele ve kaydet").click();
    await button("Villayı oluştur").waitFor();
    assert.equal(count("/villa-otomasyon/emlak"), 0);
    await button("Villayı oluştur").click();
    await button("Yeni villa ekle").waitFor();
    if (mobile) {
      await button("Tekrar dene").click();
      await page.getByText(/Takvim bağlandı/).waitFor();
      assert.equal(count("/EmlakIcal"), 1);
      assert.equal(sync, 2);
      assert.equal(count("/villa-otomasyon/emlak/76/bloke/uygula"), 0);
    } else {
      assert.equal(count("/EmlakIcal"), 0);
      const blocks = sent("/villa-otomasyon/emlak/76/bloke/uygula").blokeler;
      assert.equal(blocks[0].bitisTarihi, "2030-02-06");
    }
    const price = sent("/villa-otomasyon/emlak/76/fiyat/uygula");
    assert.equal(price.fiyatlar.length, 1);
    assert.equal(price.fiyatlar[0].gecelikFiyat, 8100);
    assert.equal(price.onizlemeToken, "token");
    assert.equal(count("/villa-otomasyon/emlak"), 1);
    const data = sent("/villa-otomasyon/emlak").emlak;
    assert.equal(data.yayinda, false);
    assert.equal(data.emlakAdı, "Benim Villam");
    assert.equal(data.bolgeId, 3);
    assert.match(data.açıklama, /Deniz manzaralı villa/);
    assert.equal(data.minimumKonaklamaTemizlik, 5);
    assert.equal(data.emlakTipi, 0);
    assert.equal(data.havuzBilgileri[0].boy, 8);
    assert.deepEqual(data.ozellikIds, [2]);
    assert.equal(count("/villa-otomasyon/emlak/76/drive/aktar"), 1);
    assert.equal(count("/villa-otomasyon/drive/is/job"), 1);
    assert.equal(
      requests.filter((r) => r.path === "/Emlak/76/fotograflar").length >= 2,
      true,
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      mobile ? "Mobil iCal ve yeniden deneme" : "Masaüstü ilan takvimi",
    );
  } catch (error) {
    console.log(
      errors,
      requests.map((r) => r.path),
      (await page.locator("body").innerText()).slice(-1400),
    );
    throw error;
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
