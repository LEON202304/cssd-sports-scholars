/* 首页深链：#privacy / #claim 打开对应弹窗 */
window.addEventListener('load',function(){var h=location.hash;if(h==='#privacy'&&window.openPrivacyModal)openPrivacyModal();if(h==='#claim'&&window.openClaimModal)openClaimModal();});
/* 首页学科版图深链：db.html?disc=pe#scholars → 自动点选对应学科筛选 */
(function(){var d=new URLSearchParams(location.search).get('disc');if(!d)return;var n=0;
var t=setInterval(function(){var b=document.querySelector('button.chip[data-disc="'+d.replace(/[^a-z-]/g,'')+'"]');
if(b&&typeof window.sD==='function'){clearInterval(t);b.click();}else if(++n>80)clearInterval(t);},150);})();
