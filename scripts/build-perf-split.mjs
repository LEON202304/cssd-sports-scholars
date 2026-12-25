#!/usr/bin/env node
/**
 * index.html 拆包构建器：内联 CSS / 内联 JS → 内容哈希外链资产，首屏关键 CSS 内联保留。
 *
 * 用法：
 *   node scripts/build-perf-split.mjs --analyze                 # 只分析（需本地服务）
 *   node scripts/build-perf-split.mjs --build                   # 改写 index.html + 产出 assets/{css,js}
 *   node scripts/build-perf-split.mjs --check                   # 校验哈希与引用（CI 可跑，不需浏览器）
 *
 * 设计约束（四条，避免「压体积压出视觉回退」）：
 *  1. CSS 只搬家不改写：每个 <style> 块产出的片段仍放回它原来的位置（同位置 <link>），
 *     因此层叠顺序与改前逐条一致；首屏关键 CSS 是把命中首屏的规则「再抄一份」内联到最前，
 *     只重复、不替代 —— 最终计算样式必然等于原文件（可用 style-snapshot --diff 证明）。
 *  2. 浅色主题自动反转（原运行时遍历 styleSheets 生成 #cssd-light-auto）在构建期预生成：
 *     规则加 :where(html.cssd-light) 零特异性守卫，深色模式不受影响，浅色模式与运行时等价。
 *  3. JS 不改写：每个 <script> 块原样搬到独立文件，标签位置不变
 *     （classic script 解析到该位置同步执行，语义与内联一致）；相邻无标记间隔的块合并。
 *  4. 文件名带内容 sha256 前 8 位；--check 校验哈希与「内联块清零」。
 *  5. 结构无损压缩（--minify / build 收尾自动执行）：只删 HTML 注释与行首缩进，
 *     <script>/<style>/<textarea>/<pre> 内文逐字节保留，换行保留（行首空白被折叠为同一
 *     个空白符，故行内元素间距、文本换行的渲染结果不变）。不改标签、不改属性、不合并元素。
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MODE = process.argv.includes('--build')
  ? 'build'
  : process.argv.includes('--check')
    ? 'check'
    : process.argv.includes('--minify')
      ? 'minify'
      : 'analyze';
const HTML = path.join(ROOT, 'index.html');
const CSS_DIR = path.join(ROOT, 'assets/css');
const JS_DIR = path.join(ROOT, 'assets/js');
const argOf = (n, d) => {
  const i = process.argv.indexOf(n);
  return i > -1 && process.argv[i + 1] ? process.argv[i + 1] : d;
};
const BASE = argOf('--base', 'http://localhost:8831/index.html');
const sha8 = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 8);
const bytes = (s) => Buffer.byteLength(s);
const HTML_BUDGET = 200 * 1024; // 200KB 硬预算（raw 与 gzip 分列报告）

/* ═══════════ 结构无损压缩（设计约束 5） ═══════════
 * 只做两件事，且都保证渲染结果不变：
 *   a) 删除「独占整行」的 HTML 注释（行内注释原样保留，避免把两侧文本粘在一起）；
 *   b) 删除行首缩进，保留换行本身 —— 行首空白在渲染时本就折叠成一个空格，
 *      去掉后仍由换行提供同一个空格，因此行内元素间距、文本折行不变。
 * <script>/<style>/<textarea>/<pre> 内文整段跳过，逐字节保留。
 */
function minifyHtml(src) {
  const PROTECT = /<(script|style|textarea|pre)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
  let out = '';
  let last = 0;
  let m;
  const strip = (text) =>
    text
      .replace(/^[ \t]*<!--[\s\S]*?-->[ \t]*$/gm, '')
      .replace(/^[ \t]+/gm, '');
  while ((m = PROTECT.exec(src))) {
    out += strip(src.slice(last, m.index));
    out += m[0];
    last = m.index + m[0].length;
  }
  out += strip(src.slice(last));
  return out;
}

/* ═══════════ CSS 解析（花括号感知，逐字节保留原文） ═══════════ */

