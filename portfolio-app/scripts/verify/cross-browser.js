// Cross-browser smoke test: every engine × device the site's visitors use.
//   Chromium: installed Chrome, Edge, Brave · Gecko: Playwright Firefox ·
//   WebKit (Safari engine — macOS, iPhone, iPad): Playwright WebKit.
// Per browser/device it loads the site, scrolls the whole long-scroll home page like
// a visitor (wheel on desktop, scrollBy on touch), checks that every section and
// component rendered (images, fonts, reveals, cards, flows, canvases, mascot, no
// horizontal overflow, no scroll lock, no JS/console errors, no failed requests),
// screenshots each section, flips the light theme, then opens each standalone page
// through the real nav. Layout checks on the whole page: overlapping elements,
// text clipped by its box, images stretched out of ratio (all three fail the run),
// plus touch targets under 24px and text under 12px (reported). 15 browser/device
// configs + a 19-size viewport sweep 320px → 4K/ultrawide, portrait + landscape
// (the "vp-" configs). Launches its OWN browsers — never touches port 9222.
//
// Needs playwright-core plus its firefox + webkit builds (`npx playwright install
// firefox webkit`). Not a project dependency (keeps the Vercel build lean), so
// point at any copy: set PLAYWRIGHT_CORE=<path to node_modules/playwright-core>.
//
// Usage (from portfolio-app/):
//   node scripts/verify/cross-browser.js build                     # serves build/ itself
//   node scripts/verify/cross-browser.js https://naseeruddin-shaik.vercel.app/
//   node scripts/verify/cross-browser.js build scripts/out/xb "iphone|safari"   # subset
//   node scripts/verify/cross-browser.js build scripts/out/vp "^vp-"            # viewport sweep only
// Output: <outDir>/<config>.json + <config>/NN-*.png (default scripts/out/cross-browser).
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const fs = require('fs');
const path = require('path');
const { serve } = require('./serve'); // shared with qa/a11y/lighthouse — serves build/ like the host

const TARGET = process.argv[2] || 'build';
const OUT = path.resolve(process.argv[3] || 'scripts/out/cross-browser');
const FILTER = process.argv[4] ? new RegExp(process.argv[4]) : null;
const BRAVE = 'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe';
const dev = (name, extra = {}) => {
  const { defaultBrowserType, ...ctx } = pw.devices[name]; // eslint-disable-line no-unused-vars
  return { ...ctx, ...extra };
};
const FF_ANDROID_UA = 'Mozilla/5.0 (Android 14; Mobile; rv:157.0) Gecko/157.0 Firefox/157.0';

