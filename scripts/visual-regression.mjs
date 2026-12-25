#!/usr/bin/env node
/**
 * 视觉回归：七路由 × 两视口截图（首屏 + 整页），供逐像素比对。
 *
 * 用法：
 *   node scripts/visual-regression.mjs --base http://localhost:8831/index.html --out /tmp/shot-after
 *   python3 scripts/pixel-diff.py /tmp/shot-before /tmp/shot-after --out docs/reports/visual-diff.md
 *
 * 口径：等待 DOM 静默 800ms 后再截图；关闭动画/过渡（注入一次 CSS），减少相位噪声。
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium, CHROMIUM_PATH } from './playwright-loader.mjs';

const argv = process.argv;
const argOf = (n, d) => {
  const i = argv.indexOf(n);
  return i > -1 && argv[i + 1] ? argv[i + 1] : d;
};
const BASE = argOf('--base', 'http://localhost:8831/index.html');
const OUT = argOf('--out', '/tmp/shots');
const ROUTES = ['home', 'scholars', 'institutions', 'projects', 'journals', 'classify', 'hats'];
const VIEWPORTS = [
  [375, 812],
  [1280, 900],
];

fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, args: ['--no-sandbox'] });
const settle = (page) =>
  page
    .evaluate(
      () =>
        new Promise((res) => {
          let t = setTimeout(done, 700);
          const d = setTimeout(done, 8000);
          const mo = new MutationObserver(() => {
            clearTimeout(t);
            t = setTimeout(done, 700);
          });
          mo.observe(document.body, { subtree: true, childList: true, attributes: true });
          function done() {
            clearTimeout(t);
            clearTimeout(d);
            mo.disconnect();
            res();
          }
        })
    )
    .catch(() => {});

for (const [w, h] of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(BASE, { waitUntil: 'load' });
  await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' });
  await page.waitForTimeout(5000);
  for (const route of ROUTES) {
    await page.evaluate((r) => {
      if (typeof go === 'function') go(r);
    }, route);
    await settle(page);
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, `${w}x${h}-${route}.png`) });
    await page.screenshot({ path: path.join(OUT, `${w}x${h}-${route}-full.png`), fullPage: true });
  }
  await page.close();
}
await browser.close();
console.log(`截图输出到 ${OUT}`);
