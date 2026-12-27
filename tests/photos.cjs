// Yerel sunucuda koşar. Harici ağ çağrıları engellenir, API yanıtları örnektir.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const base = "http://127.0.0.1:" + (process.env.TEST_PORT || "3000");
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
  const requested = [];
  let gallerySize = 2;
  let local = 0;

  await page.route("**/*", async (route) => {
    const req = route.request();
    const target = new URL(req.url());
    requested.push(target.pathname);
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
          if (local === 2)
            return route.fulfill({
              status: 400,
              json: { message: "Örnek hata" },
            });
          gallerySize += local === 1 ? 4 : 1;
          return reply([]);
        }
        return reply(
          Array.from({ length: gallerySize }, (_, i) => ({
            id: i + 1,
            sira: i,
            kapakMi: i === 0,
            ortaUrl: i === 0 ? "/media/medium/0" : null,
            dosyaYolu: "/media/" + i,
          })),
        );
      case "/Emlak/paged":
        return reply({
          totalCount: 1,
          items: [
            {
              id: 27,
              emlakAdi: "Villa Bahar",
              kapakFotografUrl: "/media/27/thumb.webp",
            },
          ],
        });
      default:
        return reply([]);
    }
  });

  try {
    await page.goto(base + "/emlaklar/27/fotograflar");
    await page.getByText("2 fotoğraf", { exact: true }).waitFor();
    const card = page.locator("#villa-galeri img").first();
    await card.scrollIntoViewIfNeeded();
    assert.equal(await card.getAttribute("src"), "/media/medium/0");
    assert.equal(
      await page.locator("#villa-galeri img").nth(1).getAttribute("src"),
      "/media/1",
    );
    assert.equal(
      await card.evaluate((el) => getComputedStyle(el).objectFit),
      "contain",
    );
    assert(!requested.includes("/media/0"));
    await button("Fotoğraf 1 büyüt").click();
    await page.locator("dialog[open] img").waitFor();
    await page.waitForFunction(
      () =>
        document.querySelector("#villa-galeri dialog img")?.naturalWidth === 1,
    );
    assert(requested.includes("/media/0"));
    await page.keyboard.press("ArrowRight");
    await page.locator('dialog img[src="/media/1"]').waitFor();
    await page.keyboard.press("Escape");
    await page.locator("#villa-galeri dialog").waitFor({ state: "hidden" });
    const input = page.locator("input[type=file]");
    await input.setInputFiles(
      Array.from({ length: 5 }, (_, i) => ({
        name: "test" + i + ".png",
        mimeType: "image/png",
        buffer: pixel,
      })),
    );
    await button("5 Fotoğrafı Yükle").click();
    await page.getByText(/4 fotoğraf kaydedildi/).waitFor();
    assert.equal(local, 2);
    await button("1 Fotoğrafı Yükle").click();
    await page.getByText("7 fotoğraf", { exact: true }).waitFor();
    assert.equal(local, 3);
    await page.goto(base + "/emlaklar");
    const cover = page.getByAltText("Villa Bahar kapak fotoğrafı");
    await cover.waitFor();
    assert.equal(
      await cover.evaluate((el) => new URL(el.src).pathname),
      "/media/27/thumb.webp",
    );
    assert.equal(
      await cover.evaluate((el) => getComputedStyle(el).objectFit),
      "contain",
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      mobile ? "mobile" : "desktop",
      "medium, legacy, fullscreen, batching, partial retry",
    );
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