const CONFIGS = [
  // Desktops: mouse = fine pointer → full cinematic site.
  { name: 'chrome-1440', engine: 'chromium', launch: { channel: 'chrome' }, ctx: { viewport: { width: 1440, height: 900 } }, light: true },
  { name: 'edge-1920', engine: 'chromium', launch: { channel: 'msedge' }, ctx: { viewport: { width: 1920, height: 1080 } } },
  { name: 'brave-1366', engine: 'chromium', launch: { executablePath: BRAVE }, ctx: { viewport: { width: 1366, height: 768 } } },
  { name: 'chrome-1024', engine: 'chromium', launch: { channel: 'chrome' }, ctx: { viewport: { width: 1024, height: 768 } } },
  { name: 'firefox-1440', engine: 'firefox', ctx: { viewport: { width: 1440, height: 900 } }, light: true },
  { name: 'safari-mac-1440', engine: 'webkit', ctx: dev('Desktop Safari', { viewport: { width: 1440, height: 900 } }), light: true },
  // Phones and tablets: touch → mobile tiering.
  { name: 'iphone-15', engine: 'webkit', ctx: dev('iPhone 15'), light: true },
  { name: 'iphone-se3', engine: 'webkit', ctx: dev('iPhone SE (3rd gen)') },
  { name: 'ipad-gen7', engine: 'webkit', ctx: dev('iPad (gen 7)') },
  { name: 'pixel-7-chrome', engine: 'chromium', launch: { channel: 'chrome' }, ctx: dev('Pixel 7') },
  { name: 'galaxy-s9-320', engine: 'chromium', launch: { channel: 'chrome' }, ctx: dev('Galaxy S9+') },
  { name: 'firefox-android', engine: 'firefox', ctx: { viewport: { width: 412, height: 839 }, hasTouch: true, userAgent: FF_ANDROID_UA } },
  { name: 'android-lowpower', engine: 'chromium', launch: { channel: 'chrome' }, ctx: dev('Galaxy S24'), lowPower: true },
  // Accessibility setting: reduced motion.
  { name: 'chrome-reduced-motion', engine: 'chromium', launch: { channel: 'chrome' }, ctx: { viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' } },
  { name: 'iphone-reduced-motion', engine: 'webkit', ctx: dev('iPhone 15', { reducedMotion: 'reduce' }) },
  // Viewport sweep (Chrome): every common width, portrait + landscape. Run just
  // these with the filter "^vp-". Touch ones get the mobile tiering, like a phone.
  ...[[320, 568], [360, 800], [375, 667], [390, 844], [414, 896], [480, 854], // phones
    [844, 390], [667, 375], [915, 412], // phones, landscape
    [600, 960], [768, 1024], [1024, 1366], [1180, 820], [1366, 1024], // tablets
  ].map(([width, height]) => ({ name: `vp-${width}x${height}-touch`, engine: 'chromium', launch: { channel: 'chrome' },
    ctx: { viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } })),
  ...[[1280, 720], [1536, 864], [2560, 1440], [3440, 1440], [3840, 2160]] // laptops → 1440p, ultrawide, 4K
    .map(([width, height]) => ({ name: `vp-${width}x${height}`, engine: 'chromium', launch: { channel: 'chrome' },
      ctx: { viewport: { width, height } } })),
];

// Runs in the page before any site script.
function INIT(lowPower) {
  window.__xb = { lt: [], frames: [] };
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.__xb.lt.push([e.startTime, e.duration]);
    }).observe({ type: 'longtask', buffered: true });
  } catch (e) { /* longtask is Chromium-only */ }
  if (lowPower) { // a 4-core / 4GB phone → the lightweight hero tier
    Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 4 });
    Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => 4 });
  }
}

// Scroll to the bottom in 0.6-viewport steps: mouse wheel on desktop (real wheel
// events), scrollBy on touch devices (Playwright has no touch-swipe).
async function scrollThrough(page, touch) {
  const { vw, vh } = await page.evaluate(() => ({ vw: innerWidth, vh: innerHeight }));
  if (!touch) await page.mouse.move(vw / 2, vh / 2);
  const step = Math.round(vh * 0.6);
  let stuck = 0;
  for (let steps = 0; steps < 600; steps++) {
    const before = await page.evaluate(() => scrollY);
    if (touch) await page.evaluate((d) => window.scrollBy({ top: d, behavior: 'instant' }), step);
    else await page.mouse.wheel(0, step);
    await page.waitForTimeout(touch ? 90 : 160);
    const s = await page.evaluate(() => ({ y: scrollY, max: document.documentElement.scrollHeight - innerHeight }));
    if (s.y >= s.max - 2) return { steps, reachedBottom: true, height: Math.round(s.max + vh) };
    if (s.y <= before + 1) {
      if (++stuck >= 10) return { steps, reachedBottom: false, stuckAt: Math.round(s.y), max: Math.round(s.max) };
    } else stuck = 0;
  }
  return { reachedBottom: false, note: 'step cap' };
}

