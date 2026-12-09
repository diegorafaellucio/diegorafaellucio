import { readFile } from "node:fs/promises";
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
  for (const [path, language] of [
    ["/", "en"],
    ["/pt-br/", "pt-BR"],
  ]) {
    const page = await browser.newPage({ javaScriptEnabled: false });
    const response = await page.goto(new URL(path, url).href);
    assert.equal(response.status(), 200);
    const canonical = "https://diegorafaellucio.com" + path;
    assert.equal(
      await page.locator("link[rel=canonical]").getAttribute("href"),
      canonical,
    );
    assert.equal(await page.locator("html").getAttribute("lang"), language);
    assert.equal(await page.locator("h1").count(), 1);
    assert.equal(await page.locator(".card").count(), 5);
    assert.deepEqual(
      await page.locator(".metrics dd").allTextContents(),
      language === "en"
        ? ["10+", "5M+", "99.9%", "73%"]
        : ["10+", "5 mi+", "99,9%", "73%"],
    );
    const cv = page.locator("a.cv");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      cv.click(),
    ]);
    assert.equal(download.suggestedFilename(), "Diego-Rafael-Lucio-CV.pdf");
    const received = await readFile(await download.path());
    assert.equal(received.subarray(0, 5).toString(), "%PDF-");
    assert.ok(
      received.equals(await readFile("public/Diego-Rafael-Lucio-CV.pdf")),
    );
    await download.delete();
    assert.match(await page.locator("h1").textContent(), /Diego Rafael Lucio/);
    assert.equal(await page.locator("link[hreflang]").count(), 3);
    assert.equal(await page.locator(".career-timeline details").count(), 14);
    assert.ok((await page.locator(".paper").count()) >= 20);
    const schema = JSON.parse(
      await page.locator('script[type="application/ld+json"]').textContent(),
    );
    assert.equal(
      schema["@graph"].find((x) => x["@type"] === "ProfilePage").url,
      canonical,
    );
    assert.equal(
      await page.locator('meta[property="og:url"]').getAttribute("content"),
      canonical,
    );
    await page.locator(".career-timeline summary").first().click();
    assert.ok(
      await page
        .locator(".career-timeline details[open] .career-body")
        .isVisible(),
    );
    await page.close();
    console.log(path, "SEO without JS OK");
  }
  for (const width of [390, 1440]) {
    const page = await browser.newPage({
      viewport: { width, height: 800 },
      reducedMotion: "no-preference",
    });
    await page.goto(new URL("/?test=lang", url).href);
    await page.evaluate(() => document.fonts.ready);
    const item = page.locator(".career-timeline > li").nth(6);
    await page.evaluate(() => history.replaceState(null, "", "#contact"));
    await item.evaluate((el) =>
      window.scrollTo({
        top: el.getBoundingClientRect().top + scrollY - 90,
        behavior: "instant",
      }),
    );
    await item.locator("summary").click();
    const position = () =>
      item.evaluate((el) => el.getBoundingClientRect().top);
    const top = await position();
    const token = await page.evaluate(() => performance.timeOrigin);
    await page.locator(".lang").click();
    assert.equal(await page.evaluate(() => performance.timeOrigin), token);
    assert.equal(await page.locator("html").getAttribute("lang"), "pt-BR");
    assert.equal(
      await page.locator("link[rel=canonical]").getAttribute("href"),
      "https://diegorafaellucio.com/pt-br/",
    );
    assert.equal(new URL(page.url()).search, "?test=lang");
    assert.ok(await item.locator("details").evaluate((el) => el.open));
    assert.ok(
      Math.abs((await position()) - top) < 2,
      "timeline moved during translation",
    );
    await page.waitForTimeout(700);
    assert.ok(
      Math.abs((await position()) - top) < 2,
      "timeline kept scrolling",
    );
    await page.locator("input").fill("iris");
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
    );
    await page.locator(".lang").click();
    assert.equal(await page.locator("input").inputValue(), "iris");
    assert.ok(
      await page.evaluate(
        () =>
          Math.abs(
            document.documentElement.scrollHeight - innerHeight - scrollY,
          ) < 2,
      ),
    );
    await page.close();
    console.log(width, "language switch without navigation OK");
  }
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
    page.setDefaultTimeout(6500);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto(new URL(locale === "pt-BR" ? "/pt-br/" : "/", url).href);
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
    await Promise.all([
      page.waitForURL(
        (u) => u.pathname === (locale === "pt-BR" ? "/" : "/pt-br/"),
      ),
      page.locator(".lang").click(),
    ]);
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
    await page.locator("#work").evaluate((el) => el.scrollIntoView());
    await page
      .locator(".card img")
      .evaluateAll((images) => Promise.all(images.map((img) => img.decode())));
    await page.screenshot({ path: ".test-projects-" + width + ".png" });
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
    await page.locator("#experience").scrollIntoViewIfNeeded();
    await page.evaluate(() =>
      document.getElementById("experience").scrollIntoView(),
    );
    await page.screenshot({ path: ".test-timeline-" + width + ".png" });
    assert.equal(await page.locator(".career-timeline details").count(), 14);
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
    await page.locator(".career-timeline summary").first().click();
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
