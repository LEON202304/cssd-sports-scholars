// 会员等级与统一身份认证（PR #109，cssd_memberships.tier）一致：free / professional / institution。
// free 不含付费分析权限；其他取值一律拒绝。
const paidTiers = new Set(['professional', 'institution']);

// Accept only explicit calendar dates (UTC midnight) or ISO timestamps with
// timezone. Date.parse alone coerces arrays and normalizes impossible dates.
function expiryTime(value) {
  if (typeof value !== 'string') return NaN;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/.exec(value);
  if (!m || m[0] !== value) return NaN;
  const year = Number(m[1]), month = Number(m[2]), day = Number(m[3]);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month < 1 || month > 12 || day < 1 || day > days[month - 1]) return NaN;
  return Date.parse(value);
}

export function permitted(record, action, principal = {}, now = Date.now()) {
  if (!Number.isFinite(now) || (action !== 'metadata' && action !== 'analysis')) return false;
  const l = record?.license;
  if (!l || l.reviewed !== true || typeof l.evidence !== 'string' || !l.evidence.trim()
    || !Array.isArray(l.actions) || !l.actions.includes(action)) return false;
  const expires = expiryTime(l.expiresAt);
  if (!Number.isFinite(expires) || expires <= now) return false;
  if (action === 'metadata') return true;
  if (l.commercial !== true || principal?.verified !== true || !paidTiers.has(principal.tier)) return false;
  const memberExpiry = expiryTime(principal.expiresAt);
  return Number.isFinite(memberExpiry) && memberExpiry > now;
}

const unsafeText = /[\u0000-\u001f\u007f\ufffd]/u;
export function validateQuery(options) {
  if (!options || typeof options !== 'object' || Array.isArray(options)) throw Error('INVALID_QUERY');
  const {q, year = '', journal = '', offset = 0, limit = 20} = options;
  if (typeof q !== 'string' || !q.normalize('NFKC').trim() || q.length > 200 || unsafeText.test(q)
    || typeof year !== 'string' || (year !== '' && (year.length !== 4 || !/^\d{4}$/.test(year) || Number(year) < 1900 || Number(year) > 2100))
    || typeof journal !== 'string' || journal.length > 200 || unsafeText.test(journal)
    || !Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    throw Error('INVALID_QUERY');
  }
  return {q, year, journal, offset, limit};
}

export function publicMetadata(r) {
  return {
    title: r.title,
    authors: typeof r.authors === 'string' ? r.authors : null,
    journal: typeof r.journal === 'string' ? r.journal : null,
    year: Number.isInteger(r.year) ? r.year : null
  };
}

export function searchCatalog(records, options, now = Date.now()) {
  const {q, year, journal} = validateQuery(options);
  const term = q.trim().toLowerCase();
  return records.filter(r => permitted(r, 'metadata', {}, now)
    && typeof r.title === 'string' && r.title.trim()
    && [r.title, r.authors, r.journal].filter(x => typeof x === 'string').join(' ').toLowerCase().includes(term)
    && (!year || String(r.year) === year)
    && (!journal || (typeof r.journal === 'string' && r.journal.includes(journal))))
    .slice(0, 100).map(publicMetadata);
}
