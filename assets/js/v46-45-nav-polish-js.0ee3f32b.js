
(function(){
  var VERSION='v4.6-87';
  function ready(fn){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});
    else fn();
  }
  function setButtonLabel(selector,label){
    var btn=document.querySelector(selector);
    if(!btn)return;
    var svg=btn.querySelector('svg');
    btn.childNodes.forEach(function(node){
      if(node.nodeType===3)node.nodeValue='';
    });
    btn.insertBefore(document.createTextNode(label+' '),svg||null);
  }
  function patch(){
    document.documentElement.classList.add('cssd-v46-45');
    if(document.body)document.body.classList.add('cssd-v46-45');
    document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    document.querySelectorAll('.bsb,#brandStats,.hs,.ftn,.pv-date,.cnki-dir-update span').forEach(function(el){
      if(!el||!el.textContent)return;
      el.textContent=el.textContent.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    });
    setButtonLabel('#ndd-deg>.ndd-t','学位点');
    setButtonLabel('#ndd-journal>.ndd-t','资源');
    setButtonLabel('#ndd-founders>.ndd-t','奠基人');
    var news=document.getElementById('nb-academicnews');
    if(news)news.textContent='学术动态';
    var projects=document.getElementById('nb-projects');
    if(projects)projects.textContent='项目';
  }
  ready(function(){
    /* v4.6-53: 移除原6个setTimeout，仅执行一次 */
    patch();
  });
})();
