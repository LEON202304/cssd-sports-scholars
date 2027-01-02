import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {syncReviewed} from '../services/knowledge/reviewed-sync.mjs';
import {runReviewedSync} from '../services/knowledge/reviewed-sync-cli.mjs';
import {liveEvidencePage} from '../services/knowledge/ima-search.mjs';
import {permitted} from '../services/knowledge/policy.mjs';

const now=Date.parse('2030-01-01T00:00:00Z');
const clock=()=>now;
const license={reviewed:true,evidence:'SYNTHETIC_PRIVATE_RIGHTS',reviewer:'SYNTHETIC_PRIVATE_REVIEWER',reviewedAt:'2020-01-01T00:00:00.000Z',actions:['metadata','analysis'],commercial:true,expiresAt:'2031-01-01'};
const row=(id,title,extra={})=>({id,sourceTitle:'RAW_'+id,title,authors:'Synthetic author',journal:'Synthetic journal',year:2029,license,...extra});
const hit=r=>({media_id:r.id,title:r.sourceTitle,highlight_content:'SYNTHETIC_PRIVATE_SNIPPET'});
const page=(rows,complete=true)=>complete?{info_list:rows.map(hit),is_end:true}:{info_list:rows.map(hit)};
const a=row('synthetic-id-a','Synthetic A'), b=row('synthetic-id-b','Synthetic B');

