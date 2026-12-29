/* 首页深链：#privacy / #claim 打开对应弹窗 */
window.addEventListener('load',function(){var h=location.hash;if((h==='#privacy'||h==='#claim')&&window.go)go('scholars');var sm=h.match(/^#scholar-(\d+)$/);if(sm&&window.go){go('scholars');if(window.jumpToScholarFromProject)jumpToScholarFromProject(sm[1]);}if(h==='#privacy'&&window.openPrivacyModal)openPrivacyModal();if(h==='#claim'&&window.openClaimModal)openClaimModal();});
/* 首页学科版图深链：db.html?disc=pe#scholars → 自动点选对应学科筛选 */
(function(){var d=new URLSearchParams(location.search).get('disc');if(!d)return;var n=0;
var t=setInterval(function(){var b=document.querySelector('button.chip[data-disc="'+d.replace(/[^a-z-]/g,'')+'"]');
if(b&&typeof window.sD==='function'){clearInterval(t);b.click();}else if(++n>80)clearInterval(t);},150);})();
/* 首页“全部栏目”深链：db.html?menu=scholar&item=青年学者 → 代为点击对应导航项（部分项由脚本稍后插入，故轮询） */
window.addEventListener('load',function(){var q=new URLSearchParams(location.search),m=q.get('menu'),item=q.get('item');if(!m||!item){window.__dbDeepDone=1;return;}var n=0;
var t=setInterval(function(){var el=Array.prototype.find.call(document.querySelectorAll('#ndd-'+m.replace(/\W/g,'')+' .ndd-p button'),function(b){return (b.querySelector('b')||b).textContent.indexOf(item)>-1;});
if(el){clearInterval(t);el.click();window.__dbDeepDone=1;}else if(++n>60){clearInterval(t);window.__dbDeepDone=1;}},100);});
