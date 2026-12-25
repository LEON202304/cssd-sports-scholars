
(function(){
  'use strict';
  /* v4.6-105：可见版本号统一读 <html data-build>（唯一来源）；各模块内部 VERSION 保持历史值即可 */
  var V=document.documentElement.getAttribute('data-build')||'v4.6-87';
  function norm(s){return s.replace(/v4\.6-\d+/g,V).replace(/V4\.6-\d+/g,V.toUpperCase()).replace(/v46-5\d/g,'v46-60');}
  function applyVersion(){
    if(document.title&&/v4\.6-\d+/.test(document.title))document.title=norm(document.title);
    /* 遍历文本节点更新可见版本号（排除 script/style） */
    var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var p=n.parentNode;if(!p)return NodeFilter.FILTER_REJECT;
      var t=p.tagName?p.tagName.toLowerCase():'';
      return (t==='script'||t==='style'||t==='template')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;
    }});
    var nodes=[],n;while(n=walker.nextNode()){if(n.nodeValue&&/v4\.6-\d+|V4\.6-\d+/.test(n.nodeValue))nodes.push(n);}
    for(var i=0;i<nodes.length;i++){var nn=norm(nodes[i].nodeValue);if(nn!==nodes[i].nodeValue)nodes[i].nodeValue=nn;}
    /* 品牌/页脚兜底 */
    var el=document.getElementById('brandStats');if(el&&el.textContent&&/v4\.6-\d+/i.test(el.textContent))el.textContent=norm(el.textContent);
    /* 版本 class */
    document.documentElement.classList.add('cssd-v46-80');
    if(document.body)document.body.classList.add('cssd-v46-80');
  }
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',applyVersion,{once:true});}
  else{applyVersion();}
  /* 旧脚本可能把标题改写回旧版本号，稍后复核几次 */
  setTimeout(applyVersion,350);setTimeout(applyVersion,1200);setTimeout(applyVersion,2600);
})();
