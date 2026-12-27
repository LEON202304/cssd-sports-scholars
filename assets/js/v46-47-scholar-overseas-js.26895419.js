
(function(){
  var VERSION='v4.6-87';
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});else fn();}
  function patchVersion(){
    document.documentElement.classList.add('cssd-v46-47');
    if(document.body)document.body.classList.add('cssd-v46-47');
    document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    document.querySelectorAll('.bsb,#brandStats,.hs,.ftn,.pv-date,.cnki-dir-update span').forEach(function(el){
      if(el&&el.textContent)el.textContent=el.textContent.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    });
    if(document.body){
      var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
        var p=n.parentNode&&n.parentNode.nodeName;
        if(p==='SCRIPT'||p==='STYLE')return NodeFilter.FILTER_REJECT;
        return /[vV]4\.6-\d+/.test(n.nodeValue||'')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;
      }});
      var nodes=[],node;
      while((node=walker.nextNode()))nodes.push(node);
      nodes.forEach(function(n){n.nodeValue=n.nodeValue.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');});
    }
  }
  function removeTopOverseas(){
    var btn=document.getElementById('nb-overseas');
    if(btn){
      var li=btn.closest&&btn.closest('li');
      if(li&&li.parentNode)li.parentNode.removeChild(li);
      else btn.remove();
    }
  }
  function goOverseas(){
    if(window.navCloseAll)window.navCloseAll();
    if(window.go)window.go('overseas');
  }
  window.cssdGoOverseas=goOverseas;
  function addScholarDropdownItem(){
    var grid=document.querySelector('#ndp-scholar .ndd-grid');
    if(!grid||document.getElementById('scholarOverseasNavItem'))return;
    var btn=document.createElement('button');
    btn.className='ndd-item';
    btn.id='scholarOverseasNavItem';
    btn.type='button';
    btn.onclick=goOverseas;
    btn.innerHTML='<span class="ndd-ico">🌐</span><span class="ndd-info"><b>海外华人学者</b><small id="scholarOverseasNavCnt">ICSPAH · 国际学术网络</small></span>';
    grid.appendChild(btn);
  }
  function setBranchActive(active){
    document.querySelectorAll('.sch-branch-tab').forEach(function(b){
      const on=b.getAttribute('data-branch')===active;
      b.classList.toggle('on',on);
      b.setAttribute('aria-pressed',on?'true':'false');
    });
  }
  function addScholarBranchTabs(){
    var host=document.getElementById('scholarHeroTabs')||document.querySelector('#vw-scholars .phi');
    if(!host||document.getElementById('scholarBranchTabs'))return;
    var tabs=document.createElement('div');
    tabs.className='sch-branch-tabs';
    tabs.id='scholarBranchTabs';
    tabs.innerHTML='<button class="sch-branch-tab on" aria-pressed="true" data-branch="main" type="button"><span>国内学者目录</span><small id="schBranchDomesticCnt">—</small></button><button class="sch-branch-tab" aria-pressed="false" data-branch="overseas" type="button"><span>海外华人学者</span><small id="schBranchOverseasCnt">—</small></button><span class="sch-branch-note">海外板块作为学者目录下的独立分栏，不并入国内主库统计</span>';
    host.appendChild(tabs);
    var main=tabs.querySelector('[data-branch="main"]');
    var overseas=tabs.querySelector('[data-branch="overseas"]');
    if(main)main.addEventListener('click',function(){if(window.navGoScholars)window.navGoScholars('all');else if(window.go)window.go('scholars');});
    if(overseas)overseas.addEventListener('click',goOverseas);
  }
  function patchGoActive(){
    if(window.__cssdV47GoPatched||typeof window.go!=='function')return;
    var oldGo=window.go;
    window.go=function(name,opts){
      var ret=oldGo.apply(this,arguments);
      setTimeout(function(){setBranchActive(name==='overseas'?'overseas':'main');removeTopOverseas();},20);
      return ret;
    };
    window.__cssdV47GoPatched=true;
  }
  function patch(){
    patchVersion();
    removeTopOverseas();
    addScholarDropdownItem();
    addScholarBranchTabs();
    try{ if(window.cssdFillOverseasKpis) window.cssdFillOverseasKpis(); }catch(e){}
    patchGoActive();
    var ov=document.getElementById('vw-overseas');
    if(ov)ov.setAttribute('data-parent','scholars');
    if(location.hash==='#overseas'||location.search.indexOf('view=overseas')>-1)setTimeout(goOverseas,80);
    if(location.hash==='#scholars'||location.search.indexOf('view=scholars')>-1){
      setTimeout(function(){if(window.go)window.go('scholars');setBranchActive('main');},80);
    }
  }
  ready(function(){
    /* v4.6-53: 移除原9个setTimeout + setInterval，仅执行一次 */
    patch();
    if(location.hash==='#overseas'||location.search.indexOf('view=overseas')>-1)setTimeout(goOverseas,80);
    if(location.hash==='#scholars'||location.search.indexOf('view=scholars')>-1){
      setTimeout(function(){if(window.go)window.go('scholars');setBranchActive('main');},80);
    }
  });
})();
