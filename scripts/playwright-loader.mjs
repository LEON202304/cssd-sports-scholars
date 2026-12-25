/**
 * Playwright 加载器：优先本地 node_modules，其次全局安装路径，最后 PLAYWRIGHT_PATH。
 * 供 scripts/*.mjs 复用，避免仓库为 CI 之外的场景强制装依赖。
 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const candidates = [
  'playwright',
  process.env.PLAYWRIGHT_PATH,
  '/opt/vm/preinstall/npm-global/lib/node_modules/playwright',
  '/usr/lib/node_modules/playwright',
].filter(Boolean);

let mod = null;
for (const c of candidates) {
  try {
    mod = require(c);
    break;
  } catch {
    /* 继续找 */
  }
}
if (!mod) {
  throw new Error('找不到 playwright：请 npm i playwright 或设置 PLAYWRIGHT_PATH=/path/to/playwright');
}
export const chromium = mod.chromium;
export const CHROMIUM_PATH = process.env.CHROMIUM_PATH || '/usr/local/bin/chromium';
