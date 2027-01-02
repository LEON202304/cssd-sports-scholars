/* === assets/js/inline-07.b6643fd1.js === */

/* ══ CNKI 数据懒加载器（v4.9 · 性能）══
   仅当用户真正进入需要 CNKI_P / CNKI_JNL 的视图时才拉取该脚本。
   两个消费方 cnkiInitOnce() / renderAcademicNews() 都会调用 _cnkiLoad()，
   并在 Promise 完成后重入自身（等价于原来的 160ms 轮询重试，但更精确、无空转）。
   失败时置 _cnkiFail=true，页面降级为「不含 CNKI 论文」的正常渲染，不会白屏或死循环。 */
var _cnkiLoadP=null,_cnkiFail=false;
function _cnkiLoad(){
  if(typeof CNKI_P!=='undefined'){
    try{ if(window.cssdFillSiteKpis) window.cssdFillSiteKpis(); }catch(e){}
    return Promise.resolve();
  }
  if(_cnkiFail)return Promise.reject(new Error('cnki-load-failed'));
  if(_cnkiLoadP)return _cnkiLoadP;
  _cnkiLoadP=new Promise(function(res,rej){
    var s=document.createElement('script');
    s.src='sports-cnki-data.dd0ed3f5.js';
    s.async=true;
    s.onload=function(){
      if(typeof CNKI_P!=='undefined'){
        try{ if(window.cssdFillSiteKpis) window.cssdFillSiteKpis(); }catch(e){}
        res();
      }
      else{_cnkiFail=true;_cnkiLoadP=null;rej(new Error('cnki-empty'));}
    };
    s.onerror=function(){_cnkiFail=true;_cnkiLoadP=null;rej(new Error('cnki-load-failed'));};
    document.head.appendChild(s);
  });
  return _cnkiLoadP;
}


