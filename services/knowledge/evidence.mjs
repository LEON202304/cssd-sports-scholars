import {permitted} from './policy.mjs';
const norm=s=>s.normalize('NFKC').trim().toLowerCase();
export function evidencePage(records,{q,year='',journal='',offset=0,limit=20},now=Date.now()){
 if(typeof q!=='string'||!q.trim()||q.length>200||!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(limit)||limit<1||limit>100)throw Error('INVALID_QUERY');
 const term=norm(q),seen=new Set(),matches=[];
 for(const r of records){if(!permitted(r,'metadata',{},now)||typeof r.title!=='string'||!r.title.trim())continue;
 if(year&&String(r.year)!==year||journal&&!norm(String(r.journal||'')).includes(norm(journal)))continue;
 if(![r.title,r.authors,r.journal].filter(x=>typeof x==='string').some(x=>norm(x).includes(term)))continue;
 const item={title:r.title,authors:typeof r.authors==='string'?r.authors:null,journal:typeof r.journal==='string'?r.journal:null,year:Number.isInteger(r.year)?r.year:null};
 const key=JSON.stringify(Object.values(item).map(x=>typeof x==='string'?norm(x):x));if(seen.has(key))continue;seen.add(key);matches.push(item)}
 return {status:'ready',evidence_level:'bibliographic_metadata_only',total:matches.length,offset,limit,items:matches.slice(offset,offset+limit),next_offset:offset+limit<matches.length?offset+limit:null,conclusions_supported:false};
}
