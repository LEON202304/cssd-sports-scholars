
(function(){
  /* v4.6-53: 仅执行一次，不再启动 setInterval 反复覆盖 */
  function force(){
    document.documentElement.classList.add('cssd-v46-45');
    if(document.body)document.body.classList.add('cssd-v46-45');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',force,{once:true});
  else force();
})();
