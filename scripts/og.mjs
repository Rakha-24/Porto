// Renders the 1200x630 Open Graph card for the portfolio.
// Run with `npm run og`. The result is committed as public/og.png.

import { chromium } from "playwright";
import { mkdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFile(path.join(root, file));
const dataURI = async (file, type) =>
  `data:${type};base64,${(await read(file)).toString("base64")}`;

const [serif, serifItalic, sans, mono, portrait] = await Promise.all([
  dataURI(
    "node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2",
    "font/woff2"
  ),
  dataURI(
    "node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2",
    "font/woff2"
  ),
  dataURI(
    "node_modules/@fontsource-variable/schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2",
    "font/woff2"
  ),
  dataURI(
    "node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2",
    "font/woff2"
  ),
  dataURI("src/assets/portrait.jpg", "image/jpeg"),
]);

const copy = {
  id: {
    lang: "id",
    file: "og.png",
    meta: "Portofolio 2026",
    place: "Kertosono, Jawa Timur",
    kicker: "Pelajar RPL, SMKN 1 Kertosono",
    desc: "Aplikasi web, home server Linux, dan rancangan antarmuka. Dari konfigurasi server sampai detail tampilan.",
    caption: "RPL / SMKN 1",
  },
  en: {
    lang: "en",
    file: "og-en.png",
    meta: "Portfolio 2026",
    place: "Kertosono, East Java",
    kicker: "Software Engineering Student, SMKN 1 Kertosono",
    desc: "Web applications, a Linux home server, and interface design. From server configuration to the last visual detail.",
    caption: "Software Eng. / SMKN 1",
  },
};

const render = (c) => `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: "Instrument Serif";
    src: url("${serif}") format("woff2");
    font-weight: 400;
    font-style: normal;
  }
  @font-face {
    font-family: "Instrument Serif";
    src: url("${serifItalic}") format("woff2");
    font-weight: 400;
    font-style: italic;
  }
  @font-face {
    font-family: "Schibsted Grotesk";
    src: url("${sans}") format("woff2");
    font-weight: 100 900;
    font-style: normal;
  }
  @font-face {
    font-family: "IBM Plex Mono";
    src: url("${mono}") format("woff2");
    font-weight: 500;
    font-style: normal;
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; }
  body {
    background: #f2eee5;
    color: #191610;
    font-family: "Schibsted Grotesk", sans-serif;
    -webkit-font-smoothing: antialiased;
    overflow: hidden;
  }

  .card {
    position: relative;
    width: 1200px;
    height: 630px;
    padding: 48px 64px 38px;
    display: flex;
    flex-direction: column;
    isolation: isolate;
  }

  .card::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: -2;
    background-image:
      linear-gradient(to right, rgba(25, 22, 16, 0.05) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(25, 22, 16, 0.05) 1px, transparent 1px);
    background-size: 48px 48px;
  }

  .ring {
    position: absolute;
    z-index: -1;
    border: 1px solid rgba(200, 54, 26, 0.22);
    border-radius: 50%;
    pointer-events: none;
  }
  .ring-a { width: 560px; height: 560px; right: -190px; top: -230px; }
  .ring-b { width: 380px; height: 380px; right: -100px; top: -140px; border-color: rgba(25, 22, 16, 0.1); }

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding-bottom: 14px;
    border-bottom: 1px solid rgba(25, 22, 16, 0.2);
    font-family: "IBM Plex Mono", monospace;
    font-size: 11.5px;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: #675f50;
  }
  .meta-left { display: inline-flex; align-items: center; gap: 10px; color: #191610; }
  .meta-left::before {
    content: "";
    width: 9px;
    height: 9px;
    background: #c8361a;
  }
  .meta-right { display: inline-flex; gap: 18px; }

  .main {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 316px;
    align-items: center;
    gap: 58px;
    padding-block: 14px;
  }

  .kicker {
    display: flex;
    align-items: center;
    gap: 12px;
    font-family: "IBM Plex Mono", monospace;
    font-size: 11.5px;
    font-weight: 500;
    letter-spacing: 0.17em;
    text-transform: uppercase;
    color: #c8361a;
  }
  .kicker::before {
    content: "";
    width: 26px;
    height: 1px;
    background: #c8361a;
  }

  h1 {
    margin-top: 16px;
    font-family: "Instrument Serif", serif;
    font-weight: 400;
    font-size: 103px;
    line-height: 0.9;
    letter-spacing: -0.028em;
  }
  h1 em { font-style: italic; color: #c8361a; }

  .desc {
    margin-top: 20px;
    max-width: 545px;
    font-size: 21px;
    line-height: 1.55;
    color: #504b40;
    text-wrap: pretty;
  }

  .tags {
    display: flex;
    gap: 8px;
    margin-top: 24px;
    list-style: none;
  }
  .tags li {
    padding: 5px 9px 4px;
    border: 1px solid rgba(25, 22, 16, 0.22);
    font-family: "IBM Plex Mono", monospace;
    font-size: 10.5px;
    letter-spacing: 0.09em;
    text-transform: uppercase;
    color: #504b40;
  }

  .portrait { position: relative; width: 316px; justify-self: end; }
  .portrait::before {
    content: "";
    position: absolute;
    inset: 10px -11px -11px 10px;
    border: 1px solid rgba(200, 54, 26, 0.55);
  }
  .portrait-panel {
    position: relative;
    border: 1px solid rgba(25, 22, 16, 0.4);
    background: #e8e2d5;
    overflow: hidden;
  }
  .portrait-panel::before {
    content: "";
    position: absolute;
    inset: auto 0 0 0;
    height: 92px;
    background: #c8361a;
  }
  .portrait-panel::after {
    content: "2026";
    position: absolute;
    top: 10px;
    left: 12px;
    z-index: 2;
    font-family: "IBM Plex Mono", monospace;
    font-size: 10px;
    letter-spacing: 0.14em;
    color: #675f50;
  }
  .portrait img {
    position: relative;
    z-index: 1;
    display: block;
    width: 100%;
    height: 384px;
    object-fit: contain;
    object-position: center bottom;
    filter: saturate(0.92) contrast(1.02);
  }
  figcaption {
    position: relative;
    z-index: 2;
    display: flex;
    justify-content: space-between;
    gap: 10px;
    padding: 9px 12px;
    border-top: 1px solid rgba(25, 22, 16, 0.2);
    background: #f9f5ec;
    font-family: "IBM Plex Mono", monospace;
    font-size: 9.5px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #504b40;
  }

  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    padding-top: 13px;
    border-top: 1px solid rgba(25, 22, 16, 0.2);
    font-family: "IBM Plex Mono", monospace;
    font-size: 11px;
    letter-spacing: 0.13em;
    text-transform: uppercase;
    color: #675f50;
  }
  .domain {
    display: inline-flex;
    align-items: center;
    gap: 9px;
    color: #191610;
    letter-spacing: 0.08em;
    text-transform: none;
  }
  .domain::before {
    content: "";
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #c8361a;
    box-shadow: 0 0 0 3px rgba(200, 54, 26, 0.16);
  }
</style>
</head>
<body>
  <div class="card">
    <span class="ring ring-a" aria-hidden="true"></span>
    <span class="ring ring-b" aria-hidden="true"></span>

    <header>
      <span class="meta-left">${c.meta}</span>
      <span class="meta-right"><span>${c.place}</span></span>
    </header>

    <div class="main">
      <div>
        <p class="kicker">${c.kicker}</p>
        <h1>Rakha Labib<br /><em>Sanjaya</em></h1>
        <p class="desc">${c.desc}</p>
        <ul class="tags">
          <li>Web</li>
          <li>Linux</li>
          <li>Docker</li>
          <li>IoT</li>
        </ul>
      </div>

      <figure class="portrait">
        <div class="portrait-panel">
          <img src="${portrait}" alt="" />
        </div>
        <figcaption>
          <span>Kertosono, 2026</span>
          <span>${c.caption}</span>
        </figcaption>
      </figure>
    </div>

    <footer>
      <span class="domain">rakha24ls.my.id</span>
      <span>github.com/Rakha-24</span>
    </footer>
  </div>
</body>
</html>`;

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});

await mkdir(path.join(root, "public"), { recursive: true });

for (const c of Object.values(copy)) {
  await page.setContent(render(c), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  const output = path.join(root, "public", c.file);
  await page.screenshot({ path: output, type: "png" });
  const { size } = await stat(output);
  console.log(`wrote public/${c.file} (1200x630, ${(size / 1024).toFixed(1)} KB)`);
}

await browser.close();
