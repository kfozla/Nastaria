// Yerel sunucuda koşar. Harici ağ çağrıları engellenir, API yanıtları örnektir.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = "http://127.0.0.1:" + (process.env.TEST_PORT || "3000");
const url = "https://drive.google.com/drive/u/0/folders/demo?usp=sharing";
const pixel = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64",
);

async function run(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile
      ? { width: 390, height: 844 }
      : { width: 1440, height: 1000 },
  });
  page.setDefaultTimeout(8500);
  const button = (name) =>
    page.getByRole("button", { name, exact: typeof name === "string" });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const uploads = [];
  let polls = 0;
  let previews = 0;
  let gallerySize = 2;
  let local = 0;
  const files = Array.from({ length: mobile ? 102 : 15 }, (_, i) => ({
    id: "id" + i,
    ad: "Villa-" + (i + 1) + ".jpg",
    boyut: mobile ? 10 * 1024 * 1024 : 256000,
    klasorYolu: i < 12 ? "Gündüz" : "Gece",
    mimeType: "image/jpeg",
  }));

  await page.route("**/*", async (route) => {
    const req = route.request();
    const target = new URL(req.url());
    if (target.origin !== base) return route.abort();
    if (target.pathname.startsWith("/media"))
      return route.fulfill({ body: pixel, contentType: "image/png" });
    if (!target.pathname.startsWith("/api/")) return route.continue();
    const reply = (json) => route.fulfill({ json });
    switch (target.pathname.slice(4)) {
      case "/auth/me":
        return reply({ username: "Test" });
      case "/auth/refresh":
        return reply({ accessToken: "sample" });
      case "/Emlak/27":
        return reply({ emlakAdı: "Villa Bahar" });
      case "/Emlak/27/fotograflar":
        if (req.method() === "POST") {
          local++;
          gallerySize++;
          return reply([]);
        }
        return reply(
          Array.from({ length: gallerySize }, (_, i) => ({
            id: i + 1,
            sira: i,
            kapakMi: i === 0,
            dosyaYolu: "/media/" + i,
          })),
        );
      case "/villa-otomasyon/drive/onizleme":
        previews++;
        return reply({ dosyalar: files });
      case "/villa-otomasyon/emlak/27/drive/aktar":
        uploads.push(req.postDataJSON());
        return reply({ id: "job-27", durum: "Bekliyor", toplam: 2 });
      case "/villa-otomasyon/drive/is/job-27":
        polls++;
        if (polls === 1)
          return reply({
            durum: "Isleniyor",
            emlakId: 27,
            eklenen: 1,
            toplam: 2,
          });
        gallerySize = mobile ? 3 : 4;
        return reply({
          durum: mobile ? "KismiBasarili" : "Tamamlandi",
          emlakId: 27,
          toplam: 2,
          eklenen: gallerySize - 2,
          atlanan: 0,
          basarisiz: 4 - gallerySize,
          hatalar: mobile ? ["Örnek hata"] : [],
        });
      default:
        return reply([]);
    }
  });

  try {
    await page.goto(base + "/emlaklar/27/fotograflar");
    await page.getByText("2 fotoğraf", { exact: true }).waitFor();
    await page.locator("input[type=file]").setInputFiles({
      name: "bekleyen.png",
      mimeType: "image/png",
      buffer: pixel,
    });
    await page.getByTitle("Sağa taşı").first().click();
    await button(/Google Drive/).click();
    await page.fill(
      "#drive-folder",
      "https://drive.google.com/file/d/photo/view",
    );
    await button("Fotoğrafları listele").click();
    await page.getByText(/Tek dosya bağlantıları/).waitFor();
    assert.equal(previews, 0);
    await page.fill("#drive-folder", url);
    await button("Fotoğrafları listele").click();
    await page
      .getByText(mobile ? /50 \/ 102 seçildi/ : /15 \/ 15 seçildi/)
      .waitFor();
    assert(await button("Galeriye aktar").isDisabled());
    await button("Vazgeç").click();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.env.SCREENSHOTS) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: mobile ? "drive-mobile.png" : "drive-desktop.png",
      });
    }
    await button(mobile ? "Tüm seçimi temizle" : "Seçimi kaldır").click();
    await button("Villa-1.jpg").click();
    await button("Sonraki sayfa").click();
    await button("Villa-13.jpg").click();
    await page.getByRole("searchbox").fill("Villa-1.jpg");
    assert.equal(
      await button("Villa-1.jpg").getAttribute("aria-pressed"),
      "true",
    );
    await button("Galeriye aktar").click();
    await page.getByText("Fotoğraflar aktarılıyor").waitFor();
    assert(await button("Galeriye aktar").isDisabled());
    if (mobile) await page.reload();
    await page
      .getByText(mobile ? "Örnek hata" : "Aktarım tamamlandı", { exact: true })
      .waitFor();
    await page
      .locator("#villa-galeri")
      .getByText(mobile ? "3 fotoğraf" : "4 fotoğraf", { exact: true })
      .waitFor();
    assert.deepEqual(uploads, [{ driveUrl: url, dosyaIds: ["id0", "id12"] }]);
    assert.equal(previews, 1);
    if (!mobile) {
      await button(/Bilgisayardan yükle/).click();
      await page.getByText("bekleyen.png").waitFor();
      await button("1 Fotoğrafı Yükle").click();
      await page.getByText("5 fotoğraf", { exact: true }).waitFor();
      assert.equal(local, 1);
    }
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      mobile
        ? "Mobil, 500 MiB, yenileme ve kısmi aktarım"
        : "Masaüstü, seçim, sıralama ve yerel yükleme",
    );
  } catch (err) {
    console.error(
      errors,
      (await page.locator("body").innerText()).slice(-1300),
    );
    throw err;
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
  });
  try {
    await run(browser, false);
    await run(browser, true);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