function parseCss(text) {
  const items = [];
  let i = 0;
  const n = text.length;
  while (i < n) {
    while (i < n && /\s/.test(text[i])) i++;
    if (i >= n) break;
    if (text.startsWith('/*', i)) {
      const end = text.indexOf('*/', i + 2);
      i = end < 0 ? n : end + 2;
      continue;
    }
    const start = i;
    let j = i;
    while (j < n && text[j] !== '{' && text[j] !== ';') {
      if (text[j] === '"' || text[j] === "'") {
        const q = text[j++];
        while (j < n && text[j] !== q) {
          if (text[j] === '\\') j++;
          j++;
        }
      }
      j++;
    }
    if (j >= n) break;
    if (text[j] === ';') {
      items.push({ kind: 'at', prelude: text.slice(start, j).trim(), raw: text.slice(start, j + 1), start });
      i = j + 1;
      continue;
    }
    const prelude = text.slice(start, j).trim();
    let depth = 0;
    let k = j;
    for (; k < n; k++) {
      const ch = text[k];
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) break;
      } else if (ch === '"' || ch === "'") {
        const q = ch;
        k++;
        while (k < n && text[k] !== q) {
          if (text[k] === '\\') k++;
          k++;
        }
      }
    }
    const raw = text.slice(start, k + 1);
    const item = { kind: prelude.startsWith('@') ? 'at' : 'rule', prelude, raw, start };
    if (item.kind === 'at' && /^@(media|supports|layer|container)\b/i.test(prelude)) {
      item.bodyText = text.slice(j + 1, k);
      item.children = parseCss(item.bodyText);
    }
    items.push(item);
    i = k + 1;
  }
  return items;
}

function splitSelectorList(sel) {
  const out = [];
  let depth = 0;
  let cur = '';
  for (const ch of sel) {
    if (ch === '(' || ch === '[') depth++;
    if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) {
      out.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/* 浅色自动反转：低透明度白色叠加 → 深色叠加（与原运行时 conv 完全一致） */
const RE_WHITE = /rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*(\d*\.?\d+)\s*\)/g;
function convertText(text) {
  let changed = false;
  const out = text.replace(RE_WHITE, (m, a) => {
    if (parseFloat(a) <= 0.15) {
      changed = true;
      return `rgba(10,42,67,${a})`;
    }
    return m;
  });
  return changed ? out : null;
}

/* 加零特异性浅色守卫：html/:root/* 开头用无空格拼接，其余用后代选择器 */
function guardSelector(sel) {
  const s = sel.trim();
  if (!s) return s;
  if (/^(html|:root|\*)/i.test(s)) return `:where(html.cssd-light)${s}`;
  return `:where(html.cssd-light) ${s}`;
}

/** 把一条规则（含 @media 子规则）转成浅色反转版；不能转换返回 null */
function convertItem(item) {
  if (item.kind === 'rule') {
    const declStart = item.raw.indexOf('{');
    const body = item.raw.slice(declStart);
    const conv = convertText(body);
    if (!conv) return null;
    const sels = splitSelectorList(item.prelude).map(guardSelector).join(',');
    return `${sels}${conv}`;
  }
  if (item.children) {
    const kids = item.children.map(convertItem).filter(Boolean);
    if (!kids.length) return null;
    return `${item.prelude}{${kids.join('')}}`;
  }
  return null;
}

/* ═══════════ 浏览器实测：首屏命中 / 路由归属 ═══════════ */

const VIEWPORTS = [
  [320, 800],
  [375, 812],
  [768, 1024],
  [1280, 900],
];

async function measureHot(selectors) {
  const { chromium, CHROMIUM_PATH } = await import('./playwright-loader.mjs');
  const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, args: ['--no-sandbox'] });
  const verdict = new Array(selectors.length).fill(0);
  for (const [w, h] of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(BASE, { waitUntil: 'load' });
    await page.waitForTimeout(2600);
    const out = await page.evaluate((sels) => {
      const hot = [];
      for (const el of document.getElementsByTagName('*')) {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        const r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight * 1.05) hot.push(el);
      }
      return sels.map((sel) => {
        for (const el of hot) {
          let r;
          try {
            r = el.matches(sel);
          } catch {
            return 2;
          }
          if (r) return 1;
        }
        return 0;
      });
    }, selectors);
    out.forEach((v, i) => {
      if (v === 1) verdict[i] = 1;
      else if (v === 2 && verdict[i] === 0) verdict[i] = 2;
    });
    await page.close();
  }
  await browser.close();
  return verdict;
}

