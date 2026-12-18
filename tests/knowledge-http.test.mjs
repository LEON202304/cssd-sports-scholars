import test from 'node:test';import assert from 'node:assert/strict';import {createServer} from '../services/knowledge/server.mjs';
test('HTTP search denies unreviewed and expired records, deduplicates authorized fixtures and rejects invalid paging',async()=>{const fixture={title:'TEST ONLY',authors:'TEST',journal:'TEST',year:2020,license:{reviewed:true,evidence:'synthetic test fixture',actions:['metadata'],expiresAt:'2099-01-01'}};const server=createServer({catalogPath:'test-only',loadCatalog:async()=>[fixture,fixture,{title:'TEST denied'},{...fixture,title:'TEST expired',license:{...fixture.license,expiresAt:'2000-01-01'}}]});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));try{const base='http://127.0.0.1:'+server.address().port;const r=await fetch(base+'/api/knowledge/search?q=test&limit=1');assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');const data=await r.json();assert.equal(data.total,1);assert.equal(data.conclusions_supported,false);assert.equal(data.items[0].license,undefined);assert.equal((await fetch(base+'/api/knowledge/search?q=test&offset=-1')).status,400);assert.equal((await fetch(base+'/api/knowledge/search?q=test&limit=101')).status,400)}finally{await new Promise(resolve=>server.close(resolve))}});

test('P0 malformed HTTP parameters fail before catalog access',async()=>{
 let reads=0;
 const server=createServer({catalogPath:'test-only',loadCatalog:async()=>{reads++;return []}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const url='http://127.0.0.1:'+server.address().port+'/api/knowledge/search?';
  for(const param of ['q=test&year=abcd','q=test&year=9999','q=test&year=2020%0A','q=test&limit=1%0A','q=test&q=other','q=test&limit=1&limit=2','q=test&action=analysis','q=test&include=fulltext','q=test%00','q=%ZZ','q=%FF','q=test&offset=9007199254740992']){
   const res=await fetch(url+param);assert.equal(res.status,400,param);assert.deepEqual(await res.json(),{status:'invalid_query'});
  }
  assert.equal(reads,0);
 }finally{await new Promise(resolve=>server.close(resolve))}
});
test('P0 service errors do not disclose exception details or catalog paths',async()=>{
 const server=createServer({catalogPath:'SYNTHETIC_PRIVATE',loadCatalog:async()=>{throw Error('SYNTHETIC_PRIVATE')}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const res=await fetch('http://127.0.0.1:'+server.address().port+'/api/knowledge/search?q=test');
  assert.equal(res.status,503);assert.equal(res.headers.get('cache-control'),'no-store');
  assert.deepEqual(await res.json(),{status:'unavailable'});
 }finally{await new Promise(resolve=>server.close(resolve))}
});
test('P0 no full-text or analysis endpoint is exposed and missing configuration cannot read',async()=>{
 let reads=0;
 const server=createServer({loadCatalog:async()=>{reads++;return []}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
  const base='http://127.0.0.1:'+server.address().port;
  for(const path of ['/api/knowledge/analysis','/api/knowledge/fulltext']){
   const res=await fetch(base+path);assert.equal(res.status,404);assert.deepEqual(await res.json(),{status:'not_found'});
  }
  const res=await fetch(base+'/api/knowledge/search?q=test');assert.equal(res.status,503);assert.deepEqual(await res.json(),{status:'not_configured'});
  assert.equal(reads,0);
 }finally{await new Promise(resolve=>server.close(resolve))}
});
