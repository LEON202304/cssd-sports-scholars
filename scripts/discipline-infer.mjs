// 学科推断打分函数：只在构建/入库时使用，不进入前端。
// 用法：import { inferDiscipline } from './discipline-infer.mjs'
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONF = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/discipline-rules.json'), 'utf8'));
export const RULES_VERSION = CONF.version;

// 字段权重：研究方向最可信，单位/学院名最弱
export const FIELD_WEIGHT = { r: 2, tags: 2, ach: 1, hon: 1, hats: 1, dept: 0.5 };
const SCORE = { strong: 3, weak: 1, deny: -3 };
export const THRESHOLD = 3;
const TIE_GAP = 2;

export function normalize(s = '') {
  return String(s)
    .replace(/[\uFF01-\uFF5E]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/[\s·、,，;；。.()（）《》"“”'‘’:：\/|-]/g, '')
    .toLowerCase();
}

function compile(rules) {
  const list = [];
  for (const [code, r] of Object.entries(rules))
    for (const level of ['strong', 'weak', 'deny'])
      for (const w of r[level] || []) { const word = normalize(w); if (word) list.push({ word, code, level }); }
  return list.sort((a, b) => b.word.length - a.word.length); // 长词优先
}
const LEXICON = compile(CONF.rules);

// 单字段匹配：命中后遮盖，避免短词重复计分；同一字段同一词只算一次
function matchField(text) {
  let t = normalize(text);
  const hits = [];
  for (const item of LEXICON) {
    if (!t.includes(item.word)) continue;
    hits.push(item);
    t = t.split(item.word).join('\u0000'.repeat(item.word.length));
  }
  return hits;
}

function toText(v) {
  if (v == null) return '';
  if (Array.isArray(v)) return v.map(toText).join('|');
  if (typeof v === 'object') return Object.values(v).map(toText).join('|');
  return String(v);
}

// 批量导入的模板方向，如“户外运动教学、运动训练与户外运动学科建设”，只保留学科名部分
const TEMPLATE_R = /^(?:高校)?(.+?)教学[、,，]运动训练与(.+?)学科建设$/;
export function cleanDirection(r = '') {
  const m = String(r).trim().match(TEMPLATE_R);
  if (!m) return r;
  return m[2] === '体育' ? '' : m[2]; // “体育学科建设”不含学科信息
}
// 来源说明类字段（如“…教师队伍（2026-05-08采集）”“官网导入”）不参与打分
const NOISE = /采集|导入|补录|教师队伍/;

// 明确归类规则：体育教育训练学、体育法独立成类，优先于打分和原有 disc。
// 只看本人方向/单位/标签/学科名；荣誉、学历、学会兼职不触发。
const EXPLICIT = { law: /体育法(?!国)|体育仲裁/, pet: /体育教育训练/ };
export function explicitDiscipline(s, fields = ['r', 'dept', 'tags', 'dL']) {
  const text = fields.map(f => toText(s[f])).join('|');
  const hit = Object.keys(EXPLICIT).filter(c => EXPLICIT[c].test(text));
  return hit.length ? { code: hit[0], others: hit.slice(1), src: 'rule' } : null;
}

export function inferDiscipline(s) {
  // 推断时不看 dL（它就是现有标注）
  const rule = explicitDiscipline(s, ['r', 'dept', 'tags']);
  if (rule) return { ...rule, tie: false, confidence: 1, scores: {}, evidence: [{ word: rule.code === 'law' ? '体育法' : '体育教育训练学' }] };
  s = { ...s, r: cleanDirection(s.r),
        hon: [].concat(s.hon || []).filter(x => !NOISE.test(toText(x))),
        hats: [].concat(s.hats || []).filter(x => !NOISE.test(toText(x))) };
  const scores = {}, evidence = {};
  for (const [field, w] of Object.entries(FIELD_WEIGHT)) {
    const text = toText(s[field]);
    if (!text) continue;
    for (const h of matchField(text)) {
      const sc = SCORE[h.level] * w;
      scores[h.code] = (scores[h.code] || 0) + sc;
      (evidence[h.code] ||= []).push({ word: h.word, level: h.level, field, score: sc });
    }
  }
  const rank = Object.entries(scores).filter(([, v]) => v >= THRESHOLD).sort((a, b) => b[1] - a[1]);
  if (!rank.length) return { code: '', others: [], src: 'missing', scores, evidence: [] };
  const [top, second] = rank;
  return {
    code: top[0],
    others: rank.slice(1).map(([c]) => c),
    src: 'inferred',
    tie: !!second && top[1] - second[1] < TIE_GAP,
    confidence: second ? +(top[1] / (top[1] + second[1])).toFixed(2) : 1,
    scores,
    evidence: evidence[top[0]],
  };
}

// 已声明学科优先，缺失时才推断
export function resolveDiscipline(s) {
  const rule = explicitDiscipline(s);
  if (rule) return rule;
  if (s.disc && CONF.rules[s.disc]) return { code: s.disc, others: [], src: 'declared' };
  return inferDiscipline(s);
}
