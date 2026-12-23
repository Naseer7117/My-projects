// Interaction QA in real Chrome (desktop 1440 + phone 390): the resume downloads
// (navbar, hero, mobile menu) save as the right file with the CV's exact bytes,
// "View resume" opens the PDF, every /docs link answers 200, nav routing (hash,
// tab title, a real <h1>), theme toggle + persistence, skip link, social
// dropdown (inert when closed), contact links, mobile menu, console errors.
// Also reports in-browser CLS / LCP and the worst interaction latency (INP proxy).
// Needs PLAYWRIGHT_CORE (as for cross-browser.js).
// Usage (from portfolio-app/): node scripts/verify/qa.js build|<url>
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const crypto = require('crypto');
const fs = require('fs');
const { target } = require('./serve');

// Expectations — keep in step with src/content/portfolio.ts and the CV PDF.
const CV = 'public/docs/Naseeruddin-Shaik-CV.pdf';
const CV_NAME = 'Naseeruddin_Shaik_Resume.pdf';
const TEL = 'tel:+447343032449';
const MAILTO = 'mailto:naseer3504581@gmail.com';

const md5 = (b) => crypto.createHash('md5').update(b).digest('hex');
const CV_MD5 = md5(fs.readFileSync(CV));
const fails = [];
const check = (name, ok, detail = '') => { if (!ok) fails.push(name); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`); };

function VITALS() {
  window.__v = { cls: 0, lcp: 0, inp: 0 };
  const obs = (type, fn, extra = {}) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type, buffered: true, ...extra }); } catch (e) { /* unsupported */ } };
  obs('layout-shift', (e) => { if (!e.hadRecentInput) window.__v.cls += e.value; });
  obs('largest-contentful-paint', (e) => { window.__v.lcp = e.startTime; });
  obs('event', (e) => { if (e.interactionId) window.__v.inp = Math.max(window.__v.inp, e.duration); }, { durationThreshold: 16 });
}

async function download(ctx, page, click) {
  const viaPopup = ctx.waitForEvent('page', { timeout: 8000 }).then((p) => p.waitForEvent('download', { timeout: 8000 })).catch(() => null);
  const direct = page.waitForEvent('download', { timeout: 8000 }).catch(() => null);
  await click();
  const d = (await Promise.race([direct, viaPopup])) || (await direct) || (await viaPopup);
  return d ? { name: d.suggestedFilename(), md5: md5(fs.readFileSync(await d.path())) } : null;
}
const isCv = (d) => d && d.name === CV_NAME && d.md5 === CV_MD5;

(async () => {
  const { base, close } = await target(process.argv[2] || 'build');
  const browser = await pw.chromium.launch({ channel: 'chrome', headless: true });

  // ---- desktop ----
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  await ctx.addInitScript(VITALS);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(base, { waitUntil: 'load' });
  await page.waitForTimeout(9000); // first-visit intro + cinematic opening
  const v = await page.evaluate(() => ({ cls: +window.__v.cls.toFixed(3), lcp: Math.round(window.__v.lcp) }));
  check('desktop: CLS < 0.1', v.cls < 0.1, JSON.stringify(v));
  const nav = page.locator('.main-navbar .nav-link--resume');
  check('desktop: navbar Resume visible on landing', await nav.isVisible());
  check('desktop: navbar Resume downloads the CV', isCv(await download(ctx, page, () => nav.click())));
  await page.evaluate(() => { const h = document.querySelector('.hero-page'); window.scrollTo(0, h.getBoundingClientRect().top + scrollY - 140); });
  await page.waitForTimeout(1500);
  check('desktop: hero revealed', +(await page.evaluate(() => getComputedStyle(document.querySelector('.hero-title')).opacity)) > 0.95);
  check('desktop: hero "Download resume" downloads the CV', isCv(await download(ctx, page, () => page.locator('.hero-cv-btn').click())));
  const [tab] = await Promise.all([ctx.waitForEvent('page'), page.locator('.hero-doc-link', { hasText: 'View resume' }).click()]);
  check('desktop: "View resume" opens the PDF in a new tab', /\.pdf$/.test(tab.url()), tab.url());
  await tab.close();
  const dd = page.locator('#hero-social-dropdown');
  const inertClosed = await dd.evaluate((el) => el.inert);
  await page.locator('.hero-social-toggle-btn').click();
  await page.waitForTimeout(400);
  check('desktop: social dropdown inert when closed, usable when open', inertClosed && !(await dd.evaluate((el) => el.inert)));
  for (const href of await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="/docs/"]')].map((a) => a.getAttribute('href')))])) {
    const r = await page.request.get(new URL(href, base).href);
    check(`desktop: ${href} → 200`, r.status() === 200 && /pdf|jpeg/.test(r.headers()['content-type']), r.headers()['content-type']);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.locator('.theme-toggle').first().click();
  await page.waitForTimeout(400);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(3500);
  check('desktop: theme toggle persists across reload', (await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'light');
  await page.locator('.theme-toggle').first().click();
  for (const [label, sel] of [['About', '.timeline-item'], ['Skills', '.cert-title'], ['Projects', '.project-card'], ['Contact', '.contact-doc'], ['Home', '.hero-title']]) {
    await page.locator('.main-navbar .nav-link', { hasText: label }).first().click();
    await page.waitForTimeout(1800);
    const s = await page.evaluate((q) => ({ hash: location.hash, title: document.title, h1: !!document.querySelector('h1'), n: document.querySelectorAll(q).length }), sel);
    check(`desktop: nav → ${label}`, s.hash === `#${label.toLowerCase()}` && s.n > 0 && s.h1 && (label === 'Home' || s.title.startsWith(label)), JSON.stringify(s));
  }
  await page.locator('.main-navbar .nav-link', { hasText: 'Contact' }).first().click();
  await page.waitForTimeout(1800);
  const links = await page.evaluate(() => ({ tel: [...document.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute('href')),
    mail: [...document.querySelectorAll('a[href^="mailto:"]')].map((a) => a.getAttribute('href')),
    docs: [...document.querySelectorAll('.contact-doc')].map((a) => a.getAttribute('download')) }));
  check('desktop: contact phone + email match the CV', links.tel.length && links.tel.every((t) => t === TEL) && links.mail.length && links.mail.every((m) => m === MAILTO));
  check('desktop: contact offers download + view of the resume', links.docs[0] === CV_NAME && links.docs[1] === null, JSON.stringify(links.docs));
  await page.goto('about:blank'); // a real load: a hash-only goto keeps the old focus
  await page.goto(base + '#about', { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  await page.keyboard.press('Tab');
  const skip = await page.evaluate(() => /skip-link/.test(document.activeElement.className) && document.activeElement.getBoundingClientRect().width > 40);
  await page.keyboard.press('Enter');
  check('desktop: "Skip to content" is the first Tab stop and focuses <main>', skip && (await page.evaluate(() => document.activeElement.id)) === 'main');
  const inp = await page.evaluate(() => Math.round(window.__v.inp));
  check('desktop: no console errors / failed requests', !errors.length, errors.slice(0, 3).join(' | '));
  await ctx.close();

  // ---- phone ----
  const m = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, acceptDownloads: true });
  await m.addInitScript(VITALS);
  const mp = await m.newPage();
  const merr = [];
  mp.on('pageerror', (e) => merr.push(e.message));
  await mp.goto(base, { waitUntil: 'load' });
  await mp.waitForTimeout(9000);
  const mv = await mp.evaluate(() => ({ cls: +window.__v.cls.toFixed(3), lcp: Math.round(window.__v.lcp) }));
  check('phone: CLS < 0.1', mv.cls < 0.1, JSON.stringify(mv));
  await mp.locator('.navbar-toggler').tap();
  await mp.waitForTimeout(500);
  check('phone: menu Resume downloads the CV', isCv(await download(m, mp, () => mp.locator('.nav-link--resume').tap())));
  check('phone: menu closes after Resume', (await mp.locator('.navbar-toggler').getAttribute('aria-expanded')) === 'false');
  await mp.locator('.navbar-toggler').tap();
  await mp.waitForTimeout(500);
  await mp.locator('.main-navbar .nav-link', { hasText: 'Projects' }).first().tap();
  await mp.waitForTimeout(2000);
  check('phone: menu → Projects navigates', (await mp.evaluate(() => location.hash)) === '#projects');
  check('phone: no page errors', !merr.length, merr.slice(0, 3).join(' | '));
  await m.close();

  await browser.close();
  close();
  console.log(`\nIn-browser (this PC, unthrottled): desktop CLS ${v.cls} · LCP ${v.lcp}ms · worst interaction ${inp}ms | phone CLS ${mv.cls} · LCP ${mv.lcp}ms`);
  console.log(fails.length ? `${fails.length} FAILED` : 'ALL PASS');
  process.exitCode = fails.length ? 1 : 0;
})();
