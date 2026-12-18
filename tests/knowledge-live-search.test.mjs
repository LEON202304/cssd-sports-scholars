import test from 'node:test';
import assert from 'node:assert/strict';
import {imaClient} from '../services/knowledge/ima.mjs';
import {collectSearchCandidates, liveEvidencePage} from '../services/knowledge/ima-search.mjs';
import {createServer} from '../services/knowledge/server.mjs';
import {buildCatalog} from '../services/knowledge/sync.mjs';

const now = Date.parse('2030-01-01T00:00:00Z');
const license = {reviewed:true, evidence:'SYNTHETIC_PRIVATE', actions:['metadata'], expiresAt:'2031-01-01'};
const row = (id, title, extra={}) => ({id,sourceTitle:'RAW_'+id,title,authors:'Synthetic author',journal:'Synthetic journal',year:2029,license,...extra});
const hit = (r, extra={}) => ({media_id:r.id,title:r.sourceTitle,highlight_content:'SYNTHETIC_PRIVATE',url:'SYNTHETIC_PRIVATE',...extra});
const page = (info_list, is_end=true, next_cursor='')=>({info_list,is_end,next_cursor});
const q = {q:'synthetic',limit:10};
const first = row('synthetic-id-a','Synthetic A');
const second = row('synthetic-id-b','Synthetic B');

