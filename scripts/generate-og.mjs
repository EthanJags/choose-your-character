/**
 * Generates the Open Graph / Twitter link previews. Every image is exactly
 * 1200x630 (1.91:1, the ratio X, LinkedIn, Facebook, Discord and iMessage use
 * for large link cards):
 *
 *   public/og/<characterSlug>/<projectSlug>.jpg – one card per project page:
 *       title, the character cutout, and the project photo (object-fit: cover)
 *   public/og/home.jpg – homepage card: a screenshot of the real selection
 *       screen, reframed (Adventurer and name banner enlarged, UI chrome hidden). Only
 *       regenerated when you pass the URL of a running copy of the site:
 *
 *   npm run og                                   # project cards only
 *   npm run og -- --home http://localhost:3000   # also recapture home.jpg
 *
 * Needs Node 22.18+ (it imports app/data/content.ts directly) and the
 * `playwright` package with Chromium available (npx playwright install chromium).
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { characters } from "../app/data/content.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const OUT = path.join(PUBLIC, "og");
const W = 1200;
const H = 630;

const asset = (p) => pathToFileURL(path.join(PUBLIC, p)).href;
const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const label = (c) => `The ${c.name.replace(/\b\w/g, (m) => m.toUpperCase())}`;

const projectCss = `
*{margin:0;box-sizing:border-box}
body{width:${W}px;height:${H}px;overflow:hidden;position:relative;
  background:#7a7a7a url("${asset("background.png")}") center/cover;
  font-family:"Londrina Solid",sans-serif}
body::before{content:"";position:absolute;inset:0;background:#8c8c8c;mix-blend-mode:multiply;z-index:0}
h1{position:absolute;left:60px;right:60px;text-align:center;color:#fff;line-height:1;
  text-transform:uppercase;white-space:nowrap;z-index:5;text-shadow:0 3px 0 rgba(0,0,0,.18)}
.mtn{position:absolute;left:50%;bottom:-300px;width:1300px;transform:translateX(-50%);z-index:1}
.bust{position:absolute;width:230px;height:250px;transform-origin:top left;z-index:3}
.clip{position:absolute;inset:0 0 18px 0;overflow:hidden}
.halo{position:absolute;border-radius:50%;width:180px;height:180px;left:25px;top:12px}
.clip img{position:absolute;height:320px;left:50%;transform:translateX(-50%);top:10px}
.banner{position:absolute;left:15px;top:190px;width:200px;height:52px}
.banner img{position:absolute;inset:0;width:100%;height:100%}
.banner span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
  text-transform:uppercase;color:#000;padding-top:2px;font-size:23px;white-space:nowrap}
.shot{position:absolute;background:#fff;padding:12px;z-index:3;
  box-shadow:0 12px 30px rgba(0,0,0,.35)}
.shot img{display:block;width:100%;height:100%;object-fit:cover}
`;

const projectPage = (body) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Londrina+Solid:wght@900&display=block" rel="stylesheet">
<style>${projectCss}</style></head><body>
<img class="mtn" src="${asset("mountain.png")}">
${body}
<script>
  // Shrink the title until it fits on one line.
  for (const h of document.querySelectorAll("h1")) {
    let s = parseFloat(getComputedStyle(h).fontSize);
    while (h.scrollWidth > h.clientWidth && s > 40) h.style.fontSize = (s -= 2) + "px";
  }
</script></body></html>`;

function bust(c, x, y, scale, rotate) {
  return `<div class="bust" style="left:${x}px;top:${y}px;transform:scale(${scale}) rotate(${rotate}deg)">
  <div class="clip"><div class="halo" style="background:${c.color}"></div><img src="${asset(c.image)}"></div>
  <div class="banner"><img src="${asset(c.banner)}"><span>${esc(label(c))}</span></div></div>`;
}

function projectHtml(c, p) {
  return projectPage(`<h1 style="top:36px;font-size:96px">${esc(p.title)}</h1>
${bust(c, 110, 205, 1.45, 0)}
<div class="shot" style="left:520px;top:190px;width:600px;height:360px">
  <img src="${asset(p.image)}"></div>`);
}

// Homepage card framing, applied to the live selection screen at 1200x630.
const HOME_FRAME = {
  scale: 1.55, // character + circle, scaled about the circle's centre
  shiftY: 36, // px the character + circle move down
  titleShiftY: -58, // px the "Select your Ethan" heading moves up
  titleScale: 1.25,
  arrowGap: 70, // px between the circle's edge and each arrow
  bannerBottom: 600, // px from the top where the name banner ends
};

async function captureHome(browser, url) {
  const tab = await browser.newPage({ viewport: { width: W, height: H } });
  await tab.goto(url, { waitUntil: "networkidle" });
  await tab.evaluate(() => document.fonts.ready);
  await tab.waitForTimeout(5000); // let the intro preloader finish
  await tab.evaluate((c) => {
    const divs = [...document.querySelectorAll("div")];
    const hide = (el) => el && (el.style.visibility = "hidden");
    // Floating UI (chat, sound toggle, tooltips) and the Next.js dev badge.
    // Skip full-screen fixed layers: the page wrapper and the background.
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      const fullScreen = cs.top === "0px" && cs.left === "0px" && cs.right === "0px" && cs.bottom === "0px";
      if (cs.position === "fixed" && !fullScreen) hide(el);
    }
    document.querySelectorAll("nextjs-portal").forEach((e) => e.remove());
    // Projects/About tabs and page dots.
    hide([...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Projects")?.parentElement);
    divs.filter((d) => d.className.includes("bottom-5")).forEach(hide);
    const fig = divs.find((d) => d.className.includes("top-[40%]"));

    const circle = divs.find((d) => d.className.includes("rounded-full") && d.className.includes("z-8"));
    const r = circle.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    for (const el of [circle, fig]) {
      const b = el.getBoundingClientRect();
      const base = getComputedStyle(el).transform;
      el.style.transformOrigin = `${cx - b.left}px ${cy - b.top}px`;
      el.style.transform = `translateY(${c.shiftY}px) ${base === "none" ? "" : base} scale(${c.scale})`;
    }

    // Scaling pushes the name banner off the bottom edge; lift it (and its
    // text) back up so its bottom sits bannerBottom px from the top.
    const banner = [...fig.querySelectorAll('img[src*="banner"]')].find((i) => i.getBoundingClientRect().width > 0);
    const lift = banner.getBoundingClientRect().bottom - c.bannerBottom;
    for (const el of [...fig.querySelectorAll('img[src*="banner"]'), ...fig.querySelectorAll("h1")]) {
      const base = getComputedStyle(el).transform;
      el.style.transform = `translateY(${-lift / c.scale}px) ${base === "none" ? "" : base}`;
    }

    const title = [...document.querySelectorAll("h1")].find((h) => /select your/i.test(h.textContent));
    title.style.transformOrigin = "50% 0";
    title.style.transform = `translateY(${c.titleShiftY}px) scale(${c.titleScale})`;

    // Pull the arrows in beside the circle, level with its centre.
    const radius = (r.width / 2) * c.scale;
    const centreY = cy + c.shiftY;
    [...document.querySelectorAll("div,button")]
      .filter((a) => typeof a.className === "string" && a.className.includes("z-30") && a.querySelector("svg"))
      .forEach((a) => {
        const b = a.getBoundingClientRect();
        const ax = b.left + b.width / 2;
        const targetX = ax < cx ? cx - radius - c.arrowGap : cx + radius + c.arrowGap;
        const base = getComputedStyle(a).transform;
        a.style.transform = `${base === "none" ? "" : base} translate(${targetX - ax}px, ${centreY - (b.top + b.height / 2)}px)`;
      });
  }, HOME_FRAME);
  await tab.waitForTimeout(300);
  const file = path.join(OUT, "home.jpg");
  await tab.screenshot({ path: file, type: "jpeg", quality: 88 });
  await tab.close();
  console.log("wrote", path.relative(ROOT, file));
}

async function main() {
  let chromium;
  try {
    ({ chromium } = createRequire(import.meta.url)("playwright"));
  } catch {
    console.error("Missing playwright. Run: npm i -D playwright && npx playwright install chromium");
    process.exit(1);
  }
  const homeArg = process.argv.indexOf("--home");
  const homeUrl = homeArg > -1 ? process.argv[homeArg + 1] : null;

  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: W, height: H } });
  const tmp = path.join(OUT, ".render.html");
  fs.mkdirSync(OUT, { recursive: true });
  for (const c of characters) {
    for (const p of c.projects) {
      const file = path.join(OUT, c.slug, `${p.slug}.jpg`);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(tmp, projectHtml(c, p));
      await tab.goto(pathToFileURL(tmp).href, { waitUntil: "networkidle" });
      await tab.evaluate(() => document.fonts.ready);
      await tab.screenshot({ path: file, type: "jpeg", quality: 88 });
      console.log("wrote", path.relative(ROOT, file));
    }
  }
  fs.rmSync(tmp);
  if (homeUrl) await captureHome(browser, homeUrl);
  else console.log("kept public/og/home.jpg (pass --home <url> to recapture it)");
  await browser.close();
}

main();
