
(function(){
  var dock=null,grid=null,ticking=false,tries=0;
  function hdrEl(){return document.querySelector('header.sp-header')||document.querySelector('.nav');}
  function gap(){return 0;}
  function syncTop(){
    var h=hdrEl();
    if(h&&dock)dock.style.top=Math.round(h.getBoundingClientRect().bottom+gap())+'px';
  }
  function build(){
    if(dock)return true;
    grid=document.querySelector('#sportsPortal .sp-quick');
    if(!grid||!grid.isConnected)return false;
    var cards=grid.querySelectorAll('.sp-quick-card');
    // 主区重渲染会整块移除 .sp-quick，旧逻辑仍把吸附条建出来，
    // 结果是一条悬空的第二导航（8 个入口）从顶部盖住正文（2026-12-27 修）
    if(!cards.length||getComputedStyle(grid).display==='none')return false;
    dock=document.createElement('div');
    dock.id='spQuickDock';
    dock.setAttribute('role','navigation');
    dock.setAttribute('aria-label','栏目快捷入口');
    dock.setAttribute('aria-hidden','true');
    var inner=document.createElement('div');
    inner.className='sqd-in';
    Array.prototype.forEach.call(cards,function(c){
      var b=document.createElement('button');
      b.type='button';b.className='sqd-card';
      var t=c.querySelector('b');
      b.textContent=t?t.textContent.trim():'';
      b.setAttribute('title',b.textContent);
      b.addEventListener('click',function(){
        var raw=c.getAttribute('onclick')||'';
        var m=/spNavigate\(\s*'([^']+)'\s*\)/.exec(raw);
        if(m&&typeof window.spNavigate==='function'){window.spNavigate(m[1]);return;}
        c.click();
      });
      inner.appendChild(b);
    });
    dock.appendChild(inner);
    document.body.appendChild(dock);
    syncTop();
    return true;
  }
  function update(){
    ticking=false;
    if(!dock)return;
    // 源头快捷区已被移除或隐藏时，吸附条必须一起收起，否则会压住正文且与主导航重复
    if(!grid||!grid.isConnected||grid.clientHeight===0){
      dock.classList.remove('on');dock.setAttribute('aria-hidden','true');return;
    }
    syncTop();
    var home=document.getElementById('vw-home');
    var portal=document.getElementById('sportsPortal');
    var onHome=!!(home&&home.classList.contains('on'))&&!!(portal&&portal.style.display!=='none');
    if(!onHome){dock.classList.remove('on');dock.setAttribute('aria-hidden','true');return;}
    var navBottom=(hdrEl()?hdrEl().getBoundingClientRect().bottom:64)||64;
    var r=grid.getBoundingClientRect();
    var show=r.bottom<=navBottom+2&&r.top<navBottom-8;
    dock.classList.toggle('on',!!show);
    dock.setAttribute('aria-hidden',show?'false':'true');
  }
  function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(update);}
  function boot(){
    if(!build()){
      var t=setInterval(function(){
        if(build()||++tries>50){clearInterval(t);update();}
      },250);
    }
    update();
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',onScroll);
    document.addEventListener('click',function(){setTimeout(onScroll,300);},true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
  window.cssdQuickDockRefresh=update;
})();