test('IMA candidate walk uses all pages, deduplicates and excludes folder matches',async()=>{
 const calls=[];
 const client={search:async(query,cursor)=>{calls.push([query,cursor]);return cursor ? page([hit(first),hit(second)]) : page([hit(first),{media_id:'folder_SYNTHETIC',media_type:99,title:'SYNTHETIC_PRIVATE'}],false,'next')}};
 const result=await collectSearchCandidates(client,'synthetic');
 assert.deepEqual(calls,[['synthetic',''],['synthetic','next']]);
 assert.equal(result.candidates.size,2);
 assert.equal(result.pages,2);
 assert.equal(result.folderHits,1);
 assert.equal(result.duplicates,1);
});
test('IMA malformed pages, malformed entries and repeated cursors fail closed',async()=>{
 const cases=[{},page(null),{info_list:[],is_end:'false'},page([{media_id:'x'}]),page([],false,''),page([],false,'same')];
 for(const data of cases)await assert.rejects(collectSearchCandidates({search:async()=>data},'synthetic'),/IMA_SEARCH_/);
});
test('IMA page and hit bounds reject incomplete searches, not partial totals',async()=>{
 await assert.rejects(collectSearchCandidates({search:async()=>page([],false,'next')},'synthetic',{maxPages:1}),/IMA_SEARCH_PAGE_LIMIT/);
 await assert.rejects(collectSearchCandidates({search:async()=>page([hit(first),hit(second)])},'synthetic',{maxHits:1}),/IMA_SEARCH_HIT_LIMIT/);
});
test('IMA conflicting identity across pages rejects the entire response',async()=>{
 const changed=hit(first,{title:'SYNTHETIC_DIFFERENT'});
 await assert.rejects(collectSearchCandidates({search:async(q,c)=>c?page([changed]):page([hit(first)],false,'next')},'synthetic'),/IMA_SEARCH_CONFLICT/);
});
test('live results are the exact authorized intersection, never raw IMA fields',async()=>{
 const denied=row('synthetic-id-denied','Synthetic denied',{license:{...license,reviewed:false}});
 const expired=row('synthetic-id-expired','Synthetic expired',{license:{...license,expiresAt:'2030-01-01'}});
 const changed=row('synthetic-id-changed','Synthetic changed');
 const absent=row('synthetic-id-absent','Synthetic absent');
 const unrelated=row('synthetic-id-unrelated','Different title',{authors:'Other',journal:'Other'});
 const result=await liveEvidencePage([first,second,denied,expired,changed,absent,unrelated],q,{clock:()=>now,client:{search:async()=>page([hit(first),hit(first),hit(second),hit(denied),hit(expired),hit(changed,{title:'Different raw name'}),hit(unrelated),{media_id:'synthetic-unknown-id',title:'SYNTHETIC_PRIVATE'}])}});
 assert.deepEqual(result.items.map(x=>x.title),['Synthetic A','Synthetic B']);
 assert.equal(result.total,2);
 assert.equal(result.conclusions_supported,false);
 assert.equal(result.evidence_level,'bibliographic_metadata_only');
 assert.deepEqual(Object.keys(result.items[0]).sort(),['authors','journal','title','year']);
 assert.equal(JSON.stringify(result).includes('SYNTHETIC_PRIVATE'),false);
 assert.equal(JSON.stringify(result).includes('synthetic-id'),false);
 assert.equal(JSON.stringify(result).includes('RAW_'),false);
});
test('live search does not contact IMA for queries with no authorized local metadata',async()=>{
 let reads=0;
 const result=await liveEvidencePage([{...first,license:{...license,reviewed:false}}],q,{clock:()=>now,client:{search:async()=>{reads++;return page([hit(first)])}}});
 assert.equal(result.total,0);
 assert.equal(reads,0);
});
test('live search refuses stale catalog without exact source identity',async()=>{
 let reads=0;
 await assert.rejects(liveEvidencePage([{...first,sourceTitle:undefined}],q,{clock:()=>now,client:{search:async()=>{reads++;return page([hit(first)])}}}),/IMA_CATALOG_REFRESH_REQUIRED/);
 assert.equal(reads,0);
});
test('expired permission is rechecked after IMA responds',async()=>{
 let time=now;
 const expiresSoon={...first,license:{...license,expiresAt:'2030-01-01T00:00:01Z'}};
 const result=await liveEvidencePage([expiresSoon],q,{clock:()=>time,client:{search:async()=>{time+=1000;return page([hit(expiresSoon)])}}});
 assert.equal(result.total,0);
});
test('live search preserves local year and journal filters and paginates authorized rows',async()=>{
 const rows=[first,second,row('synthetic-id-c','Synthetic C',{year:2028})];
 const client={search:async()=>page(rows.map(r=>hit(r)))};
 const result=await liveEvidencePage(rows,{...q,year:'2029',journal:'journal',offset:1,limit:1},{client,clock:()=>now});
 assert.equal(result.total,2);assert.equal(result.items[0].title,'Synthetic B');assert.equal(result.next_offset,null);
});
test('live search only uses server-held credentials and cancellation signal',async()=>{
 let called=0;
 const c=imaClient({IMA_OPENAPI_CLIENTID:'synthetic',IMA_OPENAPI_APIKEY:'synthetic',IMA_KNOWLEDGE_BASE_ID:'synthetic'},async(url,opt)=>{
  called++;assert.equal(new URL(url).pathname,'/openapi/wiki/v1/search_knowledge');
  assert.deepEqual(JSON.parse(opt.body),{query:'synthetic',cursor:'',knowledge_base_id:'synthetic'});
  assert.ok(opt.signal instanceof AbortSignal);
  assert.equal(opt.redirect,'error');
  return {ok:true,json:async()=>({code:0,data:page([hit(first)])})};
 });
 const result=await liveEvidencePage([first],q,{client:c,clock:()=>now});
 assert.equal(result.total,1);assert.equal(called,1);
});
test('sync stores exact private provenance only for reviewed catalog entries',()=>{
 const review={...first};
 const result=buildCatalog({items:[{id:first.id,title:first.sourceTitle,media_type:1}],audit:{}},[review],now);
 assert.equal(result.catalog.length,1);assert.equal(result.catalog[0].sourceTitle,first.sourceTitle);
});
test('HTTP live mode calls IMA and does not fall back on upstream failure',async()=>{
 let reads=0, fail=false;
 const server=createServer({catalogPath:'synthetic',loadCatalog:async()=>[first],imaSearchClient:{search:async()=>{reads++;if(fail)throw Error('SYNTHETIC_PRIVATE');return page([hit(first)])}}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const base='http://127.0.0.1:'+server.address().port+'/api/knowledge/search?q=';
  const response=await fetch(base+'synthetic');assert.equal(response.status,200);
  const result=await response.json();assert.equal(result.total,1);assert.equal(JSON.stringify(result).includes('SYNTHETIC_PRIVATE'),false);
  assert.equal(reads,1);
  fail=true;const unavailable=await fetch(base+'synthetic');assert.equal(unavailable.status,503);
  assert.deepEqual(await unavailable.json(),{status:'unavailable'});
  assert.equal(reads,2);
  const empty=await fetch(base+'no-match');assert.equal(empty.status,200);assert.equal((await empty.json()).total,0);assert.equal(reads,2);
 }finally{await new Promise(resolve=>server.close(resolve))}
});

import {resolveScopedImaClient} from '../services/knowledge/ima.mjs';
test('IMA scope fallback selects exactly one uniquely named base across pages',async()=>{
 const calls=[];
 const env={IMA_OPENAPI_CLIENTID:'synthetic',IMA_OPENAPI_APIKEY:'synthetic'};
 const fetcher=async(url,opt)=>{
  const action=new URL(url).pathname.split('/').at(-1), body=JSON.parse(opt.body);
  calls.push({action,body});
  const data=action==='get_addable_knowledge_base_list'?(body.cursor?{addable_knowledge_base_list:[{id:'synthetic-target',name:'Test Base'}],is_end:true}:{addable_knowledge_base_list:[{id:'other',name:'Other'}],is_end:false,next_cursor:'next'}):page([]);
  return {ok:true,json:async()=>({code:0,data})};
 };
 const c=await resolveScopedImaClient(env,fetcher,{expectedName:'Test Base'});
 await c.search('synthetic');
 assert.equal(calls.length,3);
 assert.deepEqual(calls[2],{action:'search_knowledge',body:{query:'synthetic',cursor:'',knowledge_base_id:'synthetic-target'}});
});
test('IMA scope fallback denies missing names, ambiguity, and cursor loops',async()=>{
 const env={IMA_OPENAPI_CLIENTID:'synthetic',IMA_OPENAPI_APIKEY:'synthetic'};
 let reads=0;
 const transport=data=>async()=>{reads++;return {ok:true,json:async()=>({code:0,data})}};
 await assert.rejects(resolveScopedImaClient(env,transport({})),/IMA_BASE_NOT_CONFIGURED/);
 assert.equal(reads,0);
 await assert.rejects(resolveScopedImaClient(env,transport({addable_knowledge_base_list:[{id:'a',name:'Match'},{id:'b',name:'Match'}],is_end:true}),{expectedName:'Match'}),/IMA_SCOPE_AMBIGUOUS/);
 await assert.rejects(resolveScopedImaClient(env,transport({addable_knowledge_base_list:[{id:'a',name:'Other'}],is_end:true}),{expectedName:'Match'}),/IMA_SCOPE_NOT_FOUND/);
 await assert.rejects(resolveScopedImaClient(env,transport({addable_knowledge_base_list:[],is_end:false,next_cursor:'loop'}),{expectedName:'Match'}),/IMA_SCOPE_CURSOR/);
});
test('explicit configured knowledge base bypasses scope discovery',async()=>{
 const calls=[];
 const c=await resolveScopedImaClient({IMA_OPENAPI_CLIENTID:'synthetic',IMA_OPENAPI_APIKEY:'synthetic',IMA_KNOWLEDGE_BASE_ID:'configured'},async(url,opt)=>{
  calls.push(JSON.parse(opt.body));return {ok:true,json:async()=>({code:0,data:page([])})};
 },{expectedName:'unused'});
 await c.search('synthetic');
 assert.deepEqual(calls,[{query:'synthetic',cursor:'',knowledge_base_id:'configured'}]);
});

test('IMA omitted end marker with continuation follows cursor until explicit completion',async()=>{
 const response=await collectSearchCandidates({search:async(q,c)=>c?page([hit(second)]):{info_list:[hit(first)],next_cursor:'next'}},'synthetic');
 assert.equal(response.pages,2);assert.equal(response.candidates.size,2);assert.equal(response.pagination,'complete');
});
test('IMA missing both pagination signals never claims completeness',async()=>{
 const response=await liveEvidencePage([first],q,{clock:()=>now,client:{search:async()=>({info_list:[hit(first),{media_id:'other',title:'SYNTHETIC_PRIVATE'}]})}});
 assert.equal(response.status,'partial');assert.equal(response.pagination_complete,false);assert.equal(response.total,1);
 assert.equal(response.conclusions_supported,false);assert.equal(JSON.stringify(response).includes('SYNTHETIC_PRIVATE'),false);
});
test('HTTP live mode explicitly reports partial verified results without implying full search coverage',async()=>{
 const server=createServer({catalogPath:'synthetic',loadCatalog:async()=>[first],imaSearchClient:{search:async()=>({info_list:[hit(first)]})}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const response=await fetch('http://127.0.0.1:'+server.address().port+'/api/knowledge/search?q=synthetic');
  assert.equal(response.status,200);
  const result=await response.json();
  assert.equal(result.status,'partial');assert.equal(result.pagination_complete,false);assert.equal(result.total,1);
  assert.equal(result.conclusions_supported,false);
 }finally{await new Promise(resolve=>server.close(resolve))}
});
