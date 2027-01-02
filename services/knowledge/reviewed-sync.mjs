import {createHash} from 'node:crypto';
import {permitted, validateQuery} from './policy.mjs';
import {collectSearchCandidates} from './ima-search.mjs';

const norm=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const safeText=(s,max)=>typeof s==='string'&&s.length<=max&&!!s.trim()&&!/[\u0000-\u001f\u007f\ufffd]/u.test(s);
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const digest=/^[a-f0-9]{64}$/;
const maxRecords=50000;

function reviewTime(value) {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value))return NaN;
  const t=Date.parse(value);
  return Number.isFinite(t)&&new Date(t).toISOString()===value?t:NaN;
}

// An administrator supplies review evidence; this code cannot infer rights.
function curate(r,now) {
  if(!permitted(r,'metadata',{},now)||!safeText(r.sourceTitle,4096)||!safeText(r.title,1000)
    ||!safeText(r.authors,2000)||!safeText(r.journal,500)||!Number.isInteger(r.year)||r.year<1900||r.year>2100
    ||!safeText(r.license.evidence,2000)||!safeText(r.license.reviewer,200)
    ||!Number.isFinite(reviewTime(r.license.reviewedAt))||reviewTime(r.license.reviewedAt)>now)return null;
  const q=r.lookupQuery??r.title;
  if(!safeText(q,200)||!norm(r.title).includes(norm(q)))return null;
  try{validateQuery({q});}catch{return null;}
  // Metadata only: this workflow cannot grant commercial/full-text rights.
  const row={id:r.id,sourceTitle:r.sourceTitle,title:r.title,authors:r.authors,journal:r.journal,year:r.year,
    license:{reviewed:true,evidence:r.license.evidence,reviewer:r.license.reviewer,reviewedAt:r.license.reviewedAt,
      actions:['metadata'],expiresAt:r.license.expiresAt,commercial:false}};
  return {row,q,fingerprint:hash({row,q})};
}

function cacheIndex(state) {
  if(!state||state.version!==1||!Array.isArray(state.entries)||state.entries.length>maxRecords)return new Map();
  const out=new Map();
  for(const x of state.entries) {
    if(!x||!safeText(x.id,1024)||typeof x.fingerprint!=='string'||!digest.test(x.fingerprint)||!Number.isSafeInteger(x.verifiedAt)||out.has(x.id))return new Map();
    out.set(x.id,x);
  }
  return out;
}

