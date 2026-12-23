// Lighthouse, run N times per form factor (scores swing run to run — read the
// MEDIAN). Serves build/ like the live host (compression), or takes a URL.
// Each run launches its own headless Chrome on a random port (never 9222).
//
// Lighthouse is not a project dependency: install it anywhere
// (`npm i lighthouse` in a scratch folder) and point LIGHTHOUSE_CLI at its
// cli/index.js. Usage (from portfolio-app/):
//   node scripts/verify/lighthouse.js build [runs=3] [mobile,desktop] [outDir]
const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const { target } = require('./serve');

const [arg = 'build', runsArg = '3', ffArg = 'mobile,desktop', outArg = 'scripts/out/lighthouse'] = process.argv.slice(2);
const CLI = process.env.LIGHTHOUSE_CLI;
if (!CLI) { console.error('Set LIGHTHOUSE_CLI to <lighthouse>/cli/index.js'); process.exit(2); }
const OUT = path.resolve(outArg);
// A category is null when one of its audits errored inside Lighthouse (an intermittent
// gatherer flake, e.g. an <img> swapped mid-gather) — report n/a, keep it out of the median.
const score = (c) => (c.score == null ? null : Math.round(c.score * 100));
const med = (a) => { const v = a.filter((x) => x != null).sort((x, y) => x - y); return v.length ? v[Math.floor(v.length / 2)] : 'n/a'; };
const run = (args) => new Promise((ok, no) => execFile(process.execPath, args, { timeout: 240000 }, (e, so, se) => (e ? no(new Error(se || e.message)) : ok())));

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const { base, close } = await target(arg);
  const summary = {};
  for (const ff of ffArg.split(',')) {
    const rows = [];
    for (let i = 1; i <= Number(runsArg); i++) {
      const file = path.join(OUT, `${ff}-${i}`);
      try {
        await run([CLI, base, '--quiet', '--output=json', '--output=html', `--output-path=${file}`,
          '--chrome-flags=--headless=new --no-first-run --no-default-browser-check',
          '--only-categories=performance,accessibility,best-practices,seo', ...(ff === 'desktop' ? ['--preset=desktop'] : [])]);
      } catch (e) { console.log(`${ff} #${i} failed: ${e.message.slice(0, 200)}`); continue; }
      const r = JSON.parse(fs.readFileSync(`${file}.report.json`, 'utf8'));
      const a = r.audits;
      const row = {
        perf: score(r.categories.performance), a11y: score(r.categories.accessibility),
        bp: score(r.categories['best-practices']), seo: score(r.categories.seo),
        fcp: Math.round(a['first-contentful-paint'].numericValue), lcp: Math.round(a['largest-contentful-paint'].numericValue),
        tbt: Math.round(a['total-blocking-time'].numericValue), cls: +a['cumulative-layout-shift'].numericValue.toFixed(3),
        si: Math.round(a['speed-index'].numericValue),
      };
      rows.push(row);
      console.log(`${ff} #${i}`, JSON.stringify(row));
    }
    if (rows.length) summary[ff] = Object.fromEntries(Object.keys(rows[0]).map((k) => [k, med(rows.map((r) => r[k]))]));
  }
  close();
  fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 1));
  for (const [ff, s] of Object.entries(summary)) console.log(`MEDIAN ${ff}`, JSON.stringify(s));
  console.log(`HTML reports: ${OUT}`);
})();
