#!/usr/bin/env node
/**
 * cache-bust.mjs — 按文件内容重算 8 位 sha256 哈希，重命名资产并更新 HTML 引用。
 *
 * 用法：
 *   node scripts/cache-bust.mjs          # 重算并改名 + 改 HTML
 *   node scripts/cache-bust.mjs --check  # 只检查，不改文件（exit 1 表示有漂移）
 *   node scripts/cache-bust.mjs --dry    # 打印计划，不落盘
 *
 * 规则：
 * - 带内容哈希的资产（immutable / 长缓存）内容变了必须换新文件名，禁止同名覆盖。
 * - portal.polish.css / home-daily.js 故意固定名 + 短缓存，本脚本不碰。
 * - 不改 portal.editorial_* / 编辑内容。
 * - 只处理 HASHED 名单内的命名模式（根目录白名单 + assets/polish 目录通配），
 *   不做「根目录所有 *.8hex.css/js」的无差别扫描，避免误改历史遗留文件。
 * - 引用同步：扫描仓库根目录全部 *.html（含 papers.html / nssf2026.html / thinktanks.html 等），
 *   把旧相对路径整体替换为新名，路径含目录前缀时一并替换。
 *
 * 发布步骤见 README「缓存与发布（cache-bust）」一节。
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CHECK = process.argv.includes('--check');
const DRY = process.argv.includes('--dry');

// --check 同时兼作 CI 的「引用完整性」门禁：现有 workflow 只调用本脚本，
// 因此把 scripts/check-asset-refs.cjs 串在这里，避免 PAT 无 workflow 权限时无法加第二步。
if (CHECK) {
  const refs = spawnSync(process.execPath, [path.join(ROOT, 'scripts/check-asset-refs.cjs')], {
    cwd: ROOT,
    stdio: 'inherit',
  });
  if (refs.status !== 0) {
    console.error('\n[check] HTML 存在悬空引用（见上），拒绝放行。');
    process.exit(1);
  }
}

/**
 * dir: 相对仓库根的目录（默认根目录）；pattern 匹配文件名，其中包含 8 位内容哈希段。
 * @type {{ dir?: string, pattern: RegExp, kind: string }[]}
 */
const HASHED = [
  { pattern: /^portal\.([0-9a-f]{8})\.js$/, kind: 'portal.js' },
  { pattern: /^portal\.([0-9a-f]{8})\.css$/, kind: 'portal.css' },
  { pattern: /^portal\.premium\.([0-9a-f]{8})\.css$/, kind: 'portal.premium.css' },
  { pattern: /^sports-scholars-data\.([0-9a-f]{8})\.js$/, kind: 'sports-scholars-data.js' },
  { pattern: /^sports-univ-catalog\.([0-9a-f]{8})\.js$/, kind: 'sports-univ-catalog.js' },
  { pattern: /^sports-cnki-data\.([0-9a-f]{8})\.js$/, kind: 'sports-cnki-data.js' },
  { pattern: /^home-news\.([0-9a-f]{8})\.js$/, kind: 'home-news.js' },
  { pattern: /^home-xuejie\.([0-9a-f]{8})\.js$/, kind: 'home-xuejie.js' },
  // 论文库独立页样式：papers.css → papers.<hash>.css
  { pattern: /^papers\.([0-9a-f]{8})\.css$/, kind: 'papers.css' },
  // assets/polish/ 目录内所有带哈希的样式层与脚本（nav-hero-3.<hash>.css、design-polish.<hash>.css 等）
  { dir: 'assets/polish', pattern: /^([a-z][a-z0-9-]*)\.([0-9a-f]{8})\.(css|js)$/, kind: 'polish.*' },
  // 编辑部主题层（assets/theme/editorial.<hash>.css|js）
  { dir: 'assets/theme', pattern: /^([a-z][a-z0-9-]*)\.([0-9a-f]{8})\.(css|js)$/, kind: 'theme.*' },
  // 智库页（此前文件名哈希与内容不符：e3f8e29a ≠ 实际内容）
  { pattern: /^home-thinktanks\.([0-9a-f]{8})\.js$/, kind: 'home-thinktanks.js' },
  { pattern: /^home-thinktanks\.([0-9a-f]{8})\.css$/, kind: 'home-thinktanks.css' },
  // 学术动态信息流
  { pattern: /^academic-feed\.([0-9a-f]{8})\.(js|css)$/, kind: 'academic-feed.*' },
];

