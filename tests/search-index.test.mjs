import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const raw = fs.readFileSync(path.join(ROOT, 'assets/data/search-index.json'), 'utf8');
const d = JSON.parse(raw);

assert.equal(d.v, 2, 'search-index.json must be v2');
assert.ok(Array.isArray(d.orgs) && d.orgs.length > 400, 'orgs dictionary populated');
assert.ok(Array.isArray(d.titles) && d.titles.length > 100, 'titles dictionary populated');
assert.ok(Array.isArray(d.items) && d.items.length > 6500, 'items populated');
assert.ok(!d.orgs.includes(''), 'orgs dictionary must not contain empty string');
assert.ok(!d.titles.includes(''), 'titles dictionary must not contain empty string');

const norm = (s) => (s || '').toLowerCase().replace(/\s+/g, '');
const items = d.items.map((it) => {
  const c = { ...it };
  if (typeof c.o === 'number') {
    assert.ok(c.o >= 0 && c.o < d.orgs.length, `org index out of range: ${c.o}`);
    c.o = d.orgs[c.o];
  }
  if (typeof c.ti === 'number') {
    assert.ok(c.ti >= 0 && c.ti < d.titles.length, `title index out of range: ${c.ti}`);
    c.ti = d.titles[c.ti];
  }
  c._n = norm(c.n);
  c._x = norm([c.o, c.w, c.ti, c.k, (c.a || []).join(' ')].join(' '));
  c._p = c.p ? c.p.split(' ').map((x) => x.split('/')) : null;
  return c;
});

assert.equal(items.filter((x) => typeof x.o === 'number' || typeof x.ti === 'number').length, 0);

// Exact name, alias, and institution checks
const liuyu = items.find((x) => x.t === 's' && x.n === '刘宇' && x.o === '上海体育大学');
assert.ok(liuyu && liuyu.ti === '教授' && liuyu.p === 'liu yu', '刘宇 hydrated cleanly');
const bsu = items.find((x) => x.t === 'i' && x.n === '北京体育大学');
assert.ok(bsu && bsu.c >= 300, '北京体育大学 count valid');
assert.ok(d.aliases && Object.keys(d.aliases).length >= 10, 'aliases populated');

// Verify no SCNU duplicates (6617 / 6649) leaked back
assert.equal(items.some((x) => x.t === 's' && (x.id === 6617 || x.id === 6649)), false, 'no SCNU dups');

console.log(`search-index.test: OK (v${d.v}, items=${items.length}, orgs=${d.orgs.length}, titles=${d.titles.length})`);
