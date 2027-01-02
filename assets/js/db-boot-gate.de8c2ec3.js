/* 目标栏目渲染完成前不显示正文，避免旧首页与半成品样式闪现 */
(function(){
  var e=document.documentElement,h=location.hash.slice(1),t0=0,since=0,last=0;
  e.classList.add('js-on');
  if(!h&&!location.search){h='scholars';history.replaceState(null,'',location.pathname+'#scholars');}
  var want=/^(privacy|claim)$/.test(h)||/^scholar-/.test(h)?'':h,deep=/[?&]menu=/.test(location.search);
  if(deep)want='';
  e.classList.add('db-boot');
  var mo=new MutationObserver(function(l){for(var i=0;i<l.length;i++){var t=l[i].target;if(t.closest&&t.closest('.vw.on')){last=performance.now();return;}}});
  mo.observe(e,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  var timer=setInterval(function(){
    var now=performance.now(),loading=document.readyState==='loading';if(!loading)t0=t0||now;
    var v=document.querySelector('.vw.on'),id=v?v.id.slice(3):'';
    var there=want?(id===want||t0&&!document.getElementById('vw-'+want)&&now-t0>1500):(id&&id!=='home');
    if(deep&&!window.__dbDeepDone)there=false;
    since=there?(since||now):0;
    if(loading)return;
    if((there&&(now-last>150||now-since>1500))||now-t0>7000){clearInterval(timer);mo.disconnect();e.classList.remove('db-boot');}
  },50);
})();