export async function syncReviewed(registry,{client,state=null,clock=Date.now,maxQueries=20,ttlMs=86400000}={}) {
  const started=clock();
  if(!Number.isSafeInteger(started)||!Array.isArray(registry)||registry.length>maxRecords
    ||!Number.isSafeInteger(maxQueries)||maxQueries<1||maxQueries>100
    ||!Number.isSafeInteger(ttlMs)||ttlMs<1||ttlMs>86400000)throw Error('INVALID_REVIEW_SYNC_CONFIG');
  const ids=new Set(), candidates=[], cache=cacheIndex(state), accepted=[], groups=new Map();
  const audit={registered:registry.length,deniedOrInvalid:0,eligible:0,reused:0,remoteVerified:0,queries:0,
    missingInComplete:0,missingInPartial:0,sourceChanged:0,upstreamFailed:0,deferred:0,expiredDuringRun:0,deduplicated:0,published:0};
  for(const r of registry) {
    if(!r||!safeText(r.id,1024)||ids.has(r.id))throw Error('DUPLICATE_OR_INVALID_REVIEW_ID');
    ids.add(r.id);
    const candidate=curate(r,started);
    if(!candidate){audit.deniedOrInvalid++;continue;}
    candidates.push(candidate);
  }
  audit.eligible=candidates.length;
  for(const x of candidates) {
    const previous=cache.get(x.row.id);
    if(previous?.fingerprint===x.fingerprint&&previous.verifiedAt<=started&&started-previous.verifiedAt<ttlMs) {
      accepted.push({candidate:x,verifiedAt:previous.verifiedAt});audit.reused++;continue;
    }
    if(!groups.has(x.q))groups.set(x.q,[]);
    groups.get(x.q).push(x);
  }
  for(const [q,items] of groups) {
    if(audit.queries>=maxQueries){audit.deferred+=items.length;continue;}
    audit.queries++;
    let result;
    try{result=await collectSearchCandidates(client,q);}catch{audit.upstreamFailed+=items.length;continue;}
    const verifiedAt=clock();
    if(!Number.isSafeInteger(verifiedAt)||verifiedAt<started)throw Error('INVALID_REVIEW_SYNC_CLOCK');
    for(const x of items) {
      const title=result.candidates.get(x.row.id);
      if(title===x.row.sourceTitle){accepted.push({candidate:x,verifiedAt});audit.remoteVerified++;}
      else if(title!==undefined)audit.sourceChanged++;
      else if(result.pagination==='complete')audit.missingInComplete++;
      else audit.missingInPartial++;
    }
  }
  const finished=clock();
  if(!Number.isSafeInteger(finished)||finished<started)throw Error('INVALID_REVIEW_SYNC_CLOCK');
  const entries=[], catalog=[], seen=new Set();
  const order=new Map(candidates.map((x,i)=>[x.row.id,i]));
  accepted.sort((a,b)=>order.get(a.candidate.row.id)-order.get(b.candidate.row.id));
  for(const {candidate:x,verifiedAt} of accepted) {
    if(verifiedAt>finished||finished-verifiedAt>=ttlMs||!permitted(x.row,'metadata',{},finished)){audit.expiredDuringRun++;continue;}
    entries.push({id:x.row.id,fingerprint:x.fingerprint,verifiedAt});
    const key=JSON.stringify([norm(x.row.title),norm(x.row.authors),norm(x.row.journal),x.row.year]);
    if(seen.has(key)){audit.deduplicated++;continue;}
    seen.add(key);catalog.push(x.row);
  }
  audit.published=catalog.length;
  return {catalog,state:{version:1,entries},audit};
}

// Re-read the current private approval registry at request time. A previously
// verified catalog row is only usable while the exact review remains effective.
export function reviewedCatalogIntersection(catalog,registry,now=Date.now()){
  if(!Array.isArray(catalog)||!Array.isArray(registry)||registry.length>maxRecords||!Number.isSafeInteger(now))throw Error('INVALID_REVIEW_GATE');
  const allowed=new Map(),seen=new Set();
  for(const r of registry){
    if(!r||!safeText(r.id,1024)||seen.has(r.id))throw Error('DUPLICATE_OR_INVALID_REVIEW_ID');
    seen.add(r.id);
    const x=curate(r,now);
    if(x)allowed.set(r.id,x.row);
  }
  const result=[],added=new Set();
  for(const r of catalog){
    const expected=allowed.get(r?.id);
    if(!expected||added.has(r.id)||!permitted(r,'metadata',{},now))continue;
    if(!['id','sourceTitle','title','authors','journal','year'].every(k=>r[k]===expected[k]))continue;
    if(!['reviewed','evidence','reviewer','reviewedAt','expiresAt','commercial'].every(k=>r.license[k]===expected.license[k])
      ||!Array.isArray(r.license.actions)||r.license.actions.length!==1||r.license.actions[0]!=='metadata')continue;
    added.add(r.id);result.push(expected);
  }
  return result;
}

// Private staging only: a source hit is not proof of bibliographic correctness
// or reuse rights. No metadata or authorization is inferred from an IMA title.
export async function preparePendingReviews(client,query,{limit=20}={}){
  if(!Number.isSafeInteger(limit)||limit<1||limit>100)throw Error('INVALID_PENDING_LIMIT');
  const result=await collectSearchCandidates(client,query);
  const pending=[...result.candidates].slice(0,limit).map(([id,sourceTitle])=>({
    id,sourceTitle,title:null,authors:null,journal:null,year:null,
    license:{reviewed:false,evidence:'',reviewer:'',reviewedAt:null,actions:[],expiresAt:null,commercial:false}
  }));
  return {pending,audit:{verifiedReturnedCandidates:result.candidates.size,prepared:pending.length,coverage:result.pagination}};
}