/** 尚未带哈希、但可能按长缓存下发的固定名 → 首次纳入哈希 */
const PROMOTE = [
  { file: 'portal.premium.css', to: (h) => `portal.premium.${h}.css` },
  { file: 'papers.css', to: (h) => `papers.${h}.css` },
  { dir: 'assets/theme', file: 'editorial.css', to: (h) => `editorial.${h}.css` },
  { dir: 'assets/theme', file: 'editorial.js', to: (h) => `editorial.${h}.js` },
];

const HTML_FILES = fs
  .readdirSync(ROOT)
  .filter((n) => n.endsWith('.html') && fs.statSync(path.join(ROOT, n)).isFile());

function sha8(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8);
}

function listFiles(dir) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs).filter((n) => fs.statSync(path.join(abs, n)).isFile());
}

function rebuildName(oldName, hash) {
  return oldName.replace(/\.[0-9a-f]{8}\.(js|css)$/i, `.${hash}.$1`);
}

function posixJoin(dir, name) {
  return dir ? `${dir}/${name}` : name;
}

function main() {
  /** @type {{ from: string, to: string, relFrom: string, relTo: string, kind: string }[] } */
  const renames = [];

  for (const entry of HASHED) {
    const dir = entry.dir || '';
    for (const name of listFiles(dir)) {
      if (!entry.pattern.test(name)) continue;
      const abs = path.join(ROOT, dir, name);
      const hash = sha8(fs.readFileSync(abs));
      const next = rebuildName(name, hash);
      const relFrom = posixJoin(dir, name);
      const relTo = posixJoin(dir, next);
      if (next !== name) {
        renames.push({ from: abs, to: path.join(ROOT, dir, next), relFrom, relTo, kind: entry.kind });
      } else {
        console.log(`ok  ${relFrom}`);
      }
    }
  }

  for (const { dir = '', file, to } of PROMOTE) {
    const abs = path.join(ROOT, dir, file);
    if (!fs.existsSync(abs)) continue;
    // 同目录已有 hashed 版则跳过 promote
    const base = file.replace(/\.[^.]+$/, '');
    const hasHashed = listFiles(dir).some(
      (n) => n.startsWith(base + '.') && /\.[0-9a-f]{8}\.(css|js)$/.test(n)
    );
    if (hasHashed) continue;
    const hash = sha8(fs.readFileSync(abs));
    renames.push({
      from: abs,
      to: path.join(ROOT, dir, to(hash)),
      relFrom: posixJoin(dir, file),
      relTo: posixJoin(dir, to(hash)),
      kind: file,
    });
  }

  if (renames.length === 0) {
    console.log('All hashed assets match content. Nothing to do.');
    process.exit(0);
  }

  console.log(CHECK || DRY ? 'Planned renames:' : 'Applying renames:');
  for (const r of renames) {
    console.log(`  ${r.relFrom}  →  ${r.relTo}`);
  }

  if (CHECK) {
    console.error(`\n[check] ${renames.length} asset(s) out of sync with content hash.`);
    process.exit(1);
  }
  if (DRY) process.exit(0);

  // 避免 to 已存在冲突
  for (const r of renames) {
    if (fs.existsSync(r.to) && r.from !== r.to) {
      console.error(`Refusing to overwrite existing ${r.relTo}`);
      process.exit(1);
    }
  }

  for (const r of renames) {
    fs.renameSync(r.from, r.to);
  }

  const replaceMap = new Map(renames.map((r) => [r.relFrom, r.relTo]));
  for (const html of HTML_FILES) {
    const p = path.join(ROOT, html);
    let text = fs.readFileSync(p, 'utf8');
    let changed = false;
    for (const [from, to] of replaceMap) {
      if (text.includes(from)) {
        text = text.split(from).join(to);
        changed = true;
      }
    }
    if (changed) {
      fs.writeFileSync(p, text);
      console.log(`updated ${html}`);
    }
  }

  console.log(`\nDone. ${renames.length} file(s) renamed. Commit both the new names and HTML together.`);
  console.log('Do NOT upload only the bytes under an old immutable filename.');
}

main();
