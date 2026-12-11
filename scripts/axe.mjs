import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";

const browser = await chromium.launch();

async function audit(name, path, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:4321${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.evaluate(async () => {
    const root = document.documentElement;
    root.style.scrollBehavior = "auto";
    for (let y = 0; y < root.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    // Reveal transitions run 700ms; let them settle before measuring contrast.
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 900));
  });

  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  console.log(`\n=== ${name}: ${results.violations.length} violations ===`);
  for (const v of results.violations) {
    console.log(`[${v.impact}] ${v.id}: ${v.help} (${v.nodes.length})`);
    for (const n of v.nodes.slice(0, 4)) {
      console.log("  ", n.target.join(" "), "::", n.failureSummary?.split("\n").slice(0, 2).join(" | "));
    }
  }
  await context.close();
}

await audit("desktop-light", "/", { viewport: { width: 1440, height: 1000 }, colorScheme: "light" });
await audit("desktop-dark", "/", { viewport: { width: 1440, height: 1000 }, colorScheme: "dark" });
await audit("mobile-dark", "/", { viewport: { width: 390, height: 844 }, colorScheme: "dark", isMobile: true, hasTouch: true });
await audit("en-desktop-light", "/en/", { viewport: { width: 1440, height: 1000 }, colorScheme: "light" });
await audit("en-mobile-dark", "/en/", { viewport: { width: 390, height: 844 }, colorScheme: "dark", isMobile: true, hasTouch: true });

await browser.close();