function inspect() {
  const q = (s) => document.querySelector(s);
  const qa = (s) => Array.from(document.querySelectorAll(s));
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; };
  const shown = (el) => {
    if (!el) return false;
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05;
  };
  const cls = (el) => `${el.tagName.toLowerCase()}.${String(el.className).trim().split(/\s+/).slice(0, 2).join('.')}`;
  const imgs = qa('img').filter((i) => i.getBoundingClientRect().width > 0);
  let flowOverlaps = 0;
  for (const ol of qa('.project-flow__steps')) {
    const r = Array.from(ol.children).map((li) => li.getBoundingClientRect());
    for (let i = 1; i < r.length; i++) if (Math.abs(r[i - 1].top - r[i].top) < 4 && r[i].left < r[i - 1].right + 12) flowOverlaps++;
  }
  const vw = document.documentElement.clientWidth;
  const widest = [];
  if (document.documentElement.scrollWidth > vw + 1) {
    for (const el of qa('body *')) {
      const r = el.getBoundingClientRect();
      if (r.right > vw + 1 && r.width > 0) widest.push(`${cls(el)} right=${Math.round(r.right)}`);
      if (widest.length > 5) break;
    }
  }
  let webgl = false;
  try { webgl = !!document.createElement('canvas').getContext('webgl2'); } catch (e) { /* none */ }

  // Layout defects anywhere on the page (not just on screen). Decorative / fixed
  // layers (mascot, cinematic, orbit, ticker, overlays) are excluded, and so is
  // anything whose scroll-reveal hasn't played (it still carries its entry offset).
  // .main-navbar is sticky: once scrolled it rightly sits over the content.
  const SKIP = '.companion, .cinematic-intro-host, .social-orbit, .hero-ticker, .intro, .page-scan, .main-navbar, [aria-hidden="true"], .visually-hidden, .visually-hidden-focusable';
  const settled = (el) => { const r = el.closest('[data-reveal]'); return !r || r.classList.contains('is-in'); };
  const live = (el) => shown(el) && !el.closest(SKIP) && settled(el) && getComputedStyle(el).position !== 'fixed';
  const sy = scrollY;
  const rectOf = (el) => { const r = el.getBoundingClientRect(); return { el, l: r.left, r: r.right, t: r.top + sy, b: r.bottom + sy }; };
  const blocks = qa('h1,h2,h3,h4,h5,h6,p,li,.btn,.card,.hero-metric,.hero-stat,.strength-tag,img,.project-flow__steps > li').filter(live).map(rectOf);
  blocks.sort((a, b) => a.t - b.t);
  const overlaps = [];
  for (let i = 0; i < blocks.length; i++) {
    const a = blocks[i];
    for (let j = i + 1; j < blocks.length && blocks[j].t < a.b; j++) {
      const b = blocks[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w = Math.min(a.r, b.r) - Math.max(a.l, b.l); const h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      if (w > 2 && h > 2) overlaps.push(`${cls(a.el)} × ${cls(b.el)} (${Math.round(w)}×${Math.round(h)})`);
    }
  }
  // Text cut off by its own box (overflow hidden/clip, not an intended ellipsis).
  const clipped = qa('body *').filter((el) => {
    if (!el.childNodes.length || !Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim())) return false;
    if (!live(el)) return false;
    const cs = getComputedStyle(el);
    const cutX = /hidden|clip/.test(cs.overflowX) && cs.textOverflow !== 'ellipsis' && el.scrollWidth > el.clientWidth + 1;
    const cutY = /hidden|clip/.test(cs.overflowY) && !cs.webkitLineClamp?.match(/^\d/) && el.scrollHeight > el.clientHeight + 2;
    return cutX || cutY;
  }).map((el) => `${cls(el)} "${el.textContent.trim().slice(0, 30)}"`);
  // Touch targets under 24×24 CSS px (WCAG 2.2 AA 2.5.8), ignoring links inside running text.
  const smallTargets = matchMedia('(pointer: coarse)').matches ? qa('a[href], button, [role="button"], input, select, textarea')
    .filter((el) => live(el) && getComputedStyle(el).display !== 'inline')
    .filter((el) => { const r = el.getBoundingClientRect(); return r.width < 24 || r.height < 24; })
    .map((el) => `${cls(el)} ${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`) : [];
  // Readable text: nothing below 12px.
  const tinyText = qa('body *').filter((el) => Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()) &&
    live(el) && parseFloat(getComputedStyle(el).fontSize) < 12).map((el) => `${cls(el)} ${getComputedStyle(el).fontSize}`);
  // Images stretched out of their aspect ratio (object-fit:fill only — cover/contain are intended crops).
  const distorted = imgs.filter((i) => i.naturalWidth && getComputedStyle(i).objectFit === 'fill' && !i.closest(SKIP)).filter((i) => {
    const r = i.getBoundingClientRect(); const cs = getComputedStyle(i); const px = (p) => parseFloat(cs[p]) || 0;
    // content box — a bezel border/padding isn't part of the picture
    const w = r.width - px('borderLeftWidth') - px('borderRightWidth') - px('paddingLeft') - px('paddingRight');
    const h = r.height - px('borderTopWidth') - px('borderBottomWidth') - px('paddingTop') - px('paddingBottom');
    return Math.abs(w / h - i.naturalWidth / i.naturalHeight) / (i.naturalWidth / i.naturalHeight) > 0.03;
  }).map((i) => (i.currentSrc || i.src).split('/').pop().slice(0, 40));
  return {
    theme: document.documentElement.getAttribute('data-theme') || 'dark',
    pointerFine: matchMedia('(pointer: fine)').matches,
    webgl,
    fonts: `${document.fonts.status} inter=${document.fonts.check('16px Inter')} mono=${document.fonts.check('16px "JetBrains Mono"')}`,
    navbar: shown(q('.main-navbar')),
    sections: Object.fromEntries(['.hero-page', '#home-about', '#home-skills', '#home-projects', '#home-contact', 'footer']
      .map((s) => [s, box(q(s))])),
    fx: {
      cinematic: !!q('.cinematic-intro'), greeting: !!q('.hello-greeting'), constellation: !!q('.cinematic-intro__constellation'),
      mobileAmbient: !!q('.mobile-ambient'), heroTicker: !!q('.hero-ticker'), mascot: shown(q('.companion')),
      footerRobot: !!q('.footer-robot'), splineFallback: !!q('.spline-scene__fallback'), themeToggle: !!q('.theme-toggle'),
    },
    canvases: qa('canvas').map((c) => `${c.width}x${c.height}`).join(' '),
    counts: {
      projectCards: qa('#home-projects .project-card').length, appCards: qa('#home-projects .app-card').length,
      flows: qa('#home-projects .project-flow').length, timeline: qa('#home-about .timeline-item').length,
      clusters: qa('#home-skills .skills-cluster-grid > *').length, mailto: qa('a[href^="mailto:"]').length,
    },
    flowOverlaps,
    images: {
      shown: imgs.length,
      loaded: imgs.filter((i) => i.complete && i.naturalWidth > 0).length,
      broken: imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src).slice(0, 5),
      pending: imgs.filter((i) => !i.complete).map((i) => i.currentSrc || i.src).slice(0, 5),
    },
    // Informational: reveals still pending after the fast scroll pass. A very slow
    // renderer can skip an element that crossed the screen between two frames — it
    // reveals when it's next in view, which is what hiddenInView() checks.
    reveals: { total: qa('[data-reveal]').length, pendingAfterPass: qa('[data-reveal]:not(.is-in)').length },
    overflowX: document.documentElement.scrollWidth - vw,
    widest,
    scrollLock: `${getComputedStyle(document.documentElement).overflowY}/${getComputedStyle(document.body).overflowY}`,
    layout: { overlaps: overlaps.slice(0, 12), overlapCount: overlaps.length, clipped: clipped.slice(0, 12),
      smallTargets: smallTargets.slice(0, 12), smallTargetCount: smallTargets.length,
      tinyText: [...new Set(tinyText)].slice(0, 12), tinyTextCount: tinyText.length, distorted },
  };
}

