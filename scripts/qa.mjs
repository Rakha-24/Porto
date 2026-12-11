import { chromium } from "playwright";

const out = "/tmp/opencode/shots";
const browser = await chromium.launch();
const errors = [];
const log = (...args) => console.log(...args);

function watch(page, tag) {
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`${tag} console: ${msg.text()}`);
  });
  page.on("pageerror", (err) => errors.push(`${tag} pageerror: ${err.message}`));
}

async function settle(page) {
  await page.evaluate(async () => {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    const step = 500;
    const height = root.scrollHeight;
    for (let y = 0; y < height; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 90));
    }
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previous;
    await new Promise((resolve) => setTimeout(resolve, 450));
  });
}

const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
  permissions: ["clipboard-read", "clipboard-write"],
});
const page = await context.newPage();
watch(page, "desktop");

await page.goto("http://127.0.0.1:4321", { waitUntil: "networkidle" });
await page.waitForTimeout(1800);
log("default mode:", await page.locator(".visual-frame").getAttribute("data-mode"));
log("default theme:", await page.evaluate(() => document.documentElement.dataset.theme));
log("default mode attr:", await page.evaluate(() => document.documentElement.dataset.themeMode));
await page.screenshot({ path: `${out}/hero-3d-light.png` });

// 2D toggle + persistence
await page.click('[data-visual-set="2d"]');
await page.waitForTimeout(400);
log("after 2D click:", await page.locator(".visual-frame").getAttribute("data-mode"));
await page.screenshot({ path: `${out}/hero-2d-light.png` });
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(1200);
log("mode after reload:", await page.locator(".visual-frame").getAttribute("data-mode"));

// back to 3D
await page.click('[data-visual-set="3d"]');
await page.waitForTimeout(2200);
log("after 3D click:", await page.locator(".visual-frame").getAttribute("data-mode"));

// Page-wide depth state, toggled from the header
const depthState = () =>
  page.evaluate(() => {
    const transform = (selector) => {
      const el = document.querySelector(selector);
      return el ? getComputedStyle(el).transform : "missing";
    };
    return {
      mode: document.documentElement.dataset.visualMode,
      hero: document.querySelector(".visual-frame")?.dataset.mode,
      orbit: getComputedStyle(document.querySelector(".orbit")).display,
      artifact: transform(".artifact"),
      project: transform(".project-media"),
      portrait: transform(".portrait-frame"),
      stack: transform(".stack-diagram"),
      belt: transform(".tool-belt-track"),
      label: document.querySelector("[data-visual-label]")?.textContent,
    };
  });

log("global 3D:", JSON.stringify(await depthState()));
await page.click("#visual-toggle");
await page.waitForTimeout(600);
log("global 2D:", JSON.stringify(await depthState()));
await page.screenshot({ path: `${out}/global-2d.png`, fullPage: false });

await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(1000);
log("global 2D persists:", JSON.stringify(await depthState()));

await page.click("#visual-toggle");
await page.waitForTimeout(2200);
log("global 3D restored:", JSON.stringify(await depthState()));

await settle(page);
await page.screenshot({ path: `${out}/full-light.png`, fullPage: true });
await page.locator("#kerja").screenshot({ path: `${out}/work-light.png` });
await page.locator("#sistem").screenshot({ path: `${out}/systems-light.png` });
await page.locator("#tentang").screenshot({ path: `${out}/about-light.png` });
await page.locator("#kontak").screenshot({ path: `${out}/contact-light.png` });

// Theme: auto -> visible flip -> other -> auto
await page.evaluate(() => window.scrollTo(0, 0));
const themeState = async () =>
  page.evaluate(() => ({
    mode: document.documentElement.dataset.themeMode,
    theme: document.documentElement.dataset.theme,
    label: document.querySelector("[data-theme-label]")?.textContent,
  }));
