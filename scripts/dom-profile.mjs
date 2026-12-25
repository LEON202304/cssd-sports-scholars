#!/usr/bin/env node
/**
 * 首页 DOM 节点构成分布表（按区块 / 按标签），可被第三人复跑。
 *
 * 用法：
 *   python3 -m http.server 8831 &      # 仓库根目录
 *   node scripts/dom-profile.mjs --base http://localhost:8831/index.html --out docs/reports/dom-profile.json
 *
 * 口径：document.getElementsByTagName('*').length（元素节点，不含文本/注释），
 *       在 window.load 后 3.5s（等懒加载与异步渲染稳定）取样一次。
 */
import fs from 'node:fs';
import { chromium, CHROMIUM_PATH } from './playwright-loader.mjs';

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const base = arg('--base', 'http://localhost:8831/index.html');
const out = arg('--out', '');
const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(base, { waitUntil: 'load' });
await page.waitForTimeout(3500);

const profile = await page.evaluate(() => {
  const all = Array.from(document.getElementsByTagName('*'));
  const byTag = {};
  for (const el of all) byTag[el.tagName.toLowerCase()] = (byTag[el.tagName.toLowerCase()] || 0) + 1;

  // 归属：最近的「有 id 的祖先（含自身）」，没有则记 (无 id 容器) 并向上找 landmark
  const sectionOf = (el) => {
    let n = el;
    while (n && n.nodeType === 1) {
      if (n.id) return '#' + n.id;
      n = n.parentElement;
    }
    return '(root)';
  };
  const bySection = {};
  const subtreeCount = {};
  // 只统计顶层可辨识区块：优先 .vw / header / footer / section[id] / main / nav
  for (const el of all) {
    const sec = sectionOf(el);
    bySection[sec] = (bySection[sec] || 0) + 1;
  }
  // 区块级（视图/大容器）统计：对每个 .vw 或 [id] 顶层容器计子树元素数
  const containers = Array.from(document.querySelectorAll('.vw, header, footer, nav, main, #siteNav, #ov, #sp-metrics, #hmtDir'));
  for (const c of containers) {
    const key = (c.id ? '#' + c.id : c.className.split(' ')[0] || c.tagName.toLowerCase()) + '|' + c.tagName.toLowerCase();
    subtreeCount[key] = c.getElementsByTagName('*').length;
  }
  const top = Object.entries(subtreeCount).sort((a, b) => b[1] - a[1]).slice(0, 25);
  const tags = Object.entries(byTag).sort((a, b) => b[1] - a[1]).slice(0, 25);
  return { total: all.length, byTag, tags, bySection, top };
});

const md = [];
md.push('| 区块容器 | 子树元素数 |');
md.push('|---|---:|');
for (const [k, v] of profile.top) md.push(`| \`${k}\` | ${v} |`);
md.push('');
md.push('| 标签 | 数量 |');
md.push('|---|---:|');
for (const [k, v] of profile.tags) md.push(`| \`${k}\` | ${v} |`);
md.push('');
md.push('| 归属（最近 id 祖先） | 元素数 |');
md.push('|---|---:|');
for (const [k, v] of Object.entries(profile.bySection).sort((a, b) => b[1] - a[1]).slice(0, 25)) md.push(`| \`${k}\` | ${v} |`);

console.log(`元素总数：${profile.total}`);
console.log(md.join('\n'));
if (out) {
  fs.mkdirSync(out.split('/').slice(0, -1).join('/') || '.', { recursive: true });
  fs.writeFileSync(out, JSON.stringify(profile, null, 2));
  console.log(`\nJSON → ${out}`);
}
await browser.close();
