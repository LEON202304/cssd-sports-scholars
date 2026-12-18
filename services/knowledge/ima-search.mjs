import {evidencePage, metadataCandidates} from './evidence.mjs';
import {validateQuery} from './policy.mjs';

// Search responses may include restricted snippets, links and internal IDs.
// Retain only the internal identity pair, never return it to an HTTP client.
export async function collectSearchCandidates(client, query, {
  maxPages = 20, maxHits = 10000, signal = AbortSignal.timeout(8000)
} = {}) {
  const {q} = validateQuery({q:query});
  if (!Number.isSafeInteger(maxPages) || maxPages < 1 || maxPages > 100
    || !Number.isSafeInteger(maxHits) || maxHits < 1 || maxHits > 50000) {
    throw Error('IMA_SEARCH_INVALID_LIMIT');
  }
  if (!client || typeof client.search !== 'function') throw Error('IMA_SEARCH_NOT_CONFIGURED');
  const candidates = new Map(), seen = new Set(['']);
  let cursor = '', pages = 0, hits = 0, folderHits = 0, duplicates = 0;
  while (true) {
    signal.throwIfAborted();
    if (++pages > maxPages) throw Error('IMA_SEARCH_PAGE_LIMIT');
    const p = await client.search(q, cursor, signal);
    signal.throwIfAborted();
    if (!p || !Array.isArray(p.info_list) || typeof p.is_end !== 'boolean') throw Error('IMA_SEARCH_INVALID_PAGE');
    for (const h of p.info_list) {
      if (++hits > maxHits) throw Error('IMA_SEARCH_HIT_LIMIT');
      if (h && (h.media_type === 99 || (typeof h.media_id === 'string' && h.media_id.startsWith('folder_')))) {
        folderHits++;
        continue;
      }
      if (!h || typeof h.media_id !== 'string' || !h.media_id.trim()
        || typeof h.title !== 'string' || !h.title.trim()) throw Error('IMA_SEARCH_INVALID_HIT');
      if (candidates.has(h.media_id)) {
        if (candidates.get(h.media_id) !== h.title) throw Error('IMA_SEARCH_CONFLICT');
        duplicates++;
        continue;
      }
      candidates.set(h.media_id, h.title);
    }
    if (p.is_end) break;
    if (typeof p.next_cursor !== 'string' || !p.next_cursor.trim() || seen.has(p.next_cursor)) throw Error('IMA_SEARCH_CURSOR');
    seen.add(p.next_cursor);
    cursor = p.next_cursor;
  }
  return {candidates,pages,hits,folderHits,duplicates};
}

// Two gates: metadata rights and local metadata match, then exact live IMA
// identity match. Never treat private IMA snippet matches as public evidence.
export async function liveEvidencePage(records, options, {client, clock = Date.now} = {}) {
  const validated = validateQuery(options);
  const eligible = metadataCandidates(records, validated, clock());
  if (!eligible.length) return evidencePage([], validated, clock());
  const ids = new Set();
  for (const r of eligible) {
    if (typeof r.id !== 'string' || !r.id.trim() || typeof r.sourceTitle !== 'string' || !r.sourceTitle.trim()
      || ids.has(r.id)) throw Error('IMA_CATALOG_REFRESH_REQUIRED');
    ids.add(r.id);
  }
  const {candidates} = await collectSearchCandidates(client, validated.q);
  const matching = eligible.filter(r => candidates.get(r.id) === r.sourceTitle);
  // The authorization can expire while remote search is in flight.
  return evidencePage(matching, validated, clock());
}
