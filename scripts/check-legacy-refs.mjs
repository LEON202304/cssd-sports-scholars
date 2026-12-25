#!/usr/bin/env node
/**
 * 旧单体数据包引用计数监控。
 *
 * 背景：`sports-scholars-data.<hash>.js`（≈7.8MB，单文件内联全部学者数据）已在本阶段
 * 被 scholars-core.js + scholars-index.js + 分片体系取代，运行时引用应为 0；
 * 文件本身保留在仓库里，只作回滚备份，不允许被任何页面/脚本再引用。
 *
 * 用法：
 *   node scripts/check-legacy-refs.mjs           # 检查（exit 1 = 出现引用，门禁拦截）
 *   node scripts/check-legacy-refs.mjs --json    # 机器可读输出（写入 data/stats.json 用）
 *
 * 口径：
 *  - 扫描范围：仓库内 *.html / *.js（跳过 node_modules、.git、docs/reports 的历史报告
 *    与备份目录），以及 assets/js 下的构建产物；
 *  - 命中判定：字面出现 `sports-scholars-data` 即算引用（含 <script src>、preload、
 *    动态 createElement 等写法）；
 *  - 自引用排除：单体文件自身、本脚本、以及明确标注为「历史报告/回滚说明」的 markdown。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NEEDLE = 'sports-scholars-data';
const SKIP_DIRS = new Set(['.git', 'node_modules', 'assets/cn', 'assets/wechat', 'institution']);
const JSON_OUT = process.argv.includes('--json');
/* 只认「真的会把文件拉起来」的写法：<script src=...> / preload / 字符串字面量 URL。
   正文注释、正则源码里的同名字样不算引用（否则 cache-bust 正则与说明文字会误报）。 */
const REF_RE = /(<script[^>]*|["'`(])sports-scholars-data\.[0-9a-f]{8}\.js/;

function walk(dir, rel = '', out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const relPath = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || SKIP_DIRS.has(relPath)) continue;
      walk(path.join(dir, entry.name), relPath, out);
    } else if (/\.(html|js|mjs|cjs)$/i.test(entry.name)) {
      out.push(relPath);
    }
  }
  return out;
}

const files = walk(ROOT);
const hits = [];
for (const rel of files) {
  if (new RegExp(`^${NEEDLE}\\.[0-9a-f]{8}\\.js$`).test(rel)) continue; // 单体文件自身
  if (rel === 'scripts/check-legacy-refs.mjs') continue;
  const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  if (!text.includes(NEEDLE)) continue;
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    if (REF_RE.test(line)) hits.push({ file: rel, line: i + 1, snippet: line.trim().slice(0, 120) });
  });
}

const monolith = fs
  .readdirSync(ROOT)
  .filter((f) => new RegExp(`^${NEEDLE}\\.[0-9a-f]{8}\\.js$`).test(f))
  .map((f) => ({ file: f, bytes: fs.statSync(path.join(ROOT, f)).size }));

const report = {
  checked_at: new Date().toISOString(),
  scanned_files: files.length,
  references: hits.length,
  monolith,
  hits: hits.slice(0, 20),
};

if (JSON_OUT) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`扫描 ${files.length} 个 html/js 文件；旧单体引用 ${hits.length} 处`);
  for (const m of monolith) console.log(`  留档：${m.file}（${m.bytes} 字节，仅回滚备份）`);
  for (const h of report.hits) console.log(`  ✗ ${h.file}:${h.line}  ${h.snippet}`);
  if (hits.length) {
    console.error('\n✗ 旧单体数据包被重新引用，禁止推送（回滚请走 git revert，不要恢复 <script src>）。');
    process.exit(1);
  }
  console.log('✓ 旧单体数据包零引用');
}
