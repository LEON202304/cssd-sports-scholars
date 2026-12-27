
(function(){
  var VERSION='v4.6-87';
  var STORE='CSSD_GROUP_GENEALOGY_V1';
  var currentFilter='all';
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});else fn();}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function load(){try{return JSON.parse(localStorage.getItem(STORE)||'[]')||[];}catch(e){return [];}}
  function save(data){localStorage.setItem(STORE,JSON.stringify(data));}
  function uid(){return 'gm_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7);}
  function patchVersion(){
    document.documentElement.classList.add('cssd-v46-50');
    if(document.body)document.body.classList.add('cssd-v46-50');
    document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    if(!document.body)return;
    var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var p=n.parentNode&&n.parentNode.nodeName;
      if(p==='SCRIPT'||p==='STYLE')return NodeFilter.FILTER_REJECT;
      return /[vV]4\.6-\d+/.test(n.nodeValue||'')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;
    }});
    var nodes=[],node;
    while((node=walker.nextNode()))nodes.push(node);
    nodes.forEach(function(n){n.nodeValue=n.nodeValue.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');});
  }
  function addNav(){
    if(document.getElementById('nb-groupmap'))return;
    var li=document.createElement('li');
    li.innerHTML="<button class=\"nb\" id=\"nb-groupmap\" onclick=\"go('groupmap')\">组谱</button>";
    var scholars=document.getElementById('ndd-scholar');
    var nm=document.querySelector('.nm');
    if(scholars&&scholars.parentNode)scholars.parentNode.insertBefore(li,scholars.nextSibling);
    else if(nm)nm.appendChild(li);
  }
  function buildView(){
    if(document.getElementById('vw-groupmap'))return;
    var v=document.createElement('div');
    v.className='vw';
    v.id='vw-groupmap';
    v.innerHTML='<section class="gm-page"><div class="gm-wrap">'+
      '<div class="gm-hero"><div class="gm-kicker">PRIVATE GROUP GENEALOGY</div><h2 class="gm-title cssd-h2v">我的小组组谱</h2>'+
      '<p class="gm-lead">用于记录自己的学生、成员关系、培养阶段和成长路线。当前版本为本机私有 MVP：数据只保存在本浏览器，不上传服务器；每条记录可设置为公开或隐藏。</p>'+
      '<div class="gm-privacy"><b>隐私规则：</b><span>隐藏成员不会出现在公开预览和公开导出中；完整备份会包含隐藏成员，请妥善保存。</span></div></div>'+
      '<div class="gm-grid"><div class="gm-panel"><h3>添加成员</h3>'+
      '<div class="gm-field"><label>姓名</label><input class="gm-input" id="gmName" aria-label="姓名" placeholder="例如：张三"></div>'+
      '<div class="gm-row"><div class="gm-field"><label>届别</label><input class="gm-input" id="gmCohort" aria-label="届别" placeholder="2024级"></div><div class="gm-field"><label>身份</label><select class="gm-select" id="gmDegree" aria-label="身份"></select></div></div>'+
      '<div class="gm-row"><div class="gm-field"><label>状态</label><select class="gm-select" id="gmStatus" aria-label="状态"></select></div><div class="gm-field"><label>可见性</label><select class="gm-select" id="gmVisibility" aria-label="可见性"></select></div></div>'+
      '<div class="gm-field"><label>研究方向</label><input class="gm-input" id="gmDirection" aria-label="研究方向" placeholder="运动干预与健康促进"></div>'+
      '<div class="gm-field"><label>成长路线 / 备注</label><textarea class="gm-textarea" id="gmNote" placeholder="例如：2024入组；2025开题；参与省部级项目；论文投稿中"></textarea></div>'+
      '<div class="gm-actions"><button class="gm-btn primary" id="gmAddBtn">添加到组谱</button><button class="gm-btn" id="gmClearForm">清空表单</button></div>'+
      '<div class="gm-public-preview"><h4>导出与备份</h4><div class="gm-actions"><button class="gm-btn" id="gmExportPublic">导出公开组谱</button><button class="gm-btn warn" id="gmExportAll">完整备份</button></div></div>'+
      '</div><div class="gm-panel"><div class="gm-stats"><div class="gm-stat"><b id="gmTotal">0</b><span>全部成员</span></div><div class="gm-stat"><b id="gmPublic">0</b><span>公开</span></div><div class="gm-stat"><b id="gmHidden">0</b><span>隐藏</span></div><div class="gm-stat"><b id="gmCohorts">0</b><span>届别</span></div></div>'+
      '<div class="gm-tabs"><button class="gm-tab on" data-gmf="all">全部</button><button class="gm-tab" data-gmf="public">公开</button><button class="gm-tab" data-gmf="hidden">隐藏</button></div>'+
      '<div class="gm-list" id="gmList"></div><div class="gm-public-preview"><h4>公开预览</h4><div id="gmPublicPreview"></div></div></div></div>'+
      '</div></section>';
    document.body.appendChild(v);
  }
  function clearForm(){
    ['gmName','gmCohort','gmDirection','gmNote'].forEach(function(id){var el=document.getElementById(id);if(el)el.value='';});
    if(window.__cssdLazyOpts)window.__cssdLazyOpts.ensure('gmVisibility');
    var vis=document.getElementById('gmVisibility');if(vis)vis.value='hidden';
  }
  function addMember(){
    var name=(document.getElementById('gmName')||{}).value||'';
    name=name.trim();
    if(!name){alert('请先填写姓名');return;}
    var data=load();
    data.unshift({
      id:uid(),
      name:name,
      cohort:((document.getElementById('gmCohort')||{}).value||'').trim(),
      degree:(document.getElementById('gmDegree')||{}).value||'硕士',
      status:(document.getElementById('gmStatus')||{}).value||'在读',
      visibility:(document.getElementById('gmVisibility')||{}).value||'hidden',
      direction:((document.getElementById('gmDirection')||{}).value||'').trim(),
      note:((document.getElementById('gmNote')||{}).value||'').trim(),
      createdAt:new Date().toISOString()
    });
    save(data);clearForm();render();
  }
  function download(name,obj){
    var blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json;charset=utf-8'});
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},200);
  }
  function render(){
    var data=load();
    var publics=data.filter(function(x){return x.visibility==='public';});
    var hidden=data.filter(function(x){return x.visibility!=='public';});
    var cohorts=new Set(data.map(function(x){return x.cohort;}).filter(Boolean));
    var setText=function(id,v){var el=document.getElementById(id);if(el)el.textContent=v;};
    setText('gmTotal',data.length);setText('gmPublic',publics.length);setText('gmHidden',hidden.length);setText('gmCohorts',cohorts.size);
    document.querySelectorAll('.gm-tab').forEach(function(t){t.classList.toggle('on',t.dataset.gmf===currentFilter);});
    var rows=data.filter(function(x){return currentFilter==='all'||(currentFilter==='public'?x.visibility==='public':x.visibility!=='public');});
    var list=document.getElementById('gmList');
    if(list){
      if(!rows.length)list.innerHTML='<div class="gm-empty">还没有对应成员。默认建议先用“隐藏”状态录入，确认可公开后再切换。</div>';
      else list.innerHTML=rows.map(function(x){
        var hiddenState=x.visibility!=='public';
        return '<article class="gm-card"><div><div class="gm-name">'+esc(x.name)+'</div><div class="gm-meta">'+esc([x.cohort,x.degree,x.status].filter(Boolean).join(' · '))+'</div><div class="gm-note">'+esc(x.note||'暂未填写成长路线。')+'</div><div class="gm-badges"><span class="gm-badge '+(hiddenState?'hidden':'')+'">'+(hiddenState?'隐藏':'公开')+'</span><span class="gm-badge">'+esc(x.direction||'方向待填')+'</span></div></div><div class="gm-card-actions"><button class="gm-btn" data-gm-toggle="'+esc(x.id)+'">'+(hiddenState?'设为公开':'设为隐藏')+'</button><button class="gm-btn danger" data-gm-del="'+esc(x.id)+'">删除</button></div></article>';
      }).join('');
    }
    var pp=document.getElementById('gmPublicPreview');
    if(pp){
      pp.innerHTML=publics.length?publics.map(function(x){return '<div class="gm-public-item"><b>'+esc(x.name)+'</b> · '+esc([x.cohort,x.degree,x.status,x.direction].filter(Boolean).join(' / '))+'</div>';}).join(''):'<div class="gm-empty">暂无公开成员。隐藏记录不会出现在这里。</div>';
    }
  }
  function bind(){
    var add=document.getElementById('gmAddBtn');if(add&&!add.__gm){add.addEventListener('click',addMember);add.__gm=true;}
    var cf=document.getElementById('gmClearForm');if(cf&&!cf.__gm){cf.addEventListener('click',clearForm);cf.__gm=true;}
    var ep=document.getElementById('gmExportPublic');if(ep&&!ep.__gm){ep.addEventListener('click',function(){var data=load().filter(function(x){return x.visibility==='public';});download('cssd_group_public.json',{exportType:'public',exportedAt:new Date().toISOString(),members:data});});ep.__gm=true;}
    var ea=document.getElementById('gmExportAll');if(ea&&!ea.__gm){ea.addEventListener('click',function(){download('cssd_group_full_backup.json',{exportType:'full_backup_private',exportedAt:new Date().toISOString(),members:load()});});ea.__gm=true;}
    document.querySelectorAll('.gm-tab').forEach(function(t){if(!t.__gm){t.addEventListener('click',function(){currentFilter=t.dataset.gmf||'all';render();});t.__gm=true;}});
    var list=document.getElementById('gmList');
    if(list&&!list.__gm){
      list.addEventListener('click',function(e){
        var t=e.target.closest('[data-gm-toggle],[data-gm-del]');if(!t)return;
        var data=load(),id=t.getAttribute('data-gm-toggle')||t.getAttribute('data-gm-del');
        if(t.hasAttribute('data-gm-toggle')){
          data=data.map(function(x){if(x.id===id)x.visibility=x.visibility==='public'?'hidden':'public';return x;});
          save(data);render();
        }else if(confirm('确认删除这条组谱记录？')){
          save(data.filter(function(x){return x.id!==id;}));render();
        }
      });
      list.__gm=true;
    }
  }
  function patchGo(){
    if(window.__cssdV50GoPatched||typeof window.go!=='function')return;
    var oldGo=window.go;
    window.go=function(name,opts){
      var ret=oldGo.apply(this,arguments);
      setTimeout(function(){document.querySelectorAll('.nb').forEach(function(b){b.classList.toggle('on',b.id==='nb-'+name);});},30);
      return ret;
    };
    window.__cssdV50GoPatched=true;
  }
  function install(){
    patchVersion();buildView();addNav();bind();render();patchGo();
    if(window.__cssdLazyOpts){
      window.__cssdLazyOpts.watch('gmDegree',function(){var el=document.getElementById('gmDegree');if(el)el.innerHTML=['硕士','博士','本科生','访问学生','合作成员'].map(function(v){return '<option>'+v+'</option>';}).join('');});
      window.__cssdLazyOpts.watch('gmStatus',function(){var el=document.getElementById('gmStatus');if(el)el.innerHTML=['在读','已毕业','联合培养','合作中'].map(function(v){return '<option>'+v+'</option>';}).join('');});
      window.__cssdLazyOpts.watch('gmVisibility',function(){var el=document.getElementById('gmVisibility');if(el)el.innerHTML='<option value="hidden">隐藏</option><option value="public">公开</option>';});
    }
    if(location.hash==='#groupmap'||location.search.indexOf('view=groupmap')>-1)setTimeout(function(){if(window.go)window.go('groupmap');},80);
  }
  ready(function(){
    /* v4.6-53: 移除原11个setTimeout + 76秒setInterval，仅执行一次 */
    install();
  });
})();