test('reviewed sync positive match preserves private source provenance but grants metadata only',async()=>{
 const calls=[];
 const client={search:async(q,c)=>{calls.push([q,c]);return page([a],false)}};
 const r=await syncReviewed([a],{client,clock});
 assert.deepEqual(calls,[[a.title,'']]);
 assert.equal(r.audit.remoteVerified,1);assert.equal(r.audit.published,1);
 assert.equal(r.catalog[0].sourceTitle,a.sourceTitle);assert.equal(r.catalog[0].id,a.id);
 assert.deepEqual(r.catalog[0].license.actions,['metadata']);assert.equal(r.catalog[0].license.commercial,false);
 assert.equal(permitted(r.catalog[0],'analysis',{verified:true,tier:'professional',expiresAt:license.expiresAt},now),false);
 const result=await liveEvidencePage(r.catalog,{q:'Synthetic'},{client,clock});
 assert.equal(result.status,'partial');assert.equal(result.total,1);assert.equal(result.conclusions_supported,false);
 assert.deepEqual(Object.keys(result.items[0]).sort(),['authors','journal','title','year']);
 assert.equal(JSON.stringify(result).includes('SYNTHETIC_PRIVATE'),false);
 assert.equal(JSON.stringify(r.audit).includes('synthetic-id'),false);
});
test('reviewed sync never searches or publishes unreviewed, expired, unverifiable or invalid approval',async()=>{
 let calls=0;
 const denied=[{...a,license:{...license,reviewed:false}},{...b,license:{...license,expiresAt:'2030-01-01'}},
  row('c','Synthetic C',{license:{...license,reviewer:''}}),row('d','Synthetic D',{license:{...license,reviewedAt:'2030-01-02T00:00:00.000Z'}}),
  row('e','Synthetic E',{license:{...license,evidence:' '}}),row('f','Synthetic F',{lookupQuery:'unrelated private query'})];
 const r=await syncReviewed(denied,{clock,client:{search:async()=>{calls++;return page([])}}});
 assert.equal(calls,0);assert.equal(r.audit.deniedOrInvalid,6);assert.deepEqual(r.catalog,[]);
});
test('fresh verified cache avoids rescanning while changed metadata triggers exact revalidation',async()=>{
 const first=await syncReviewed([a,b],{clock,client:{search:async()=>page([a,b])}});
 const changed={...b,journal:'Changed journal'};
 const calls=[];
 const r=await syncReviewed([a,changed],{clock,state:first.state,client:{search:async(q)=>{calls.push(q);return page([b])}}});
 assert.deepEqual(calls,[b.title]);assert.equal(r.audit.reused,1);assert.equal(r.audit.remoteVerified,1);
 assert.equal(r.catalog[1].journal,'Changed journal');
});
test('revocation, removal and expired rights invalidate even a fresh cache entry',async()=>{
 const first=await syncReviewed([a,b],{clock,client:{search:async()=>page([a,b])}});
 for(const registry of [[],[{...a,license:{...license,reviewed:false}}],[{...b,license:{...license,expiresAt:'2030-01-01'}}]]){
  const r=await syncReviewed(registry,{clock,state:first.state,client:{search:async()=>{throw Error('unexpected')}}});
  assert.equal(r.audit.queries,0);assert.deepEqual(r.catalog,[]);assert.deepEqual(r.state.entries,[]);
 }
});
test('stale verification and altered source do not retain previous catalog rows',async()=>{
 const first=await syncReviewed([a],{clock,client:{search:async()=>page([a])}});
 const r=await syncReviewed([a],{clock:()=>now+1000,ttlMs:1000,state:first.state,client:{search:async()=>page([{...a,sourceTitle:'Renamed'}])}});
 assert.equal(r.audit.reused,0);assert.equal(r.audit.sourceChanged,1);assert.equal(r.catalog.length,0);
});
test('missing partial response is not declared absent from IMA',async()=>{
 const partial=await syncReviewed([a],{clock,client:{search:async()=>page([],false)}});
 assert.equal(partial.audit.missingInPartial,1);assert.equal(partial.audit.missingInComplete,0);
 const complete=await syncReviewed([a],{clock,client:{search:async()=>page([])}});
 assert.equal(complete.audit.missingInComplete,1);assert.equal(complete.audit.missingInPartial,0);
 assert.deepEqual(partial.catalog,[]);assert.deepEqual(complete.catalog,[]);
});
test('upstream failure and bounded query budget do not leak errors or publish deferred rows',async()=>{
 const rows=[a,b,row('synthetic-id-c','Synthetic C')];let calls=0;
 const r=await syncReviewed(rows,{clock,maxQueries:2,client:{search:async(q)=>{calls++;if(q===a.title)throw Error('SYNTHETIC_PRIVATE');return page([b])}}});
 assert.equal(calls,2);assert.equal(r.audit.upstreamFailed,1);assert.equal(r.audit.deferred,1);assert.equal(r.catalog.length,1);
 assert.equal(JSON.stringify(r.audit).includes('SYNTHETIC_PRIVATE'),false);
});
test('identical approved lookup terms group requests and bibliographic duplicates collapse deterministically',async()=>{
 const c=row('synthetic-id-c',a.title);
 let calls=0;
 const r=await syncReviewed([a,c],{clock,client:{search:async()=>{calls++;return page([a,c])}}});
 assert.equal(calls,1);assert.equal(r.audit.remoteVerified,2);assert.equal(r.audit.deduplicated,1);assert.equal(r.catalog[0].id,a.id);
 assert.equal(r.state.entries.length,2);
});
test('future or malformed cache never replaces remote source verification',async()=>{
 const first=await syncReviewed([a],{clock,client:{search:async()=>page([a])}});
 const corrupt={version:1,entries:[{...first.state.entries[0],verifiedAt:now+1000}]};
 const r=await syncReviewed([a],{clock,state:corrupt,client:{search:async()=>page([])}});
 assert.equal(r.audit.reused,0);assert.equal(r.audit.queries,1);assert.deepEqual(r.catalog,[]);
});
test('rights expiry during targeted verification fails closed',async()=>{
 let time=now;
 const soon={...a,license:{...license,expiresAt:'2030-01-01T00:00:01Z'}};
 const r=await syncReviewed([soon],{clock:()=>time,client:{search:async()=>{time+=1000;return page([soon])}}});
 assert.equal(r.audit.remoteVerified,1);assert.equal(r.audit.expiredDuringRun,1);assert.deepEqual(r.catalog,[]);
});
test('duplicate review identity cannot publish an ambiguous registry',async()=>{
 await assert.rejects(syncReviewed([a,{...a,title:'Different'}],{clock}),/DUPLICATE_OR_INVALID_REVIEW_ID/);
 await assert.rejects(syncReviewed(null,{clock}),/INVALID_REVIEW_SYNC_CONFIG/);
});
async function sandbox(fn){
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'reviewed-sync-test-'));
 await fs.chmod(dir,0o700);
 try{
  const options={reviewPath:path.join(dir,'review.json'),catalogPath:path.join(dir,'catalog.json'),statePath:path.join(dir,'state.json'),clock};
  return await fn(options,dir);
 }finally{await fs.rm(dir,{recursive:true,force:true});}
}
test('private CLI publishes approved synthetic catalog atomically, then removes revoked metadata without re-query',async()=>{
 await sandbox(async(options)=>{
  await fs.writeFile(options.reviewPath,JSON.stringify([a]),{mode:0o600});
  const audit=await runReviewedSync({...options,client:{search:async()=>page([a])}});
  assert.equal(audit.published,1);assert.equal((await fs.stat(options.catalogPath)).mode&0o077,0);
  assert.equal((await fs.stat(options.statePath)).mode&0o077,0);
  assert.equal(JSON.parse(await fs.readFile(options.catalogPath,'utf8')).length,1);
  await fs.writeFile(options.reviewPath,'[]',{mode:0o600});
  const revoked=await runReviewedSync({...options,client:{search:async()=>{throw Error('must not call')}}});
  assert.equal(revoked.published,0);assert.equal(revoked.queries,0);
  assert.deepEqual(JSON.parse(await fs.readFile(options.catalogPath,'utf8')),[]);
 });
});
test('private CLI rejects symlinked, world-readable, hardlinked or ambiguous files before querying',async()=>{
 await sandbox(async(options,dir)=>{
  let calls=0;const client={search:async()=>{calls++;return page([])}};
  const other=path.join(dir,'other');await fs.writeFile(other,'[]',{mode:0o600});
  await fs.symlink(other,options.reviewPath);
  await assert.rejects(runReviewedSync({...options,client}),/PRIVATE_FILE_REQUIRED/);
  await fs.unlink(options.reviewPath);await fs.writeFile(options.reviewPath,'[]',{mode:0o644});await fs.chmod(options.reviewPath,0o644);
  await assert.rejects(runReviewedSync({...options,client}),/PRIVATE_FILE_REQUIRED/);
  await fs.chmod(options.reviewPath,0o600);await fs.link(options.reviewPath,path.join(dir,'linked'));
  await assert.rejects(runReviewedSync({...options,client}),/PRIVATE_FILE_REQUIRED/);
  assert.equal(calls,0);
 });
});
test('private CLI concurrent writer lock cannot be bypassed or removed by a second writer',async()=>{
 await sandbox(async(options,dir)=>{
  await fs.writeFile(options.reviewPath,'[]',{mode:0o600});
  const lock=path.join(dir,'.reviewed-sync.lock');await fs.writeFile(lock,'held',{mode:0o600});
  await assert.rejects(runReviewedSync(options),/EEXIST/);assert.equal(await fs.readFile(lock,'utf8'),'held');
 });
});