// What a visitor actually sees: every reveal target that is mostly on screen must be
// visible (class-revealed or, for the GSAP-driven hero, inline-opaque), and every
// on-screen image must have loaded. Off-screen lazy images are SUPPOSED to wait
// (a slow renderer's fast scroll can skip their trigger), so they don't count.
// Polled by settleInView after the reveal fade (0.95s + up to 560ms stagger).
function hiddenInView() {
  const vh = innerHeight;
  const out = [];
  const onScreen = (el) => {
    const r = el.getBoundingClientRect();
    const seen = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    return r.width > 0 && r.height > 0 && seen >= Math.min(r.height, vh) * 0.5;
  };
  for (const el of document.querySelectorAll('[data-reveal]')) {
    if (!onScreen(el)) continue;
    const cs = getComputedStyle(el);
    if (parseFloat(cs.opacity) < 0.5 || cs.visibility === 'hidden') {
      out.push(`${el.tagName.toLowerCase()}.${String(el.className).trim().split(/\s+/).slice(0, 2).join('.')}`);
    }
  }
  for (const img of document.images) {
    if (onScreen(img) && (!img.complete || img.naturalWidth === 0)) out.push(`img ${(img.currentSrc || img.src).split('/').pop().slice(0, 48)}`);
  }
  return out;
}

