
(function(){
  var VERSION='v4.6-87';
  function ready(fn){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});
    else fn();
  }
  function patchHome(){
    document.documentElement.classList.add('cssd-v46-42');
    if(document.body)document.body.classList.add('cssd-v46-42');

    document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    document.querySelectorAll('.bsb,#brandStats,.hs,.ftn,.pv-date,.cnki-dir-update span').forEach(function(el){
      if(!el||!el.textContent)return;
      el.textContent=el.textContent.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    });

    var eyebrow=document.querySelector('#home-dashboard .sey');
    if(eyebrow)eyebrow.textContent='RESOURCE OVERVIEW';
    var title=document.querySelector('#home-dashboard .set');
    if(title)title.textContent='体育学人才资源总览';
    var desc=document.querySelector('#home-dashboard .sed');
    if(desc)desc.textContent='主检索入口已统一放在首屏；这里保留全库资源结构、重点专题与数据更新状态，减少重复点击路径。';
    var dateLabel=document.querySelector('#home-dashboard .cnki-dir-update em');
    if(dateLabel)dateLabel.textContent='版本状态';

    var firstCol=document.querySelector('#home-dashboard .cnki-primary-index .cnki-col-title');
    if(firstCol)firstCol.textContent='资源目录';
    var topicCol=document.querySelector('#home-dashboard .cnki-topic-board .cnki-col-title');
    if(topicCol)topicCol.textContent='重点专题';
  }
  ready(function(){
    patchHome();
    setTimeout(patchHome,160);
    setTimeout(patchHome,600);
    setTimeout(patchHome,1400);
    setTimeout(patchHome,2600);
  });
})();
