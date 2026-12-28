#!/usr/bin/env node
/**
 * seo-pages-generator.mjs — 从本地学者分片数据生成 SEO 静态落地页（学者页 + 机构页）与站点地图。
 *
 * 零外部依赖（仅 Node 内置模块）。
 *
 * 数据来源：仓库根目录 scholars-chunk-*.js（window.CSSD_SCHOLAR_CHUNK_* = [...]），
 * 不访问网络、不引入外部数据；页面只写数据里确有的字段，缺失字段一律不输出。
 *
 * 选页规则（可复算、可审计）：
 *
 * 学者 TOP 20（高意图个人页）：
 *   1. 职称 seniority：title 命中「教授/正高级/研究员/一级教授/资深教授/终身教授/国家级教练员/首席」=3；
 *      命中「副教授/副高级/副研究员」=1；其余=0。
 *   2. 职务 roleWeight：role ∈ {dean, vdean, former, vp, lead} =3；其余=0。
 *   3. 人才头衔 realHats：hats 中命中白名单关键词且不命中黑名单（剔除官网名录导入、导师库、
 *      分会委员/常务委员、博/硕导标签等来源标记），去重后每个 +2。
 *   4. 基金项目：fundedProjects 条数，封顶 3 条，每条 +1。
 *   5. 总分 = roleWeight + seniority + 2*realHats.length + min(fp,3)。
 *      平局依次按 realHats 数、基金项目数、id 升序，保证结果确定可复现。
 *
 * 机构 TOP 20：按收录学者数降序（机构名非空），平局按机构名升序。
 *
 * 用法：
 *   node scripts/seo-pages-generator.mjs            # 生成页面 + sitemap
 *   node scripts/seo-pages-generator.mjs --report   # 额外输出选择清单 JSON 到 stdout
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://tiyuxueren.com';
const _now = new Date();
const GENERATED_AT = `${_now.getFullYear()}-${String(_now.getMonth() + 1).padStart(2, '0')}-${String(_now.getDate()).padStart(2, '0')}`; // lastmod 依据：脚本本地生成时间

// ---------- 1. 读取并解析学者分片 ----------
const chunkFiles = fs
  .readdirSync(ROOT)
  .filter((f) => /^scholars-chunk-.+\.js$/.test(f) && f !== 'scholars-chunk-loader.js');

const records = [];
for (const f of chunkFiles) {
  const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const lb = t.indexOf('[');
  const rb = t.lastIndexOf(']');
  if (lb < 0 || rb < 0) continue;
  records.push(...JSON.parse(t.slice(lb, rb + 1)));
}
// 按 id 去重（基线实测 0 重复）
const byId = new Map();
for (const r of records) {
  if (r && r.id != null) byId.set(r.id, r);
}

// 复刻站点 enhanced-scholars.js 在运行时注入的 2026 教育部人文社科学者（MOE_RAW），
// 保证离线生成结果与浏览器 window.S 口径一致；字段映射与站点 tryEnrichDatasets() 相同。
function loadMoeInjected() {
  const file = path.join(ROOT, 'enhanced-scholars.js');
  if (!fs.existsSync(file)) return [];
  const t = fs.readFileSync(file, 'utf8');
  const marker = 'var MOE_RAW = ';
  const mi = t.indexOf(marker);
  if (mi < 0) return [];
  const lb = t.indexOf('[', mi);
  const rb = t.indexOf('];', lb);
  const raw = JSON.parse(t.slice(lb, rb + 1));
  const DISC_NAMES = ['体育人文社会学', '运动人体科学', '体育教育训练学', '民族传统体育学'];
  const DISC_CODES = ['soc', 'hum-sci', 'pe', 'trad'];
  const out = [];
  let maxId = Math.max(0, ...[...byId.values()].map((r) => Number(r.id) || 0));
  const existing = new Set([...byId.values()].map((r) => `${(r.n || '').trim()}_${(r.institution || r.s || '').trim()}`));
  for (const x of raw) {
    const [code, isYouth, title, name, unit, discIdx, prov] = x;
    if (existing.has(`${name}_${unit}`)) continue; // 与站点一致：已在册学者只补项目，不新建记录
    const pType = isYouth ? '青年基金项目' : '规划基金项目';
    const dL = DISC_NAMES[discIdx];
    const dC = DISC_CODES[discIdx];
    maxId += 1;
    out.push({
      id: maxId, n: name, e: name, institution: unit, s: unit, dept: '体育学院',
      title: isYouth ? '青年学者' : '教授/副教授',
      disc: dC, dL, hats: ['2026教育部社科'], hon: ['2026教育部人文社科立项'],
      r: title, i: name ? name[0] : '学', c: '#2563eb', projectCount: 1,
      fundedProjects: [{ code: '2026-教育部序号' + code, category: '教育部人文社科' + pType, title, unit, year: 2026 }],
    });
  }
  return out;
}
for (const r of loadMoeInjected()) byId.set(r.id, r);
const all = [...byId.values()];

// ---------- 2. 选页规则（评分与白/黑名单） ----------
const HAT_WHITELIST = /长江学者|万人计划|百千万|珠江学者|泰山学者|昆仑学者|黄河学者|青年长江|国务院特殊津贴|政府特殊津贴|新世纪优秀人才|杰出青年|杰青|国家重点研发|教学名师|优秀教师|冠军|运动健将|科技进步|领军人才|拔尖|启明星|曙光学者|浦江|东方学者|东方英才|特聘教授|国家级人才|高被引|国际级裁判|五一劳动奖章|劳动模范|高层次人才|双带头人|黄大年|首席专家|首席科学家|有突出贡献|优青|优秀青年|学术和技术带头人|青年拔尖|国家社科基金重大|国家自然科学基金/;
const HAT_BLACK = /官网|名录|导入|导师库|分会委员|分会资深|常务委员|副主任委员|候任主任委员|专任教师|博士生导师|硕士生导师|青年英才|杰出人才|教师名录|学院官网/;

const realHats = (r) => [...new Set((r.hats || []).filter((h) => HAT_WHITELIST.test(h) && !HAT_BLACK.test(h)))];
const seniority = (t) =>
  /教授|正高级|研究员|一级教授|资深教授|终身教授|国家级教练员|首席/.test(t || '') ? 3
  : /副教授|副高级|副研究员/.test(t || '') ? 1
  : 0;
const roleWeight = (r) => ['dean', 'vdean', 'former', 'vp', 'lead'].includes(r.role) ? 3 : 0;
const fpCount = (r) => Math.min(Array.isArray(r.fundedProjects) ? r.fundedProjects.length : 0, 3);
const score = (r) => roleWeight(r) + seniority(r.title) + 2 * realHats(r).length + fpCount(r);

const scored = all
  .filter((r) => r.n)
  .map((r) => ({ ...r, rh: realHats(r), sc: score(r) }))
  .sort((a, b) =>
    b.sc - a.sc ||
    b.rh.length - a.rh.length ||
    (b.fundedProjects || []).length - (a.fundedProjects || []).length ||
    a.id - b.id
  );

const TOP_N = 20;
const topScholars = scored.slice(0, TOP_N);
const scholarIds = new Set(topScholars.map((r) => r.id));

// 机构分组（机构名非空）
const instMap = new Map();
for (const r of all) {
  if (!r.institution) continue;
  if (!instMap.has(r.institution)) instMap.set(r.institution, []);
  instMap.get(r.institution).push(r);
}
const topInsts = [...instMap.entries()]
  .map(([name, list]) => ({ name, list: list.sort((a, b) => score(b) - score(a)) }))
  .sort((a, b) => b.list.length - a.list.length || a.name.localeCompare(b.name, 'zh-CN'))
  .slice(0, TOP_N);

// ---------- 3. slug 与链接 ----------
function slugify(name) {
  let s = String(name).normalize('NFKC').trim().toLowerCase();
  s = s.replace(/[\s/\\?#&=:;，、,（）()【】\[\]"“”‘’'·]/g, '-');
  s = s.replace(/[^a-z0-9一-龥-]/g, '');
  s = s.replace(/-+/g, '-').replace(/^-|-$/g, '');
  return s;
}
const slugMap = new Map();
const slugSeen = new Map();
for (const { name } of topInsts) {
  let slug = slugify(name);
  const n = slugSeen.get(slug) || 0;
  slugSeen.set(slug, n + 1);
  if (n > 0) slug = `${slug}-${n + 1}`;
  slugMap.set(name, slug);
}
const instSlug = (name) => slugMap.get(name);
const scholarUrl = (id) => `${SITE}/scholar/${id}.html`;
const instUrl = (name) => `${SITE}/institution/${encodeURIComponent(instSlug(name))}.html`;
const isHttp = (u) => typeof u === 'string' && /^https?:\/\//.test(u);

// ---------- 4. 渲染工具 ----------
const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const pick = (...vals) => vals.map((v) => (v == null ? '' : String(v).trim())).find((v) => v);
const joinNonEmpty = (...vals) => vals.flat().filter((v) => v && String(v).trim()).map(String);

function trimText(s, n = 160) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
}

// 自包含样式：与主站设计令牌同源（brand-900 #0A2A43 / brand-700 #14476E / gold #C8A24B），
// 不引用任何外部 CSS、字体或图片，避免新增网络请求；只做展示层。
const CSS = `
:root{
--navy:#0A2A43;--navy-700:#14476E;--blue:#2C6E9E;--gold:#C8A24B;--gold-soft:#E4C88A;
--ink:#1A2332;--gray:#5B6575;--line:#E6EAF0;--hairline:#F0F3F7;--bg:#F5F7FA;--panel:#FFFFFF;
}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.75 "Noto Sans SC","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,-apple-system,sans-serif;overflow-wrap:break-word}
a{color:var(--navy-700)}
a:focus-visible{outline:2px solid var(--gold);outline-offset:2px;border-radius:3px}
.wrap{width:100%;max-width:1000px;margin:0 auto;padding:0 24px}
header.site{background:linear-gradient(135deg,#0A2A43 0%,#14476E 74%,#1B5673 100%);color:#fff;border-bottom:2px solid var(--gold);padding:16px 0}
header.site .wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 20px;min-height:46px}
.brand{display:inline-flex;flex-direction:column;color:#fff;text-decoration:none;font-size:19px;font-weight:700;line-height:1.3;letter-spacing:.02em}
.brand small{margin-top:2px;font-size:10px;font-weight:500;letter-spacing:.16em;color:var(--gold-soft)}
nav.crumb{font-size:13px;line-height:1.6;color:rgba(255,255,255,.82);min-width:0}
nav.crumb a{color:rgba(255,255,255,.92);text-decoration:none}
nav.crumb a:hover{color:#fff;text-decoration:underline}
main.wrap{padding-top:30px;padding-bottom:10px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:34px 40px 32px;box-shadow:0 6px 22px rgba(10,42,67,.07)}
h1{margin:0 0 10px;font-size:30px;line-height:1.38;letter-spacing:.01em;color:var(--navy)}
h1 .meta{font-weight:400}
.sub{margin:0 0 18px;color:var(--gray);font-size:14px}
.tag{display:inline-block;margin:4px 8px 4px 0;padding:4px 12px;border-radius:999px;background:rgba(44,110,158,.08);border:1px solid rgba(44,110,158,.18);color:var(--navy-700);font-size:12.5px;line-height:1.5}
dl.facts{display:grid;grid-template-columns:132px minmax(0,1fr);gap:0 20px;margin:24px 0 4px;font-size:14.5px}
dl.facts dt{padding:10px 0;color:var(--gray);border-top:1px solid var(--hairline)}
dl.facts dd{min-width:0;margin:0;padding:10px 0;border-top:1px solid var(--hairline);overflow-wrap:anywhere}
dl.facts dd a{color:var(--navy-700);text-decoration:none;border-bottom:1px solid rgba(44,110,158,.38)}
dl.facts dd a:hover{border-bottom-color:var(--navy-700)}
.section{margin-top:28px}
.section h2{display:flex;align-items:center;gap:10px;margin:0 0 14px;font-size:17px;color:var(--navy);letter-spacing:.01em}
.section h2::before{content:"";flex:none;width:4px;height:16px;border-radius:2px;background:var(--gold)}
ul.linklist{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin:0;padding:0;list-style:none}
ul.linklist li{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;min-width:0;padding:12px 14px;background:#F8FAFC;border:1px solid var(--line);border-radius:10px}
ul.linklist a{font-weight:600;color:var(--navy-700);text-decoration:none;overflow-wrap:anywhere}
ul.linklist a:hover{color:var(--blue);text-decoration:underline}
ul.linklist .meta{font-size:12px;line-height:1.6;color:var(--gray)}
.back{display:block;margin-top:28px;padding-top:18px;border-top:1px solid var(--hairline);font-size:13.5px;color:var(--navy-700);text-decoration:none}
.back:hover{text-decoration:underline}
footer{margin-top:34px;padding:22px 0 0;border-top:1px solid var(--line);font-size:12px;line-height:1.7;color:var(--gray);text-align:center}
@media(max-width:640px){
.wrap{padding:0 16px}
header.site{padding:14px 0}
header.site .wrap{flex-direction:column;align-items:flex-start;gap:8px}
.brand{font-size:18px}
nav.crumb{font-size:12.5px}
main.wrap{padding-top:20px}
.card{padding:22px 18px 20px;border-radius:14px}
h1{font-size:23px;line-height:1.4}
.sub{margin-bottom:14px;font-size:13.5px}
dl.facts{grid-template-columns:minmax(0,1fr);gap:0;margin-top:18px;font-size:14px}
dl.facts dt{padding:12px 0 2px;font-size:12.5px;border-top:1px solid var(--hairline)}
dl.facts dt:first-of-type{border-top:0;padding-top:4px}
dl.facts dd{padding:0 0 12px;border-top:0}
ul.linklist{grid-template-columns:minmax(0,1fr)}
.back{margin-top:22px}
footer{margin-top:26px}
}
`;

function head({ title, description, canonical, ogType, ogTitle, breadcrumb }) {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="#0a1b31">
<link rel="icon" href="${SITE}/favicon.ico">
<meta property="og:type" content="${esc(ogType)}">
<meta property="og:site_name" content="体育学人 · 中国体育学术资源数据库">
<meta property="og:title" content="${esc(ogTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${SITE}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="zh_CN">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(ogTitle)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}/og-image.png">
<style>${CSS}</style>
</head>`;
}

function breadcrumb(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      ...(it.url ? { item: it.url } : {}),
    })),
  };
}

function foot() {
  return `
<footer>体育学人 · 中国体育学术资源数据库｜本页信息来自学者库公开收录记录</footer>
</body>
</html>`;
}

// ---------- 5. 学者页 ----------
function renderScholar(r) {
  const hats = r.rh;
  const knowsAbout = [...new Set(joinNonEmpty(r.r, r.dL, Array.isArray(r.tags) ? r.tags : []))];
  const url = isHttp(r.url) ? r.url : '';
  const instName = r.institution || '';
  const dept = pick(r.dept);
  const title = pick(r.title);
  const desc = trimText(
    joinNonEmpty(`${r.n}${instName ? '，' + instName : ''}`, title ? `，${title}` : '', r.r ? `，研究方向：${r.r}` : '')
      .join('') + '。收录于体育学人学者库，含人才头衔、荣誉与基金项目记录。'
  );
  const canonical = scholarUrl(r.id);

  const peers = (instMap.get(instName) || []).filter((p) => p.id !== r.id).slice(0, 6);
  const peerLinks = peers.map((p) => {
    const target = scholarIds.has(p.id) ? scholarUrl(p.id) : `${SITE}/index.html`;
    const meta = joinNonEmpty(p.title, p.institution).join(' · ');
    return `<li><a href="${target}">${esc(p.n)}</a> <span class="meta">${esc(meta)}</span></li>`;
  }).join('\n');

  const personLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${canonical}#person`,
    name: r.n,
  };
  if (r.e) personLd.alternateName = r.e;
  if (instName) {
    personLd.affiliation = { '@type': 'Organization', name: instName };
  }
  if (title) personLd.jobTitle = title;
  if (knowsAbout.length) personLd.knowsAbout = knowsAbout;
  if (url) personLd.url = url;

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumb([
        { name: '首页', url: `${SITE}/index.html` },
        { name: '学者库', url: `${SITE}/index.html` },
        { name: r.n },
      ]),
      personLd,
    ],
  };

  return `${head({
    title: `${r.n}｜${title || '学者'}${instName ? '·' + instName : ''} - 体育学人`,
    description: desc,
    canonical,
    ogType: 'profile',
    ogTitle: `${r.n}｜${instName || '体育学人学者库'}`,
    breadcrumb: breadcrumb([
      { name: '首页', url: `${SITE}/index.html` },
      { name: '学者库', url: `${SITE}/index.html` },
      { name: r.n },
    ]),
  })}
<body class="ed-page ed-profile">
<header class="site"><div class="wrap">
  <a class="brand" href="${SITE}/index.html">体育学人<small>SPORTS SCHOLARS DATABASE</small></a>
  <nav class="crumb"><a href="${SITE}/index.html">首页</a> / <a href="${SITE}/index.html">学者库</a> / ${esc(r.n)}</nav>
</div></header>
<main class="wrap">
  <article class="card">
    <h1>${esc(r.n)}${r.e ? ` <span class="meta" style="color:var(--gray);font-size:14px">${esc(r.e)}</span>` : ''}</h1>
    <p class="sub">${joinNonEmpty(instName, dept, title).join(' · ')}</p>
    ${hats.length ? `<div>${hats.map((h) => `<span class="tag">${esc(h)}</span>`).join('')}</div>` : ''}
    <dl class="facts">
      ${instName ? `<dt>所属机构</dt><dd>${instSlug(instName) ? `<a href="${instUrl(instName)}" style="color:var(--blue)">${esc(instName)}</a>` : esc(instName)}</dd>` : ''}
      ${dept ? `<dt>院系</dt><dd>${esc(dept)}</dd>` : ''}
      ${title ? `<dt>职称职务</dt><dd>${esc(title)}</dd>` : ''}
      ${r.dL ? `<dt>学科方向</dt><dd>${esc(r.dL)}</dd>` : ''}
      ${r.r ? `<dt>研究领域</dt><dd>${esc(r.r)}</dd>` : ''}
      ${url ? `<dt>个人主页</dt><dd><a href="${esc(url)}" rel="noopener nofollow">${esc(url)}</a></dd>` : ''}
    </dl>
    ${Array.isArray(r.hon) && r.hon.length ? `<div class="section"><h2>荣誉与成果记录</h2><div>${r.hon.filter(Boolean).map((h) => `<span class="tag">${esc(h)}</span>`).join('')}</div></div>` : ''}
    ${peers.length ? `<section class="section"><h2>同机构其他学者</h2><ul class="linklist">${peerLinks}</ul></section>` : ''}
    <a class="back" href="${SITE}/index.html">← 返回学者库首页</a>
  </article>
</main>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${foot()}
`;
}

// ---------- 6. 机构页 ----------
function renderInst(inst) {
  const { name, list } = inst;
  const slug = instSlug(name);
  const canonical = `${SITE}/institution/${encodeURIComponent(slug)}.html`;
  const scholars = list.slice(0, 8);
  const dlSet = [...new Set(list.map((s) => s.dL).filter(Boolean))].slice(0, 8);
  const desc = trimText(
    `${name}：体育学人收录的高校/科研机构学者名录，共 ${list.length} 位学者${dlSet.length ? '，覆盖' + dlSet.slice(0, 4).join('、') : ''}。`
  );
  const orgLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${canonical}#org`,
    name,
  };
  const iu = isHttp(list[0]?.iu) ? list[0].iu : '';
  if (iu) orgLd.url = iu;
  if (dlSet.length) orgLd.knowsAbout = dlSet;

  const scholarLinks = scholars.map((s) => {
    const target = scholarIds.has(s.id) ? scholarUrl(s.id) : `${SITE}/index.html`;
    const meta = joinNonEmpty(s.title, s.dL).join(' · ');
    return `<li><a href="${target}">${esc(s.n)}</a> <span class="meta">${esc(meta)}</span></li>`;
  }).join('\n');

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumb([
        { name: '首页', url: `${SITE}/index.html` },
        { name: '机构库', url: `${SITE}/index.html` },
        { name },
      ]),
      orgLd,
    ],
  };

  return `${head({
    title: `${name}学者名录（${list.length}人） - 体育学人`,
    description: desc,
    canonical,
    ogType: 'website',
    ogTitle: `${name}学者名录 - 体育学人`,
    breadcrumb: breadcrumb([
      { name: '首页', url: `${SITE}/index.html` },
      { name: '机构库', url: `${SITE}/index.html` },
      { name },
    ]),
  })}
<body class="ed-page ed-profile">
<header class="site"><div class="wrap">
  <a class="brand" href="${SITE}/index.html">体育学人<small>SPORTS SCHOLARS DATABASE</small></a>
  <nav class="crumb"><a href="${SITE}/index.html">首页</a> / <a href="${SITE}/index.html">机构库</a> / ${esc(name)}</nav>
</div></header>
<main class="wrap">
  <article class="card">
    <h1>${esc(name)}</h1>
    <p class="sub">体育学人收录学者 ${list.length} 位${dlSet.length ? '；学科方向：' + esc(dlSet.slice(0, 4).join('、')) : ''}</p>
    <section class="section"><h2>收录学者（按头衔与成果排序）</h2><ul class="linklist">${scholarLinks}</ul></section>
    <a class="back" href="${SITE}/index.html">← 返回学者库首页</a>
  </article>
</main>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
${foot()}
`;
}

// ---------- 7. 写文件 ----------
const scholarDir = path.join(ROOT, 'scholar');
const instDir = path.join(ROOT, 'institution');
fs.rmSync(scholarDir, { recursive: true, force: true });
fs.rmSync(instDir, { recursive: true, force: true });
fs.mkdirSync(scholarDir, { recursive: true });
fs.mkdirSync(instDir, { recursive: true });

for (const r of topScholars) {
  fs.writeFileSync(path.join(scholarDir, `${r.id}.html`), renderScholar(r));
}
for (const inst of topInsts) {
  fs.writeFileSync(path.join(instDir, `${instSlug(inst.name)}.html`), renderInst(inst));
}

// ---------- 8. sitemap ----------
// 核心页（保留基线 sitemap 既有条目与 lastmod，不改动历史日期）
const coreUrls = [
  { loc: `${SITE}/`, lastmod: '2026-10-05', changefreq: 'weekly', priority: '1.0' },
  { loc: `${SITE}/thinktanks.html`, lastmod: '2026-10-27', changefreq: 'weekly', priority: '0.8' },
];
const scholarUrls = topScholars.map((r) => ({ loc: scholarUrl(r.id), lastmod: GENERATED_AT, changefreq: 'monthly', priority: '0.6' }));
const instUrls = topInsts.map((inst) => ({ loc: instUrl(inst.name), lastmod: GENERATED_AT, changefreq: 'monthly', priority: '0.6' }));

function urlset(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`).join('\n') + '\n</urlset>\n';
}

fs.writeFileSync(path.join(ROOT, 'sitemap-core.xml'), urlset(coreUrls));
fs.writeFileSync(path.join(ROOT, 'sitemap-scholars.xml'), urlset(scholarUrls));
fs.writeFileSync(path.join(ROOT, 'sitemap-institutions.xml'), urlset(instUrls));

const subSitemaps = ['sitemap-core.xml', 'sitemap-scholars.xml', 'sitemap-institutions.xml'].map((f) => ({
  loc: `${SITE}/${f}`,
  lastmod: GENERATED_AT,
}));
const indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  subSitemaps.map((s) => `  <sitemap>\n    <loc>${s.loc}</loc>\n    <lastmod>${s.lastmod}</lastmod>\n  </sitemap>`).join('\n') + '\n</sitemapindex>\n';
fs.writeFileSync(path.join(ROOT, 'sitemap-index.xml'), indexXml);
// 向后兼容：旧 sitemap.xml 路径同样输出 index 内容
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), indexXml);

// ---------- 9. 清单（供验收与报告） ----------
const manifest = {
  generatedAt: GENERATED_AT,
  totalRecords: all.length,
  totalInstitutions: [...instMap.keys()].length,
  scholars: topScholars.map((r) => ({ id: r.id, name: r.n, institution: r.institution, title: r.title, role: r.role, score: r.sc, hats: r.rh, fp: (r.fundedProjects || []).length })),
  institutions: topInsts.map((inst) => ({ name: inst.name, slug: instSlug(inst.name), count: inst.list.length })),
};
if (process.argv.includes('--report')) {
  console.log(JSON.stringify(manifest, null, 2));
}
console.error(`✓ 生成学者页 ${topScholars.length} 个，机构页 ${topInsts.length} 个；sitemap 3 个子表 + 1 个索引（${GENERATED_AT}）`);
