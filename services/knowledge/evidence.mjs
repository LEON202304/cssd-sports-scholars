import {permitted, publicMetadata, validateQuery} from './policy.mjs';
const norm = s => s.normalize('NFKC').trim().toLowerCase();

export function evidencePage(records, options, now = Date.now()) {
  const {q, year, journal, offset, limit} = validateQuery(options);
  const term = norm(q), seen = new Set(), matches = [];
  for (const r of records) {
    if (!permitted(r, 'metadata', {}, now) || typeof r.title !== 'string' || !r.title.trim()) continue;
    if ((year && String(r.year) !== year)
      || (journal && (typeof r.journal !== 'string' || !norm(r.journal).includes(norm(journal))))) continue;
    if (![r.title, r.authors, r.journal].filter(x => typeof x === 'string').some(x => norm(x).includes(term))) continue;
    const item = publicMetadata(r);
    const key = JSON.stringify(Object.values(item).map(x => typeof x === 'string' ? norm(x) : x));
    if (seen.has(key)) continue;
    seen.add(key);
    matches.push(item);
  }
  return {
    status: 'ready', evidence_level: 'bibliographic_metadata_only',
    total: matches.length, offset, limit, items: matches.slice(offset, offset + limit),
    next_offset: offset + limit < matches.length ? offset + limit : null,
    conclusions_supported: false
  };
}