async function measureRoute(selectors) {
  const { chromium, CHROMIUM_PATH } = await import('./playwright-loader.mjs');
  const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(BASE, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  await page.evaluate(async () => {
    const routes = ['scholars', 'institutions', 'projects', 'journals', 'classify', 'hats', 'home', 'hmt', 'overseas', 'aitools', 'academicnews'];
    for (const r of routes) {
      try {
        if (typeof go === 'function') go(r);
      } catch (e) {}
      await new Promise((res) => setTimeout(res, 220));
    }
    if (typeof go === 'function') go('home');
  });
  await page.waitForTimeout(1000);
  const labels = await page.evaluate(
    (sels) =>
      sels.map((sel) => {
        let els;
        try {
          els = document.querySelectorAll(sel);
        } catch {
          return 'base';
        }
        for (const el of els) {
          const vw = el.closest('.vw');
          if (vw && vw.id) return vw.id.replace(/^vw-/, '');
        }
        return 'base';
      }),
    selectors
  );
  await browser.close();
  return labels;
}

/* ═══════════ 装配 ═══════════ */

const html = fs.readFileSync(HTML, 'utf8');
const styleBlocks = [...html.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi)].map((m) => ({
  attrs: m[1],
  text: m[2],
  start: m.index,
  end: m.index + m[0].length,
}));
const scriptBlocks = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter((m) => !/\bsrc\s*=/.test(m[1] || '') && !/type\s*=\s*["']application\/(ld\+json|json)["']/i.test(m[1] || ''))
  .map((m) => ({ attrs: (m[1] || '').trim(), text: m[2], start: m.index, end: m.index + m[0].length }));

if (MODE === 'minify') {
  if (!/assets\/css\/seg-/.test(html)) {
    console.error('✗ 当前 index.html 看起来还没有拆包（找不到 assets/css/seg-* 引用），拒绝压缩');
    process.exit(1);
  }
  const before = bytes(html);
  const after = minifyHtml(html);
  fs.writeFileSync(HTML, after);
  console.log(
    `压缩完成：index.html ${before} → ${bytes(after)} 字节（-${before - bytes(after)}），预算 ${HTML_BUDGET} 字节`
  );
  process.exit(0);
}

if (MODE === 'check') {
  let bad = 0;
  for (const dir of [CSS_DIR, JS_DIR]) {
    if (!fs.existsSync(dir)) {
      console.error(`✗ 缺少目录 ${path.relative(ROOT, dir)}`);
      bad++;
      continue;
    }
    for (const f of fs.readdirSync(dir)) {
      const h = f.match(/\.([0-9a-f]{8})\.(css|js)$/);
      if (!h) continue;
      const real = sha8(fs.readFileSync(path.join(dir, f)));
      if (real !== h[1]) {
        console.error(`✗ 内容哈希与文件名不一致：${path.relative(ROOT, path.join(dir, f))}（实际 ${real}）`);
        bad++;
      }
    }
  }
  const restStyles = styleBlocks.filter((b) => !/cssd-critical/.test(b.attrs));
  if (!/id="cssd-critical"/.test(html)) {
    console.error('✗ index.html 缺少 #cssd-critical 内联关键样式（拆包未落地或被回退）');
    bad++;
  }
  if (restStyles.length) {
    console.error(`✗ 仍有 ${restStyles.length} 个非关键内联 <style> 块`);
    bad++;
  }
  if (scriptBlocks.length) {
    console.error(`✗ 仍有 ${scriptBlocks.length} 个内联 <script> 块未外置`);
    bad++;
  }
  const rawBytes = bytes(html);
  const gzipBytes = zlib.gzipSync(Buffer.from(html, 'utf8'), { level: 9 }).length;
  if (rawBytes > HTML_BUDGET) {
    console.error(`✗ index.html raw ${rawBytes} 字节 > 预算 ${HTML_BUDGET}（200KB）`);
    bad++;
  }
  if (bad) process.exit(1);
  console.log(
    `✓ 拆包校验通过：资产哈希一致、关键样式就位、内联样式/脚本清零；index.html raw ${rawBytes} B / gzip ${gzipBytes} B（预算 ${HTML_BUDGET} B）`
  );
  process.exit(0);
}

// 解析每个样式块，建立选择器清单
const blocks = styleBlocks.map((b, i) => ({ ...b, index: i, items: parseCss(b.text) }));
const selList = [];
const selRef = [];
for (const b of blocks) {
  for (const it of b.items) {
    if (it.kind === 'rule') {
      for (const s of splitSelectorList(it.prelude)) {
        selList.push(s);
        selRef.push({ bi: b.index, item: it });
      }
    } else if (it.children) {
      for (const ch of it.children) {
        if (ch.kind !== 'rule') continue;
        for (const s of splitSelectorList(ch.prelude)) {
          selList.push(s);
          selRef.push({ bi: b.index, item: it, child: ch });
        }
      }
    }
  }
}

const hot = await measureHot(selList);
const routeLabels = await measureRoute(selList);

// 每条选择器的判定汇总到 item 级
const itemHot = new Map(); // key -> bool
const itemRoute = new Map();
selRef.forEach((ref, i) => {
  const key = ref.child ? `${ref.bi}:${ref.item.start}:${ref.child.start}` : `${ref.bi}:${ref.item.start}`;
  if (hot[i] === 1) itemHot.set(key, true); // 2=无法判定（伪类/伪元素）按未命中：静态首帧不受影响
  if (!itemRoute.has(key)) itemRoute.set(key, routeLabels[i]);
});
const keyOf = (bi, item, child) => (child ? `${bi}:${item.start}:${child.start}` : `${bi}:${item.start}`);

// 关键 CSS（首屏口径）：命中首屏的规则 + 全局基线（html/body/:root/@font-face/@keyframes/@import）
// 仅「单复合选择器」的全局基线（html/body/:root/* 本身），不含后代/子代组合，避免把 html.cssd-light 下的满屏覆盖规则全量拉进关键 CSS
const BASE_SEL = /^(?::root|html|body|\*)(?:[.:#][\w-]+(?:\([^)]*\))?)*$/i;
let critBytes = 0;
let critRules = 0;
const critParts = [];
const critConvParts = [];
const critConvDone = new Set();

for (const b of blocks) {
  for (const it of b.items) {
    const isBaseAtRule = it.kind === 'at' && !it.children; // @font-face/@keyframes/@import/@charset
    let included = false;
    let text = '';
    let convText = '';
    if (it.kind === 'rule') {
      const k = keyOf(b.index, it);
      included = !!itemHot.get(k) || BASE_SEL.test(it.prelude.trim());
      if (included) {
        text = it.raw;
        critRules++;
      }
    } else if (it.children) {
      const kids = it.children.filter((ch) => {
        if (ch.kind !== 'rule') return false;
        const k = keyOf(b.index, it, ch);
        return !!itemHot.get(k) || BASE_SEL.test(ch.prelude.trim());
      });
      if (kids.length) {
        included = true;
        text = `${it.prelude}{${kids.map((c) => c.raw).join('')}}`;
        critRules += kids.length;
      }
    } else if (isBaseAtRule) {
      included = true;
      text = it.raw;
      critRules++;
    }
    if (included) {
      critBytes += bytes(text);
      critParts.push(text);
      const conv = convertItem(it);
      if (conv) {
        convText = conv;
        critConvParts.push(conv);
      }
    }
  }
}

// 浅色反转全量（放在原 #cssd-v46-55-theme-switch 位置，与运行时注入点一致）
const lightAutoParts = [];
for (const b of blocks) {
  for (const it of b.items) {
    const conv = convertItem(it);
    if (conv) lightAutoParts.push(conv);
  }
}

// 分段：按路由归属把连续样式块切成片段（块内规则顺序不变，片段顺序不变）
const THEME_IDX = blocks.findIndex((b) => /cssd-v46-55-theme-switch/.test(b.attrs));
const blockLabel = blocks.map((b) => {
  const idm = b.attrs.match(/id="([^"]+)"/);
  const theme = idm
    ? idm[1].replace(/^cssd-/, '').replace(/^v46-\d+-?/, '').replace(/-(style|theme|js)$/, '').replace(/[^a-z0-9]+/gi, '')
    : '';
  const acc = {};
  for (const it of b.items) {
    if (it.kind === 'rule') {
      const l = itemRoute.get(keyOf(b.index, it)) || 'base';
      acc[l] = (acc[l] || 0) + bytes(it.raw);
    } else if (it.children) {
      for (const ch of it.children) {
        if (ch.kind !== 'rule') continue;
        const l = itemRoute.get(keyOf(b.index, it, ch)) || 'base';
        acc[l] = (acc[l] || 0) + bytes(ch.raw);
      }
    }
  }
  const top = Object.entries(acc).sort((a, b2) => b2[1] - a[1])[0];
  const route = top && top[0] !== 'base' ? top[0] : '';
  return (theme || route || 'core').toLowerCase();
});

const segments = [];
for (let i = 0; i < blocks.length; i++) {
  const label = blocks[i].text.trim() ? blockLabel[i] : 'base';
  const last = segments[segments.length - 1];
  const forceBreak = i === THEME_IDX; // 主题块前必须断段：保证浅色反转文件落在原注入点
  if (last && !forceBreak && last.label === label) last.blocks.push(i);
  else segments.push({ label, blocks: [i] });
}
// 合并过小片段（< 12KB）到前一段，段数上限 18
const MIN_SEG = 12 * 1024;
for (let i = segments.length - 1; i > 0; i--) {
  const seg = segments[i];
  const size = seg.blocks.reduce((a, bi) => a + bytes(blocks[bi].text), 0);
  if (size < MIN_SEG) {
    segments[i - 1].blocks.push(...seg.blocks);
    segments.splice(i, 1);
  }
}
while (segments.length > 18) {
  let minI = 0;
  let minS = Infinity;
  segments.forEach((s, i) => {
    if (i === 0) return;
    const sz = s.blocks.reduce((a, bi) => a + bytes(blocks[bi].text), 0);
    if (sz < minS) {
      minS = sz;
      minI = i;
    }
  });
  segments[minI - 1].blocks.push(...segments[minI].blocks);
  segments.splice(minI, 1);
}
segments.forEach((s) => s.blocks.sort((a, b) => a - b));

const cssOut = [];
for (const seg of segments) {
  const text = seg.blocks.map((bi) => blocks[bi].text).join('\n');
  const h = sha8(text);
  const name = `seg-${seg.label.replace(/[^a-z0-9]+/gi, '') || 'base'}-${String(cssOut.length + 1).padStart(2, '0')}.${h}.css`;
  cssOut.push({ name, text, label: seg.label, blocks: seg.blocks, size: bytes(text), firstStart: blocks[seg.blocks[0]].start });
}
const lightAutoText = lightAutoParts.join('\n');
const lightAutoName = `light-auto.${sha8(lightAutoText)}.css`;

// JS 外置：相邻（中间只有空白）的块合并
const jsGroups = [];
for (const sb of scriptBlocks) {
  const prev = jsGroups[jsGroups.length - 1];
  if (prev && /^\s*$/.test(html.slice(prev[prev.length - 1].end, sb.start))) prev.push(sb);
  else jsGroups.push([sb]);
}
const jsOut = jsGroups.map((group, i) => {
  const text = group.map((g) => g.text).join('\n');
  const idAttr = group[0].attrs.match(/id="([^"]+)"/);
  let slug = idAttr ? idAttr[1].replace(/^cssd-/, '') : '';
  if (!slug) {
    const m = text.match(/cssd[-_]([a-z0-9-]{4,32})/i);
    slug = m ? m[1] : `inline-${String(i + 1).padStart(2, '0')}`;
  }
  slug = slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const name = `${slug}.${sha8(text)}.js`;
  return { name, text, group, size: bytes(text) };
});

/* ── 分析模式输出 ── */
if (MODE === 'analyze') {
  const totalCss = blocks.reduce((a, b) => a + bytes(b.text), 0);
  const totalJs = scriptBlocks.reduce((a, s) => a + bytes(s.text), 0);
  console.log(`样式块 ${blocks.length} 个 / ${totalCss} 字节；选择器 ${selList.length} 条`);
  console.log(`首屏命中选择器 ${hot.filter((v) => v !== 0).length} 条`);
  console.log(`关键 CSS（首屏口径，含重复抄写前的单份）${critBytes} 字节 / ${critRules} 条规则`);
  console.log(`关键 CSS 浅色反转副本 ${bytes(critConvParts.join(''))} 字节`);
  console.log(`浅色反转全量 ${bytes(lightAutoText)} 字节`);
  console.log(`内联脚本 ${scriptBlocks.length} 块 / ${totalJs} 字节 → 外置 ${jsOut.length} 个文件`);
  console.log(`CSS 分段 ${cssOut.length} 段：`);
  for (const s of cssOut) console.log(`  ${s.name}  ${s.size} B  blocks=${s.blocks.length}  ${s.label}`);
  process.exit(0);
}

/* ── 构建模式 ── */
fs.mkdirSync(CSS_DIR, { recursive: true });
fs.mkdirSync(JS_DIR, { recursive: true });
// 清理旧产物，避免哈希孤儿堆积
for (const dir of [CSS_DIR, JS_DIR]) for (const f of fs.readdirSync(dir)) if (/\.(css|js)$/.test(f)) fs.unlinkSync(path.join(dir, f));

for (const s of cssOut) fs.writeFileSync(path.join(CSS_DIR, s.name), s.text);
fs.writeFileSync(path.join(CSS_DIR, lightAutoName), lightAutoText);
for (const j of jsOut) fs.writeFileSync(path.join(JS_DIR, j.name), j.text);

// 生成新的 head 片段（关键样式 + 浅色反转托管）
const criticalCss = `/* 首屏关键 CSS（构建期从原内联样式抽取：命中 4 视口首屏的规则 + 全局基线）
   语义：只是「再抄一份」，原始规则仍按原位置以外部文件加载，层叠结果与拆分前逐字节等价。
   生成：node scripts/build-perf-split.mjs --build */\n${critParts.join('\n')}\n${critConvParts.join('\n')}\n`;

// 重写 HTML：逐块替换
let out = '';
let cursor = 0;
const insertions = [];
for (const s of cssOut) {
  const at = blocks[s.blocks[0]].start;
  insertions.push({
    start: at,
    end: at,
    prio: 2,
    html:
      `<link rel="stylesheet" href="assets/css/${s.name}" media="print" onload="this.media='all'">` +
      `<noscript><link rel="stylesheet" href="assets/css/${s.name}"></noscript>\n`,
  });
}
insertions.push({
  start: blocks[THEME_IDX >= 0 ? THEME_IDX : 0].start,
  end: blocks[THEME_IDX >= 0 ? THEME_IDX : 0].start,
  prio: 1,
  html:
    `<link rel="stylesheet" id="cssd-light-auto-file" href="assets/css/${lightAutoName}" media="print" onload="this.media='all'">` +
    `<noscript><link rel="stylesheet" href="assets/css/${lightAutoName}"></noscript>\n`,
});

// 所有样式块替换为空，仅第一块位置放关键样式
const replacements = [];
styleBlocks.forEach((b, i) => {
  replacements.push({ start: b.start, end: b.end, prio: 0, html: i === 0 ? `<style id="cssd-critical">\n${criticalCss}</style>` : '' });
});

// 脚本块替换为外链
const jsReplace = new Map();
jsOut.forEach((j) => {
  const first = j.group[0];
  const last = j.group[j.group.length - 1];
  const keepId = first.attrs.match(/id="([^"]+)"/);
  jsReplace.set(first.start, {
    prio: 0,
    start: first.start,
    end: last.end,
    html: `<script${keepId ? ` id="${keepId[1]}"` : ''} src="assets/js/${j.name}"></script>`,
  });
});

const allEdits = [...replacements, ...jsReplace.values(), ...insertions].sort(
  (a, b) => a.start - b.start || a.end - b.end || (a.prio || 0) - (b.prio || 0)
);
for (const e of allEdits) {
  if (e.start < cursor) throw new Error(`编辑区间重叠：start=${e.start} < cursor=${cursor} :: ${String(e.html).slice(0, 60)}`);
  out += html.slice(cursor, e.start);
  out += e.html;
  cursor = e.end;
}
out += html.slice(cursor);

// head 内加脚本 preload（保持执行顺序不变的前提下并行取回，避免 40+ 次串行往返）
const preloads = jsOut.map((j) => `<link rel="preload" as="script" href="assets/js/${j.name}">`).join('\n');
out = out.replace(/(<\/title>)/, `$1\n${preloads}`);

// 收尾：结构无损压缩（设计约束 5），让每次 --build 都直接产出预算内的文件
out = minifyHtml(out);

fs.writeFileSync(HTML, out);

const report = {
  generated_at: new Date().toISOString(),
  css: { total_inline_before: blocks.reduce((a, b) => a + bytes(b.text), 0), critical_bytes: bytes(criticalCss), critical_rules: critRules, segments: cssOut.map((s) => ({ name: s.name, size: s.size, label: s.label })), light_auto: { name: lightAutoName, size: bytes(lightAutoText) } },
  js: { blocks_before: scriptBlocks.length, files: jsOut.map((j) => ({ name: j.name, size: j.size })) },
  html_bytes_after: bytes(out),
};
fs.writeFileSync(path.join(ROOT, 'docs/reports/split-manifest.json'), JSON.stringify(report, null, 2));
console.log(`构建完成：CSS ${cssOut.length} 段 + 浅色反转 1 个；JS ${jsOut.length} 个文件；index.html ${bytes(out)} 字节`);
