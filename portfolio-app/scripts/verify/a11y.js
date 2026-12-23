// Full-page accessibility audit with axe-core: WCAG 2.0/2.1/2.2 A + AA and
// best-practice rules, on every page, desktop + mobile, dark + light theme.
// Lighthouse only checks what's visible at load; this site reveals most content
// on scroll, so this forces every scroll-reveal visible first. PASS = 0 violations.
//
// Needs PLAYWRIGHT_CORE (as for cross-browser.js) and AXE_CORE = path to
// axe.min.js (any axe-core install — Lighthouse ships one in its node_modules).
// Usage (from portfolio-app/): node scripts/verify/a11y.js build|<url>
const pw = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const fs = require('fs');
const { target } = require('./serve');

const AXE = fs.readFileSync(process.env.AXE_CORE || require.resolve('axe-core/axe.min.js'), 'utf8');
const ROUTES = ['', '#about', '#skills', '#projects', '#contact'];

(async () => {
  const { base, close } = await target(process.argv[2] || 'build');
  const browser = await pw.chromium.launch({ channel: 'chrome', headless: true });
  let total = 0;
  for (const [label, opts] of [
    ['desktop', { viewport: { width: 1440, height: 900 } }],
    ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }],
  ]) {
    for (const theme of ['dark', 'light']) {
      const ctx = await browser.newContext(opts);
      await ctx.addInitScript((t) => { try { localStorage.setItem('theme', t); sessionStorage.setItem('introSeen', '1'); } catch (e) { /* private mode */ } }, theme);
      const page = await ctx.newPage();
      for (const route of ROUTES) {
        await page.goto(base + route, { waitUntil: 'load' });
        await page.waitForTimeout(4500);
        await page.evaluate(async () => { // mount everything, then show every reveal
          for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
          window.scrollTo(0, 0);
          document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in'));
        });
        await page.waitForTimeout(1500);
        await page.addScriptTag({ content: AXE });
        const v = await page.evaluate(async () => (await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }, resultTypes: ['violations'],
        })).violations.map((x) => `${x.id}(${x.nodes.length}): ${x.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
        total += v.length;
        console.log(`${v.length ? 'FAIL' : 'PASS'} ${label} ${theme} ${route || '#home'}${v.length ? '\n  ' + v.join('\n  ') : ''}`);
      }
      await ctx.close();
    }
  }
  await browser.close();
  close();
  process.exitCode = total ? 1 : 0;
})();
