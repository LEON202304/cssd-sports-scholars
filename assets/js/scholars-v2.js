/* Standalone read-only pilot. Never mutates CSSD_SCHOLAR_INDEX or window.S. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const Model = window.CSSD_V2_MODEL;
  const { DISC, CAT, collator, discKey, displayDisc, hasValue:nonempty } = Model;
  const PAGE_SIZE = 10;
  const format = new Intl.NumberFormat('zh-CN');
  const state = {query:'',disc:'',institution:'',category:'',hat:'',sort:'original',view:'list',page:1};
  const list = $('result-list');
  function node(tag, className, value) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (value !== undefined) e.textContent = String(value);
    return e;
  }
  function button(label, cls, onClick) {
    const b = node('button',cls,label); b.type = 'button'; b.addEventListener('click',onClick); return b;
  }
  function option(select,value,label){const o=node('option','',label);o.value=value;select.append(o);}
  const index = Array.isArray(window.CSSD_SCHOLAR_INDEX) ? window.CSSD_SCHOLAR_INDEX : [];
  const records = Model.prepare(index);
  const detailMap = new Map();
  const loading = new Map();
  const byId = new Map(records.map(r => [String(r.id),r]));
  let manifestPromise;
  let profileGeneration = 0;
  let previousFocus = null;
  const filters = [['discipline','disc'],['institution','institution'],['category','category'],['hat','hat'],['sort','sort']];
  function initOptions(){
    for(const d of [...new Set(records.map(discKey))].sort((a,b)=>collator.compare(DISC[a]||a,DISC[b]||b)))option($('discipline'),d,DISC[d]||d);
    for(const name of [...new Set(records.map(r=>r.institution).filter(Boolean))].sort(collator.compare))option($('institution'),name,name);
    for(const c of [...new Set(records.map(r=>r.cat).filter(Boolean))].sort((a,b)=>collator.compare(CAT[a]||a,CAT[b]||b)))option($('category'),c,CAT[c]||c);
  }
  function readURL(){
    const p = new URLSearchParams(location.search); state.query=(p.get('q')||'').slice(0,300);
    $('query').value=state.query;
    for(const [id,key] of filters){const value=p.get(key)||'';if([...$(id).options].some(o=>o.value===value)){$(id).value=value;state[key]=value;}}
    if(p.get('view')==='cards')state.view='cards';
    const page=Number(p.get('page'));if(Number.isSafeInteger(page)&&page>0)state.page=page;
  }
  function saveURL(){
    const p=new URLSearchParams();
    for(const [key,value] of Object.entries({q:state.query,disc:state.disc,institution:state.institution,category:state.category,hat:state.hat,sort:state.sort==='original'?'':state.sort,view:state.view==='list'?'':state.view,page:state.page===1?'':state.page})){
      if(value) p.set(key,String(value));
    }
    try{history.replaceState(null,'',location.pathname+(p.size?'?'+p.toString():'')+location.hash);}catch(_){}
  }
  function getResults(){return Model.query(records,state);}
  function createRow(r){
    const article=node('article','scholar-row');article.dataset.id=String(r.id);
    const mono=node('div','monogram',Array.from(r.n||'?')[0]);mono.setAttribute('aria-hidden','true');
    const info=node('div','scholar-info');
    const name=node('div','name-line');name.append(node('span','person-name',r.n||'姓名未登记'));
    if(r.e)name.append(node('span','en-name',r.e));
    info.append(name,node('div','meta-line',[r.institution||'机构未登记',r.title||'职称未登记',displayDisc(r)].join(' · ')));
    const open=button('查看档案','profile-action',()=>openProfile(r.id));open.setAttribute('aria-label','查看'+(r.n||'学者')+'档案');open.append(node('span','chevron'));
    article.append(mono,info,open);return article;
  }
  function setPage(page){state.page=page;render();$('results').scrollIntoView({block:'start',behavior:'auto'});$('results').focus({preventScroll:true});}
  function createPagination(total){
    const target=$('pagination');target.replaceChildren();if(total<=1)return;
    const prev=button('‹ 上一页','page-button',()=>setPage(state.page-1));prev.disabled=state.page===1;target.append(prev);
    const visible=new Set([1,total]);for(let n=Math.max(1,state.page-2);n<=Math.min(total,state.page+2);n++)visible.add(n);
    if(state.page<=3)for(let n=1;n<=Math.min(5,total);n++)visible.add(n);
    const sorted=[...visible].sort((a,b)=>a-b);let last=0;
    for(const n of sorted){if(n-last>1)target.append(node('span','page-ellipsis','…'));const b=button(n,'page-button',()=>setPage(n));if(n===state.page)b.setAttribute('aria-current','page');b.setAttribute('aria-label','第 '+n+' 页');target.append(b);last=n;}
    const next=button('下一页 ›','page-button',()=>setPage(state.page+1));next.disabled=state.page===total;target.append(next);
  }
  function render(){
    const rows=getResults(), total=Math.ceil(rows.length/PAGE_SIZE);
    state.page=Math.max(1,Math.min(state.page,total||1));
    $('result-number').textContent=format.format(rows.length);
    list.classList.toggle('cards',state.view==='cards');
    $('list-view').classList.toggle('active',state.view==='list');$('card-view').classList.toggle('active',state.view==='cards');
    $('list-view').setAttribute('aria-pressed',String(state.view==='list'));$('card-view').setAttribute('aria-pressed',String(state.view==='cards'));
    const summary=[state.query && '关键词：'+state.query,state.disc&&(DISC[state.disc]||state.disc),state.institution,state.category&&(CAT[state.category]||state.category),state.hat==='1'?'索引标记有称号':state.hat==='0'?'索引未标记称号':''].filter(Boolean);
    $('filter-summary').hidden=!summary.length;$('filter-summary').textContent=summary.length?'当前筛选：'+summary.join(' · '):'';
    list.replaceChildren();
    if(rows.length){
      const page=rows.slice((state.page-1)*PAGE_SIZE,state.page*PAGE_SIZE);const frag=document.createDocumentFragment();
      for(const r of page)frag.append(createRow(r));list.append(frag);
    }else{
      const empty=node('div','empty');empty.append(node('strong','','没有找到匹配的学者'),node('p','','尝试更换关键词，或减少筛选条件。'),button('清空筛选','',reset));list.append(empty);
    }
    list.setAttribute('aria-busy','false');createPagination(total);saveURL();
  }
  function reset(){state.query='';$('query').value='';for(const [id,key] of filters){$(id).selectedIndex=0;state[key]=$(id).value;}state.page=1;render();}
  function loadManifest(){
    if(window.CSSD_V2_EMBEDDED_MANIFEST)return Promise.resolve(window.CSSD_V2_EMBEDDED_MANIFEST);
    if(!manifestPromise)manifestPromise=fetch('scholars-manifest.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('manifest');return r.json();}).catch(e=>{manifestPromise=null;throw e;});
    return manifestPromise;
  }
  function chunkRecords(key,file){
    if(!/^scholars-chunk-[a-z0-9-]+\.js$/.test(file))return Promise.reject(Error('bad chunk path'));
    if(loading.has(key))return loading.get(key);
    const global='CSSD_SCHOLAR_CHUNK_'+key.toUpperCase().replace(/-/g,'_');
    const promise=new Promise((resolve,reject)=>{
      const apply=()=>{const arr=window[global];if(!Array.isArray(arr)){reject(Error('chunk malformed'));return;}
        for(const rec of arr){if(rec&&rec.id!==undefined)detailMap.set(String(rec.id),rec);}resolve(arr);
      };
      if(Array.isArray(window[global])){apply();return;}
      const script=document.createElement('script');script.src=file;script.async=true;script.onload=apply;script.onerror=()=>{script.remove();reject(Error('chunk load'));};document.head.append(script);
    }).catch(e=>{loading.delete(key);throw e;});
    loading.set(key,promise);return promise;
  }
  async function getDetail(r){
    if(detailMap.has(String(r.id)))return detailMap.get(String(r.id));
    const manifest=await loadManifest();
    const entries=Object.entries(manifest.chunks||{}).filter(([key,item])=>(item.parent||key)===discKey(r));
    if(!entries.length)return null;
    await Promise.all(entries.map(([key,item])=>chunkRecords(key,item.file)));
    return detailMap.get(String(r.id))||null;
  }
  function safeLink(value){
    try{const u=new URL(value);if(u.protocol==='http:'||u.protocol==='https:')return u.href;}catch(_){}return null;
  }
  function addField(dl,label,value){if(!nonempty(value))return;dl.append(node('dt','',label),node('dd','',value));}
  function renderProfile(r,detail,notice){
    const body=$('profile-body');body.replaceChildren();const d=Model.mergeDetail(r,detail);
    const dl=node('dl','profile-meta');
    addField(dl,'英文姓名',d.e);addField(dl,'所属机构',d.institution||'未登记');addField(dl,'院系',d.dept);addField(dl,'职称',d.title||'未登记');addField(dl,'学科方向',d.dL||displayDisc(r));
    body.append(dl);
    if(d.r){body.append(node('h3','','研究方向'),node('p','',d.r));}
    const hats=[...(Array.isArray(d.hats)?d.hats:[]),...(Array.isArray(d.hon)?d.hon:[])].filter(Boolean);
    if(hats.length){body.append(node('h3','','称号与记录（原库字段）'));const ul=node('ul');for(const h of [...new Set(hats)])ul.append(node('li','',h));body.append(ul);}
    if(d.sourceName||d.sourceDate){body.append(node('h3','','来源记录'),node('p','',[d.sourceName,d.sourceDate].filter(Boolean).join(' · ')));}
    const link=safeLink(d.url);if(link){const a=node('a','source-link','查看原库记录的外部链接');a.href=link;a.target='_blank';a.rel='noopener noreferrer';body.append(a);}
    if(notice)body.append(node('p','profile-notice',notice));
    const original=node('a','original-link','打开完整学者库');original.href='db.html#scholars';body.append(original);
  }
  async function openProfile(id){
    const r=byId.get(String(id));if(!r)return;
    const gen=++profileGeneration;
    previousFocus=document.activeElement;
    $('profile-name').textContent=r.n||'学者档案';
    renderProfile(r,null,'正在按学科加载已有详细资料…');
    if(!$('profile').open)$('profile').showModal();
    $('close-profile').focus();
    try{
      const detail=await getDetail(r);
      if(gen===profileGeneration&&$('profile').open)renderProfile(r,detail,detail?'资料来自仓库已有学者分片，未登记字段不推定。':'未能在学科分片中匹配详细记录，仅显示索引字段。');
    }catch(_){if(gen===profileGeneration&&$('profile').open)renderProfile(r,null,'详情暂未载入。仍可使用完整学者库核查。');}
  }
  $('close-profile').addEventListener('click',()=>$('profile').close());
  $('profile').addEventListener('close',()=>{profileGeneration++;if(previousFocus instanceof HTMLElement&&previousFocus.isConnected)previousFocus.focus();});
  $('profile').addEventListener('click',event=>{if(event.target===$('profile'))$('profile').close();});
  $('search-form').addEventListener('submit',e=>{e.preventDefault();state.query=$('query').value.trim().slice(0,300);state.page=1;render();});
  $('query').addEventListener('search',()=>{if(!$('query').value){state.query='';state.page=1;render();}});
  for(const [id,key] of filters)$(id).addEventListener('change',()=>{state[key]=$(id).value;state.page=1;render();});
  $('reset').addEventListener('click',reset);
  $('list-view').addEventListener('click',()=>{state.view='list';render();});
  $('card-view').addEventListener('click',()=>{state.view='cards';render();});
  if(!records.length){list.replaceChildren(node('p','empty','学者索引未加载，请刷新或返回原版学者库。'));list.setAttribute('aria-busy','false');return;}
  initOptions();readURL();render();
})();
