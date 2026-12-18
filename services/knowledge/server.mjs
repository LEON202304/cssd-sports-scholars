import http from 'node:http';
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {evidencePage} from './evidence.mjs';
import {validateQuery} from './policy.mjs';
import {resolveScopedImaClient} from './ima.mjs';
import {liveEvidencePage} from './ima-search.mjs';
import {reviewedCatalogIntersection} from './reviewed-sync.mjs';
import {createPrivateReviewLoaders} from './reviewed-sync-cli.mjs';

const allowedParams = new Set(['q', 'year', 'journal', 'offset', 'limit']);

function parseQuery(u) {
  // URLSearchParams otherwise silently accepts malformed escapes and duplicates.
  if (/%(?![0-9a-f]{2})/i.test(u.search)) throw Error('INVALID_QUERY');
  const seen = new Set();
  for (const key of u.searchParams.keys()) {
    if (!allowedParams.has(key) || seen.has(key)) throw Error('INVALID_QUERY');
    seen.add(key);
  }
  const integer = (key, fallback) => {
    const s = u.searchParams.get(key);
    return s === null ? fallback : s.length > 0 && !/\D/.test(s) ? Number(s) : NaN;
  };
  return validateQuery({
    q: u.searchParams.get('q') ?? '',
    year: u.searchParams.get('year') ?? '',
    journal: u.searchParams.get('journal') ?? '',
    offset: integer('offset', 0),
    limit: integer('limit', 100)
  });
}

export function createServer({catalogPath, loadCatalog = async () => JSON.parse(await fs.readFile(catalogPath, 'utf8')), imaSearchClient = null, loadReviewRegistry = null} = {}) {
  return http.createServer(async (req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const send = (status, data) => {res.statusCode = status; res.end(JSON.stringify(data));};
    let options;
    try {
      const u = new URL(req.url, 'http://localhost');
      if (req.method !== 'GET' || u.pathname !== '/api/knowledge/search') return send(404, {status: 'not_found'});
      options = parseQuery(u);
    } catch {
      return send(400, {status: 'invalid_query'});
    }
    try {
      if (!catalogPath) return send(503, {status: 'not_configured'});
      const rows = await loadCatalog();
      if (!Array.isArray(rows)) throw Error('INVALID_CATALOG');
      let approved = rows, revalidate = null;
      if (loadReviewRegistry) {
        if (!imaSearchClient) throw Error('REVIEW_LIVE_MODE_REQUIRED');
        revalidate = async candidates => reviewedCatalogIntersection(candidates, await loadReviewRegistry());
        approved = await revalidate(rows);
      }
      const result = imaSearchClient ? await liveEvidencePage(approved, options, {client: imaSearchClient,revalidate}) : evidencePage(rows, options);
      return send(200, result);
    } catch {
      return send(503, {status: 'unavailable'});
    }
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const mode = process.env.SCHOLAR_SEARCH_MODE ?? 'catalog';
  if (!['catalog','ima-live','ima-reviewed'].includes(mode)) throw Error('INVALID_SEARCH_MODE');
  const catalogPath = process.env.SCHOLAR_CATALOG_PATH;
  const loaders = mode === 'ima-reviewed' ? await createPrivateReviewLoaders(process.env.SCHOLAR_REVIEW_PATH,catalogPath) : {};
  createServer({catalogPath,...loaders,imaSearchClient: mode === 'catalog' ? null : await resolveScopedImaClient()})
    .listen(Number(process.env.PORT || 8787), '127.0.0.1');
}
