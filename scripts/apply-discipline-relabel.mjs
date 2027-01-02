// 把归类规则（体育教育训练学、体育法独立成类）写回学者索引与分片。可重复运行。
// 用法：node scripts/apply-discipline-relabel.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { explicitDiscipline } from './discipline-infer.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = f => path.join(ROOT, f);
const LABEL = { pet: '体育教育训练学', law: '体育法' };
const MAX = 420 * 1024;
const read = f => { const t = fs.readFileSync(at(f), 'utf8'); const i = t.indexOf('='); return { head: t.slice(0, i + 1), list: JSON.parse(t.slice(i + 1).trim().replace(/;$/, '')), tail: /;\n$/.test(t) ? ';\n' : ';' }; };
const write = (f, head, list, tail = ';') => fs.writeFileSync(at(f), head + JSON.stringify(list) + tail);

const manifest = JSON.parse(fs.readFileSync(at('scholars-manifest.json'), 'utf8'));
const moved = { pet: [], law: [] }, target = new Map(), dirty = new Set();
for (const [key, c] of Object.entries(manifest.chunks)) {
  if (c.parent === 'pet' || c.parent === 'law') continue;
  const { head, list, tail } = read(c.file);
  const keep = [];
  for (const s of list) {
    const r = explicitDiscipline(s);
    if (!r) { keep.push(s); continue; }
    target.set(s.id, r.code);
    moved[r.code].push({ ...s, disc: r.code, dL: LABEL[r.code] });
  }
  if (keep.length !== list.length) { write(c.file, head, keep, tail); dirty.add(key); }
}

for (const [code, list] of Object.entries(moved)) {
  if (!list.length) continue;
  if (Object.values(manifest.chunks).some(c => c.parent === code)) throw new Error(`${code} 分片已存在，但其他分片里仍有待迁移记录，请人工处理`);
  const parts = [[]]; let size = 0;
  for (const s of list) {
    const n = Buffer.byteLength(JSON.stringify(s)) + 1;
    if (size + n > MAX && parts.at(-1).length) { parts.push([]); size = 0; }
    parts.at(-1).push(s); size += n;
  }
  parts.forEach((p, i) => {
    const key = parts.length > 1 ? `${code}-${i + 1}` : code;
    manifest.chunks[key] = { file: `scholars-chunk-${key}.js`, parent: code };
    write(`scholars-chunk-${key}.js`, `window.CSSD_SCHOLAR_CHUNK_${key.toUpperCase().replace('-', '_')}=`, p);
    dirty.add(key);
  });
}

for (const key of dirty) {
  const c = manifest.chunks[key], buf = fs.readFileSync(at(c.file));
  manifest.chunks[key] = { file: c.file, count: read(c.file).list.length, size: buf.length, hash: crypto.createHash('sha256').update(buf).digest('hex').slice(0, 8), parent: c.parent };
}
fs.writeFileSync(at('scholars-manifest.json'), JSON.stringify(manifest, null, 2));

const idx = read('scholars-index.js');
for (const s of idx.list) if (target.has(s.id)) s.disc = target.get(s.id);
write('scholars-index.js', idx.head, idx.list, idx.tail);

const byDisc = {};
for (const s of idx.list) { const k = s.disc || 'other'; byDisc[k] = (byDisc[k] || 0) + 1; }
fs.writeFileSync(at('scholars-meta.json'), JSON.stringify({ total: idx.list.length, byDisc }).replace(/":/g, '": ').replace(/,"/g, ', "'));
console.log({ pet: moved.pet.length, law: moved.law.length, dirty: [...dirty], byDisc });
