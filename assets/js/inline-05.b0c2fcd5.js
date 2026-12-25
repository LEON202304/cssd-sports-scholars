
(function(){
  var btn=document.getElementById('btt');
  if(!btn)return;
  window.addEventListener('scroll',function(){
    btn.style.display=window.scrollY>400?'flex':'none';
    btn.style.alignItems='center';btn.style.justifyContent='center';
  },{passive:true});
})();
