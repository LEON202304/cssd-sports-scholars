import {permitted, publicMetadata, validateQuery} from './policy.mjs';
const norm = s => s.normalize('NFKC').trim().toLowerCase();

// Internal candidates only. Never serialize these records to an HTTP response.
export function metadataCandidates(records, options, now = Date.now()) {
  const {q, year, journal} = validateQuery(options);
  const term = norm(q);
  return records.filter(r => {
    if (!permitted(r, 'metadata', {}, now) || typeof r.title !== 'string' || !r.title.trim()) return false;
    if ((year && String(r.year) !== year)
      || (journal && (typeof r.journal !== 'string' || !norm(r.journal).includes(norm(journal))))) return false;
    return [r.title, r.authors, r.journal].filter(x => typeof x === 'string').some(x => norm(x).includes(term));
  });
}

export function evidencePage(records, options, now = Date.now()) {
  const {offset, limit} = validateQuery(options);
  const seen = new Set(), matches = [];
  const term = norm(options.q);
  const score = item => {
    const title = norm(item.title);
    if (title === term) return 4;
    if (title.startsWith(term)) return 3;
    if (title.includes(term)) return 2;
    if (typeof item.authors === 'string' && norm(item.authors).includes(term)) return 1;
    return 0;
  };
  const keyOf = item => JSON.stringify(Object.values(item).map(x => typeof x === 'string' ? norm(x) : x));
  const cmp = (a,b) => a < b ? -1 : a > b ? 1 : 0;
  const ordered = metadataCandidates(records, options, now).map(publicMetadata).sort((a,b) =>
    score(b)-score(a) || (b.year ?? -1)-(a.year ?? -1) || cmp(keyOf(a),keyOf(b)) || cmp(JSON.stringify(a),JSON.stringify(b)));
  for (const item of ordered) {
    const key = keyOf(item);
    if (seen.has(key)) continue;
    seen.add(key);
    matches.push(item);
  }
  return {
    status: 'ready', evidence_level: 'bibliographic_metadata_only',
    total: matches.length, offset, limit, items: matches.slice(offset, offset + limit),
    next_offset: offset + limit < matches.length ? offset + limit : null,
    conclusions_supported: false,
    evidence_scope: {source: 'authorized_catalog', verification: 'metadata_only', fulltext_reviewed: false,
      conclusion_status: 'insufficient_evidence', result_count_scope: 'matched_authorized_metadata'}
  };
}
