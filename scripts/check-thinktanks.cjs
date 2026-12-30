/* Dependency-free checks for the homepage directory and its maintained sources. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const root = process.env.CSSD_CHECK_ROOT || path.resolve(__dirname, '..');
const homepage = fs.readFileSync(path.join(root, 'db.html'), 'utf8');
const html = fs.readFileSync(path.join(root, 'thinktanks.html'), 'utf8');
assert(!/src="home-thinktanks\./.test(homepage), 'Full directory is loaded on its dedicated page');
const dbScripts = [...homepage.matchAll(/src="([^":?]+\.js)(?:\?[^"]*)?"/g)].map(m => fs.readFileSync(path.join(root, m[1]), 'utf8')).join('\n');
assert(/COMMON=\[[^\]]*'thinktanks'/.test(homepage + dbScripts), 'Mobile common navigation contains thinktanks');
assert(html.includes('id="thinkTankMount"') && html.includes('<main'), 'Dedicated page has a main mount point');
assert(html.includes('aria-current="page">体育智库</a>'), 'Dedicated page marks its navigation item');
const asset = html.match(/src="(home-thinktanks\.([a-f0-9]{8})\.js)"/);
const style = html.match(/href="(home-thinktanks\.([a-f0-9]{8})\.css)"/);
assert(asset && style, 'Directory assets must be referenced by the homepage');
for (const match of [asset, style]) {
  const bytes = fs.readFileSync(path.join(root, match[1]));
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 8), match[2], 'Asset hash must match its content');
}
const source = fs.readFileSync(path.join(root, asset[1]), 'utf8');
const data = JSON.parse(fs.readFileSync(path.join(root, 'docs/sports-thinktanks.json'), 'utf8'));
assert.equal(data.units.length, 83);
assert.equal(data.units.filter(u => u.highEnd).length, 17);
assert.equal(new Set(data.units.map(u => u.name + '|' + u.school)).size, 83);
for (const u of data.units) {
  for (const field of ['name', 'school', 'region', 'category', 'url', 'source', 'evidence']) assert(u[field], field);
  assert.equal(new URL(u.url).protocol, 'https:');
  assert.equal(new URL(u.source).protocol, 'https:');
}
function control(mode) {
  return {value: '', dataset: {mode}, hidden: false, innerHTML: '', textContent: '', events: {}, attrs: {},
    addEventListener(name, fn) { this.events[name] = fn; },
    setAttribute(name, value) { this.attrs[name] = value; }, focus() { this.focused = true; }};
}
let mounted, insertions = 0;
const controls = Object.fromEntries(['ttQuery', 'ttCategory', 'ttRows', 'ttResults', 'ttShowAll', 'ttReset'].map(id => [id, control()]));
const modes = ['all', 'high', 'other'].map(control);
const parent = {appendChild(section) { mounted = section; insertions++; }};
const document = {readyState: 'complete', getElementById(id) { return id === 'thinkTankMount' ? parent : id === 'homeThinkTanks' ? mounted : null; },
  querySelector() { return {parentNode: parent}; },
  createElement() { return {setAttribute() {}, querySelector(sel) { return controls[sel.slice(1)]; }, querySelectorAll() { return modes; }}; }};
const context = {document, URL, window: {}};
const instrumented = source.replace('  function start(){', '  window.directoryTest={units:units,matches:matches};\n  function start(){');
vm.runInNewContext(instrumented, context);
assert.deepEqual(JSON.parse(JSON.stringify(context.window.directoryTest.units)), data.units, 'Rendered and source data must match');
const rowCount = () => (controls.ttRows.innerHTML.match(/<tr>/g) || []).length;
assert.equal(rowCount(), 12);
controls.ttShowAll.events.click();
assert.equal(rowCount(), 83);
assert.equal((controls.ttRows.innerHTML.match(/class="tt-star"/g) || []).length, 17);
assert.equal((controls.ttRows.innerHTML.match(/target="_blank" rel="noopener noreferrer"/g) || []).length, 166 + data.units.filter(u => u.profile).length);
assert.equal(controls.ttShowAll.hidden, true);
modes[1].events.click();
assert(controls.ttResults.textContent.includes('匹配 17 条'));
controls.ttShowAll.events.click();
assert.equal(rowCount(), 17);
modes[2].events.click();
assert(controls.ttResults.textContent.includes('匹配 66 条'));
assert(!controls.ttRows.innerHTML.includes('class="tt-star"'));
controls.ttQuery.value = '湖北 体育产业';
controls.ttQuery.events.input();
assert.equal(rowCount(), 1);
assert(controls.ttRows.innerHTML.includes('湖北体育产业研究中心'));
controls.ttQuery.value = '不存在的智库xyz';
controls.ttQuery.events.input();
assert(controls.ttRows.innerHTML.includes('没有匹配'));
assert.equal(controls.ttShowAll.hidden, true);
controls.ttReset.events.click();
assert.equal(controls.ttQuery.value, '');
assert(controls.ttResults.textContent.includes('匹配 83 条'));
assert.equal(controls.ttQuery.focused, true);
controls.ttCategory.value = '智库联盟';
controls.ttCategory.events.change();
assert.equal(rowCount(), 1);
assert(controls.ttRows.innerHTML.includes('体育旅游高端智库联盟'));
assert(!controls.ttRows.innerHTML.includes('class="tt-star"'));
controls.ttCategory.value = '研究基地';
controls.ttCategory.events.change();
assert(controls.ttResults.textContent.includes('匹配 29 条'));
controls.ttCategory.value = '研究中心';
controls.ttCategory.events.change();
assert(controls.ttResults.textContent.includes('匹配 27 条'));
assert.equal(data.units.filter(u => u.listingSource).length, 22);
assert(data.units.filter(u => u.listingSource).every(u => !u.highEnd));
vm.runInNewContext(source, context);
assert.equal(insertions, 1);
const portalAsset = homepage.match(/src="(portal\.[a-f0-9]{8}\.js)"/);
assert(portalAsset);
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root, portalAsset[1]))).digest('hex').slice(0, 8), portalAsset[1].split('.')[1]);
const portalSource = fs.readFileSync(path.join(root, portalAsset[1]), 'utf8');
assert.equal((portalSource.match(/\['thinktanks','体育智库'\]/g) || []).length, 2, 'Desktop and command routes registered');
const handler = portalSource.slice(portalSource.indexOf('window.spNavigate=function(route){'), portalSource.indexOf('  if(typeof go===\'function\')go(route);', portalSource.indexOf('window.spNavigate=function(route){')));
const assigned = [];
const navContext = {URL, window: {location: {href:'https://example.com/cssd-sports-scholars/index.html', assign(url) {assigned.push(url);}}}};
vm.runInNewContext(handler + '};', navContext);
navContext.window.spNavigate('thinktanks');
assert.equal(assigned[0], 'https://example.com/cssd-sports-scholars/thinktanks.html');
navContext.window.location.href = 'https://tiyuxueren.com/#confcal';
navContext.window.spNavigate('thinktanks');
assert.equal(assigned[1], 'https://tiyuxueren.com/thinktanks.html');
assert(source.includes('体政字〔2026〕261号') && source.includes('非全国全量清单'));
assert(data.units.every(u => !u.profile || /^https?:/.test(u.profileSource)), 'Every profile needs a source');
const advice = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/thinktank-advice.json'), 'utf8')).items;
const scholars = new Map(JSON.parse(fs.readFileSync(path.join(root, 'assets/data/search-index.json'), 'utf8')).items.filter(x => x.t === 's').map(x => [x.id, x.n]));
assert(advice.length > 0 && new Set(advice.map(r => r.id)).size === advice.length);
for (const r of advice) {
  for (const field of ['name', 'role', 'topic', 'category', 'kind', 'advice', 'title', 'media', 'date', 'url']) assert(r[field], `advice ${r.id}: ${field}`);
  assert(/^https?:$/.test(new URL(r.url).protocol), `advice ${r.id}: url`);
  assert(/^20\d\d(-\d\d(-\d\d)?)?$/.test(r.date), `advice ${r.id}: date`);
  if (r.scholar) assert.equal(scholars.get(r.scholar), r.name, `advice ${r.id}: scholar link`);
}
assert(/data-src="assets\/data\/thinktank-advice\.json\?v=/.test(html) && html.includes('assets/js/thinktank-advice.js?v='), 'Advice assets are versioned');
console.log('PASS: ' + advice.length + ' advice items, 83 records, 17 stars, desktop/mobile entries, standalone URL navigation, asset hashes, source parity, search, filters, show-all, empty state, reset, external links, idempotent mount.');