import {reviewedCatalogIntersection} from '../services/knowledge/reviewed-sync.mjs';
import {createServer} from '../services/knowledge/server.mjs';
test('current review gate denies stale, changed or revoked catalog rows without authorizing legacy schema',async()=>{
 const first=await syncReviewed([a],{clock,client:{search:async()=>page([a])}});
 assert.equal(reviewedCatalogIntersection(first.catalog,[a],now).length,1);
 assert.equal(reviewedCatalogIntersection(first.catalog,[],now).length,0);
 assert.equal(reviewedCatalogIntersection(first.catalog,[{...a,journal:'Changed'}],now).length,0);
 assert.equal(reviewedCatalogIntersection(first.catalog,[{...a,license:{...license,reviewed:false}}],now).length,0);
 assert.equal(reviewedCatalogIntersection([{...first.catalog[0],license}], [a],now).length,0);
});
test('reviewed HTTP gate rechecks actual approval after remote IMA responds',async()=>{
 const first=await syncReviewed([a],{clock,client:{search:async()=>page([a])}});
 let current=[a],calls=0;
 const server=createServer({catalogPath:'synthetic',loadCatalog:async()=>first.catalog,loadReviewRegistry:async()=>current,
  imaSearchClient:{search:async()=>{calls++;current=[];return page([a])}}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const url='http://127.0.0.1:'+server.address().port+'/api/knowledge/search?q=Synthetic';
  const r=await fetch(url);assert.equal(r.status,200);assert.equal((await r.json()).total,0);assert.equal(calls,1);
  const s=await fetch(url);assert.equal((await s.json()).total,0);assert.equal(calls,1);
 }finally{await new Promise(resolve=>server.close(resolve));}
});
test('reviewed HTTP gate refuses inaccessible or ambiguous review registry before remote search',async()=>{
 const first=await syncReviewed([a],{clock,client:{search:async()=>page([a])}});
 let calls=0, unreadable=true;
 const server=createServer({catalogPath:'synthetic',loadCatalog:async()=>first.catalog,loadReviewRegistry:async()=>{if(unreadable)throw Error('SYNTHETIC_PRIVATE');return [a,a]},
  imaSearchClient:{search:async()=>{calls++;return page([a])}}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const url='http://127.0.0.1:'+server.address().port+'/api/knowledge/search?q=Synthetic';
  for(const flag of [true,false]){
   unreadable=flag;const r=await fetch(url);assert.equal(r.status,503);assert.deepEqual(await r.json(),{status:'unavailable'});
  }
  assert.equal(calls,0);
 }finally{await new Promise(resolve=>server.close(resolve));}
});
test('reviewed HTTP gate positively returns synthetic metadata when both review and IMA identity are valid',async()=>{
 const first=await syncReviewed([a],{clock,client:{search:async()=>page([a])}});
 const server=createServer({catalogPath:'synthetic',loadCatalog:async()=>first.catalog,loadReviewRegistry:async()=>[a],imaSearchClient:{search:async()=>page([a])}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const r=await fetch('http://127.0.0.1:'+server.address().port+'/api/knowledge/search?q=Synthetic');
  assert.equal(r.status,200);const data=await r.json();assert.equal(data.total,1);assert.equal(data.conclusions_supported,false);
  assert.deepEqual(Object.keys(data.items[0]).sort(),['authors','journal','title','year']);
  assert.equal(JSON.stringify(data).includes('SYNTHETIC_PRIVATE'),false);
 }finally{await new Promise(resolve=>server.close(resolve));}
});

import {preparePendingReviews} from '../services/knowledge/reviewed-sync.mjs';
import {runPendingReviewBatch} from '../services/knowledge/reviewed-sync-cli.mjs';
test('pending intake contains private identity only, never inferred metadata or permission',async()=>{
 const r=await preparePendingReviews({search:async()=>page([a,b],false)},'Synthetic',{limit:1});
 assert.deepEqual(r.audit,{verifiedReturnedCandidates:2,prepared:1,coverage:'unverified'});
 assert.equal(r.pending[0].title,null);assert.equal(r.pending[0].authors,null);
 assert.equal(permitted(r.pending[0],'metadata',{},now),false);
 assert.equal(JSON.stringify(r.pending).includes('SYNTHETIC_PRIVATE_SNIPPET'),false);
 assert.equal(JSON.stringify(r.audit).includes('synthetic-id'),false);
});
test('pending batch writes private file once and refuses overwrite before query',async()=>{
 await sandbox(async(options,dir)=>{
  const pendingPath=path.join(dir,'pending.json');let calls=0;
  const config={pendingPath,query:'Synthetic',client:{search:async()=>{calls++;return page([a])}}};
  const result=await runPendingReviewBatch(config);
  assert.equal(result.prepared,1);assert.equal((await fs.stat(pendingPath)).mode&0o077,0);
  assert.equal(JSON.parse(await fs.readFile(pendingPath,'utf8'))[0].license.reviewed,false);
  await assert.rejects(runPendingReviewBatch(config),/PENDING_OUTPUT_EXISTS/);
  assert.equal(calls,1);
 });
});
