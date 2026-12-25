/**
 * 门禁脚本：把 docs/team-operating-standard.md §4 的检查一次跑完。
 *
 * 用法：
 *   node scripts/preflight.mjs                       # 默认 http://localhost:8811/index.html
 *   node scripts/preflight.mjs --base https://tiyuxueren.com/index.html
 *
 * 退出码：0 = 全绿可推送；非 0 = 有检查未通过，禁止推送。
 */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const base = arg('--base', 'http://localhost:8811/index.html');
const results = [];

function step(title, cmd, cmdArgs) {
  const r = spawnSync(cmd, cmdArgs, { cwd: ROOT, encoding: 'utf8' });
  const out = `${r.stdout || ''}${r.stderr || ''}`.trim();
  const ok = r.status === 0;
  results.push({ title, ok, detail: out.split('\n').slice(-6).join(' | ') });
  console.log(`${ok ? '✓' : '✗'} ${title}${ok ? '' : '\n' + out}`);
  return ok;
}

console.log(`\n=== 门禁检查 @ ${base} ===\n`);
step('引用完整性 check-asset-refs', 'node', ['scripts/check-asset-refs.cjs']);
step('内容哈希 cache-bust --check', 'node', ['scripts/cache-bust.mjs', '--check']);
step('拆包预算 build-perf-split --check', 'node', ['scripts/build-perf-split.mjs', '--check']);
step('旧单体数据包零引用 check-legacy-refs', 'node', ['scripts/check-legacy-refs.mjs']);
step('门户自动审核 audit-portal', 'node', ['scripts/audit-portal.cjs']);
const chrome = ['/usr/local/bin/chromium', '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => {
  try { return require('node:fs').existsSync(p); } catch { return false; }
});
const chromeArgs = chrome ? ['--chromium', chrome] : [];
step('渲染验收 preflight_render.py', 'python3', ['scripts/preflight_render.py', '--base', base, ...chromeArgs]);
step('视觉审核 audit-visual.py', 'python3', ['scripts/audit-visual.py', '--base', base, ...chromeArgs]);

const failed = results.filter((r) => !r.ok);
console.log('\n=== 汇总 ===');
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.title}`);
if (failed.length) {
  console.error(`\n✗ ${failed.length} 项未通过，禁止推送。`);
  process.exit(1);
}
console.log('\n✓ 门禁全绿，可推送（并记得记录 Rollback-To）。');
