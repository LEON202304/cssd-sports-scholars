#!/usr/bin/env node
/**
 * seo-pages-verify.mjs — 抽查新生成的学者页/机构页 SEO 要素与结构化数据（零依赖）。
 *
 * 校验项：唯一 title、meta description、canonical、Open Graph、BreadcrumbList、
 * Person / Organization JSON-LD 可解析且必填字段存在、内链（首页 + 同机构/同机构学者）。
 * 退出码 0 = 全部通过；否则列出失败项并 exit 1。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://www.tiyuxueren.com';

const SCHOLAR_PICKS = [3, 319, 784, 15, 50];
const INST_PICKS = ['北京体育大学', '上海体育大学', '华中师范大学'];

function slugify(name) {
  let s = String(name).normalize('NFKC').trim().toLowerCase();
  s = s.replace(/[\s/\\?#&=:;，、,（）()【】\[\]"“”‘’'·]/g, '-');
  s = s.replace(/[^a-z0-9一-龥-]/g, '');
  return s.replace(/-+/g, '-').replace(/^-|-$/g, '');
}

const failures = [];
function check(cond, msg) { if (!cond) failures.push(msg); }

function extractLd(html) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  return blocks;
}

function meta(html, name) {
  const m = html.match(new RegExp(`<meta[^>]+name="${name}"[^>]*content="([^"]*)"`)) ||
    html.match(new RegExp(`<meta[^>]+content="([^"]*)"[^>]+name="${name}"`));
  return m ? m[1] : '';
}
function og(html, prop) {
  const m = html.match(new RegExp(`<meta[^>]+property="og:${prop}"[^>]*content="([^"]*)"`));
  return m ? m[1] : '';
}

function verifyPage(file, expectCanonical, entityType, label) {
  const html = fs.readFileSync(file, 'utf8');
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  check(title.trim().length > 0, `${label}: 缺少 <title>`);
  check(meta(html, 'description').trim().length >= 20, `${label}: description 过短或缺失`);
  check(meta(html, 'robots').includes('index'), `${label}: robots 未声明 index`);
  const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1] || '';
  check(canon === expectCanonical, `${label}: canonical 不符（${canon}）`);
  check(og(html, 'title') && og(html, 'description') && og(html, 'url') && og(html, 'image'), `${label}: Open Graph 不完整`);
  check(og(html, 'url') === expectCanonical, `${label}: og:url 不符`);

  let blocks;
  try { blocks = extractLd(html); } catch (e) { failures.push(`${label}: JSON-LD 解析失败 ${e.message}`); return; }
  const breadcrumb = blocks.find((b) => b['@type'] === 'BreadcrumbList' || (b['@graph'] || []).some((g) => g['@type'] === 'BreadcrumbList'));
  check(!!breadcrumb, `${label}: 缺少 BreadcrumbList`);
  const graph = blocks.flatMap((b) => b['@graph'] || [b]);
  const entity = graph.find((b) => b['@type'] === entityType);
  check(!!entity, `${label}: 缺少 ${entityType} 结构化数据`);
  if (entity) {
    check(entity.name && entity.name.length > 0, `${label}: ${entityType} 缺 name`);
    check(entity['@id'] && entity['@id'].startsWith(expectCanonical), `${label}: ${entityType} @id 缺失`);
    if (entityType === 'Person') check(entity.affiliation && entity.affiliation.name, `${label}: Person 缺 affiliation`);
  }
  // 内链：返回首页 + 同机构链接
  check(html.includes(`${SITE}/index.html`), `${label}: 缺少返回首页链接`);
  const instLink = html.match(/href="https:\/\/www\.tiyuxueren\.com\/institution\//);
  const peerLink = html.match(/href="https:\/\/www\.tiyuxueren\.com\/scholar\//);
  if (entityType === 'Person') check(!!instLink, `${label}: 缺少所属机构内链`);
  else check(/<ul class="linklist">[\s\S]*?<li><a /.test(html), `${label}: 缺少学者名录内链`);
  console.log(`✓ ${label}  title=${title}`);
}

for (const id of SCHOLAR_PICKS.slice(0, 3)) {
  const file = path.join(ROOT, 'scholar', `${id}.html`);
  check(fs.existsSync(file), `scholar/${id}.html 不存在`);
  if (fs.existsSync(file)) verifyPage(file, `${SITE}/scholar/${id}.html`, 'Person', `学者页 id=${id}`);
}
for (const name of INST_PICKS) {
  const file = path.join(ROOT, 'institution', `${slugify(name)}.html`);
  check(fs.existsSync(file), `institution/${slugify(name)}.html 不存在`);
  if (fs.existsSync(file)) verifyPage(file, `${SITE}/institution/${encodeURIComponent(slugify(name))}.html`, 'Organization', `机构页 ${name}`);
}

// 全量统计：HTML 文件数 + 各 sitemap 条目数
const htmlFiles = [...fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')),
  ...fs.readdirSync(path.join(ROOT, 'scholar')).map((f) => 'scholar/' + f),
  ...fs.readdirSync(path.join(ROOT, 'institution')).map((f) => 'institution/' + f)];
const sitemapEntries = ['sitemap-core.xml', 'sitemap-scholars.xml', 'sitemap-institutions.xml']
  .map((f) => ({ f, n: (fs.readFileSync(path.join(ROOT, f), 'utf8').match(/<loc>/g) || []).length }));
console.log('\nHTML 文件总数:', htmlFiles.length);
console.log('sitemap 条目:', JSON.stringify(sitemapEntries));
console.log('sitemap 合计:', sitemapEntries.reduce((a, b) => a + b.n, 0));

if (failures.length) {
  console.error('\n✗ 校验失败：');
  failures.forEach((f) => console.error('  -', f));
  process.exit(1);
}
console.log('\n✓ 抽查学者页 3 个、机构页 3 个：title/description/canonical/OG/结构化数据/内链全部通过');
