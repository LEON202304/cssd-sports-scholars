#!/usr/bin/env node
/**
 * 门户自动审核：口径、页脚日期、OG/theme-color、缓存哈希、动态规范、学者库基础异常。
 * 用法：node scripts/audit-portal.cjs
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');

const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const exists = (f) => fs.existsSync(path.join(ROOT, f));
const fails = [];
function check(ok, msg) {
  if (!ok) fails.push(msg);
  else console.log('✓', msg);
}

function loadIndex() {
  const text = read('scholars-index.js');
  const json = text.slice(text.indexOf('=') + 1);
  return JSON.parse(json);
}

function latestDate() {
  const dates = [];
  const stats = JSON.parse(read('data/stats.json'));
  dates.push(String(stats.generated_at || '').slice(0, 10));
  for (const file of ['curated-dynamics.json', 'news-snapshot.json', 'xuejie-snapshot.json', 'daily-dynamics.json']) {
    const data = JSON.parse(read(file));
    if (data.generatedAt) dates.push(String(data.generatedAt).slice(0, 10));
  }
  return dates.filter(Boolean).sort().reverse()[0];
}

function pngSize(file) {
  const buf = fs.readFileSync(path.join(ROOT, file));
  return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20), bytes: buf.length };
}

const html = read('index.html');
const index = loadIndex();
const scholars = index.length;
const institutions = new Set(index.map((r) => r.institution).filter(Boolean)).size;
const stats = JSON.parse(read('data/stats.json'));
const fmt = (n) => Number(n).toLocaleString('zh-CN');

check(stats.index_counts && stats.index_counts.scholars === scholars, `stats index scholars ${stats.index_counts && stats.index_counts.scholars} == index ${scholars}`);
check(stats.index_counts && stats.index_counts.institutions === institutions, `stats index institutions ${stats.index_counts && stats.index_counts.institutions} == index ${institutions}`);
check(stats.counts.scholars === scholars + (stats.index_counts.moe_supplement || 0), `public scholars ${stats.counts.scholars} == index ${scholars} + MOE supplement`);
check(html.includes(fmt(stats.counts.scholars)), `index.html shows public scholar count ${fmt(stats.counts.scholars)}`);
check(html.includes(String(stats.counts.institutions)), `index.html shows public institution count ${stats.counts.institutions}`);
check(!html.includes('6,273') && !html.includes('覆盖 595'), 'stale 6,273 / 595 counts removed from homepage');
check(html.includes('涵盖 15 所本科体育院校与 21 所专科及职业体育院校'), 'sports college copy uses 15 / 21');
check(html.includes('本科院校（15所）') && html.includes('专科·职业院校（21所）'), 'sports college tabs stay 15 / 21');
check(html.includes('data-cj-youth>10') || html.includes('data-cj-youth">10'), 'yangtze youth static count is 10');
check(html.includes('青年长江学者（10人）') && html.includes('青年长江学者10人'), 'youth Changjiang copy stays 10');

const updated = latestDate();
check(html.includes(`data-updated="${updated}"`), `html data-updated matches latest source date ${updated}`);
check(html.includes(`数据更新：${updated}`), 'footer/privacy date matches latest source date');
check(!html.includes('2026-05-26'), 'stale footer date 2026-05-26 removed');

const themes = [...html.matchAll(/<meta name="theme-color" content="([^"]+)">/g)].map((m) => m[1]);
check(themes.length >= 1 && themes.every((c) => c.toUpperCase() === '#0A2A43'), 'theme-color is #0A2A43');
const manifest = JSON.parse(read('manifest.json'));
check(String(manifest.theme_color).toUpperCase() === '#0A2A43', 'manifest theme_color is #0A2A43');
check(html.includes(`收录 ${fmt(stats.counts.scholars)} 位`) && html.includes(`${stats.counts.institutions} 家`), 'OG/meta description uses public directory counts');

const og = pngSize('og-image.png');
check(og.w === 1200 && og.h === 630, 'og-image.png is 1200x630');

for (const file of [
  'assets/curated/defaults/default-conference.png',
  'assets/curated/defaults/default-cfp.png',
  'assets/curated/defaults/default-policy.png',
  'assets/curated/defaults/default-institution.png',
]) {
  const sz = pngSize(file);
  check(sz.w === 1200 && sz.h === 400, `${file} is 1200x400`);
  check(sz.bytes < 150 * 1024, `${file} is under 150KB`);
}

const curated = JSON.parse(read('curated-dynamics.json'));
check(typeof curated.generatedAt === 'string' && Array.isArray(curated.items), 'curated-dynamics.json has generatedAt and items');
for (const item of curated.items) {
  check(item.title && item.date && /^https?:\/\//.test(item.link) && item.source, `curated item complete: ${item.title}`);
  if (item.cover) check(exists(item.cover), `curated cover exists: ${item.cover}`);
  const blob = `${item.title}\n${item.summary || ''}`;
  check(!/正式立项|已经实施|已出版/.test(blob) || /尚未|不是|拟/.test(blob), `curated wording stays staged: ${item.title}`);
}

const ids = new Set();
const dupIds = [];
let missingInstitution = 0;
for (const row of index) {
  if (!row.id || !row.n) fails.push(`scholar missing id/name: ${JSON.stringify(row)}`);
  if (!row.institution) missingInstitution += 1;
  if (ids.has(row.id)) dupIds.push(row.id);
  ids.add(row.id);
}
check(dupIds.length === 0, 'scholar index has no duplicate ids');
check(missingInstitution < 400, `scholars missing institution stay within known CNKI/other gap (${missingInstitution})`);
check(!index.some((r) => r.id === 509 || r.id === 1616 || r.id === 1615), 'youth Changjiang duplicate records removed');
check(index.some((r) => r.n === '王雪莉' && r.institution === '清华大学'), '王雪莉 added at 清华大学');
check(index.filter((r) => r.n === '毛丽娟').length === 2, 'namesake 毛丽娟 records stay separate');
check(index.filter((r) => r.n === '刘宇').length === 2, 'namesake 刘宇 records stay separate');

const feedJs = html.match(/src="(academic-feed\.[a-f0-9]+\.js)"/)[1];
const feedCss = html.match(/href="(academic-feed\.[a-f0-9]+\.css)"/)[1];
for (const file of [feedJs, feedCss]) {
  const hash = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex').slice(0, 8);
  check(file.includes(hash), `${file} hash matches content`);
}

check(!html.includes('🏃'), 'isolated trainlab emoji removed');
check(!html.includes('创办源流已确认，首任负责人待复核'), 'draft origin wording removed');
check(html.includes('体育学人 · 中国体育学术资源平台'), 'homepage uses unified H1');
check(!html.includes('class="cssd-hero"'), 'duplicate homepage hero removed');

if (fails.length) {
  console.error('\n✗ audit-portal failed:');
  for (const f of fails) console.error(' -', f);
  process.exit(1);
}
console.log(`\n✓ audit-portal passed (${scholars} scholars / ${institutions} institutions / updated ${updated})`);
