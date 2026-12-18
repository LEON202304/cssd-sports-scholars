// Read-only, aggregate-only probe of the same live search path used by the server.
// No inventory traversal, document download, logging of IDs/titles/snippets, or
// publication of real records. The synthetic allowlist cannot authorize actual IMA data.
import {randomUUID} from 'node:crypto';
import {resolveScopedImaClient} from './ima.mjs';
import {liveEvidencePage} from './ima-search.mjs';

const stats = {pages:0, rawHits:0, identityHits:0, folderHits:0, invalidPages:0, missingPaginationMarker:0, continuationCursorPages:0};
const query = '运动干预';
let upstream;
const client = {
  async search(q, cursor, signal) {
    const p = await upstream.search(q, cursor, signal);
    stats.pages++;
    if (p?.is_end == null) stats.missingPaginationMarker++;
    if (typeof p?.next_cursor === 'string' && p.next_cursor.trim()) stats.continuationCursorPages++;
    if (!p || !Array.isArray(p.info_list) || (p.is_end != null && typeof p.is_end !== 'boolean') || (p.next_cursor != null && typeof p.next_cursor !== 'string')) {
      stats.invalidPages++;
    }
    if (Array.isArray(p?.info_list)) {
      stats.rawHits += p.info_list.length;
      for (const h of p.info_list) {
        if (h?.media_type === 99 || (typeof h?.media_id === 'string' && h.media_id.startsWith('folder_'))) stats.folderHits++;
        else if (typeof h?.media_id === 'string' && h.media_id.trim()
          && typeof h.title === 'string' && h.title.trim()) stats.identityHits++;
      }
    }
    return p;
  }
};
try {
  // Same exact target name already used by the existing read-only inventory probe.
  // If no private ID is set, uniquely resolve that name without traversing its resources.
  upstream = await resolveScopedImaClient(process.env,fetch,{expectedName:process.env.IMA_KNOWLEDGE_BASE_NAME || '体育学人论文知识库'});
  const id = 'synthetic-probe-' + randomUUID();
  const synthetic = {
    id, sourceTitle:id, title:'TEST ONLY '+query, authors:'TEST ONLY',
    journal:'TEST ONLY', year:2026,
    license:{reviewed:true,evidence:'synthetic-only',actions:['metadata'],expiresAt:new Date(Date.now()+60000).toISOString()}
  };
  const result = await liveEvidencePage([synthetic], {q:query}, {client});
  if (stats.pages < 1 || result.total !== 0 || result.items.length !== 0
    || result.conclusions_supported !== false) throw Error('IMA_SEARCH_PROBE_UNSAFE');
  console.log('IMA_LIVE_SEARCH_RESULT '+JSON.stringify({status:result.status==='partial'?'verified_partial':'verified_complete',...stats,publicRows:0,evidenceLevel:'metadata_only',syntheticAuthorizationOnly:true}));
} catch (e) {
  const allowed = /^(IMA_NOT_CONFIGURED|IMA_BASE_NOT_CONFIGURED|IMA_UNAVAILABLE|IMA_HTTP_[0-9]{3}|IMA_BUSINESS_ERROR|IMA_SEARCH_[A-Z_]+|IMA_SCOPE_[A-Z_]+)$/;
  console.log('IMA_LIVE_SEARCH_RESULT '+JSON.stringify({status:'failed',...stats,reason:allowed.test(e?.message)?e.message:'UNEXPECTED_OR_TIMEOUT'}));
  process.exitCode = 1;
}
