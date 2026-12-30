// 回测：隐藏已有 disc，跑推断，与真实学科对比；同时对未分类学者给出推断预览。
// 用法：node scripts/discipline-backtest.mjs [--out docs/discipline-backtest.md]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { inferDiscipline, explicitDiscipline, RULES_VERSION } from './discipline-infer.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of fs.readdirSync(ROOT).filter(f => /^scholars-chunk-(?!loader).+\.js$/.test(f)))
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
const all = Object.values(ctx.window).flat();

// 按归类规则修正真值（不改线上数据），并输出改标名单
const changes = [];
for (const s of all) {
  const r = explicitDiscipline(s);
  if (r && s.disc !== r.code) { changes.push({ id: s.id, n: s.n, from: s.disc || '', to: r.code, both: r.others.length > 0, r: s.r || '' }); s.disc = r.code; }
}
const csv = v => `"${String(v).replace(/"/g, '""')}"`;
if (changes.length) fs.writeFileSync(path.join(ROOT, 'docs/discipline-relabel.csv'), '\uFEFFid,姓名,原学科,新学科,两类都命中,研究方向\n' +
  changes.map(c => [c.id, c.n, c.from, c.to, c.both ? '是' : '', c.r].map(csv).join(',')).join('\n') + '\n');
const labeled = all.filter(s => s.disc), unlabeled = all.filter(s => !s.disc);
const per = {}, confusion = {};
let ok = 0, okLoose = 0, miss = 0, wrong = 0;
const errors = [];
for (const s of labeled) {
  const r = inferDiscipline({ ...s, disc: undefined });
  const p = (per[s.disc] ||= { n: 0, ok: 0, miss: 0 }); p.n++;
  if (!r.code) { miss++; p.miss++; continue; }
  if (r.code === s.disc) { ok++; okLoose++; p.ok++; continue; }
  if (r.tie && r.others.includes(s.disc)) okLoose++;
  wrong++;
  const k = `${s.disc}→${r.code}`; confusion[k] = (confusion[k] || 0) + 1;
  if (errors.length < 40) errors.push({ id: s.id, n: s.n, truth: s.disc, got: r.code, r: s.r, ev: r.evidence.map(e => e.word).join('、') });
}
const covered = labeled.length - miss;
const pct = x => (100 * x).toFixed(1) + '%';
const prev = unlabeled.map(s => ({ s, r: inferDiscipline(s) }));
const prevHit = prev.filter(x => x.r.code);
const prevDist = {}; prevHit.forEach(x => prevDist[x.r.code] = (prevDist[x.r.code] || 0) + 1);

const L = [];
L.push(`# 学科推断回测报告`, '', `词表版本：${RULES_VERSION}　样本：已标注 ${labeled.length} 位，未分类 ${unlabeled.length} 位`, '');
L.push('## 总体', '', '| 指标 | 数值 |', '|---|---|');
L.push(`| 覆盖率（达到阈值、给出推断） | ${pct(covered / labeled.length)} |`);
L.push(`| 命中准确率（给出推断中主学科正确） | ${pct(ok / covered)} |`);
L.push(`| 宽松准确率（并列时次学科正确也算） | ${pct(okLoose / covered)} |`);
L.push(`| 整体正确率（正确 / 全部已标注） | ${pct(ok / labeled.length)} |`, '');
// pet/law 的真值与规则同源，单列其余学科的准确率
let on = 0, ook = 0;
for (const [c, p] of Object.entries(per)) if (c !== 'pet' && c !== 'law') { on += p.n - p.miss; ook += p.ok; }
L.splice(L.length - 1, 0, `| 其余 10 个学科命中准确率（不含 pet、law） | ${pct(ook / on)} |`);
const moves = {}; changes.forEach(c => { const k = `${c.from || '未分类'}→${c.to}`; moves[k] = (moves[k] || 0) + 1; });
L.push('## 按归类规则改标', '', `共 ${changes.length} 位（名单见 discipline-relabel.csv，尚未写回线上数据）：${Object.entries(moves).map(([k, v]) => `${k} ${v}`).join('，')}。`, '');
L.push('## 分学科', '', '| 学科 | 样本 | 覆盖率 | 命中准确率 |', '|---|---|---|---|');
for (const [c, p] of Object.entries(per).sort((a, b) => b[1].n - a[1].n))
  L.push(`| ${c} | ${p.n} | ${pct((p.n - p.miss) / p.n)} | ${p.n - p.miss ? pct(p.ok / (p.n - p.miss)) : '—'} |`);
L.push('', '## 主要误判方向（真实→推断）', '', '| 方向 | 人数 |', '|---|---|');
Object.entries(confusion).sort((a, b) => b[1] - a[1]).slice(0, 12).forEach(([k, v]) => L.push(`| ${k} | ${v} |`));
L.push('', '## 误判样例（前 40 条）', '', '| id | 姓名 | 真实 | 推断 | 研究方向 | 命中词 |', '|---|---|---|---|---|---|');
errors.forEach(e => L.push(`| ${e.id} | ${e.n} | ${e.truth} | ${e.got} | ${(e.r || '').replace(/\|/g, '/').slice(0, 40)} | ${e.ev} |`));
L.push('', '## 未分类学者推断预览', '', `可推断 ${prevHit.length} / ${unlabeled.length}（${pct(prevHit.length / unlabeled.length)}），分布：${Object.entries(prevDist).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join('，')}。`, '', '推断结果未写回数据，需人工复核后再采用。');
const report = L.join('\n') + '\n';
const oi = process.argv.indexOf('--out');
if (oi > 0) fs.writeFileSync(path.join(ROOT, process.argv[oi + 1]), report);
console.log(report.split('## 误判样例')[0]);
