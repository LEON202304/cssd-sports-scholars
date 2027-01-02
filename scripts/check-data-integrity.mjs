#!/usr/bin/env node
/**
 * check-data-integrity.mjs — 学者库与核心资产数据完整性守卫（零外部依赖）。
 *
 * 检查项：
 *  1. scholars-manifest.json 与 23 个 scholars-chunk-*.js 的 count / size / sha256[:8] 一致
 *  2. scholars-index.js 记录数与分片总数一致，且 hasHat 与真实 hats 非空严格同步
 *  3. hats 无采集来源标记污染，hon 无街道地址 / 残缺 DOI / 孤立数字噪音
 *  4. assets/hmt/ 与 assets/overseas/ 引用图片全部真实存在（零断链）
 *  5. data/stats.json 与 nopss-projects.*.js 可解析且数量合理
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IRE = /官网导入|官网采集|官网师资名录导入|官网教师名录导入|官网导师库|学院官网师资页/;
const HON_NOISE = /珞[喻瑜]路461号|430079|^1702669 （ 通讯 作者 SCI JCR Q|^1371\/journal\.pone\.0283323|^4$/;

const errors = [];
const fail = (msg) => errors.push(msg);

// 1. Validate scholars-manifest.json vs chunk files
const manifestPath = path.join(ROOT, 'scholars-manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const byId = new Map();
let total = 0;
let badHats = 0;
let badHon = 0;
let badE = 0;
let badR = 0;

for (const [key, meta] of Object.entries(manifest.chunks || {})) {
  const filePath = path.join(ROOT, meta.file);
  if (!fs.existsSync(filePath)) {
    fail(`分片缺失: ${meta.file} (${key})`);
    continue;
  }
  const buf = fs.readFileSync(filePath);
  const hash = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
  if (buf.length !== meta.size) fail(`分片大小不符: ${meta.file} manifest=${meta.size} actual=${buf.length}`);
  if (hash !== meta.hash) fail(`分片哈希不符: ${meta.file} manifest=${meta.hash} actual=${hash}`);

  const text = buf.toString('utf8');
  const eq = text.indexOf('=');
  const arr = JSON.parse(text.slice(eq + 1).trim().replace(/;$/, ''));
  if (arr.length !== meta.count) fail(`分片条数不符: ${meta.file} manifest=${meta.count} actual=${arr.length}`);
  total += arr.length;

  for (const s of arr) {
    byId.set(String(s.id), s);
    if (Array.isArray(s.hats) && s.hats.some((h) => IRE.test(String(h)))) badHats++;
    if (Array.isArray(s.hon) && s.hon.some((h) => HON_NOISE.test(String(h).trim()))) badHon++;
    if (s.e && /[\u3400-\u9fff]/.test(String(s.e))) badE++;
    if (s.r && /[\w.+-]+@[\w-]+\.[\w.-]+/.test(String(s.r))) badR++;
  }
}

if (total !== manifest.total) fail(`manifest.total=${manifest.total} 与分片合计 ${total} 不一致`);
if (badHats > 0) fail(`检测到 ${badHats} 位学者 hats 含采集来源污染`);
if (badHon > 0) fail(`检测到 ${badHon} 位学者 hon 含地址/DOI/孤立数字噪音`);
if (badE > 0) fail(`检测到 ${badE} 位学者英文名 e 含中文字符`);
if (badR > 0) fail(`检测到 ${badR} 位学者研究方向 r 含邮箱`);

// 2. Validate scholars-index.js sync
const idxRaw = fs.readFileSync(path.join(ROOT, 'scholars-index.js'), 'utf8');
const idxArr = JSON.parse(idxRaw.slice(idxRaw.indexOf('=') + 1).trim().replace(/;$/, ''));
if (idxArr.length !== total) fail(`scholars-index.js 条数 ${idxArr.length} 与分片总数 ${total} 不一致`);

let hatMismatch = 0;
for (const row of idxArr) {
  const full = byId.get(String(row.id));
  if (!full) {
    fail(`scholars-index.js 含分片不存在的 id=${row.id}`);
    continue;
  }
  const expectHat = Array.isArray(full.hats) && full.hats.length > 0 ? 1 : 0;
  if ((row.hasHat || 0) !== expectHat) hatMismatch++;
}
if (hatMismatch > 0) fail(`scholars-index.js 有 ${hatMismatch} 位学者 hasHat 与分片 hats 不一致`);

// 3. Validate hmt/overseas portrait image refs
const jsDir = path.join(ROOT, 'assets/js');
let checkedImgs = 0;
let brokenImgs = 0;
for (const f of fs.readdirSync(jsDir)) {
  if (!/^(hmt-directory-js|db-bundle-overseas|v46-\d+-.*overseas.*)\.[0-9a-f]{8}\.js$/.test(f)) continue;
  const txt = fs.readFileSync(path.join(jsDir, f), 'utf8');
  const refs = new Set(txt.match(/assets\/(?:hmt|overseas)\/[^"'` )]+/g) || []);
  for (const r of refs) {
    checkedImgs++;
    if (!fs.existsSync(path.join(ROOT, r))) {
      brokenImgs++;
      if (brokenImgs <= 10) fail(`头像缺失: ${r} (referenced by ${f})`);
    }
  }
}

// 4. Validate data/stats.json & nopss-projects.*.js
const stats = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/stats.json'), 'utf8'));
if (!stats.counts || stats.counts.scholars < total) fail(`data/stats.json counts.scholars 异常`);

const nopssFiles = fs.readdirSync(jsDir).filter((f) => /^nopss-projects\.[0-9a-f]{8}\.js$/.test(f));
if (nopssFiles.length !== 1) {
  fail(`期望 1 个 nopss-projects.<hash>.js，实际找到 ${nopssFiles.length} 个`);
} else {
  const ntxt = fs.readFileSync(path.join(jsDir, nopssFiles[0]), 'utf8');
  const ctx = {};
  vm.runInNewContext(ntxt, ctx);
  const narr = ctx.NOPSS_SPORTS_PROJECTS;
  if (!Array.isArray(narr) || narr.length < 3000) fail(`nopss-projects 数量异常: ${narr?.length}`);
}

if (errors.length) {
  console.error('✗ 数据完整性校验失败：');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

console.log(
  `✓ 数据完整性校验通过：分片=${Object.keys(manifest.chunks).length}，学者=${total}，` +
  `hasHat=1:${idxArr.filter((r) => r.hasHat === 1).length}，噪音=0，头像校验=${checkedImgs}（断链=0）`
);
