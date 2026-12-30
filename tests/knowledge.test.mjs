import test from 'node:test';import assert from 'node:assert/strict';import {imaClient} from '../services/knowledge/ima.mjs';import {permitted,searchCatalog} from '../services/knowledge/policy.mjs';
test('missing credentials fail closed',async()=>{await assert.rejects(imaClient({},()=>{throw Error('network called')}).listBases(),/IMA_NOT_CONFIGURED/)});
test('IMA transport contract without network',async()=>{let calls=0;const c=imaClient({IMA_OPENAPI_CLIENTID:'test-only',IMA_OPENAPI_APIKEY:'test-only',IMA_KNOWLEDGE_BASE_ID:'test-only'},async(url,opt)=>{calls++;assert.equal(url,'https://ima.qq.com/openapi/wiki/v1/get_knowledge_list');assert.equal(opt.redirect,'error');assert.equal(JSON.parse(opt.body).knowledge_base_id,'test-only');return {ok:true,json:async()=>({code:0,data:[]})}});assert.deepEqual(await c.listItems(),[]);assert.equal(calls,1)});
test('unknown rights and unverified membership deny',()=>{assert.equal(permitted({},'metadata'),false);const r={license:{reviewed:true,evidence:'test-only',actions:['metadata','analysis'],expiresAt:'2099-01-01',commercial:true}};assert.equal(permitted(r,'metadata'),true);assert.equal(permitted(r,'analysis',{tier:'professional'}),false);assert.equal(permitted(r,'analysis',{tier:'professional',verified:true,expiresAt:'2099-01-01'}),true);assert.equal(permitted(r,'download',{tier:'professional',verified:true}),false);assert.equal(permitted(r,'metadata',{},Date.parse('2100-01-01')),false)});
test('empty catalog produces no invented results',()=>{assert.deepEqual(searchCatalog([],{q:'体育'}),[]);assert.throws(()=>searchCatalog([],{q:''}))});

const clock=Date.parse('2030-01-01T00:00:00Z');
const authorized={license:{reviewed:true,evidence:'synthetic',actions:['metadata','analysis'],expiresAt:'2030-01-01T00:00:01Z',commercial:true}};
const member={tier:'professional',verified:true,expiresAt:'2030-01-01T00:00:01Z'};
test('P0 authorization defaults to deny for unsupported actions and malformed licenses',()=>{
 for(const record of [null,{}, {license:null}, {license:{...authorized.license,reviewed:1}}, {license:{...authorized.license,evidence:'  '}}, {license:{...authorized.license,actions:'metadata'}}]){
  assert.equal(permitted(record,'metadata',{},clock),false);
 }
 for(const action of [undefined,null,'download','fulltext','unknown'])assert.equal(permitted(authorized,action,member,clock),false);
});
test('P0 invalid clock and malformed expiration must fail closed',()=>{
 for(const now of [NaN,Infinity,-Infinity,'0',null])assert.equal(permitted(authorized,'metadata',{},now),false);
 for(const expiresAt of [null,[],['2030-01-02'],new Date('2030-01-02'),2030,'2030-02-30','2030-01-02T00:00:00','2030-1-2']){
  assert.equal(permitted({license:{...authorized.license,expiresAt}},'metadata',{},clock),false);
 }
});
test('P0 exact expiration boundary for license and principal',()=>{
 const end=clock+1000;
 assert.equal(permitted(authorized,'metadata',{},end-1),true);
 assert.equal(permitted(authorized,'metadata',{},end),false);
 assert.equal(permitted(authorized,'metadata',{},end+1),false);
 assert.equal(permitted(authorized,'analysis',member,end-1),true);
 assert.equal(permitted(authorized,'analysis',{...member,expiresAt:'2030-01-01T00:00:00Z'},clock),false);
 assert.equal(permitted({...authorized,license:{...authorized.license,expiresAt:'2030-01-01'}},'metadata',{},clock),false);
});
test('P0 analysis requires independent explicit commercial and membership authorization',()=>{
 for(const principal of [null,{}, {tier:'free',verified:true,expiresAt:member.expiresAt},{...member,verified:1},{...member,tier:'unknown'},{...member,expiresAt:['2030-01-02']}])assert.equal(permitted(authorized,'analysis',principal,clock),false);
 for(const commercial of [false,undefined,1])assert.equal(permitted({license:{...authorized.license,commercial}},'analysis',member,clock),false);
 assert.equal(permitted({license:{...authorized.license,actions:['metadata']}},'analysis',member,clock),false);
});
test('P0 legacy search also rejects malformed query filters',()=>{
 for(const options of [null,{q:'test',year:'abcd'},{q:'test',year:2020},{q:'test',journal:[]},{q:'test\u0000'},{q:'test',journal:'x'.repeat(201)}])assert.throws(()=>searchCatalog([],options,clock),/INVALID_QUERY/);
});
test('P0 explicit timezone and leap-day expiry remain valid',()=>{
 for(const expiresAt of ['2032-02-29','2032-02-29T00:00:00+08:00','2032-02-29T00:00:00.123Z']){
  assert.equal(permitted({license:{...authorized.license,expiresAt}},'metadata',{},clock),true);
 }
 assert.equal(permitted({license:{...authorized.license,expiresAt:'2031-02-29'}},'metadata',{},clock),false);
 const record={license:{...authorized.license,expiresAt:'2030-01-01T08:00:00+08:00'}};
 assert.equal(permitted(record,'metadata',{},clock),false);
});

test('membership tiers follow unified auth (#109): free/professional/institution',()=>{const r={license:{reviewed:true,evidence:'test-only',actions:['analysis'],expiresAt:'2099-01-01',commercial:true}};const m=t=>({tier:t,verified:true,expiresAt:'2099-01-01'});assert.equal(permitted(r,'analysis',m('professional')),true);assert.equal(permitted(r,'analysis',m('institution')),true);for(const t of ['free','student','pro'])assert.equal(permitted(r,'analysis',m(t)),false)});
