// Regenerates public/og-image.jpg — the 1200x630 card LinkedIn / WhatsApp / X show
// when the site link is shared (wired up in public/index.html: og:image, twitter:image).
// Re-run it whenever the card's facts change (apps count, "open to work", tagline).
//
// Needs the ISOLATED headless Chrome on 9333 — never 9222 (the owner's real browser):
//   chrome --headless=new --remote-debugging-port=9333 --user-data-dir=<scratch dir>
//   node scripts/og-image.js            (from portfolio-app/)
// Fonts and the portrait are inlined as data: URLs, so nothing is fetched.
const fs = require('fs');
const path = require('path');

const BASE = 'http://localhost:9333';
const APP = path.resolve(__dirname, '..');
const OUT = path.join(APP, 'public', 'og-image.jpg');
const b64 = (p) => fs.readFileSync(path.join(APP, p)).toString('base64');
const font = (family, weight, file) =>
  `@font-face{font-family:'${family}';font-weight:${weight};src:url(data:font/woff2;base64,${b64('public/fonts/' + file)}) format('woff2');}`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${font('Inter', 500, 'inter-500-latin.woff2')}
${font('Inter', 800, 'inter-800-latin.woff2')}
${font('JetBrains Mono', 500, 'jetbrains-mono-500-latin.woff2')}
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{font-family:Inter,sans-serif;color:#eaf0fb;background:#05060d;position:relative}
.glow{position:absolute;inset:0;background:
  radial-gradient(620px 420px at 8% 0%,rgba(139,123,255,.30),transparent 70%),
  radial-gradient(560px 420px at 100% 100%,rgba(34,211,238,.20),transparent 70%)}
.grid{position:absolute;inset:0;opacity:.35;background-image:
  linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);
  background-size:40px 40px;mask-image:linear-gradient(90deg,#000 0%,transparent 75%)}
.wrap{position:relative;display:flex;align-items:center;gap:56px;height:100%;padding:0 64px 0 72px}
.text{flex:1;min-width:0}
.kicker{font-family:'JetBrains Mono',monospace;font-size:19px;letter-spacing:.14em;color:#22d3ee;text-transform:uppercase}
h1{font-weight:800;font-size:70px;line-height:1.02;letter-spacing:-.02em;margin:18px 0 18px;
  background:linear-gradient(100deg,#fff 30%,#c9c1ff 70%,#8b7bff);-webkit-background-clip:text;color:transparent}
.tag{font-weight:500;font-size:27px;line-height:1.4;color:#aab6cc;max-width:640px}
.chips{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px;max-width:660px}
.chip{font-family:'JetBrains Mono',monospace;font-size:18px;padding:9px 15px;border-radius:10px;color:#eaf0fb;
  background:rgba(139,123,255,.16);border:1px solid rgba(139,123,255,.45)}
.foot{margin-top:34px;font-family:'JetBrains Mono',monospace;font-size:20px;color:#6b7690}
.foot b{color:#22d3ee;font-weight:500}
.photo{width:372px;height:465px;border-radius:30px;padding:3px;flex:none;
  background:linear-gradient(140deg,#8b7bff,rgba(139,123,255,.1) 45%,#22d3ee);
  box-shadow:0 30px 80px rgba(139,123,255,.35)}
.photo img{width:100%;height:100%;object-fit:cover;border-radius:27px;display:block}
</style></head><body>
<div class="glow"></div><div class="grid"></div>
<div class="wrap">
  <div class="text">
    <div class="kicker">Software Engineer · London</div>
    <h1>Naseeruddin<br>Shaik</h1>
    <p class="tag">Java &amp; Spring Boot backend engineer who ships full-stack, Android and AI projects.</p>
    <div class="chips">
      <span class="chip">24+ production REST APIs</span>
      <span class="chip">2 apps live on Google Play</span>
      <span class="chip">Python · LLMs · backtesting</span>
      <span class="chip">MSc Data Science</span>
    </div>
    <p class="foot"><b>naseeruddin-shaik.vercel.app</b> · open to work</p>
  </div>
  <div class="photo"><img src="data:image/webp;base64,${b64('src/images/hero-main.webp')}" alt=""></div>
</div>
</body></html>`;

async function main() {
  const created = await fetch(`${BASE}/json/new?about:blank`, { method: 'PUT' }).then((r) => r.json());
  const ws = new WebSocket(created.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const send = (m, p = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  const { frameTree } = await send('Page.getFrameTree');
  await send('Page.setDocumentContent', { frameId: frameTree.frame.id, html });
  // Wait for the inlined fonts — a screenshot before they apply shows fallback type.
  await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => true)', awaitPromise: true });
  await new Promise((r) => setTimeout(r, 300));
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip: { x: 0, y: 0, width: 1200, height: 630, scale: 1 } });
  fs.writeFileSync(OUT, Buffer.from(shot.data, 'base64'));
  console.log(`${OUT}: ${fs.statSync(OUT).size} bytes`);
  ws.close();
  await fetch(`${BASE}/json/close/${created.id}`).catch(() => {});
}

main().catch((e) => { console.error(e); process.exit(1); });
