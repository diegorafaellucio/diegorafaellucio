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
    assert.equal(await page.locator(".card").count(), 8);
    assert.equal(await page.locator(".code-samples a").count(), 2);
    assert.match(await page.locator(".card").nth(1).innerText(), /35%/);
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
    assert.equal(await page.locator("canvas, .art, .caption").count(), 0);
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
    // Offscreen images are lazy-loaded. Bring each into view before decoding.
    for (const img of await page.locator(".card img").all()) {
      await img.scrollIntoViewIfNeeded();
      await img.evaluate((el) => el.decode(), undefined, { timeout: 6500 });
    }
    await page
      .locator("#work")
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await page.screenshot({ path: ".test-projects-" + width + ".png" });
    assert.equal(await page.locator(".card .tags").count(), 8);
    assert.equal(
      await page
        .locator(".card .du-badge")
        .first()
        .evaluate((el) => getComputedStyle(el).display),
      "flex",
    );
    assert.equal(
      await page
        .locator(".metrics")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      true,
    );
    const groups = page.locator(".work-filters button");
    for (const index of [1, 2, 3, 4, 0]) {
      await groups.nth(index).click();
      assert.equal(
        await groups.nth(index).getAttribute("aria-pressed"),
        "true",
      );
      assert.equal(await page.locator(".card").count(), index ? 2 : 8);
      if (index === 3) {
        await page.locator(".card").last().click();
        assert.match(
          await page.locator("dialog .more").getAttribute("href"),
          /github.com\/diegorafaellucio\/ai_agent_log_analyzer$/,
        );
        await page.locator(".pager button").last().click();
        assert.match(await page.locator("#project-title").innerText(), /ERP/);
        assert.ok(await page.locator("dialog .result").isVisible());
        await page.keyboard.press("Escape");
      }
    }
    await page.locator(".card").first().click();
    const next = page.locator(".pager button").last();
    const previous = page.locator(".pager button").first();
    const fixed = await Promise.all([
      previous.boundingBox(),
      next.boundingBox(),
    ]);
    const body = page.locator("dialog article");
    for (let i = 0; i < 8; i++) {
      await body.evaluate((el) => (el.scrollTop = el.scrollHeight));
      const { x, y, width: w, height: h } = fixed[1];
      await page.mouse.click(x + w / 2, y + h / 2);
      await page.locator("dialog img").evaluate((img) => img.decode());
      assert.equal(
        await page.locator(".pager span").innerText(),
        ((i + 1) % 8) + 1 + " / 8",
      );
      assert.deepEqual(
        await Promise.all([previous.boundingBox(), next.boundingBox()]),
        fixed,
      );
      assert.equal(await body.evaluate((el) => el.scrollTop), 0);
      assert.equal(
        await page.locator(".pager progress").evaluate((el) => el.value),
        ((i + 1) % 8) + 1,
      );
      assert.ok(
        await page
          .locator("dialog .close")
          .evaluate(
            (el) =>
              el.getBoundingClientRect().bottom <=
              document.querySelector("dialog article").getBoundingClientRect()
                .top,
          ),
      );
    }
    await page.keyboard.press("Escape");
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
