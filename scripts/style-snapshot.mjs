#!/usr/bin/env node
/**
 * 计算样式快照 / 差分：证明「拆包前后样式与布局无损」的独立 QA 证据。
 *
 * 用法：
 *   node scripts/style-snapshot.mjs --base http://localhost:8831/index.html --out /tmp/before.json
 *   node scripts/style-snapshot.mjs --base http://localhost:8831/index.html --out /tmp/after.json
 *   node scripts/style-snapshot.mjs --diff /tmp/before.json /tmp/after.json
 *
 * 口径：
 *   - 路由：七条主路由（scholars/institutions/projects/journals/classify/hats/home）
 *   - 视口：375×812（移动）、1280×900（桌面）
 *   - 取样：当前可见视图 .vw.on 子树 + header/footer/nav（去重）
 *   - 每节点记录：标签#id.类名 指纹 + 40 项计算样式 + 布局矩形（0.5px 取整）
 *   - 差分：按「指纹+样式」做多重集合比对，忽略节点顺序，因此对包装元素增删不敏感；
 *     样式表中新增的 <link>/<style>/<script>/<noscript> 等无盒元素不计入。
 *   - 通过标准：样式差异 0、布局差异 0
 */
import fs from 'node:fs';
import { chromium, CHROMIUM_PATH } from './playwright-loader.mjs';

const argv = process.argv;
const argOf = (n, d) => {
  const i = argv.indexOf(n);
  return i > -1 && argv[i + 1] ? argv[i + 1] : d;
};

const ROUTES = ['home', 'scholars', 'institutions', 'projects', 'journals', 'classify', 'hats'];
const VIEWPORTS = [
  [375, 812],
  [1280, 900],
];
const PROPS = [
  'display', 'position', 'float', 'visibility', 'opacity', 'zIndex',
  'color', 'backgroundColor', 'backgroundImage',
  'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'textAlign', 'textTransform',
  'marginTop', 'marginRight', 'marginBottom', 'marginLeft',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
  'borderTopColor', 'borderBottomColor', 'borderTopStyle', 'borderRadius', 'boxShadow',
  'width', 'height', 'gap', 'gridTemplateColumns', 'flexDirection', 'justifyContent', 'alignItems', 'transform',
];
const SKIP_TAGS = new Set(['LINK', 'STYLE', 'SCRIPT', 'NOSCRIPT', 'META', 'TEMPLATE']);

async function snapshot(base) {
  const browser = await chromium.launch({ executablePath: CHROMIUM_PATH, args: ['--no-sandbox'] });
  const out = {};
  for (const [w, h] of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForTimeout(3500);
    for (const route of ROUTES) {
      await page.evaluate((r) => {
        if (typeof go === 'function') go(r);
      }, route);
      // 等 DOM 静默 800ms（首页存在周期性 innerHTML 重绘，固定延时采样会撞上重绘中途）
      await page
        .evaluate(
          () =>
            new Promise((res) => {
              let timer = setTimeout(done, 800);
              const deadline = setTimeout(done, 9000);
              const mo = new MutationObserver(() => {
                clearTimeout(timer);
                timer = setTimeout(done, 800);
              });
              mo.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
              function done() {
                clearTimeout(timer);
                clearTimeout(deadline);
                mo.disconnect();
                res();
              }
            })
        )
        .catch(() => {});
      const sample = () =>
        page.evaluate(
          ({ props, skip }) => {
            const root = document.querySelector('.vw.on') || document.body;
            const nodes = [root, ...root.getElementsByTagName('*')];
            for (const extra of [document.querySelector('header'), document.querySelector('footer'), document.querySelector('nav')]) {
              if (extra && !root.contains(extra)) nodes.push(extra, ...extra.getElementsByTagName('*'));
            }
            const skipSet = new Set(skip);
            const out = [];
            for (const el of nodes) {
              if (skipSet.has(el.tagName)) continue;
              const cs = getComputedStyle(el);
              if (cs.display === 'none' && !el.getClientRects().length) {
                out.push([el.tagName + (el.id ? '#' + el.id : ''), 'hidden', '']);
                continue;
              }
              const r = el.getBoundingClientRect();
              const cls = (el.className && typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).slice(0, 2).join('.');
              const sig = `${el.tagName}${el.id ? '#' + el.id : ''}${cls ? '.' + cls : ''}`;
              out.push([sig, props.map((p) => cs[p]).join(';'), [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 2) / 2).join(',')]);
            }
            return out;
          },
          { props: PROPS, skip: [...SKIP_TAGS] }
        );
      // 首页存在周期性重绘/动画：连采两次，取「两次都出现且完全一致」的稳定多重集合，
      // 打掉采样相位噪声（同一版本两次采样之间的差异即为噪声下限，见 --selfcheck）。
      const A = await sample();
      await page.waitForTimeout(1500);
      const B = await sample();
      const key = (r) => `${r[0]}\u0001${r[1]}\u0001${r[2]}`;
      const cnt = new Map();
      for (const r of B) cnt.set(key(r), (cnt.get(key(r)) || 0) + 1);
      const rows = [];
      for (const r of A) {
        const k = key(r);
        const n = cnt.get(k) || 0;
        if (n > 0) {
          rows.push(r);
          cnt.set(k, n - 1);
        }
      }
      out[`${w}x${h}:${route}`] = rows;
    }
    await page.close();
  }
  await browser.close();
  return out;
}

