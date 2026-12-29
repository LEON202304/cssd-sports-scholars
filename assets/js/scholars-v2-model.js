/* Pure read-only scholar-index model shared by the UI and node tests. */
(function(root, factory){
  'use strict';
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  else root.CSSD_V2_MODEL=model;
})(typeof window!=='undefined'?window:globalThis, function(){
  'use strict';
  const DISC=Object.freeze({'sci':'运动人体科学','psych':'运动心理学','rehab':'运动医学与康复','pe':'体育教育学','mgmt':'体育管理学','trad':'民族传统体育学','train':'运动训练学','hu':'体育人文社会学','eng':'体育工程学','outdoor':'户外运动','other':'学科未登记'});
  const CAT=Object.freeze({'sports':'体育类专门院校','normal':'师范类院校','comprehensive':'综合类院校','medical':'医学院 / 附属医院','gov':'国家研究机构','985':'985 高校','211':'211 高校','cnki':'CNKI 来源记录','other':'其他类别'});
  const collator=new Intl.Collator('zh-CN');
  const normalize=x=>String(x??'').normalize('NFKC').trim().toLocaleLowerCase('zh-CN');
  const discKey=row=>row.disc||'other';
  const displayDisc=row=>DISC[discKey(row)]||row.disc||'学科未登记';
  const displayCat=row=>CAT[row.cat]||row.cat||'类别未登记';
  const hasValue=x=>x!==null&&x!==undefined&&x!==''&&(!Array.isArray(x)||x.length>0);
  function prepare(index){
    return index.map((r,original)=>({...r,original,search:normalize([r.n,r.e,r.institution,r.s,r.title,displayDisc(r),displayCat(r)].filter(Boolean).join(' '))}));
  }
  function query(records,state){
    const words=normalize(state.query).split(/\s+/).filter(Boolean);
    const rows=records.filter(r=>words.every(term=>r.search.includes(term))&&(!state.disc||discKey(r)===state.disc)&&(!state.institution||r.institution===state.institution)&&(!state.category||r.cat===state.category)&&(!state.hat||String(r.hasHat??0)===state.hat));
    if(state.sort==='name')rows.sort((a,b)=>collator.compare(a.n,b.n)||a.original-b.original);
    if(state.sort==='institution')rows.sort((a,b)=>collator.compare(a.institution,b.institution)||a.original-b.original);
    return rows;
  }
  function mergeDetail(index,detail){
    const out={...index};
    if(detail)for(const [k,v] of Object.entries(detail))if(hasValue(v))out[k]=v;
    return out;
  }
  return Object.freeze({DISC,CAT,collator,discKey,displayDisc,displayCat,hasValue,prepare,query,mergeDetail});
});
