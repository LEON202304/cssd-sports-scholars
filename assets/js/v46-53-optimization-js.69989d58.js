
(function(){
  'use strict';
  var V='v4.6-55';

  /* ── 版本号锁定：一次性设置 + MutationObserver 防止旧补丁覆盖 ── */
  function setVersion(){
    /* 设置标题 */
    if(document.title){
      document.title=document.title.replace(/v4\.6-\d+/g,V).replace(/V4\.6-\d+/g,'V4.6-87');
    }
    /* 设置所有版本标识元素 */
    var sels='.bsb,#brandStats,.hs,.ftn,.pv-date,.cnki-dir-update span,.ftn';
    document.querySelectorAll(sels).forEach(function(el){
      if(!el||!el.textContent)return;
      var nv=el.textContent.replace(/v4\.6-\d+/g,V).replace(/V4\.6-\d+/g,'V4.6-87');
      if(nv!==el.textContent)el.textContent=nv;
    });
    /* 设置 body class */
    document.documentElement.classList.add('cssd-v46-53');
    if(document.body)document.body.classList.add('cssd-v46-53');
  }

  /* ── 移除 cssd-v46-44 类（该类触发 animation:none!important 禁用动画） ── */
  function removeAnimKillClass(){
    if(document.documentElement.classList.contains('cssd-v46-44')){
      document.documentElement.classList.remove('cssd-v46-44');
    }
    if(document.body&&document.body.classList.contains('cssd-v46-44')){
      document.body.classList.remove('cssd-v46-44');
    }
  }

  /* ── 用 MutationObserver 监控 class 变化，即时移除 cssd-v46-44 ── */
  function setupClassGuard(){
    if(!window.MutationObserver)return;
    var bodyObs=new MutationObserver(function(muts){
      muts.forEach(function(m){
        if(m.attributeName==='class'&&m.target===document.body){
          if(document.body.classList.contains('cssd-v46-44')){
            document.body.classList.remove('cssd-v46-44');
          }
        }
        if(m.attributeName==='class'&&m.target===document.documentElement){
          if(document.documentElement.classList.contains('cssd-v46-44')){
            document.documentElement.classList.remove('cssd-v46-44');
          }
        }
      });
    });
    bodyObs.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    if(document.body){
      bodyObs.observe(document.body,{attributes:true,attributeFilter:['class']});
    }else{
      /* body 尚未就绪，等 DOMContentLoaded */
      document.addEventListener('DOMContentLoaded',function(){
        bodyObs.observe(document.body,{attributes:true,attributeFilter:['class']});
      },{once:true});
    }
  }

  /* ── 滚动节流：优化 nav 和 ctlb 的 scroll 事件 ── */
  var _scrollTicking=false;
  function setupScrollOpt(){
    var nav=document.getElementById('navEl');
    var ctlb=document.querySelector('.ctlb');
    function onScroll(){
      if(_scrollTicking)return;
      _scrollTicking=true;
      requestAnimationFrame(function(){
        var y=window.scrollY||window.pageYOffset;
        if(nav){
          if(y>20)nav.classList.add('sc');
          else nav.classList.remove('sc');
        }
        if(ctlb){
          if(y>60)ctlb.classList.add('shadowed');
          else ctlb.classList.remove('shadowed');
        }
        /* 页面进度条 */
        var prog=document.getElementById('pageProgress');
        if(prog){
          var h=document.documentElement.scrollHeight-window.innerHeight;
          if(h>0){
            var pct=Math.min(100,(y/h*100));
            prog.style.width=pct+'%';
            prog.style.opacity=y>100?'1':'0';
          }
        }
        /* 回到顶部按钮 */
        var btt=document.getElementById('backToTop');
        if(btt){
          btt.style.display=y>400?'flex':'none';
        }
        _scrollTicking=false;
      });
    }
    window.addEventListener('scroll',onScroll,{passive:true});
  }

  /* ── 初始化 ── */
  function init(){
    removeAnimKillClass();
    setVersion();
    setupClassGuard();
    setupScrollOpt();
  }

  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',init,{once:true});
  }else{
    init();
  }
  /* 延迟再执行一次，确保覆盖所有 DOM 就绪后的补丁 */
  setTimeout(init,200);
})();