// Poll until nothing on screen is still hidden. Slow renderers (software WebKit
// ~1fps) can need seconds; content still hidden after `ms` is a real failure.
async function settleInView(page, ms = 8000) {
  const t0 = Date.now();
  let hidden = await page.evaluate(hiddenInView);
  while (hidden.length && Date.now() - t0 < ms) {
    await page.waitForTimeout(500);
    hidden = await page.evaluate(hiddenInView);
  }
  return { hidden, ms: Date.now() - t0 };
}

// Playwright's "stable" check needs two consecutive frames; software-rendered
// WebKit on Windows can be ~1fps, so fall back to a direct click on timeout.
const tap = (loc) => loc.click({ timeout: 5000 }).catch(() => loc.click({ force: true, timeout: 5000 }));

async function openMenuIfCollapsed(page) {
  const tog = page.locator('.navbar-toggler');
  if ((await tog.isVisible()) && (await tog.getAttribute('aria-expanded')) !== 'true') { await tap(tog); await page.waitForTimeout(450); }
}

async function clickThemeToggle(page) {
  const t = page.locator('.theme-toggle').first();
  if (!(await t.isVisible())) await openMenuIfCollapsed(page);
  await tap(t); // the result is still checked via data-theme
  await page.waitForTimeout(500);
  const tog = page.locator('.navbar-toggler');
  if ((await tog.isVisible()) && (await tog.getAttribute('aria-expanded')) === 'true') { await tap(tog); await page.waitForTimeout(350); }
}

async function navClick(page, label) {
  try {
    await openMenuIfCollapsed(page);
    await tap(page.locator('.main-navbar .nav-link', { hasText: label }).first());
    return 'click';
  } catch (e) {
    await page.evaluate((r) => { location.hash = '#' + r; }, label.toLowerCase());
    return 'hash';
  }
}

