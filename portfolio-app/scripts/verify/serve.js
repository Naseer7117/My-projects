// Static server for a CRA build/ folder that behaves like the live host (Vercel):
// real MIME types, brotli/gzip for text, immutable caching for hashed /static/
// files. Shared by the verify scripts; also runnable on its own:
//   node scripts/verify/serve.js build [port]
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.map': 'application/json', '.svg': 'image/svg+xml', '.txt': 'text/plain',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.pdf': 'application/pdf',
};
const TEXT = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt', '.map', '.ico']);

/** Serve `dir` on 127.0.0.1:`port` (0 = any free port). Resolves to the server. */
function serve(dir, port = 0) {
  const root = path.resolve(dir);
  const packed = new Map();
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    let file = path.join(root, url);
    if (!file.startsWith(root)) { res.writeHead(403); res.end(); return; }
    if (url.endsWith('/')) file = path.join(file, 'index.html');
    fs.readFile(file, (err, buf) => {
      if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('404'); return; }
      const ext = path.extname(file).toLowerCase();
      const headers = {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': url.startsWith('/static/') ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate',
      };
      const enc = TEXT.has(ext) && (/\bbr\b/.test(req.headers['accept-encoding'] || '') ? 'br' : /\bgzip\b/.test(req.headers['accept-encoding'] || '') ? 'gzip' : null);
      if (enc) {
        const key = `${enc}:${file}:${buf.length}`;
        if (!packed.has(key)) packed.set(key, enc === 'br' ? zlib.brotliCompressSync(buf) : zlib.gzipSync(buf));
        buf = packed.get(key);
        headers['Content-Encoding'] = enc;
        headers.Vary = 'Accept-Encoding';
      }
      headers['Content-Length'] = buf.length;
      res.writeHead(200, headers);
      res.end(req.method === 'HEAD' ? undefined : buf);
    });
  });
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok(server)));
}

/** `build` → served at a local URL; an http(s) URL → used as-is. */
async function target(arg) {
  if (/^https?:/.test(arg)) return { base: arg.endsWith('/') ? arg : arg + '/', close: () => {} };
  const server = await serve(arg);
  return { base: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}

module.exports = { serve, target };

if (require.main === module) {
  serve(process.argv[2] || 'build', Number(process.argv[3] || 5077)).then((s) =>
    console.log(`serving ${path.resolve(process.argv[2] || 'build')} on http://127.0.0.1:${s.address().port}/`));
}
