
(function(){
  var VERSION='v4.6-112';
  /* EN 开关：.sp-en 目前没有任何处理函数，先整体隐藏（桌面 EN、全部导航与手机抽屉里的「EN / 中英切换」）。
     中英切换实现后把这里改成 true 即可恢复全部入口。 */
  var EN_ENABLED=false;
  if(!EN_ENABLED)document.documentElement.setAttribute('data-en-off','');
  var AUTH_ENABLED=false; /* 登录/注册入口开关；false=隐藏，true=显示 */
  if(!AUTH_ENABLED)document.documentElement.setAttribute('data-auth-off','');
  var COMMON=['scholars','journals','papers','thinktanks','academicnews','confcal','disciplines']; /* 常用：学者 / 论文·期刊库 / 学术动态 / 会议日历 / 学科分类 */
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function item(n){return '<button type="button" class="sp-mnav-item" data-route="'+esc(n[0])+'">'+esc(n[1])+'</button>';}
  function init(){
    var head=document.querySelector('header.sp-header');
    if(!head)return false; if(head.querySelector('.sp-burger'))return true;
    var tools=head.querySelector('.sp-tools'),more=head.querySelector('details.sp-more > div'),en=head.querySelector('.sp-en');
    function mk(cls,route,txt,fn){var b=document.createElement('button');b.type='button';b.className=cls;if(route)b.setAttribute('data-route',route);b.textContent=txt;b.onclick=fn;return b;}
    if(more){
      if(!more.querySelector('[data-route="disciplines"]'))more.insertBefore(mk('sp-more-disc','disciplines','学科分类',function(){spNavigate('disciplines');}),more.firstChild);
      /* 「全部导航」第一项：搜索（打开命令面板）；721–780px 顶栏没有搜索图标时靠它进入 */
      if(!more.querySelector('.sp-more-search')){var sq=mk('sp-more-search',null,'搜索',function(){var d=head.querySelector('details.sp-more');if(d)d.open=false;if(typeof spOpenCmd==='function')spOpenCmd();});sq.setAttribute('aria-keyshortcuts','/');sq.title='按 / 快速搜索';more.insertBefore(sq,more.firstChild);}
      if(en&&EN_ENABLED)more.appendChild(mk('sp-more-en',null,'EN / 中英切换',function(){en.click();}));
    }
    /* 数据源 = 已渲染的主栏 + 「全部导航」（二者均由 portal 的 nav / navGroups 生成），不手写第二份清单 */
    var main=[],seen={},groups=[];
    [].forEach.call(head.querySelectorAll('nav.sp-links > button[data-route]'),function(b){var r=b.getAttribute('data-route');if(!seen[r]){seen[r]=1;main.push([r,b.textContent.trim()]);}});
    var cur=null;
    if(more)[].forEach.call(more.children,function(el){
      if(el.classList.contains('sp-more-group-label')){cur={label:el.textContent.trim(),items:[]};groups.push(cur);return;}
      var r=el.getAttribute('data-route');if(!r||seen[r]||!cur)return;seen[r]=1;cur.items.push([r,el.textContent.trim()]);
    });
    var COMMON_LABEL={journals:'期刊数据库',papers:'论文库'}; /* 仅手机抽屉内改名 */
    var common=COMMON.map(function(r){var n=main.filter(function(n){return n[0]===r;})[0];return n&&[n[0],COMMON_LABEL[r]||n[1]];}).filter(Boolean);
    var rest=main.filter(function(n){return COMMON.indexOf(n[0])<0;});
    var s=document.createElement('button');s.type='button';s.className='sp-msearch';s.setAttribute('aria-label','搜索');
    s.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.5-4.5"/></svg>';
    s.onclick=function(){if(typeof spOpenCmd==='function')spOpenCmd();};
    /* v4.6-108：命令面板入口标注快捷键 /（含手机搜索图标与页面内「命令面板 /」按钮） */
    s.setAttribute('aria-label','搜索（快捷键 /）');
    s.insertAdjacentHTML('beforeend','<kbd class="sp-kbd" aria-hidden="true" title="按 / 快速搜索">/</kbd>');
    s.setAttribute('aria-keyshortcuts','/');s.setAttribute('title','按 / 快速搜索');
    /* 全站圆角归一化脚本会把键帽 4px 内联改成 3px，事后清掉 */
    var kfix=function(){var k=s.querySelector('kbd.sp-kbd');if(k)k.removeAttribute('style');};
    setTimeout(kfix,1200);window.addEventListener('hashchange',function(){setTimeout(kfix,700);});
    function markCmd(root){[].forEach.call((root||document).querySelectorAll('[onclick*="spOpenCmd"]:not([aria-keyshortcuts])'),function(x){x.setAttribute('aria-keyshortcuts','/');if(!x.classList.contains('sp-msearch'))x.setAttribute('title','打开命令面板（快捷键 /）');});}
    markCmd(document);
    /* 学者页「命令面板 /」按钮（#sp-scholars-tools）是之后才 append 到 body 的：只监听 body 直接子节点，找到就断开 */
    if(window.MutationObserver&&!document.getElementById('sp-scholars-tools')){
      var mo=new MutationObserver(function(){var t=document.getElementById('sp-scholars-tools');if(t){markCmd(t);try{mo.disconnect();}catch(e){}}});
      try{mo.observe(document.body,{childList:true});}catch(e){}
      setTimeout(function(){try{mo.disconnect();}catch(e){}markCmd(document);},5000); /* 兜底：5 秒后无论如何断开 */
      window.addEventListener('pagehide',function(){try{mo.disconnect();}catch(e){}},{once:true});
    }else markCmd(document);
    var btn=document.createElement('button');btn.type='button';btn.className='sp-burger';
    btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','spMobileNav');btn.setAttribute('aria-label','打开导航');
    btn.innerHTML='<span class="sp-burger-icon" aria-hidden="true"></span>';
    (tools||head).appendChild(s);(tools||head).appendChild(btn);
    var nav=document.createElement('div');nav.id='spMobileNav';nav.className='sp-mnav';nav.hidden=true;
    var grp=function(label,items,openG){return items.length?'<details class="sp-mnav-group"'+(openG?' open':'')+'><summary class="sp-mnav-label">'+esc(label)+'</summary>'+items.map(item).join('')+'</details>':'';};
    nav.innerHTML='<div class="sp-mnav-backdrop" data-close="1"></div>'+
      '<div class="sp-mnav-panel" role="dialog" aria-modal="true" aria-labelledby="spMobileNavTitle">'+
      '<div class="sp-mnav-top"><strong id="spMobileNavTitle">全部导航</strong><button type="button" class="sp-mnav-close" aria-label="关闭导航">×</button></div>'+
      '<nav class="sp-mnav-list" aria-label="移动端导航">'+grp('常用',common,true)+grp('更多栏目',rest,false)+groups.map(function(g){return grp(g.label,g.items,false);}).join('')+'</nav>'+
      '<div class="sp-mnav-foot">'+(en&&EN_ENABLED?'<button type="button" class="sp-mnav-en">EN / 中英切换</button>':'')+(AUTH_ENABLED?'<button type="button" class="sp-mnav-login">登录</button>':'')+'</div>'+
      '</div>';
    document.body.appendChild(nav);
    var panel=nav.querySelector('.sp-mnav-panel'),closeBtn=nav.querySelector('.sp-mnav-close'),pending=null,marker=false;
    function focusables(){return [].slice.call(panel.querySelectorAll('button,summary')).filter(function(e){return e.offsetParent!==null;});}
    function open(){
      nav.hidden=false;nav.classList.add('is-open');btn.setAttribute('aria-expanded','true');
      /* 全站字号/颜色归一化脚本会往按钮写内联 !important（15px→14px、浅蓝字），菜单内一律清掉 */
      [].forEach.call(panel.querySelectorAll('[style]'),function(x){x.removeAttribute('style');});
      document.documentElement.classList.add('cssd-mnav-lock');
      var a=document.querySelector('nav.sp-links > button.active'),r=a&&a.getAttribute('data-route');
      [].forEach.call(panel.querySelectorAll('.sp-mnav-item'),function(b){if(r&&b.getAttribute('data-route')===r)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
      try{history.pushState({cssdMenu:true},'');marker=true;}catch(e){marker=false;}
      closeBtn.focus();
    }
    function hide(){nav.classList.remove('is-open');nav.hidden=true;btn.setAttribute('aria-expanded','false');document.documentElement.classList.remove('cssd-mnav-lock');btn.focus();}
    /* 关闭：若压过 {cssdMenu:true} 标记，就 history.back() 退掉标记，由 popstate 真正关闭，再执行待办动作 */
    function close(after){
      if(nav.hidden)return;pending=after||null;
      if(marker&&history.state&&history.state.cssdMenu){history.back();}else{marker=false;hide();run();}
    }
    function run(){var f=pending;pending=null;if(f)f();}
    window.addEventListener('popstate',function(e){
      if(!marker||nav.hidden)return;
      if(e.state&&e.state.cssdMenu)return;
      marker=false;e.stopImmediatePropagation();hide();run();
    },true);
    btn.addEventListener('click',function(){nav.hidden?open():close();});
    closeBtn.addEventListener('click',function(){close();});
    nav.addEventListener('click',function(e){
      var t=e.target;
      if(t.getAttribute('data-close')){close();return;}
      var it=t.closest&&t.closest('.sp-mnav-item');
      if(it){var r=it.getAttribute('data-route');close(function(){if(typeof spNavigate==='function')spNavigate(r);});return;}
      if(t.closest&&t.closest('.sp-mnav-en')){close(function(){if(en)en.click();});return;}
      if(t.closest&&t.closest('.sp-mnav-login')){close(function(){if(typeof openClaimModal==='function')openClaimModal(null);});}
    });
    document.addEventListener('keydown',function(e){
      if(nav.hidden)return;
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
      if(e.key==='Tab'){var f=focusables(),a=f[0],z=f[f.length-1];
        if(!panel.contains(document.activeElement)){e.preventDefault();a.focus();}
        else if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}
        else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}
    },true);
    var mq=window.matchMedia('(max-width:720px)'),onMq=function(){if(!mq.matches)close();};
    if(mq.addEventListener)mq.addEventListener('change',onMq);else if(mq.addListener)mq.addListener(onMq);
    return true;
  }
  if(!init()){var n=0,t=setInterval(function(){if(init()||++n>100)clearInterval(t);},50);}
})();