function diff(a, b) {
  const rep = { compared: 0, styleDiff: 0, rectDiff: 0, samples: [], perRoute: {} };
  const count = (rows, pick) => {
    const m = new Map();
    for (const r of rows) {
      const k = pick(r);
      if (!k) continue;
      m.set(k, (m.get(k) || 0) + 1);
    }
    return m;
  };
  for (const key of Object.keys(a)) {
    const ra = a[key];
    const rb = b[key] || [];
    const ma = count(ra, (r) => `${r[0]}\u0001${r[1]}`);
    const mb = count(rb, (r) => `${r[0]}\u0001${r[1]}`);
    let sDiff = 0;
    for (const [k, n] of ma) {
      const m = mb.get(k) || 0;
      if (m < n) {
        sDiff += n - m;
        if (rep.samples.length < 12) rep.samples.push(`${key} :: 样式 ${k.split('\u0001')[0]} ×${n - m}`);
      }
    }
    const qa = count(ra, (r) => (r[2] ? `${r[0]}\u0001${r[2]}` : null));
    const qb = count(rb, (r) => (r[2] ? `${r[0]}\u0001${r[2]}` : null));
    let qDiff = 0;
    for (const [k, n] of qa) {
      const m = qb.get(k) || 0;
      if (m < n) {
        qDiff += n - m;
        if (rep.samples.length < 24) rep.samples.push(`${key} :: 布局 ${k.split('\u0001')[0]}`);
      }
    }
    rep.styleDiff += sDiff;
    rep.rectDiff += qDiff;
    rep.compared += ra.length;
    rep.perRoute[key] = { nodes: ra.length, styleDiff: sDiff, rectDiff: qDiff };
  }
  return rep;
}

if (argv.includes('--diff')) {
  const [fa, fb] = [argv[argv.indexOf('--diff') + 1], argv[argv.indexOf('--diff') + 2]];
  const a = JSON.parse(fs.readFileSync(fa, 'utf8'));
  const b = JSON.parse(fs.readFileSync(fb, 'utf8'));
  const r = diff(a, b);
  console.log(`对比节点 ${r.compared} 个（${Object.keys(r.perRoute).length} 个路由×视口组合）`);
  console.log(`样式差异 ${r.styleDiff}；布局差异 ${r.rectDiff}`);
  for (const [k, v] of Object.entries(r.perRoute)) if (v.styleDiff || v.rectDiff) console.log(`  ${k}: 节点 ${v.nodes} 样式差 ${v.styleDiff} 布局差 ${v.rectDiff}`);
  for (const s of r.samples) console.log(`  · ${s}`);
  process.exit(r.styleDiff || r.rectDiff ? 1 : 0);
} else {
  const base = argOf('--base', 'http://localhost:8831/index.html');
  const outFile = argOf('--out', '/tmp/style-snapshot.json');
  const snap = await snapshot(base);
  fs.writeFileSync(outFile, JSON.stringify(snap));
  const total = Object.values(snap).reduce((a, v) => a + v.length, 0);
  console.log(`快照写入 ${outFile}：${Object.keys(snap).length} 组合，共 ${total} 个节点`);
}