async function runConfig(cfg, base) {
  const dir = path.join(OUT, cfg.name);
  fs.mkdirSync(dir, { recursive: true });
  let browser;
  try {
    browser = await pw[cfg.engine].launch({ headless: true, ...(cfg.launch || {}) });
  } catch (e) {
    return { name: cfg.name, skipped: `browser not installed (${e.message.split('\n')[0].slice(0, 80)})` };
  }
  const res = { name: cfg.name, engine: cfg.engine, version: browser.version(), errors: [], failed: [] };
  try {
    const context = await browser.newContext({ ...(cfg.ctx || {}) });
    await context.addInitScript(INIT, !!cfg.lowPower);
    const page = await context.newPage();
    page.on('pageerror', (e) => res.errors.push('pageerror: ' + String(e.message).slice(0, 220)));
    page.on('console', (m) => { if (m.type() === 'error') res.errors.push('console: ' + m.text().slice(0, 220)); });
    page.on('requestfailed', (r) => res.failed.push(`${(r.failure() || {}).errorText} ${r.url().slice(0, 140)}`));
    page.on('response', (r) => { if (r.status() >= 400) res.failed.push(`${r.status()} ${r.url().slice(0, 140)}`); });
    const touch = !!(cfg.ctx && cfg.ctx.hasTouch);
    const shot = (n) => page.screenshot({ path: path.join(dir, n + '.png') });

    const t0 = Date.now();
    await page.goto(base, { waitUntil: 'load', timeout: 90000 });
    res.loadMs = Date.now() - t0;
    await page.waitForTimeout(3500); // brand intro; the name reveal is mid-animation here
    await shot('01-top');
    await page.waitForTimeout(4500);
    await shot('01b-top-settled'); // name + greeting must be crisp by now

    // Scroll the whole home page like a visitor, timing frames + long tasks.
    await page.evaluate(() => {
      const xb = window.__xb; xb.frames = []; xb.stop = false; xb.t0 = performance.now();
      let last = performance.now();
      const tick = (t) => { xb.frames.push(t - last); last = t; if (!xb.stop) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    res.scroll = await scrollThrough(page, touch);
    res.perf = await page.evaluate(() => {
      const xb = window.__xb; xb.stop = true;
      const t1 = performance.now();
      const lt = xb.lt.filter(([s]) => s >= xb.t0 && s <= t1);
      const f = xb.frames.slice(1).sort((a, b) => a - b);
      const p = (k) => (f.length ? Math.round(f[Math.min(f.length - 1, Math.floor(k * f.length))]) : null);
      return { ms: Math.round(t1 - xb.t0), frames: f.length, p50: p(0.5), p95: p(0.95), over100: f.filter((x) => x > 100).length,
        longTasks: lt.length, tbt: Math.round(lt.reduce((s, [, d]) => s + Math.max(0, d - 50), 0)), worst: Math.round(Math.max(0, ...lt.map(([, d]) => d))) };
    });
    await page.waitForTimeout(1500); // let late lazy images/chunks settle
    res.home = await page.evaluate(inspect);

    // Each section in view: screenshot + "is anything on screen still hidden?".
    const SHOTS = [['01c-hero', '.hero-page', 'start'], ['02-about', '#home-about', 'start'], ['03-skills', '#home-skills', 'start'],
      ['04-projects', '#home-projects', 'start'], ['05-flows', '#home-projects .project-flow', 'center'],
      ['06-apps', '#home-projects .app-card', 'center'], ['07-contact', '#home-contact', 'start'], ['08-footer', 'footer', 'end']];
    res.hiddenInView = {};
    res.slowReveal = {}; // section → ms until on-screen content showed (slow renderers)
    for (const [n, sel, block] of SHOTS) {
      const ok = await page.evaluate(([s, b]) => {
        const all = document.querySelectorAll(s);
        const el = s.includes('project-flow') ? all[1] || all[0] : all[0]; // 2nd flow = Trade Desk card
        if (!el) return false;
        el.scrollIntoView({ block: b, behavior: 'instant' });
        return true;
      }, [sel, block]);
      if (!ok) { res.hiddenInView[n] = ['MISSING ' + sel]; continue; }
      await page.waitForTimeout(1800);
      const s = await settleInView(page);
      if (s.hidden.length) res.hiddenInView[n] = s.hidden;
      if (s.ms > 0) res.slowReveal[n] = s.ms;
      await shot(n);
    }

    if (cfg.light) {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.waitForTimeout(800);
      try {
        await clickThemeToggle(page);
        res.lightTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
        await page.waitForTimeout(1500); // the cinematic re-scrubs back to its top state
        await shot('09-light-top');
        await page.evaluate(() => document.querySelector('#home-projects .project-flow')?.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await page.waitForTimeout(900);
        await shot('10-light-projects');
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await page.waitForTimeout(500);
        await clickThemeToggle(page); // back to dark
      } catch (e) {
        res.lightTheme = 'toggle failed: ' + e.message.slice(0, 120);
      }
    }

    // Standalone pages through the real nav.
    res.routes = {};
    for (const [route, label, sel] of [['about', 'About', '.timeline-item'], ['skills', 'Skills', '.skills-cluster-grid > *'],
      ['projects', 'Projects', '.project-card'], ['contact', 'Contact', 'a[href^="mailto:"]']]) {
      const how = await navClick(page, label);
      await page.waitForTimeout(2500); // exit + enter transition, then the reveal fade
      const top = await settleInView(page); // first screen of the new page
      const sp = await scrollThrough(page, touch);
      await page.waitForTimeout(1800);
      const bottom = await settleInView(page);
      const r = await page.evaluate((s) => ({
        hash: location.hash, found: document.querySelectorAll(s).length, reveals: document.querySelectorAll('[data-reveal]').length,
        overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }), sel);
      res.routes[route] = { how, ...r, hidden: top.hidden.length + bottom.hidden.length, hiddenTop: top.hidden,
        hiddenBottom: bottom.hidden, settleMs: [top.ms, bottom.ms], bottom: sp.reachedBottom };
      if (route === 'projects') {
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await page.waitForTimeout(900);
        await shot('11-route-projects');
      }
    }
    await context.close();
  } catch (e) {
    res.crash = String(e.stack || e).slice(0, 500);
  } finally {
    await browser.close();
  }
  return res;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  let server;
  let base = TARGET;
  if (!/^https?:/.test(TARGET)) {
    server = await serve(TARGET);
    base = `http://127.0.0.1:${server.address().port}/`;
  }
  console.log(`testing ${base} → ${OUT}`);
  let bad = 0;
  for (const cfg of CONFIGS.filter((c) => !FILTER || FILTER.test(c.name))) {
    const t = Date.now();
    const r = await runConfig(cfg, base);
    fs.writeFileSync(path.join(OUT, cfg.name + '.json'), JSON.stringify(r, null, 1));
    const h = r.home || {};
    const routesOk = r.routes && Object.values(r.routes).every((x) => x.found > 0 && x.hidden === 0 && x.overflowX <= 0 && x.bottom);
    const hiddenN = r.hiddenInView ? Object.values(r.hiddenInView).flat().length : 0;
    const L = h.layout || {};
    const ok = !r.crash && !r.skipped && r.scroll.reachedBottom && h.overflowX <= 0 && h.images.broken.length === 0 &&
      hiddenN === 0 && h.flowOverlaps === 0 && r.errors.length === 0 && r.failed.length === 0 && routesOk &&
      !L.overlapCount && !(L.clipped || []).length && !(L.distorted || []).length;
    if (!ok && !r.skipped) bad++;
    console.log(`${r.skipped ? 'SKIP' : ok ? 'PASS' : 'FAIL'} ${cfg.name.padEnd(22)} ${r.skipped || r.crash?.split('\n')[0] ||
      `${r.version} · load ${r.loadMs}ms · img ${h.images.loaded}/${h.images.shown} broken ${h.images.broken.length} · ovX ${h.overflowX} · hidden-in-view ${hiddenN} · err ${r.errors.length} · fail ${r.failed.length} · pages ${routesOk ? 'ok' : 'CHECK'}` +
      ` · overlap ${L.overlapCount} · clipped ${(L.clipped || []).length} · distorted ${(L.distorted || []).length} · small-tap ${L.smallTargetCount} · tiny-text ${L.tinyTextCount}` +
      ` · fps p50 ${r.perf ? Math.round(1000 / r.perf.p50) : '-'}`} (${Math.round((Date.now() - t) / 1000)}s)`);
  }
  if (server) server.close();
  process.exitCode = bad ? 1 : 0;
})();
