#!/usr/bin/env node
/**
 * 引用完整性守卫：HTML 里引用的本地资源必须真实存在于仓库。
 *
 * 目的：拦住「删了资产文件但没删引用」的提交。这类提交在 CI 上是绿的、
 * 在本地也看不出来，但线上会 404——例如删掉 sports-scholars-data.<hash>.js
 * 后 index.html 仍引用它，结果站点导航引擎整体失效。
 *
 * 检查范围：HTML_FILES 中所有本地 src/href（跳过 http(s)、//、data:、mailto:、
 * tel:、#、模板占位符 {{...}}）。命中缺失即列出并 exit 1。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HTML_FILES = ['index.html', 'db.html', '404.html', 'nssf2026.html', 'nse2026.html', 'papers.html', 'thinktanks.html', 'assets/reports/2026-annual/review-709.html'];

// 跳过外链、锚点、模板占位（{{...}} 为构建占位符，${...} 为 JS 模板字符串）
const SKIP = /^(?:[a-z]+:|\/\/|#|\{\{|\$\{)/i;

function localRefs(html) {
  const refs = new Set();
  const re = /\b(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html))) {
    let ref = m[1].trim();
    if (!ref || SKIP.test(ref)) continue;
    ref = ref.split('#')[0].split('?')[0];
    if (!ref || SKIP.test(ref)) continue;
    refs.add(ref.replace(/^\.?\//, ''));
  }
  return refs;
}

let missing = 0;
for (const file of HTML_FILES) {
  const abs = path.join(ROOT, file);
  if (!fs.existsSync(abs)) continue;
  const html = fs.readFileSync(abs, 'utf8');
  const bad = [...localRefs(html)].filter((ref) => !fs.existsSync(path.join(ROOT, ref)));
  if (bad.length) {
    missing += bad.length;
    console.error(`\n[${file}] 引用了不存在的本地文件：`);
    for (const ref of bad) console.error(`  - ${ref}`);
  }
}

if (missing) {
  console.error(`\n✗ 共 ${missing} 处悬空引用。删除资产前请先删掉 HTML 中的引用，或恢复文件。`);
  process.exit(1);
}
console.log('✓ HTML 本地资源引用全部存在');
