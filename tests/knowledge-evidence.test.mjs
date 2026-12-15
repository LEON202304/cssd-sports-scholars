import test from 'node:test';import assert from 'node:assert/strict';import {evidencePage} from '../services/knowledge/evidence.mjs';
test('empty catalog does not invent evidence',()=>{const r=evidencePage([],{q:'体育'});assert.equal(r.total,0);assert.equal(r.conclusions_supported,false);assert.deepEqual(r.items,[])});
test('unreviewed records are denied',()=>{assert.equal(evidencePage([{title:'TEST ONLY'}],{q:'test'}).total,0)});
test('invalid pagination fails closed',()=>{for(const offset of [-1,NaN,1.5])assert.throws(()=>evidencePage([],{q:'test',offset}));assert.throws(()=>evidencePage([],{q:'test',limit:101}))});
