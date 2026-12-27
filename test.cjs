const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const { resolve } = require("node:path");
const { mkdirSync } = require("node:fs");
const url = (path) => pathToFileURL(resolve(__dirname, path)).href;
mkdirSync(resolve(__dirname, "playwright"), { recursive: true });
async function test(browser, width, height) {
  const mobile = width < 500,
    page = await browser.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      reducedMotion: "no-preference",
      offline: true,
    });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.addInitScript(() => {
    window.animations = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      window.animations.push(args);
      return animate.apply(this, args);
    };
  });
  const select = (q) => page.locator(q);
  const hit = (q) => (mobile ? select(q).tap() : select(q).click());
  const fits = async () =>
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "Overflow at " + width,
    );
  const count = () => page.evaluate(() => window.animations.length);
  await page.goto(url("./index.html"));
  await fits();
  await page.screenshot({
    path: resolve(__dirname, "playwright/motion-" + width + ".png"),
    fullPage: true,
  });
  for (const id of ["#stiffness", "#damping"]) {
    const slider = select(id),
      before = await slider.inputValue();
    await slider.press("ArrowRight");
    assert.notEqual(await slider.inputValue(), before);
  }
  await page.waitForFunction(
    () => document.querySelector("#play").style.transform === "scale(1)",
  );
  await hit("#play");
  await page.waitForFunction(
    () => document.querySelector("#play").style.transform !== "scale(1)",
  );
  await hit("#reduce");
  assert(await select("#reduce").isChecked());
  await hit("#play");
  await fits();
  assert.equal(await select("#time").innerText(), "0 ms");
  await hit("#reduce");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    hit("#download"),
  ]);
  assert(download.suggestedFilename().endsWith(".html"));
  const file = resolve(__dirname, "playwright/export-" + width + ".html");
  await download.saveAs(file);
  await page.goto(url(file));
  await fits();
  const beforeExport = await count();
  await hit("button");
  assert((await count()) > beforeExport, "Exported button did not animate");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const normal = await count();
  await hit("button");
  assert.equal(normal, await count());
  assert.deepEqual(errors, []);
  console.log(
    "PASS",
    width,
    "editor, controls, reduced checkbox, standalone download and offline playback",
  );
  await page.close();
}
(async () => {
  const browser = await chromium.launch({ channel: "chromium" });
  try {
    for (const size of [
      [1440, 900],
      [390, 844],
      [320, 640],
    ])
      await test(browser, ...size);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
