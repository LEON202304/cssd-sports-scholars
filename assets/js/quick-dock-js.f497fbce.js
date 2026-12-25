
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
    if(!grid)return false;
    var cards=grid.querySelectorAll('.sp-quick-card');
    if(!cards.length)return false;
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
    if(!dock||!grid)return;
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
