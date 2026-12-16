// Serves game/ locally and captures each screenshot state in Chromium at 1280 x 800, as PNG into the
// directory given (default: shots-raw/). Run: node tools/capture-shots.mjs [outDir]
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = resolve('game');
const outDir = process.argv[2] ?? 'shots-raw';
const SHOTS = [['1-cover-ferry-slip-hunt', 'hunt'], ['2-coast-atlas', 'table'], ['3-lantern-pier-push-back', 'pushback'], ['4-tide-report', 'report']];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

const server = createServer((req, res) => {
  const path = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  const file = existsSync(path) && statSync(path).isDirectory() ? join(path, 'index.html') : path;
  if (!file.startsWith(root) || !existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(0);
const port = server.address().port;
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
const problems = [];
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text()); });
page.on('pageerror', (e) => problems.push(String(e)));
page.on('request', (r) => { if (!r.url().startsWith(`http://localhost:${port}`)) problems.push(`network: ${r.url()}`); });
for (const [name, shot] of SHOTS) {
  await page.goto(`http://localhost:${port}/index.html?shot=${shot}`);
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
  await page.screenshot({ path: join(outDir, `${name}.png`) });
  console.log('captured', name);
}
await browser.close();
server.close();
if (problems.length) { console.error('PROBLEMS:\n' + problems.join('\n')); process.exitCode = 1; }
