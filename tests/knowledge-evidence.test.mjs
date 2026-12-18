import test from 'node:test';import assert from 'node:assert/strict';import {evidencePage} from '../services/knowledge/evidence.mjs';
test('empty catalog does not invent evidence',()=>{const r=evidencePage([],{q:'体育'});assert.equal(r.total,0);assert.equal(r.conclusions_supported,false);assert.deepEqual(r.items,[])});
test('unreviewed records are denied',()=>{assert.equal(evidencePage([{title:'TEST ONLY'}],{q:'test'}).total,0)});
test('invalid pagination fails closed',()=>{for(const offset of [-1,NaN,1.5])assert.throws(()=>evidencePage([],{q:'test',offset}));assert.throws(()=>evidencePage([],{q:'test',limit:101}))});

const fixture={title:'TEST synthetic evidence',authors:'TEST author',journal:'TEST journal',year:2020,license:{reviewed:true,evidence:'synthetic',actions:['metadata'],expiresAt:'2099-01-01'}};
test('P0 direct evidence search rejects malformed filters and unsafe paging',()=>{
 for(const options of [null,undefined,[],{q:'test',year:'abcd'},{q:'test',year:2020},{q:'test',journal:{}},{q:'test',journal:'x'.repeat(201)},{q:'test\u0000'},{q:'test',offset:Number.MAX_SAFE_INTEGER+1},{q:'test',limit:'1'}]){
  assert.throws(()=>evidencePage([fixture],options),/INVALID_QUERY/);
 }
});
test('P0 response is an explicit allowlist and refuses research conclusions even with matches',()=>{
 const sensitive={...fixture,id:'SYNTHETIC_PRIVATE',sourceTitle:'SYNTHETIC_PRIVATE',url:'SYNTHETIC_PRIVATE',fulltext:'SYNTHETIC_PRIVATE',abstract:'SYNTHETIC_PRIVATE',license:{...fixture.license,evidence:'SYNTHETIC_PRIVATE'},extra:{token:'SYNTHETIC_PRIVATE'}};
 const result=evidencePage([sensitive],{q:'test'});
 assert.equal(result.total,1);
 assert.deepEqual(Object.keys(result.items[0]).sort(),['authors','journal','title','year']);
 assert.equal(JSON.stringify(result).includes('SYNTHETIC_PRIVATE'),false);
 assert.equal(result.evidence_level,'bibliographic_metadata_only');
 assert.equal(result.conclusions_supported,false);
});
test('P0 no authorization is inferred from analysis-only rights or malformed clocks',()=>{
 const analysisOnly={...fixture,license:{...fixture.license,actions:['analysis'],commercial:true}};
 assert.equal(evidencePage([analysisOnly],{q:'test'}).total,0);
 assert.equal(evidencePage([fixture],{q:'test'},NaN).total,0);
});


test('P1 exact title outranks prefix, substring, author and journal matches before paging',()=>{
 const rows=[
 {...fixture,title:'Other journal',journal:'target'},
 {...fixture,title:'Other author',authors:'target'},
 {...fixture,title:'A target study'},
 {...fixture,title:'Target study'},
 {...fixture,title:'ＴＡＲＧＥＴ'}
 ];
 const result=evidencePage(rows,{q:'target',limit:2});
 assert.deepEqual(result.items.map(x=>x.title),['ＴＡＲＧＥＴ','Target study']);
 assert.equal(result.total,5);assert.equal(result.next_offset,2);
 assert.deepEqual(evidencePage(rows,{q:'target',offset:2}).items.map(x=>x.title),['A target study','Other author','Other journal']);
});
test('P1 deterministic ranking and duplicate representative independent of input order',()=>{
 const rows=[{...fixture,title:'Target B',year:2021},{...fixture,title:'Target A',year:2021},{...fixture,title:'target a',year:2021},{...fixture,title:'Target Z',year:2022}];
 const result=evidencePage(rows,{q:'target'});
 assert.deepEqual(result,evidencePage([...rows].reverse(),{q:'target'}));
 assert.deepEqual(result.items.map(x=>x.title),['Target Z','Target A','Target B']);
 assert.equal(result.total,3);
});
test('P1 ranking never promotes unauthorized exact matches or changes evidence level',()=>{
 const result=evidencePage([{...fixture,title:'target',license:null},{...fixture,title:'Target permitted'}],{q:'target'});
 assert.equal(result.total,1);assert.equal(result.items[0].title,'Target permitted');assert.equal(result.conclusions_supported,false);
});

test('P1 evidence scope is explicit even for empty results and never implies fulltext verification',()=>{
 for(const rows of [[],[fixture]]){
  const result=evidencePage(rows,{q:'test'});
  assert.deepEqual(result.evidence_scope,{source:'authorized_catalog',verification:'metadata_only',fulltext_reviewed:false,conclusion_status:'insufficient_evidence',result_count_scope:'matched_authorized_metadata'});
  assert.equal(result.conclusions_supported,false);
 }
});