log("theme start:", JSON.stringify(await themeState()));
await page.click("#theme-toggle");
await page.waitForTimeout(400);
log("theme click 1:", JSON.stringify(await themeState()));
await page.screenshot({ path: `${out}/hero-3d-dark.png` });
await settle(page);
await page.screenshot({ path: `${out}/full-dark.png`, fullPage: true });
await page.locator("#kerja").screenshot({ path: `${out}/work-dark.png` });
await page.locator("#sistem").screenshot({ path: `${out}/systems-dark.png` });
await page.locator("#tentang").screenshot({ path: `${out}/about-dark.png` });
await page.locator("#kontak").screenshot({ path: `${out}/contact-dark.png` });

await page.evaluate(() => window.scrollTo(0, 0));
await page.click("#theme-toggle");
await page.waitForTimeout(400);
log("theme click 2:", JSON.stringify(await themeState()));
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(900);
log("theme after reload:", JSON.stringify(await themeState()));

// Command palette
await page.evaluate(() => window.scrollTo(0, 0));
await page.keyboard.press("Control+k");
await page.waitForTimeout(400);
log("palette open:", await page.locator("#cmd-dialog").evaluate((el) => el.open));
await page.screenshot({ path: `${out}/palette-dark.png` });
await page.fill("#cmd-input", "tema");
await page.waitForTimeout(250);
log("palette results for 'tema':", await page.locator("#cmd-list button:visible").count());
await page.screenshot({ path: `${out}/palette-filter.png` });
await page.keyboard.press("Escape");
await page.waitForTimeout(300);
log("palette closed by Esc:", !(await page.locator("#cmd-dialog").evaluate((el) => el.open)));

// Palette controls the same global visual mode
await page.keyboard.press("Control+k");
await page.waitForTimeout(350);
await page.fill("#cmd-input", "2d");
await page.waitForTimeout(250);
await page.locator("#cmd-list button:visible").first().click();
await page.waitForTimeout(500);
log("palette 2D:", JSON.stringify({
  mode: await page.evaluate(() => document.documentElement.dataset.visualMode),
  label: await page.locator("[data-visual-label]").innerText(),
  hero: await page.locator(".visual-frame").getAttribute("data-mode"),
}));
await page.keyboard.press("Control+k");
await page.waitForTimeout(350);
await page.fill("#cmd-input", "3d");
await page.waitForTimeout(250);
await page.locator("#cmd-list button:visible").first().click();
await page.waitForTimeout(2200);
log("palette 3D:", JSON.stringify({
  mode: await page.evaluate(() => document.documentElement.dataset.visualMode),
  label: await page.locator("[data-visual-label]").innerText(),
  hero: await page.locator(".visual-frame").getAttribute("data-mode"),
}));

// Stack layer interaction
await page.locator(".stack-layer").nth(2).click();
await page.waitForTimeout(350);
log("stack layer 3 detail:", (await page.locator("#stack-detail").innerText()).split("\n")[0]);
log("aria-expanded set:", await page.locator(".stack-layer").nth(2).getAttribute("aria-expanded"));

// The design case is a prototype, so it must say so and carry no live action
log("design status:", await page.locator(".case-status").innerText());
log("design action links:", await page.locator("#desain .project-actions a").count());

// Copy email
await page.locator("#copy-email").click();
await page.waitForTimeout(400);
log("copy status:", await page.locator("#copy-status").innerText());
log("clipboard:", await page.evaluate(() => navigator.clipboard.readText()));

// Keyboard focus: fresh document, first Tab must reach the skip link
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(800);
await page.keyboard.press("Tab");
await page.waitForTimeout(200);
log("first tab target:", await page.evaluate(() => document.activeElement?.className));
await page.screenshot({ path: `${out}/focus-skip.png` });

