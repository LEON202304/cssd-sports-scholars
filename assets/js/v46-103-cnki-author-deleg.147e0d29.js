
(function(){
  function act(t){var n=t.getAttribute('data-name');if(n&&typeof openScholarByName==='function')openScholarByName(n);}
  function bind(){
    var tb=document.getElementById('cnkiTbody');if(!tb||tb._cssdDeleg)return;tb._cssdDeleg=1;
    tb.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('.cnki-author-link[data-name]');if(t)act(t);});
    tb.addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' '&&e.key!=='Spacebar')return;var t=e.target.closest&&e.target.closest('.cnki-author-link[data-name]');if(t){e.preventDefault();act(t);}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind);else bind();
})();