var _cnkiFilt=[],_cnkiPg=0,_cnkiPS=30,_cnkiRdy=false;
var _CNKI_BASE='https://kns.cnki.net/kcms2/article/abstract?v=';
var _CNKI_SUFF='&uniplatform=NZKPT&language=CHS';
function _cEsc(s){return(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/'/g,'&#39;');}
function cnkiInitOnce(){
  if(_cnkiRdy)return;
  if(typeof CNKI_P==='undefined'){
    if(_cnkiFail)return;
    var info0=document.getElementById('cnkiInfo');
    if(info0&&!info0.textContent)info0.textContent='正在加载论文库…';
    _cnkiLoad().then(function(){cnkiInitOnce();},function(){
      if(info0)info0.textContent='论文库加载失败，请刷新页面重试。';
    });
    return;
  }
  _cnkiRdy=true;
  var sel=document.getElementById('cnkiJnlSel');
  CNKI_JNL.forEach(function(j,i){var o=document.createElement('option');o.value=i;o.textContent=j;sel.appendChild(o);});
  var yrs=[...new Set(CNKI_P.map(function(p){return p[3]?p[3].slice(0,4):'';}).filter(Boolean))].sort().reverse();
  var ySel=document.getElementById('cnkiYearSel');
  yrs.forEach(function(y){var o=document.createElement('option');o.value=y;o.textContent=y+'年';ySel.appendChild(o);});
  cnkiFilter();
  try{ if(window.cssdFillSiteKpis) window.cssdFillSiteKpis(); }catch(e){}
}
function cnkiFilter(){
  if(typeof CNKI_P==='undefined')return;
  var q=(document.getElementById('cnkiSearch').value||'').trim().toLowerCase();
  var jf=document.getElementById('cnkiJnlSel').value;
  var yf=document.getElementById('cnkiYearSel').value;
  _cnkiFilt=CNKI_P.filter(function(p){
    if(jf!==''&&String(p[2])!==jf)return false;
    if(yf&&(!p[3]||p[3].slice(0,4)!==yf))return false;
    if(q){var h=(p[0]+p[1]).toLowerCase();if(!h.includes(q))return false;}
    return true;
  });
  _cnkiPg=0;_cnkiRender();
}
function _cnkiRender(){
  var st=_cnkiPg*_cnkiPS,tot=_cnkiFilt.length;
  var rows=_cnkiFilt.slice(st,st+_cnkiPS);
  document.getElementById('cnkiInfo').textContent='共 '+tot+' 篇，显示第 '+(tot?st+1:0)+'–'+Math.min(st+_cnkiPS,tot)+' 篇';
  document.getElementById('cnkiTbody').innerHTML=rows.map(function(p){
    var url=p[4]?_CNKI_BASE+p[4]+_CNKI_SUFF:'';
    var title=String(p[0]||'');
    var tAttr=' title="'+_cEsc(title)+'"';
    var tHtml=url?'<a href="'+url+'" target="_blank" rel="noopener" class="cnki-title-link"'+tAttr+'>'+_cEsc(title)+'</a>':'<span class="cnki-title-link cnki-title-text"'+tAttr+'>'+_cEsc(title)+'</span>';
    var names=String(p[1]||'').split(/[;；,，、]+/).filter(function(x){return x;});
    var aHtml;
    if(!names.length){aHtml='<span class="cnki-author-empty"><span aria-hidden="true">—</span><span class="sr-only">作者待补</span></span>';}
    else{aHtml=names.slice(0,3).map(function(n){return'<span class="cnki-author-link" role="button" tabindex="0" data-name="'+_cEsc(n)+'">'+_cEsc(n)+'</span>';}).join('、')+(names.length===1?'<span class="cnki-first-author">第一作者</span>':'');}
    var sHtml='<a class="cnki-search-link" href="https://kns.cnki.net/kns8s/defaultresult/index?kw='+encodeURIComponent(title)+'" target="_blank" rel="noopener" title="在知网按题目搜索">知网搜索</a>';
    var meta='<span class="cnki-meta-authors">'+aHtml+'</span><span class="cnki-dot">·</span><span class="cnki-meta-jnl">'+_cEsc(CNKI_JNL[p[2]]||'')+'</span><span class="cnki-dot">·</span><span class="cnki-meta-date">'+_cEsc(p[3]||'—')+'</span>'+sHtml;
    return'<tr class="cnki-item"><td><div class="cnki-l1">'+tHtml+'</div><div class="cnki-l2">'+meta+'</div></td></tr>';
  }).join('');
  var tp=Math.ceil(tot/_cnkiPS);
  document.getElementById('cnkiPager').innerHTML=(tot>_cnkiPS
    ?'<button onclick="_cnkiNav(-1)" '+(_cnkiPg===0?'disabled':'')+'>◀ 上页</button>'
     +'<span>第 '+(_cnkiPg+1)+' / '+tp+' 页</span>'
     +'<button onclick="_cnkiNav(1)" '+(_cnkiPg>=tp-1?'disabled':'')+'>下页 ▶</button>'
    :'');
}
function _cnkiNav(d){
  _cnkiPg=Math.max(0,Math.min(Math.ceil(_cnkiFilt.length/_cnkiPS)-1,_cnkiPg+d));
  _cnkiRender();
  var el=document.getElementById('jnl-panel-cnki');
  if(el)el.scrollIntoView({behavior:'smooth',block:'start'});
}


var academicNewsFilter='all';
function anEsc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function anFmtDate(d){
  var y=d.getFullYear(),m=d.getMonth()+1,day=d.getDate();
  return y+'年'+m+'月'+day+'日';
}
function anIsoDate(d){
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
function anDaySeed(d){
  var start=new Date(d.getFullYear(),0,0);
  return Math.floor((d-start)/86400000);
}
function anRotate(list,count,seed){
  if(!list.length)return [];
  var out=[],start=seed%list.length;
  for(var i=0;i<Math.min(count,list.length);i++)out.push(list[(start+i)%list.length]);
  return out;
}
function anTypeMeta(type){
  return {
    paper:['论文','#2E9A89'],
    journal:['期刊','#2C6E9E'],
    project:['项目','#f59e0b'],
    event:['会议','#10b981']
  }[type]||['动态','#2E9A89'];
}
function anOpen(item){
  if(item.url) window.open(item.url,'_blank','noopener');
  else if(item.type==='paper'){go('journals');setTimeout(function(){jnlSwitchTab('cnki');cnkiInitOnce();},80);}
  else if(item.type==='project')go('projects');
  else if(item.type==='journal')go('journals');
}
function anBuildItems(){
  var today=new Date(),seed=anDaySeed(today);
  var paperBase=(typeof CNKI_P!=='undefined'?CNKI_P:[]).slice().filter(function(p){return p&&p[0];})
    .sort(function(a,b){return String(b[3]||'').localeCompare(String(a[3]||''));});
  var papers=anRotate(paperBase.slice(0,180),10,seed).map(function(p){
    return {
      type:'paper',
      date:p[3]||'最新',
      title:p[0],
      desc:(p[1]?'作者：'+p[1]+' · ':'')+(typeof CNKI_JNL!=='undefined'&&CNKI_JNL[p[2]]?'来源：'+CNKI_JNL[p[2]]:'体育学核心期刊论文'),
      url:p[4]&&typeof _CNKI_BASE!=='undefined'?_CNKI_BASE+p[4]+_CNKI_SUFF:'',
      action:'阅读论文'
    };
  });
  var journals=[];
  if(typeof JNL_INT!=='undefined'){
    journals=journals.concat(anRotate(JNL_INT.slice(0,16),4,seed+3).map(function(j){
      return {type:'journal',date:'投稿关注',title:j.name,desc:(j.abbr||'')+' · '+(j.jcrQ?'JCR '+j.jcrQ+' · ':'')+(j.scope||j.note||'国际体育学相关期刊'),url:j.url,action:'访问期刊'};
    }));
  }
  if(typeof JNL_CN!=='undefined'){
    journals=journals.concat(anRotate(JNL_CN,4,seed+7).map(function(j){
      return {type:'journal',date:'国内期刊',title:j.name,desc:(j.host||'')+' · '+(j.field||j.desc||'国内体育学期刊'),url:j.url,action:/nppa\.gov\.cn/.test(j.url)?'登记信息':'访问官网'};
    }));
  }
  var projectBase=(typeof NOPSS_SPORTS_PROJECTS!=='undefined'?NOPSS_SPORTS_PROJECTS:[]).slice()
    .sort(function(a,b){return String(b.approvedDate||b.year||'').localeCompare(String(a.approvedDate||a.year||''));});
  var projects=anRotate(projectBase.slice(0,80),6,seed+11).map(function(p){
    return {type:'project',date:p.approvedDate||p.year||'项目',title:p.projectTitle||p.title||'体育学项目',desc:(p.category||'项目')+' · '+(p.applicant||'负责人待核')+' · '+(p.unit||'单位待核'),url:p.articleUrl||'',action:'查看项目'};
  });
  var eventTopics=['体育强国建设与学校体育高质量发展','数智化、生成式人工智能与体育治理','运动促进健康与慢病干预','体教融合与青少年体质健康','竞技体育训练监控与运动表现','体育产业、赛事经济与城市更新'];
  var events=anRotate(eventTopics,4,seed+17).map(function(t,i){
    return {type:'event',date:'会议线索',title:t,desc:'建议关注相关学会年会、专题研讨与期刊征稿方向；可在论文库中检索同主题最新成果。',url:'',action:'检索主题'};
  });
  return papers.concat(journals,projects,events);
}
function setAcademicNewsFilter(filter){
  academicNewsFilter=filter||'all';
  document.querySelectorAll('.an-tab').forEach(function(b){b.classList.toggle('on',b.dataset.anFilter===academicNewsFilter);});
  renderAcademicNews();
}
function renderAcademicNews(force){
  var root=document.getElementById('vw-academicnews');
  if(!root)return;
  if(typeof CNKI_P==='undefined'&&!_cnkiFail){
    /* CNKI 数据未加载 → 触发按需加载，完成后重入本函数。
       失败时置 _cnkiFail 并重入一次，走下面的降级渲染（不含 CNKI 论文）。 */
    var st0=document.getElementById('anStream');
    if(st0&&!st0.childElementCount)st0.innerHTML='<div class="empty"><div class="emico">⏳</div><h3>正在加载学术动态…</h3><p>首次进入需拉取论文索引，稍候片刻。</p></div>';
    _cnkiLoad().then(function(){renderAcademicNews(force);},function(){_cnkiFail=true;renderAcademicNews(force);});
    return;
  }
  var today=new Date(),seed=anDaySeed(today),items=anBuildItems();
  var filtered=academicNewsFilter==='all'?items:items.filter(function(x){return x.type===academicNewsFilter;});
  var papers=(typeof CNKI_P!=='undefined'?CNKI_P.length:0);
  var journals=(typeof JNL_CN!=='undefined'?JNL_CN.length:0)+(typeof JNL_INT!=='undefined'?JNL_INT.length:0);
  var projects=(typeof NOPSS_SPORTS_PROJECTS!=='undefined'?NOPSS_SPORTS_PROJECTS.length:0);
  var topics=new Set(items.map(function(x){return x.type;})).size;
  var setText=function(id,v){var el=document.getElementById(id);if(el)el.textContent=v;};
  setText('anToday',anFmtDate(today));
  setText('anRefreshNote',(force?'刚刚刷新 · ':'')+'每日按本地日期自动更新');
  var _fmt=window.cssdFormatNumber||function(n){return Number(n).toLocaleString('zh-CN');};
  setText('anKpiPapers',_fmt(papers));
  setText('anKpiJournals',_fmt(journals));
  setText('anKpiProjects',_fmt(projects));
  setText('anKpiTopics',_fmt(topics));
  setText('anBrief','今日主题：'+anRotate(['数智体育','运动健康','学校体育','体育产业','训练科学','体育治理'],3,seed).join(' · '));
  var anLatest=items.filter(function(x){return x.latest;});
  var spotlight=anLatest.length>=3?anLatest.slice(0,3):anRotate(items,3,seed+23);
  var spotEl=document.getElementById('anSpotlight');
  if(spotEl)spotEl.innerHTML=spotlight.map(function(item){
    var meta=anTypeMeta(item.type);
    return '<article class="an-card" style="--an-c:'+meta[1]+'"><span class="an-card-type">'+meta[0]+'</span><h3>'+anEsc(item.title)+'</h3><p>'+anEsc(item.desc)+'</p><a href="javascript:void(0)" data-an-spot>查看详情 ↗</a></article>';
  }).join('');
  if(spotEl)spotEl.querySelectorAll('[data-an-spot]').forEach(function(a,i){a.onclick=function(){anOpen(spotlight[i]);};});
  var stream=document.getElementById('anStream');
  if(stream)stream.innerHTML=(filtered.length?filtered.slice(0,18):[]).map(function(item,i){
    var meta=anTypeMeta(item.type);
    return '<article class="an-news" style="--an-c:'+meta[1]+'"><div><div class="an-news-date">'+anEsc(item.date)+'</div><span class="an-news-type">'+meta[0]+'</span></div><div><h3>'+anEsc(item.title)+'</h3><p>'+anEsc(item.desc)+'</p></div><div class="an-news-act"><button data-an-idx="'+i+'">'+anEsc(item.action||'查看')+'</button></div></article>';
  }).join('') || '<div class="empty"><div class="emico"></div><h3>暂无匹配动态</h3><p>请切换其他分类查看。</p></div>';
  if(stream)stream.querySelectorAll('button[data-an-idx]').forEach(function(btn){btn.onclick=function(){anOpen(filtered[Number(this.dataset.anIdx)]);};});
  var sources=document.getElementById('anSourceLinks');
  if(sources){
    var sourceActions=[
      ['CNKI体育学最新论文',function(){go('journals');setTimeout(function(){jnlSwitchTab('cnki');cnkiInitOnce();},80);}],
      ['国家社科基金项目库',function(){go('projects');}],
      ['国内外体育学期刊',function(){go('journals');}],
      ['CSSD学者全库检索',function(){openGlobalSearch();}]
    ];
    sources.innerHTML=sourceActions.map(function(x,i){return '<button type="button" data-an-source="'+i+'"><span>'+x[0]+'</span><span>↗</span></button>';}).join('');
    sources.querySelectorAll('[data-an-source]').forEach(function(btn){btn.onclick=sourceActions[Number(btn.dataset.anSource)][1];});
  }
}
window.addEventListener('load',function(){if(document.getElementById('vw-academicnews')&&document.getElementById('vw-academicnews').classList.contains('on'))renderAcademicNews();});


/* P0 迭代 A · 头像 fallback 安全网：无汉字/数字 i 一律重算为首字 */
(function(){
  function avatarInitial(name){
    var n=String(name==null?'':name).trim();
    if(!n)return '学';
    var m=n.match(/[\u4e00-\u9fff\u3400-\u4dbf]/);
    if(m)return m[0];
    var ch=n.charAt(0);
    return /^\d$/.test(ch)?'学':ch;
  }
  function run(){
    if(typeof S==='undefined'||!S||!S.length)return;
    for(var i=0;i<S.length;i++){
      var s=S[i]; if(!s)continue;
      var cur=s.i;
      if(typeof cur!=='string'||!cur||/^\d+$/.test(String(cur))) s.i=avatarInitial(s.n);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);
  else run();
  window.addEventListener('load',run);
})();


/* ══ v4.8 · 可收起筛选栏 Collapsible Filter Bar ══ */
(function(){
  var ctlb=document.querySelector('.ctlb');
  if(!ctlb)return;
  var cr1=ctlb.querySelector('.cr1');
  if(!cr1)return;
  var pinned=false;
  var btn=document.createElement('button');
  btn.id='fltToggle';
  btn.type='button';
  btn.title='展开 / 收起筛选条件';
  btn.innerHTML='⚙ 筛选 <span class="fbadge" id="fltBadge">0</span> <span id="fltArrow">▴</span>';
  btn.addEventListener('click',function(){
    if(ctlb.classList.contains('slim')){ctlb.classList.remove('slim');pinned=true;}
    else{ctlb.classList.add('slim');pinned=false;}
    syncUI();
  });
  cr1.appendChild(btn);
  function activeCount(){
    var n=0;
    ctlb.querySelectorAll('.cr1 .on,.cr2 .on,.cr3 .on').forEach(function(el){
      var d=el.dataset||{};
      var vals=[d.disc,d.gdisc,d.hat,d.prov,d.inst,d.cat,d.role];
      var isAll=vals.some(function(v){return v==='all';});
      var hasVal=vals.some(function(v){return v&&v!=='all';});
      if(hasVal&&!isAll)n++;
    });
    return n;
  }
  function syncUI(){
    var slim=ctlb.classList.contains('slim');
    var a=document.getElementById('fltArrow');
    if(a)a.textContent=slim?'▾':'▴';
    var b=document.getElementById('fltBadge');
    if(b){var n=activeCount();b.textContent=n;b.classList.toggle('show',n>0);}
  }
  ctlb.addEventListener('click',function(){setTimeout(syncUI,50);});
  var ticking=false;
  window.addEventListener('scroll',function(){
    if(ticking)return;
    ticking=true;
    requestAnimationFrame(function(){
      var y=window.scrollY;
      if(y>360&&!pinned&&!ctlb.classList.contains('slim')){ctlb.classList.add('slim');syncUI();}
      else if(y<=120&&(ctlb.classList.contains('slim')||pinned)){ctlb.classList.remove('slim');pinned=false;syncUI();}
      ticking=false;
    });
  },{passive:true});
  syncUI();
})();


/* ══ v4.9 · 当前筛选摘要条 Active Filter Summary ══ */
/* 第五轮：学者数据脚本已改为 defer，renderSc 在解析期尚未定义。
   改用「命名 IIFE 自注册」——首次执行发现数据未就绪时，挂到 DOMContentLoaded
   （defer 脚本一定早于它执行）再跑一次，行为与改造前一致。 */
(function cssdActiveFiltersInit(){
  if(typeof renderSc!=='function'){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',cssdActiveFiltersInit,{once:true});
    return;
  }
  var DLAB={psych:'运动心理学',sci:'运动人体科学',hu:'体育人文社会学',train:'运动训练学',trad:'民族传统体育学',mgmt:'体育管理学',rehab:'运动康复学',pe:'体育教育学',eng:'体育工程学',pet:'体育教育训练学',law:'体育法',outdoor:'户外运动学'};
  var CLAB={sports:'体育专业院校',normal:'师范类院校',comprehensive:'综合类院校',medical:'医疗机构',gov:'科研机构','985':'985高校','211':'211高校',cnki:'CNKI导入'};
  var GENL={male:'男',female:'女'};
  var GLAB={};
  try{ for(var k in GRAD_DISC_GROUPS) GLAB[k]=GRAD_DISC_GROUPS[k].label; }catch(e){}
  var RLAB=(typeof RL!=='undefined')?RL:{};
  function esc(s){return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m];});}
  function gv(name){
    try{
      switch(name){
        case 'q': return typeof q!=='undefined'?q:'';
        case 'discGroup': return typeof discGroup!=='undefined'?discGroup:'';
        case 'disc': return typeof disc!=='undefined'?disc:'';
        case 'hat': return typeof hat!=='undefined'?hat:'';
        case 'cat': return typeof cat!=='undefined'?cat:'';
        case 'prov': return typeof prov!=='undefined'?prov:'';
        case 'inst': return typeof inst!=='undefined'?inst:'';
        case 'gender': return typeof gender!=='undefined'?gender:'';
        case 'role': return typeof role!=='undefined'?role:'';
        default: return '';
      }
    }catch(e){ return ''; }
  }
  function build(){
    var host=document.getElementById('activeFilters');
    if(!host) return;
    var parts=[];
    var q=gv('q'), dg=gv('discGroup'), dc=gv('disc'), ht=gv('hat'),
        ct=gv('cat'), pv=gv('prov'), it=gv('inst'), gd=gv('gender'), rl=gv('role');
    if(q)  parts.push(['q','搜索',q]);
    if(dg) parts.push(['discGroup','大类',GLAB[dg]||dg]);
    if(dc) parts.push(['disc','学科',DLAB[dc]||dc]);
    if(ht) parts.push(['hat','称号',ht]);
    if(ct) parts.push(['cat','类型',CLAB[ct]||ct]);
    if(pv) parts.push(['prov','省份',pv]);
    if(it) parts.push(['inst','机构',it]);
    if(gd) parts.push(['gender','性别',GENL[gd]||gd]);
    if(rl) parts.push(['role','身份',RLAB[rl]||rl]);
    if(!parts.length){ host.style.display='none'; host.innerHTML=''; return; }
    host.style.display='flex';
    host.innerHTML='<span class="aflabel">当前筛选</span>'+
      parts.map(function(p){
        return '<span class="afchip" data-k="'+p[0]+'" title="移除此筛选">'+
          esc(p[1])+'：<b>'+esc(p[2])+'</b><span class="afx" role="button" aria-label="移除">×</span></span>';
      }).join('')+
      '<button class="afclear" type="button">清除全部 ('+parts.length+')</button>';
  }
  function clearOne(k){
    try{
      if(k==='q'){ q=''; var e=document.getElementById('qinp'); if(e)e.value=''; }
      else if(k==='cat'){ cat=''; var e2=document.getElementById('fcat'); if(e2)e2.value=''; }
      else if(k==='prov'){ prov=''; var e3=document.getElementById('fprov'); if(e3)e3.value=''; }
      else if(k==='inst'){ inst=''; var e4=document.getElementById('fins'); if(e4)e4.value=''; }
      else if(k==='gender'){ gender=''; var e5=document.getElementById('fgen'); if(e5)e5.value=''; }
      else if(k==='disc'){ disc=''; }
      else if(k==='discGroup'){ discGroup=''; }
      else if(k==='hat'){ hat=''; }
      else if(k==='role'){ role=''; }
    }catch(e){}
    renderSc();
  }
  function ensureHost(){
    if(document.getElementById('activeFilters')) return;
    var grid=document.getElementById('scgrid');
    if(!grid||!grid.parentNode) return;
    var host=document.createElement('div');
    host.id='activeFilters'; host.className='active-filters'; host.style.display='none';
    var ri=document.getElementById('rinfo');
    if(ri&&ri.parentNode){ ri.parentNode.insertBefore(host, ri.nextSibling); }
    else { grid.parentNode.insertBefore(host, grid); }
    host.addEventListener('click',function(e){
      if(e.target.closest('.afclear')){ if(typeof clrAll==='function')clrAll(); return; }
      var chip=e.target.closest('.afchip');
      if(chip&&(e.target.classList.contains('afx')||e.target.closest('.afx'))){ clearOne(chip.dataset.k); }
    });
  }
  var _orig=renderSc;
  renderSc=function(){ var r=_orig.apply(this,arguments); try{ ensureHost(); build(); }catch(e){} return r; };
  try{ ensureHost(); build(); }catch(e){}
})();


/* ══════ v5.0 · 全国精品课程专栏 National Sports MOOC / 国家级一流课程（updated 64门）══════ */
(function(){
  var CATS=[["体育基础理论", "#A23B4E"], ["运动人体科学", "#2E9A89"], ["运动训练与竞赛", "#C8A24B"], ["运动健康与康复", "#F97316"], ["大学体育", "#3E82B0"], ["体育舞蹈与艺术", "#A23B4E"], ["传统体育与武术", "#2C6E9E"], ["健身与体能", "#22C55E"]];
  var CMAP={}; CATS.forEach(function(c){CMAP[c[0]]=c[1];});
  var COURSES=[{"n":"体育概论","sch":"华南师范大学","t":"邓星华","plat":"中国大学MOOC","enr":"3万+","wk":"10","top":0,"cat":"体育基础理论","u":"https://www.icourse163.org/search.htm?search=%E4%BD%93%E8%82%B2%E6%A6%82%E8%AE%BA"},{"n":"体育概论","sch":"华东师范大学","t":"李琳","plat":"中国大学MOOC","enr":"5000+","wk":"14","top":0,"cat":"体育基础理论","u":"https://www.icourse163.org/search.htm?search=%E4%BD%93%E8%82%B2%E6%A6%82%E8%AE%BA"},{"n":"体育与社会","sch":"武汉体育学院","t":"张德胜","plat":"学堂在线","enr":"80万+","wk":"24","top":1,"cat":"体育基础理论","u":"https://www.xuetangx.com/search?query=%E4%BD%93%E8%82%B2%E4%B8%8E%E7%A4%BE%E4%BC%9A"},{"n":"体育心理学","sch":"扬州大学","t":"陈爱国","plat":"中国大学MOOC","enr":"3万+","wk":"17","top":1,"cat":"体育基础理论","u":"https://www.icourse163.org/search.htm?search=%E4%BD%93%E8%82%B2%E5%BF%83%E7%90%86%E5%AD%A6"},{"n":"体育舞蹈与文化","sch":"大连理工大学","t":"刘君","plat":"中国大学MOOC","enr":"3万+","wk":"14","top":1,"cat":"体育基础理论","u":"https://www.icourse163.org/search.htm?search=%E4%BD%93%E8%82%B2%E8%88%9E%E8%B9%88%E4%B8%8E%E6%96%87%E5%8C%96"},{"n":"学校体育学","sch":"上海体育大学","t":"唐炎","plat":"中国大学MOOC","enr":"5万+","wk":"18","top":1,"cat":"体育基础理论","u":"https://www.icourse163.org/search.htm?search=%E5%AD%A6%E6%A0%A1%E4%BD%93%E8%82%B2%E5%AD%A6"},{"n":"学校体育学","sch":"浙江大学","t":"于可红","plat":"中国大学MOOC","enr":"3万+","wk":"27","top":1,"cat":"体育基础理论","u":"https://www.icourse163.org/search.htm?search=%E5%AD%A6%E6%A0%A1%E4%BD%93%E8%82%B2%E5%AD%A6"},{"n":"运动生理学","sch":"北京体育大学","t":"汪军","plat":"中国大学MOOC","enr":"5万+","wk":"12","top":1,"cat":"运动人体科学","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E7%94%9F%E7%90%86%E5%AD%A6"},{"n":"运动生理学","sch":"湖南师范大学","t":"汤长发","plat":"智慧树","enr":"7万+","wk":"26","top":1,"cat":"运动人体科学","u":"https://www.zhihuishu.com/"},{"n":"运动生理学","sch":"苏州大学","t":"张林","plat":"中国大学MOOC","enr":"7万+","wk":"10","top":1,"cat":"运动人体科学","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E7%94%9F%E7%90%86%E5%AD%A6"},{"n":"运动生物力学","sch":"北京体育大学","t":"李翰君","plat":"中国大学MOOC","enr":"2万+","wk":"21","top":1,"cat":"运动人体科学","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E7%94%9F%E7%89%A9%E5%8A%9B%E5%AD%A6"},{"n":"运动生物力学","sch":"宁波大学","t":"顾耀东","plat":"中国大学MOOC","enr":"5000+","wk":"13","top":1,"cat":"运动人体科学","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E7%94%9F%E7%89%A9%E5%8A%9B%E5%AD%A6"},{"n":"运动心理学","sch":"北京体育大学","t":"张力为","plat":"学堂在线","enr":"3万+","wk":"24","top":1,"cat":"运动人体科学","u":"https://www.xuetangx.com/search?query=%E8%BF%90%E5%8A%A8%E5%BF%83%E7%90%86%E5%AD%A6"},{"n":"运动解剖学","sch":"北京体育大学","t":"罗冬梅","plat":"中国大学MOOC","enr":"4万+","wk":"14","top":1,"cat":"运动人体科学","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E8%A7%A3%E5%89%96%E5%AD%A6"},{"n":"运动训练学","sch":"福建师范大学","t":"陈亮","plat":"中国大学MOOC","enr":"5万+","wk":"14","top":1,"cat":"运动训练与竞赛","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E8%AE%AD%E7%BB%83%E5%AD%A6"},{"n":"运动训练学","sch":"温州大学","t":"袁建国","plat":"学堂在线","enr":"4万+","wk":"24","top":1,"cat":"运动训练与竞赛","u":"https://www.xuetangx.com/search?query=%E8%BF%90%E5%8A%A8%E8%AE%AD%E7%BB%83%E5%AD%A6"},{"n":"运动训练学","sch":"苏州大学","t":"张宝峰","plat":"智慧树","enr":"3万+","wk":"26","top":1,"cat":"运动训练与竞赛","u":"https://www.zhihuishu.com/"},{"n":"运动训练学","sch":"北京体育大学","t":"米靖","plat":"学堂在线","enr":"1万+","wk":"24","top":1,"cat":"运动训练与竞赛","u":"https://www.xuetangx.com/search?query=%E8%BF%90%E5%8A%A8%E8%AE%AD%E7%BB%83%E5%AD%A6"},{"n":"身体运动功能训练","sch":"首都体育学院","t":"尹军","plat":"中国大学MOOC","enr":"7万+","wk":"15","top":1,"cat":"运动训练与竞赛","u":"https://www.icourse163.org/search.htm?search=%E8%BA%AB%E4%BD%93%E8%BF%90%E5%8A%A8%E5%8A%9F%E8%83%BD%E8%AE%AD%E7%BB%83"},{"n":"足球运动与科学","sch":"清华大学","t":"孙葆洁","plat":"学堂在线","enr":"8万+","wk":"24","top":1,"cat":"运动训练与竞赛","u":"https://www.xuetangx.com/search?query=%E8%B6%B3%E7%90%83%E8%BF%90%E5%8A%A8%E4%B8%8E%E7%A7%91%E5%AD%A6"},{"n":"冰壶运动","sch":"哈尔滨工业大学","t":"冯伟","plat":"学堂在线","enr":"1万+","wk":"24","top":0,"cat":"运动训练与竞赛","u":"https://www.xuetangx.com/search?query=%E5%86%B0%E5%A3%B6%E8%BF%90%E5%8A%A8"},{"n":"运动疗法","sch":"上海体育大学","t":"王雪强","plat":"中国大学MOOC","enr":"7万+","wk":"16","top":1,"cat":"运动健康与康复","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E7%96%97%E6%B3%95"},{"n":"运动安全与健康","sch":"浙江大学","t":"吴叶海","plat":"智慧树","enr":"50万+","wk":"26","top":1,"cat":"运动健康与康复","u":"https://www.zhihuishu.com/"},{"n":"运动急救学","sch":"上海体育大学","t":"吴卫兵","plat":"中国大学MOOC","enr":"1万+","wk":"12","top":1,"cat":"运动健康与康复","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E6%80%A5%E6%95%91%E5%AD%A6"},{"n":"运动损伤学","sch":"北京体育大学","t":"张恩铭","plat":"学堂在线","enr":"8万+","wk":"24","top":0,"cat":"运动健康与康复","u":"https://www.xuetangx.com/search?query=%E8%BF%90%E5%8A%A8%E6%8D%9F%E4%BC%A4%E5%AD%A6"},{"n":"运动与健康","sch":"四川大学","t":"李箭","plat":"中国大学MOOC","enr":"10万+","wk":"15","top":0,"cat":"运动健康与康复","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E4%B8%8E%E5%81%A5%E5%BA%B7"},{"n":"运动与健康","sch":"大连理工大学","t":"刘海斌","plat":"中国大学MOOC","enr":"4万+","wk":"14","top":0,"cat":"运动健康与康复","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E4%B8%8E%E5%81%A5%E5%BA%B7"},{"n":"运动与减脂塑形","sch":"北京师范大学","t":"陈一冰","plat":"中国大学MOOC","enr":"8万+","wk":"20","top":1,"cat":"运动健康与康复","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E4%B8%8E%E5%87%8F%E8%84%82%E5%A1%91%E5%BD%A2"},{"n":"大学体育","sch":"华中科技大学","t":"蒋玉梅","plat":"中国大学MOOC","enr":"10万+","wk":"14","top":0,"cat":"大学体育","u":"https://www.icourse163.org/search.htm?search=%E5%A4%A7%E5%AD%A6%E4%BD%93%E8%82%B2"},{"n":"大学体育（二）","sch":"华中科技大学","t":"蒋玉梅","plat":"中国大学MOOC","enr":"9万+","wk":"14","top":0,"cat":"大学体育","u":"https://www.icourse163.org/search.htm?search=%E5%A4%A7%E5%AD%A6%E4%BD%93%E8%82%B2%EF%BC%88%E4%BA%8C%EF%BC%89"},{"n":"大学体育（1）","sch":"湖南大学","t":"田祖国","plat":"智慧树","enr":"8万+","wk":"26","top":0,"cat":"大学体育","u":"https://www.zhihuishu.com/"},{"n":"大学体育","sch":"湖南大学","t":"田祖国","plat":"学银在线","enr":"9万+","wk":"16","top":0,"cat":"大学体育","u":"https://www.xueyinonline.com/"},{"n":"大学公共体育","sch":"华南理工大学","t":"唐建倦","plat":"中国大学MOOC","enr":"20万+","wk":"17","top":0,"cat":"大学体育","u":"https://www.icourse163.org/search.htm?search=%E5%A4%A7%E5%AD%A6%E5%85%AC%E5%85%B1%E4%BD%93%E8%82%B2"},{"n":"体育与健康","sch":"北京科技大学","t":"钱娅艳","plat":"中国大学MOOC","enr":"8万+","wk":"15","top":0,"cat":"大学体育","u":"https://www.icourse163.org/search.htm?search=%E4%BD%93%E8%82%B2%E4%B8%8E%E5%81%A5%E5%BA%B7"},{"n":"大学体育——瑜伽","sch":"湖南师范大学","t":"高吟","plat":"智慧树","enr":"4万+","wk":"26","top":0,"cat":"大学体育","u":"https://www.zhihuishu.com/"},{"n":"大学体育——游泳","sch":"北京工业大学","t":"李晓甜","plat":"中国大学MOOC","enr":"3万+","wk":"15","top":0,"cat":"大学体育","u":"https://www.icourse163.org/search.htm?search=%E5%A4%A7%E5%AD%A6%E4%BD%93%E8%82%B2%E2%80%94%E2%80%94%E6%B8%B8%E6%B3%B3"},{"n":"体育舞蹈","sch":"北京师范大学","t":"姜桂萍","plat":"中国大学MOOC","enr":"3万+","wk":"16","top":1,"cat":"体育舞蹈与艺术","u":"https://www.icourse163.org/search.htm?search=%E4%BD%93%E8%82%B2%E8%88%9E%E8%B9%88"},{"n":"体育舞蹈","sch":"中国石油大学（北京）","t":"张旭","plat":"学堂在线","enr":"1万+","wk":"24","top":0,"cat":"体育舞蹈与艺术","u":"https://www.xuetangx.com/search?query=%E4%BD%93%E8%82%B2%E8%88%9E%E8%B9%88"},{"n":"体育舞蹈","sch":"北京航空航天大学","t":"袁焰","plat":"中国大学MOOC","enr":"1万+","wk":"15","top":0,"cat":"体育舞蹈与艺术","u":"https://www.icourse163.org/search.htm?search=%E4%BD%93%E8%82%B2%E8%88%9E%E8%B9%88"},{"n":"体育舞蹈","sch":"北京工业大学","t":"果梅","plat":"中国大学MOOC","enr":"5000+","wk":"107","top":0,"cat":"体育舞蹈与艺术","u":"https://www.icourse163.org/search.htm?search=%E4%BD%93%E8%82%B2%E8%88%9E%E8%B9%88"},{"n":"民族民间体育精选","sch":"云南师范大学","t":"聂真新","plat":"智慧树","enr":"4万+","wk":"26","top":1,"cat":"传统体育与武术","u":"https://www.zhihuishu.com/"},{"n":"民族健身操","sch":"云南民族大学","t":"寸亚玲","plat":"智慧树","enr":"3万+","wk":"26","top":1,"cat":"传统体育与武术","u":"https://www.zhihuishu.com/"},{"n":"民族健身操","sch":"中央民族大学","t":"李俊怡","plat":"学堂在线","enr":"1000+","wk":"24","top":0,"cat":"传统体育与武术","u":"https://www.xuetangx.com/search?query=%E6%B0%91%E6%97%8F%E5%81%A5%E8%BA%AB%E6%93%8D"},{"n":"武术健身——攻防二十四手","sch":"福建警察学院","t":"黄晓鹏","plat":"中国大学MOOC","enr":"1万+","wk":"19","top":1,"cat":"传统体育与武术","u":"https://www.icourse163.org/search.htm?search=%E6%AD%A6%E6%9C%AF%E5%81%A5%E8%BA%AB%E2%80%94%E2%80%94%E6%94%BB%E9%98%B2%E4%BA%8C%E5%8D%81%E5%9B%9B%E6%89%8B"},{"n":"中国汉唐气韵健身舞","sch":"北京体育大学","t":"许言","plat":"中国大学MOOC","enr":"3万+","wk":"14","top":0,"cat":"传统体育与武术","u":"https://www.icourse163.org/search.htm?search=%E4%B8%AD%E5%9B%BD%E6%B1%89%E5%94%90%E6%B0%94%E9%9F%B5%E5%81%A5%E8%BA%AB%E8%88%9E"},{"n":"健身气功","sch":"山东体育学院","t":"张军","plat":"智慧树","enr":"5000+","wk":"26","top":0,"cat":"传统体育与武术","u":"https://www.zhihuishu.com/"},{"n":"健身气功","sch":"四川轻化工大学","t":"—","plat":"学银在线","enr":"1000+","wk":"8","top":0,"cat":"传统体育与武术","u":"https://www.xueyinonline.com/"},{"n":"传统健身功法","sch":"武汉体育学院","t":"苏健蛟","plat":"学堂在线","enr":"1000+","wk":"24","top":0,"cat":"传统体育与武术","u":"https://www.xuetangx.com/search?query=%E4%BC%A0%E7%BB%9F%E5%81%A5%E8%BA%AB%E5%8A%9F%E6%B3%95"},{"n":"运动健身原理与方法","sch":"北京大学","t":"赫忠慧","plat":"中国大学MOOC","enr":"10万+","wk":"12","top":1,"cat":"健身与体能","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E5%81%A5%E8%BA%AB%E5%8E%9F%E7%90%86%E4%B8%8E%E6%96%B9%E6%B3%95"},{"n":"科学健身","sch":"西南石油大学","t":"向剑锋","plat":"中国大学MOOC","enr":"8万+","wk":"9","top":1,"cat":"健身与体能","u":"https://www.icourse163.org/search.htm?search=%E7%A7%91%E5%AD%A6%E5%81%A5%E8%BA%AB"},{"n":"健身瑜伽","sch":"北京航空航天大学","t":"陈媛","plat":"中国大学MOOC","enr":"5万+","wk":"16","top":0,"cat":"健身与体能","u":"https://www.icourse163.org/search.htm?search=%E5%81%A5%E8%BA%AB%E7%91%9C%E4%BC%BD"},{"n":"健身瑜伽","sch":"西安理工大学","t":"姚婧","plat":"智慧树","enr":"5000+","wk":"26","top":0,"cat":"健身与体能","u":"https://www.zhihuishu.com/"},{"n":"健身瑜伽","sch":"南昌师范学院","t":"程丽芬","plat":"学银在线","enr":"1000+","wk":"20","top":0,"cat":"健身与体能","u":"https://www.xueyinonline.com/"},{"n":"大学健身瑜伽","sch":"北京理工大学","t":"王娟","plat":"学堂在线","enr":"5000+","wk":"24","top":0,"cat":"健身与体能","u":"https://www.xuetangx.com/search?query=%E5%A4%A7%E5%AD%A6%E5%81%A5%E8%BA%AB%E7%91%9C%E4%BC%BD"},{"n":"健身健美","sch":"北京林业大学","t":"姜志明","plat":"中国大学MOOC","enr":"4万+","wk":"15","top":0,"cat":"健身与体能","u":"https://www.icourse163.org/search.htm?search=%E5%81%A5%E8%BA%AB%E5%81%A5%E7%BE%8E"},{"n":"科学健身法——缠丝健身功","sch":"北京体育大学","t":"武冬","plat":"中国大学MOOC","enr":"1万+","wk":"18","top":0,"cat":"健身与体能","u":"https://www.icourse163.org/search.htm?search=%E7%A7%91%E5%AD%A6%E5%81%A5%E8%BA%AB%E6%B3%95%E2%80%94%E2%80%94%E7%BC%A0%E4%B8%9D%E5%81%A5%E8%BA%AB%E5%8A%9F"},{"n":"科学健身法-缠丝健身功","sch":"北京体育大学","t":"武冬","plat":"学堂在线","enr":"5000+","wk":"24","top":0,"cat":"健身与体能","u":"https://www.xuetangx.com/search?query=%E7%A7%91%E5%AD%A6%E5%81%A5%E8%BA%AB%E6%B3%95-%E7%BC%A0%E4%B8%9D%E5%81%A5%E8%BA%AB%E5%8A%9F"},{"n":"中医健身学","sch":"南京中医药大学","t":"徐勰","plat":"中国大学MOOC","enr":"5000+","wk":"15","top":0,"cat":"健身与体能","u":"https://www.icourse163.org/search.htm?search=%E4%B8%AD%E5%8C%BB%E5%81%A5%E8%BA%AB%E5%AD%A6"},{"n":"教你成为健身达人","sch":"成都师范学院","t":"文礼波","plat":"智慧树","enr":"10万+","wk":"26","top":0,"cat":"健身与体能","u":"https://www.zhihuishu.com/"},{"n":"健身起跑线","sch":"青岛酒店管理职业技术学院","t":"夏飞","plat":"智慧树","enr":"9万+","wk":"26","top":0,"cat":"健身与体能","u":"https://www.zhihuishu.com/"},{"n":"软器械与科学健身","sch":"北京体育大学","t":"成盼攀","plat":"中国大学MOOC","enr":"5000+","wk":"15","top":0,"cat":"健身与体能","u":"https://www.icourse163.org/search.htm?search=%E8%BD%AF%E5%99%A8%E6%A2%B0%E4%B8%8E%E7%A7%91%E5%AD%A6%E5%81%A5%E8%BA%AB"},{"n":"运动解剖学","sch":"东华理工大学","t":"颉梦宁","plat":"学堂在线","enr":"1万+","wk":"19","top":1,"cat":"运动人体科学","u":"https://www.xuetangx.com/search?query=%E8%BF%90%E5%8A%A8%E8%A7%A3%E5%89%96%E5%AD%A6"},{"n":"体育保健学","sch":"江西财经大学","t":"严伟","plat":"中国大学MOOC","enr":"1万+","wk":"14","top":1,"cat":"运动健康与康复","u":"https://www.icourse163.org/course/JXUFE-1460762161"},{"n":"生命安全与救援——运动损伤防治与户外活动安全","sch":"上海交通大学","t":"姚武","plat":"中国大学MOOC","enr":"10万+","wk":"14","top":1,"cat":"运动健康与康复","u":"https://www.icourse163.org/search.htm?search=%E8%BF%90%E5%8A%A8%E6%8D%9F%E4%BC%A4%E9%98%B2%E6%B2%BB%E4%B8%8E%E6%88%B7%E5%A4%96%E6%B4%BB%E5%8A%A8%E5%AE%89%E5%85%A8"}];
  function esc(s){return String(s).replace(/[&<>"]/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m];});}
  var crsActive='all';

  function buildView(){
    if(document.getElementById('vw-courses')) return;
    var anchor=document.getElementById('vw-journals');
    if(!anchor||!anchor.parentNode) return;
    var v=document.createElement('div'); v.className='vw'; v.id='vw-courses';
    var schools={}; COURSES.forEach(function(c){if(c.sch)schools[c.sch]=1;});
    var nSch=Object.keys(schools).length;
    var nTop=COURSES.filter(function(c){return c.top;}).length;
    v.innerHTML=''+
      '<div style="max-width:1200px;margin:0 auto;padding:28px 20px 60px;">'+
        '<div class="crs-hero">'+
          '<div class="crs-badge"><span class="crs-dot"></span>NATIONAL SPORTS MOOC · 国家级一流课程导航</div>'+
          '<h2 class="crs-h2">全国体育精品课程</h2>'+
          '<p class="crs-sub">汇集中国大学MOOC（爱课程）、学堂在线、智慧树等平台的体育学优质慕课，'+
            '覆盖体育基础理论、运动人体科学、运动训练、运动康复、传统体育、健身体能等方向，'+
            '其中 '+nTop+' 门入选<b style="color:#FBBF24">国家级一流本科课程</b>，点击直达平台课程页。</p>'+
          '<div class="crs-kpis">'+
            '<div class="crs-kpi"><div class="crs-kpi-n">'+COURSES.length+'</div><div class="crs-kpi-l">精品课程</div></div>'+
            '<div class="crs-kpi"><div class="crs-kpi-n" style="color:#FBBF24">'+nTop+'</div><div class="crs-kpi-l">国家级一流</div></div>'+
            '<div class="crs-kpi"><div class="crs-kpi-n">'+nSch+'</div><div class="crs-kpi-l">开课院校</div></div>'+
            '<div class="crs-kpi"><div class="crs-kpi-n">'+CATS.length+'</div><div class="crs-kpi-l">课程方向</div></div>'+
          '</div>'+
        '</div>'+
        '<div class="crs-filter" id="crsFilter"></div>'+
        '<div id="crsGrid"></div>'+
        '<div class="crs-foot">数据来源：全国高校体育类精品课程汇总（爱课程·中国大学MOOC / 学堂在线 / 智慧树 / 学银在线）· 课程名称、开课院校、授课教师、一流课程认定经核实 · 点击经平台检索直达</div>'+
      '</div>';
    anchor.parentNode.insertBefore(v, anchor.nextSibling);
  }

  function renderFilter(){
    var box=document.getElementById('crsFilter'); if(!box) return;
    var cnt={all:COURSES.length}; COURSES.forEach(function(c){cnt[c.cat]=(cnt[c.cat]||0)+1;});
    var html='<button class="crs-chip'+(crsActive==='all'?' on':'')+'" data-c="all" aria-pressed="'+(crsActive==='all'?'true':'false')+'">全部 <i>'+cnt.all+'</i></button>';
    CATS.forEach(function(c){
      if(!cnt[c[0]])return;
      html+='<button class="crs-chip'+(crsActive===c[0]?' on':'')+'" data-c="'+esc(c[0])+'" aria-pressed="'+(crsActive===c[0]?'true':'false')+'" style="--cc:'+c[1]+'">'+esc(c[0])+' <i>'+cnt[c[0]]+'</i></button>';
    });
    box.innerHTML=html;
    box.querySelectorAll('.crs-chip').forEach(function(b){
      b.addEventListener('click',function(){ crsActive=b.dataset.c; box.querySelectorAll('.crs-chip').forEach(function(x){x.setAttribute('aria-pressed', x===b?'true':'false');}); renderFilter(); renderGrid(); });
    });
  }

  function card(c){
    var col=CMAP[c.cat]||'#22C55E';
    var meta=[];
    if(c.plat) meta.push(''+esc(c.plat));
    if(c.enr) meta.push(''+esc(c.enr));
    if(c.wk) meta.push(''+esc(c.wk)+'周');
    return '<a class="crs-card'+(c.top?' crs-top':'')+'" href="'+c.u+'" target="_blank" rel="noopener" style="--cc:'+col+'">'+
      '<div class="crs-card-top"></div>'+
      (c.top?'<span class="crs-top-badge">★ 国家一流</span>':'')+
      '<div class="crs-card-bd">'+
        '<div class="crs-card-name">'+esc(c.n)+'</div>'+
        '<div class="crs-card-sch">'+esc(c.sch)+(c.t?' · '+esc(c.t):'')+'</div>'+
        '<div class="crs-card-meta">'+meta.join('<span class="crs-dotsep">·</span>')+'</div>'+
        '<div class="crs-card-ft">'+
          '<span class="crs-tag">'+esc(c.cat)+'</span>'+
          '<span class="crs-go">▶ 去学习</span>'+
        '</div>'+
      '</div></a>';
  }

  function renderGrid(){
    var g=document.getElementById('crsGrid'); if(!g) return;
    if(crsActive==='all'){
      g.innerHTML=CATS.map(function(c){
        var items=COURSES.filter(function(x){return x.cat===c[0];});
        if(!items.length)return '';
        var tops=items.filter(function(x){return x.top;}).length;
        return '<div class="crs-sec-hd"><span class="crs-sec-dot" style="background:'+c[1]+'"></span>'+
          '<h3>'+esc(c[0])+'</h3><span class="crs-sec-cnt">'+items.length+' 门'+(tops?' · '+tops+' 国家一流':'')+'</span></div>'+
          '<div class="crs-grid">'+items.map(card).join('')+'</div>';
      }).join('');
    }else{
      var items=COURSES.filter(function(x){return x.cat===crsActive;});
      g.innerHTML='<div class="crs-grid">'+items.map(card).join('')+'</div>';
    }
  }

  function renderCourses(){ buildView(); renderFilter(); renderGrid(); }
  window.renderCourses=renderCourses;

  /* 第五轮：go() 由 defer 脚本提供，解析期可能尚未定义 → 命名 IIFE 自注册到 DOMContentLoaded。 */
  (function cssdCoursesPatchGo(){
    if(typeof go==='function'){
      var _go=go;
      go=function(name,opts){ var r=_go.apply(this,arguments); if(name==='courses'){try{renderCourses();}catch(e){}} return r; };
      window.go=go;
    } else if(document.readyState==='loading'){
      document.addEventListener('DOMContentLoaded',cssdCoursesPatchGo,{once:true});
    }
  })();

  function addNav(){
    var dp=document.getElementById('ndp-journal');
    if(dp && !document.getElementById('crsNavRow')){
      var lists=dp.querySelectorAll('.ndd-list');
      var host=lists[lists.length-1]||dp;
      var btn=document.createElement('button');
      btn.className='ndd-row'; btn.id='crsNavRow';
      btn.setAttribute('onclick',"navGo('courses')");
      btn.innerHTML='<span class="ndd-ico sm" style="background:rgba(34,197,94,.14);color:#22C55E"></span>'+
        '<span class="ndd-info"><b>全国精品课程</b><small>国家级一流课程 · 体育慕课 · '+COURSES.length+'门</small></span>'+
        '<svg class="ndd-arr" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>';
      host.appendChild(btn);
    }
  }
  function init(){ buildView(); addNav(); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
;

/* === assets/js/inline-08.083b4737.js === */

(function(){function s(){var el=document.getElementById("pageUpdated");if(!el)return;var d=new Date();el.textContent=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",s);else s();})();
/* pageUpdatedAutoSync done */
(function(){
var CUAA=[[1, "北京大学"], [2, "清华大学"], [3, "中国科学院大学"], [4, "复旦大学"], [5, "浙江大学"], [6, "上海交通大学"], [7, "南京大学"], [8, "华中科技大学"], [9, "中国科学技术大学"], [9, "中国社会科学院大学"], [10, "武汉大学"], [11, "南开大学"], [12, "中国人民大学"], [13, "中山大学"], [14, "哈尔滨工业大学"], [14, "北京师范大学"], [15, "西安交通大学"], [15, "国防科技大学"], [16, "山东大学"], [17, "同济大学"], [18, "四川大学"], [19, "北京航空航天大学"], [20, "厦门大学"], [21, "东南大学"], [22, "天津大学"], [23, "西北工业大学"], [24, "北京理工大学"], [25, "华南理工大学"], [25, "华东师范大学"], [26, "吉林大学"], [26, "上海科技大学"], [27, "大连理工大学"], [28, "中南大学"], [29, "中国农业大学"], [29, "东北大学"], [31, "电子科技大学"], [32, "湖南大学"], [33, "重庆大学"], [33, "北京协和医学院"], [34, "兰州大学"]],RKL=[[1, "清华大学"], [2, "北京大学"], [3, "浙江大学"], [4, "上海交通大学"], [5, "复旦大学"], [6, "南京大学"], [7, "中国科学技术大学"], [8, "武汉大学"], [9, "华中科技大学"], [10, "西安交通大学"], [11, "北京航空航天大学"], [12, "中山大学"], [13, "北京理工大学"], [14, "哈尔滨工业大学"], [15, "四川大学"], [16, "东南大学"], [17, "中国人民大学"], [18, "同济大学"], [19, "北京师范大学"], [20, "天津大学"], [21, "西北工业大学"], [22, "山东大学"], [23, "南开大学"], [24, "厦门大学"], [25, "中国农业大学"], [26, "吉林大学"], [27, "中南大学"], [28, "大连理工大学"], [29, "湖南大学"], [30, "华东师范大学"], [31, "华南理工大学"], [32, "南方科技大学"], [33, "电子科技大学"], [34, "重庆大学"], [35, "北京科技大学"], [36, "南京航空航天大学"], [37, "东北大学"], [38, "南京理工大学"], [39, "兰州大学"], [40, "西安电子科技大学"]],cur="cuaa";
function esc(s){return String(s).replace(/[&<>]/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[m];});}
function build(){if(document.getElementById("vw-ranking"))return;var a=document.getElementById("vw-institutions");if(!a||!a.parentNode)return;var v=document.createElement("div");v.className="vw";v.id="vw-ranking";v.innerHTML='<div style="max-width:1100px;margin:0 auto;padding:28px 20px 60px;"><div class="rk-hero"><div class="rk-badge"><span class="rk-dot"></span>CHINA UNIVERSITY RANKINGS 2025</div><h2 class="rk-h2">2025 中国大学排名</h2><p class="rk-sub">汇集 <b>校友会</b> 与 <b>软科</b> 两大权威机构 2025 中国大学综合实力榜（各前40名）。校友会侧重声誉与社会影响，软科侧重学术与科研，可对照参考。</p><div class="rk-tabs"><button class="rk-tab on" data-k="cuaa">校友会版 · 北大第一</button><button class="rk-tab" data-k="ruanke">软科版 · 清华第一</button></div></div><div id="rkGrid"></div><div class="rk-foot">数据来源：校友会（艾瑞深 cuaa.net）、软科（shanghairanking.cn）2025 中国大学排名综合榜，仅供参考，非体育学科专项。</div></div>';a.parentNode.insertBefore(v,a.nextSibling);v.querySelector(".rk-tabs").addEventListener("click",function(e){var b=e.target.closest(".rk-tab");if(!b)return;cur=b.dataset.k;v.querySelectorAll(".rk-tab").forEach(function(x){x.classList.toggle("on",x===b);});grid();});}
function grid(){var g=document.getElementById("rkGrid");if(!g)return;var list=(cur==="cuaa")?CUAA:RKL;var src=(cur==="cuaa")?"校友会 2025":"软科 2025";g.innerHTML='<div class="rk-srcline">'+src+' · 全国前 40</div><div class="rk-grid">'+list.map(function(it){var rk=it[0],nm=it[1];var cls=rk===1?"r1":rk===2?"r2":rk===3?"r3":"";return '<div class="rk-item '+cls+'"><span class="rk-num">'+rk+'</span><span class="rk-name">'+esc(nm)+'</span></div>';}).join("")+'</div>';}
function render(){build();grid();}window.renderRanking=render;
/* 第五轮：同上，改为可重入的命名 IIFE（go() 来自 defer 脚本）。 */
(function cssdRankingPatchGo(){if(typeof go==="function"){var _g=go;go=function(n,o){var r=_g.apply(this,arguments);if(n==="ranking"){try{render();}catch(e){}}return r;};window.go=go;}else if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',cssdRankingPatchGo,{once:true});}})();
function addNav(){var dp=document.getElementById("ndp-school");if(dp&&!document.getElementById("rkNavRow")){var ls=dp.querySelectorAll(".ndd-list");var h=ls[ls.length-1]||dp;var b=document.createElement("button");b.className="ndd-row";b.id="rkNavRow";b.setAttribute("onclick","navGo(\'ranking\')");b.innerHTML='<span class="ndd-ico sm" style="background:rgba(200,162,75,.14);color:#C8A24B"></span><span class="ndd-info"><b>2025中国大学排名</b><small>校友会 · 软科 · 双榜前40</small></span>';h.appendChild(b);}}
function init(){build();addNav();}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
;

/* === assets/js/v46-40-dark-polish-js.0004f4a5.js === */

(function(){
  var VERSION='v4.6-87';
  function ready(fn){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);
    else fn();
  }
  function goSafe(route){
    if(typeof window.go==='function')window.go(route);
  }
  function label(route){
    var map={
      scholars:'\u5b66\u8005\u76ee\u5f55',
      institutions:'\u9662\u6821\u673a\u6784',
      disciplines:'\u5b66\u79d1\u4e13\u680f',
      hats:'\u4eba\u624d\u9879\u76ee',
      degreepoint:'\u7855\u535a\u5b66\u4f4d\u70b9',
      journals:'\u671f\u520a\u8d44\u6e90',
      academicnews:'\u5b66\u672f\u52a8\u6001',
      projects:'\u79d1\u7814\u9879\u76ee'
    };
    return map[route]||route;
  }
  function addSearch(){
    if(document.querySelector('.cssd-dark-search'))return;
    var heroDesc=document.getElementById('heroDesc');
    if(!heroDesc)return;
    var box=document.createElement('div');
    box.className='cssd-dark-search';
    box.innerHTML=[
      '<div class="cssd-dark-search-row">',
      '<button type="button" class="cssd-dark-search-input" data-action="global-search">',
      '<b>\u68c0\u7d22\u5b66\u8005\u3001\u673a\u6784\u3001\u5b66\u79d1\u65b9\u5411\u3001\u4eba\u624d\u9879\u76ee</b>',
      '<span>\u652f\u6301\u59d3\u540d\u3001\u5355\u4f4d\u3001\u7814\u7a76\u4e3b\u9898\u548c\u79f0\u53f7\u5feb\u901f\u5b9a\u4f4d</span>',
      '</button>',
      '<button type="button" class="cssd-dark-search-submit" data-action="global-search">\u5f00\u59cb\u68c0\u7d22</button>',
      '</div>',
      '<div class="cssd-dark-search-links">',
      '<button type="button" data-route="scholars">\u5217\u8868\u4f18\u5148\u6d4f\u89c8\u5b66\u8005</button>',
      '<button type="button" data-route="institutions">\u6309\u9662\u6821\u673a\u6784\u67e5\u770b</button>',
      '<button type="button" data-route="disciplines">\u6309\u5b66\u79d1\u65b9\u5411\u7b5b\u9009</button>',
      '<button type="button" data-route="hats">\u6309\u4eba\u624d\u9879\u76ee\u7b5b\u9009</button>',
      '</div>'
    ].join('');
    heroDesc.insertAdjacentElement('afterend',box);
    box.addEventListener('click',function(ev){
      var global=ev.target.closest('[data-action="global-search"]');
      var route=ev.target.closest('[data-route]');
      if(global){
        if(typeof window.openGlobalSearch==='function')window.openGlobalSearch();
        else goSafe('scholars');
      }
      if(route)goSafe(route.getAttribute('data-route'));
    });
  }
  function preferListDirectory(){
    var tableBtn=document.querySelector('#vw-scholars .view-btn[data-v="table"]');
    var gridBtn=document.querySelector('#vw-scholars .view-btn[data-v="grid"]');
    if(!tableBtn||!gridBtn||tableBtn.dataset.cssd40Bound)return;
    tableBtn.dataset.cssd40Bound='1';
    var originalGo=window.go;
    if(typeof originalGo==='function'&&!window.__cssd40GoWrapped){
      window.__cssd40GoWrapped=true;
      window.go=function(name,opts){
        /* Set preferred desktop view BEFORE paint — avoids grid→table double renderSc */
        if(name==='scholars'&&window.innerWidth>=860){
          /* 学者目录默认卡片视图；列表视图由用户手动切换 */
        }
        originalGo.call(this,name,opts);
        if(name==='scholars'&&window.innerWidth>=860){
          /* Sync toggle UI only; do not call setScholarView (would re-render) */
          try{
            document.querySelectorAll('.view-btn').forEach(function(b){
              b.classList.toggle('on',b.dataset.v===(window.scholarsViewMode||'grid'));
            });
          }catch(e){}
        }
      };
    }
  }
  function fixScholarTableMode(){
    var grid=document.getElementById('scgrid');
    if(!grid)return;
    grid.classList.toggle('cssd40-table-mode',!!grid.querySelector('.scholar-table'));
  }
  function installDisciplineFallback(){
    window.renderDisc=function(){
      var el=document.getElementById('discg');
      if(!el)return;
      var groups=(typeof GRAD_DISC_GROUPS!=='undefined')?GRAD_DISC_GROUPS:{
        edu_train:{label:'\u4f53\u80b2\u6559\u80b2\u8bad\u7ec3\u5b66',icon:'\u25cf',color:'#2C6E9E',disc:['pe','pet','train']},
        human:{label:'\u4f53\u80b2\u4eba\u6587\u793e\u4f1a\u5b66',icon:'\u25cf',color:'#2C6E9E',disc:['hu','law','mgmt','outdoor']},
        science:{label:'\u8fd0\u52a8\u4eba\u4f53\u79d1\u5b66',icon:'\u25cf',color:'#2C6E9E',disc:['sci','rehab','psych','eng']},
        trad:{label:'\u6c11\u65cf\u4f20\u7edf\u4f53\u80b2\u5b66',icon:'\u25cf',color:'#2C6E9E',disc:['trad']}
      };
      var detail={
        psych:{name:'\u8fd0\u52a8\u5fc3\u7406\u5b66',color:'#2C6E9E',lab:'psychlab'},
        sci:{name:'\u8fd0\u52a8\u4eba\u4f53\u79d1\u5b66',color:'#2C6E9E',lab:'scilab'},
        hu:{name:'\u4f53\u80b2\u4eba\u6587\u793e\u4f1a\u5b66',color:'#2C6E9E',lab:'hulab'},
        train:{name:'\u8fd0\u52a8\u8bad\u7ec3\u5b66',color:'#2C6E9E',lab:'trainlab'},
        trad:{name:'\u6c11\u65cf\u4f20\u7edf\u4f53\u80b2\u5b66',color:'#2C6E9E',lab:'tradlab'},
        mgmt:{name:'\u4f53\u80b2\u7ba1\u7406\u5b66',color:'#2C6E9E',lab:'mgmtlab'},
        rehab:{name:'\u8fd0\u52a8\u533b\u5b66\u4e0e\u5eb7\u590d',color:'#2C6E9E',lab:'rehablab'},
        pe:{name:'\u4f53\u80b2\u6559\u80b2\u5b66',color:'#2C6E9E',lab:'pelab'},
        eng:{name:'\u4f53\u80b2\u5de5\u7a0b\u5b66',color:'#2C6E9E',lab:'englab'},
        pet:{name:'\u4f53\u80b2\u6559\u80b2\u8bad\u7ec3\u5b66',color:'#2C6E9E',lab:'scholars'},law:{name:'\u4f53\u80b2\u6cd5',color:'#2C6E9E',lab:'scholars'},outdoor:{name:'\u6237\u5916\u8fd0\u52a8',color:'#2C6E9E',lab:'scholars'}
      };
      var source=(typeof S!=='undefined')?S:[];
      var html='';
      Object.keys(groups).forEach(function(key){
        var g=groups[key]||{};
        var discs=Array.isArray(g.disc)?g.disc:[];
        var list=source.filter(function(s){return discs.indexOf(s.disc)>-1;});
        var instCount=new Set(list.map(function(s){return s.institution;}).filter(Boolean)).size;
        var elite=list.filter(function(s){return (s.hats&&s.hats.length)||(s.hon&&s.hon.length);}).length;
        var chips=discs.map(function(k){
          var d=detail[k]||{name:k,color:g.color||'#2E9A89',lab:'scholars'};
          var cnt=source.filter(function(s){return s.disc===k;}).length;
          return '<button type="button" class="l3-disc-chip" data-lab="'+d.lab+'" data-disc="'+k+'" style="--c:'+d.color+'">'+d.name+' <span class="l3-disc-chip-cnt">'+cnt+'</span></button>';
        }).join('');
        html+='<div class="l3-disc-card cssd40-disc-card" data-g="'+key+'" style="--dc:'+(g.color||'#2E9A89')+';">'
          +'<div class="l3-disc-icon-wrap">'+(g.icon||'\u25cf')+'</div>'
          +'<div class="l3-disc-info">'
          +'<div class="l3-disc-name">'+(g.label||key)+'</div>'
          +'<div class="l3-disc-stats">'
          +'<span class="l3-disc-stat" data-icon="&#x1F464;">'+list.length.toLocaleString('zh-CN')+'\u4f4d\u5b66\u8005</span>'
          +'<span class="l3-disc-stat" data-icon="&#x1F3E2;">'+instCount.toLocaleString('zh-CN')+'\u6240\u673a\u6784</span>'
          +'</div>'
          +'<div class="l3-disc-elite">\u2605 \u4eba\u624d\u8ba1\u5212 '+elite.toLocaleString('zh-CN')+'\u4f4d</div>'
          +'<div class="l3-disc-chips">'+chips+'</div>'
          +'</div>'
          +'<span class="l3-disc-arrow" aria-label="\u8fdb\u5165"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg></span>'
          +'</div>';
      });
      html+='<div style="grid-column:1/-1;margin-top:6px;padding:13px 15px;border:1px solid rgba(129,140,248,.22);background:rgba(129,140,248,.07);border-radius:12px;color:#b8c7dc;font-size:.78rem;line-height:1.75;">\u672c\u79d1\u5c42\u9762\u8bf7\u4f7f\u7528 <button type="button" data-v="majorcat" style="border:1px solid rgba(129,140,248,.38);background:rgba(129,140,248,.12);color:#dbe4ff;border-radius:8px;padding:4px 9px;cursor:pointer;font-family:inherit;font-weight:700;">0402\u4f53\u80b2\u5b66\u7c7b18\u4e2a\u672c\u79d1\u4e13\u4e1a\u76ee\u5f55</button>\uff1b\u8fd0\u52a8\u5fc3\u7406\u3001\u8fd0\u52a8\u5eb7\u590d\u3001\u4f53\u80b2\u5de5\u7a0b\u7b49\u4fdd\u7559\u4e3a\u4e13\u9898\u9875\u3002</div>';
      el.innerHTML=html;
      el.onclick=function(ev){
        var major=ev.target.closest('[data-v="majorcat"]');
        var lab=ev.target.closest('[data-lab]');
        var card=ev.target.closest('[data-g]');
        if(major){goSafe('majorcat');return;}
        if(lab){
          ev.stopPropagation();
          var discKey=lab.getAttribute('data-disc');
          if(lab.getAttribute('data-lab')==='scholars'){
            if(typeof disc!=='undefined')disc=discKey;
            if(typeof discGroup!=='undefined')discGroup='';
            goSafe('scholars');
          }else goSafe(lab.getAttribute('data-lab'));
          return;
        }
        if(card&&typeof navGoGradDisc==='function')navGoGradDisc(card.getAttribute('data-g'));
      };
    };
  }
  function updateLabels(){
    document.querySelectorAll('title,.bsb,#brandStats,.hs,.ftn,.pv-date,.cnki-dir-update span').forEach(function(el){
      if(!el)return;
      if(el.tagName==='TITLE')document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,VERSION.toUpperCase());
      else el.textContent=el.textContent.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,VERSION.toUpperCase());
    });
  }
  function addSourceCue(){
    var home=document.getElementById('home-dashboard');
    if(!home||document.querySelector('.cssd40-source-cue'))return;
    var cue=document.createElement('div');
    cue.className='cssd40-source-cue';
    cue.style.cssText='max-width:1240px;margin:16px auto 0;padding:12px 14px;border:1px solid rgba(46,154,137,.24);border-radius:12px;background:rgba(46,154,137,.055);color:#b8c7dc;font-size:.78rem;line-height:1.7;';
    cue.innerHTML='\u6570\u636e\u6765\u6e90\uff1a\u5404\u9ad8\u6821\u3001\u533b\u9662\u53ca\u79d1\u7814\u673a\u6784\u5b98\u65b9\u516c\u5f00\u4fe1\u606f\u6574\u7406\uff1b\u82e5\u53d1\u73b0\u6863\u6848\u4fe1\u606f\u9700\u8981\u66f4\u6b63\uff0c\u53ef\u5728\u9875\u811a\u6216\u5b66\u8005\u8be6\u60c5\u4e2d\u63d0\u4ea4\u4fe1\u606f\u7ea0\u9519 / \u8ba4\u9886\u7533\u8bf7\u3002';
    home.appendChild(cue);
  }
  function fixOverflow(){
    document.documentElement.style.overflowX='hidden';
    document.body.style.overflowX='hidden';
  }
  ready(function(){
    document.documentElement.classList.add('cssd-v46-40');
    document.body.classList.add('cssd-v46-40');
    addSearch();
    preferListDirectory();
    updateLabels();
    addSourceCue();
    fixOverflow();
    installDisciplineFallback();
    var scgrid=document.getElementById('scgrid');
    if(scgrid&&window.MutationObserver){
      new MutationObserver(fixScholarTableMode).observe(scgrid,{childList:true,subtree:false});
    }
    setTimeout(fixScholarTableMode, 800);
    if(typeof window.initHome==='function')setTimeout(window.initHome,0);
  });
})();
;
