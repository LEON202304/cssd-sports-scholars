/* 顶部栏：页首透明、下滑后实底；“全部栏目”面板按 Esc 或点击外部关闭 */
(function(){
  var top=document.getElementById('top'),all=document.getElementById('all');
  function paint(){top.classList.toggle('atop',window.scrollY<8);}
  window.addEventListener('scroll',paint,{passive:true});paint();
  document.addEventListener('click',function(e){if(all.open&&(!all.contains(e.target)||e.target.closest('.panel a')))all.open=false;});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&all.open){all.open=false;all.querySelector('summary').focus();}});
  window.addEventListener('pageshow',function(){all.open=false;});
})();
