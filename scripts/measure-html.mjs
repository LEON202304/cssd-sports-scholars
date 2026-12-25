#!/usr/bin/env node
/**
 * index.html 体积构成度量（同口径可复现）。
 *
 * 用法：
 *   node scripts/measure-html.mjs                 # 默认量 index.html
 *   node scripts/measure-html.mjs --file index.html --json out.json
 *   node scripts/measure-html.mjs --file index.before.html --label 改前
 *
 * 口径：
 *   - raw    = Buffer.byteLength(utf8)，即线上 Content-Length（未压缩）
 *   - gzip   = zlib.gzipSync(level 9).length
 *   - brotli = zlib.brotliCompressSync(最大质量).length
 *   - 内联样式/脚本 = <style>…</style>、无 src 的 <script>…</script> 块内文本字节之和
 *   - 标记与文本 = raw - 内联样式 - 内联脚本（含注释、空白、外链标签）
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const file = arg('--file', 'index.html');
const label = arg('--label', '');
const jsonOut = arg('--json', '');
const html = fs.readFileSync(file, 'utf8');

const blocks = { style: [], script: [] };
for (const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
  blocks.style.push({ start: m.index, len: Buffer.byteLength(m[1]), text: m[1] });
}
for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  const attrs = m[1] || '';
  if (/\bsrc\s*=/.test(attrs)) continue;
  if (/type\s*=\s*["']application\/(ld\+json|json)["']/i.test(attrs)) continue;
  blocks.script.push({ start: m.index, len: Buffer.byteLength(m[2]), text: m[2] });
}

const sum = (arr) => arr.reduce((a, b) => a + b.len, 0);
const raw = Buffer.byteLength(html);
const styleBytes = sum(blocks.style);
const scriptBytes = sum(blocks.script);
const commentBytes = Array.from(html.matchAll(/<!--[\s\S]*?-->/g)).reduce(
  (a, m) => a + Buffer.byteLength(m[0]),
  0
);

const result = {
  file,
  label,
  raw,
  gzip: zlib.gzipSync(Buffer.from(html), { level: 9 }).length,
  brotli: zlib.brotliCompressSync(Buffer.from(html), {
    params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw },
  }).length,
  lines: html.split('\n').length,
  inlineStyleBlocks: blocks.style.length,
  inlineStyleBytes: styleBytes,
  inlineScriptBlocks: blocks.script.length,
  inlineScriptBytes: scriptBytes,
  htmlCommentBytes: commentBytes,
  markupBytes: raw - styleBytes - scriptBytes,
  jsonldBytes: Array.from(html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)).reduce(
    (a, m) => a + Buffer.byteLength(m[1]),
    0
  ),
  externalCss: Array.from(html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*>/gi)).map((m) => m[0]),
  externalJs: Array.from(html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)).map((m) => m[1]),
};

const rows = [
  ['文件', file + (label ? `（${label}）` : '')],
  ['raw 字节', result.raw],
  ['gzip 字节', result.gzip],
  ['brotli 字节', result.brotli],
  ['行数', result.lines],
  ['内联 <style> 块数 / 字节', `${result.inlineStyleBlocks} / ${result.inlineStyleBytes}`],
  ['内联 <script> 块数 / 字节', `${result.inlineScriptBlocks} / ${result.inlineScriptBytes}`],
  ['HTML 注释字节', result.htmlCommentBytes],
  ['标记与文本字节（raw-样式-脚本）', result.markupBytes],
  ['外链 CSS 数', result.externalCss.length],
  ['外链 JS 数', result.externalJs.length],
];
console.log(rows.map(([k, v]) => `${k.padEnd(28)} ${v}`).join('\n'));
if (jsonOut) {
  fs.writeFileSync(path.resolve(jsonOut), JSON.stringify(result, null, 2));
  console.log(`\n已写入 ${jsonOut}`);
}
