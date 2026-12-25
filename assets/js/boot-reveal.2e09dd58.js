(function(){
  function reveal(){try{document.documentElement.classList.add('cssd-boot-ready');}catch(e){}}
  function onReady(){requestAnimationFrame(function(){requestAnimationFrame(reveal);});}
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',onReady,{once:true});}
  else{onReady();}
  setTimeout(reveal,1200); /* 安全兜底：无论如何 1.2s 后揭示，避免极端情况下永久遮挡（原 4000ms 偏长，拖累首屏） */
})();