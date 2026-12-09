import { chromium } from "playwright";
import data from "./data/content.json" with { type: "json" };
import pt from "./data/pt.json" with { type: "json" };
import { preview } from "vite";
import assert from "node:assert/strict";
const server =
  !process.env.TEST_URL &&
  (await preview({ preview: { host: "127.0.0.1", port: 4187 } }));
const url = process.env.TEST_URL || server.resolvedUrls.local[0];
const browser = await chromium.launch({
  channel: process.env.BROWSER || "chrome",
});
try {
  for (const [width, locale] of [
    [1440, "en-US"],
    [390, "pt-BR"],
    [768, "en-US"],
    [810, "pt-BR"],
    [320, "pt-BR"],
    [1024, "pt-BR"],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height: 950 },
      locale,
      reducedMotion: "reduce",
      colorScheme: "light",
    });
    page.setDefaultTimeout(3500);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto(url);
    await page.waitForSelector("h1");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: ".test-" + width + ".png" });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    assert.equal(
      await page.locator("html").getAttribute("lang"),
      locale === "pt-BR" ? "pt-BR" : "en",
    );
    if (width === 1440) {
      const canvas = page.locator("canvas");
      const before = await canvas.evaluate((c) => c.toDataURL());
      await page.locator(".caption button").click();
      await page.waitForFunction(
        (img) => document.querySelector("canvas").toDataURL() !== img,
        before,
      );
      await page.locator(".caption button").click();
      const bounds = await canvas.boundingBox();
      const x = bounds.x + bounds.width / 2,
        y = bounds.y + bounds.height / 2;
      const frozen = await canvas.evaluate((c) => c.toDataURL());
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 60, y + 55);
      await page.mouse.up();
      assert.ok((await canvas.evaluate((c) => c.toDataURL())) !== frozen);
    }
    assert.equal(
      await page.locator("html").getAttribute("data-theme"),
      "light",
    );
    await page.locator(".theme").click();
    await page.screenshot({ path: ".test-dark-" + width + ".png" });
    for (const button of await page.locator(".highlights-grid button").all()) {
      await button.click();
      assert.equal(await button.getAttribute("aria-expanded"), "true");
      assert.ok(await page.locator("#highlight-info p").isVisible());
      await button.click();
      assert.ok(await page.locator("#highlight-info").isHidden());
    }
    await page.locator(".lang").click();
    await page.reload();
    assert.equal(
      await page.locator("html").getAttribute("lang"),
      locale === "pt-BR" ? "en" : "pt-BR",
    );
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
    );
    if (width <= 800) {
      await page.locator(".menu").click();
      await page.locator('nav a[href="#work"]').click();
    }
    for (const card of await page.locator(".card").all()) {
      await card.click();
      await page.waitForSelector("dialog[open] h2");
      const initial = await page.locator("#project-title").innerText();
      await page.locator(".pager button").last().click();
      assert.notEqual(
        await page.locator("#project-title").innerText(),
        initial,
      );
      await page.keyboard.press("ArrowLeft");
      assert.equal(await page.locator("#project-title").innerText(), initial);
      await page.keyboard.press("Escape");
    }
    await page.locator("#experience > button").click();
    const expected = locale === "pt-BR" ? data.sections : pt;
    assert.equal(expected.experience.length, 14);
    assert.deepEqual(
      await page.locator("#experience .period").allTextContents(),
      [...expected.experience, ...expected.education].map(
        (entry) => entry.period,
      ),
    );
    assert.equal(
      await page.locator(".location img").evaluate((img) => img.naturalWidth),
      400,
    );
    await page.locator("summary").first().click();
    await page.waitForSelector("details[open] li");
    await page.locator("input").fill("iris");
    assert.ok((await page.locator(".paper").count()) > 0);
    await page.locator("select").selectOption("2025");
    assert.equal(await page.locator(".paper").count(), 0);
    await page.locator("input").fill("");
    assert.ok((await page.locator(".paper").count()) > 0);
    assert.deepEqual(errors, []);
    console.log(width, locale, "OK");
    await page.close();
  }
} finally {
  await browser.close();
  if (server) await server.close();
}
