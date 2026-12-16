// Plays the real game in Chromium with mouse and keyboard: opens the tide table, starts tide 1, finds
// changes by clicking, fires a flare, aims with the arrows, and lets the tide run to high water.
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = resolve('game');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = createServer((q, r) => {
  const p = join(root, new URL(q.url, 'http://x').pathname === '/' ? 'index.html' : new URL(q.url, 'http://x').pathname);
  if (!existsSync(p)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': MIME[extname(p)] ?? 'application/octet-stream' }); r.end(readFileSync(p));
}).listen(0);
const port = server.address().port;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const problems = [];
page.on('pageerror', (e) => problems.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
await page.goto(`http://localhost:${port}/`);
await page.waitForTimeout(400);
await page.mouse.click(230, 360);           // tide 1 card
await page.waitForTimeout(300);
await page.mouse.click(30 + 100, 98 + 276);  // the green awning (left picture)
await page.mouse.click(650 + 206, 98 + 250); // the blue door (right picture)
await page.mouse.click(650 + 500, 98 + 40);  // a miss in the sky
await page.keyboard.press('h');              // flare
for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowDown');
await page.keyboard.press('Space');
await page.waitForTimeout(500);
await page.screenshot({ path: process.argv[2] + '/play-1.png' });
const text = await page.locator('#status').textContent();
console.log('status:', text);
await page.waitForTimeout(16000);
await page.screenshot({ path: process.argv[2] + '/play-2.png' });
await browser.close(); server.close();
console.log(problems.length ? 'PROBLEMS:\n' + problems.join('\n') : 'no page errors');