// Reduced motion
const reduced = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  reducedMotion: "reduce",
});
const rpage = await reduced.newPage();
watch(rpage, "reduced");
await rpage.goto("http://127.0.0.1:4321", { waitUntil: "networkidle" });
await rpage.waitForTimeout(1200);
log("reduced-motion default mode:", await rpage.locator(".visual-frame").getAttribute("data-mode"));
await reduced.close();

// Mobile
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  colorScheme: "dark",
  isMobile: true,
  hasTouch: true,
});
const mpage = await mobile.newPage();
watch(mpage, "mobile");
await mpage.goto("http://127.0.0.1:4321", { waitUntil: "networkidle" });
await mpage.waitForTimeout(1600);
await mpage.screenshot({ path: `${out}/mobile-hero.png` });
log("mobile theme:", await mpage.evaluate(() => document.documentElement.dataset.theme));
log("mobile mode:", await mpage.locator(".visual-frame").getAttribute("data-mode"));
const overflow = await mpage.evaluate(() => ({
  scroll: document.documentElement.scrollWidth,
  client: document.documentElement.clientWidth,
}));
log("mobile overflow:", JSON.stringify(overflow));

await mpage.click('[data-visual-set="2d"]');
await mpage.waitForTimeout(400);
log("mobile after 2D tap:", await mpage.locator(".visual-frame").getAttribute("data-mode"));
await mpage.click('[data-visual-set="3d"]');
await mpage.waitForTimeout(900);
log("mobile after 3D tap:", await mpage.locator(".visual-frame").getAttribute("data-mode"));
await mpage.click('[data-visual-set="2d"]');
await mpage.waitForTimeout(400);

await settle(mpage);
await mpage.screenshot({ path: `${out}/mobile-full.png`, fullPage: true });

await mpage.evaluate(() => window.scrollTo(0, 0));
await mpage.click("#mobile-toggle");
await mpage.waitForTimeout(300);
log("mobile nav visible:", await mpage.locator("#mobile-nav").isVisible());
await mpage.screenshot({ path: `${out}/mobile-nav.png` });
await mpage.click("#mobile-nav a");
await mpage.waitForTimeout(600);
log("mobile nav closed after link:", !(await mpage.locator("#mobile-nav").isVisible()));

// Tablet overflow checks
for (const width of [768, 1024, 1280]) {
  const tctx = await browser.newContext({ viewport: { width, height: 900 } });
  const tpage = await tctx.newPage();
  watch(tpage, `w${width}`);
  await tpage.goto("http://127.0.0.1:4321", { waitUntil: "networkidle" });
  await tpage.waitForTimeout(900);
  const o = await tpage.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  log(`width ${width} overflow:`, JSON.stringify(o));
  await tctx.close();
}

// Language switch: both routes, translated copy, and the hash is preserved
const langCtx = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  permissions: ["clipboard-read", "clipboard-write"],
});
const lpage = await langCtx.newPage();
watch(lpage, "lang");
await lpage.goto("http://127.0.0.1:4321/#desain", { waitUntil: "networkidle" });
await lpage.waitForTimeout(900);
log("id lang:", await lpage.evaluate(() => document.documentElement.lang));
await lpage.locator(".lang-toggle").click();
await lpage.waitForLoadState("networkidle");
await lpage.waitForTimeout(900);
log("en lang:", await lpage.evaluate(() => document.documentElement.lang));
log("en hash kept:", new URL(lpage.url()).hash);
log("en nav:", JSON.stringify(await lpage.locator(".nav-desktop a").allInnerTexts()));
log("en design status:", await lpage.locator(".case-status").innerText());
log("en canonical:", await lpage.evaluate(() => document.querySelector('link[rel="canonical"]')?.getAttribute("href")));
await lpage.locator(".lang-toggle").click();
await lpage.waitForLoadState("networkidle");
await lpage.waitForTimeout(700);
log("id restored:", await lpage.evaluate(() => document.documentElement.lang), new URL(lpage.url()).hash);
await langCtx.close();

log("ERRORS:", errors.length ? errors : "none");
await browser.close();
