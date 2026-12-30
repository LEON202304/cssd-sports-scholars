/* 期刊库、立项查询的“当前筛选”摘要条：与学者库同款（复用 .active-filters / .afchip 样式），
   显示检索词与筛选项，可逐项移除或清除全部。通过包装各页渲染函数挂载，不改原筛选逻辑。 */
(function(){
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function val(id){var e=document.getElementById(id);return e&&e.value?e.value.trim():'';}
  function host(id,before){
    var h=document.getElementById(id);if(h)return h;
    var ref=document.getElementById(before);if(!ref||!ref.parentNode)return null;
    h=document.createElement('div');h.id=id;h.className='active-filters';h.setAttribute('role','status');h.setAttribute('aria-live','polite');
    ref.parentNode.insertBefore(h,ref);return h;
  }
  function paint(h,parts,onRemove){
    if(!h)return;
    if(!parts.length){h.style.display='none';h.innerHTML='';return;}
    h.style.display='flex';
    h.innerHTML='<span class="aflabel">当前筛选</span>'+parts.map(function(p){
      return '<span class="afchip" data-k="'+p[0]+'">'+esc(p[1])+'：<b>'+esc(p[2])+'</b><span class="afx" role="button" tabindex="0" aria-label="移除'+esc(p[1])+'筛选">×</span></span>';
    }).join('')+'<button class="afclear" type="button">清除全部 ('+parts.length+')</button>';
    h.onclick=function(e){
      var x=e.target.closest('.afx');if(x){onRemove([x.parentNode.getAttribute('data-k')]);return;}
      if(e.target.closest('.afclear'))onRemove(parts.map(function(p){return p[0];}));
    };
    h.onkeydown=function(e){if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('afx')){e.preventDefault();e.target.click();}};
  }
  function chipLabel(panel,f){var b=document.querySelector('#'+panel+' .jnl-chip[data-f="'+f+'"]');return b?b.textContent.trim():f;}

  /* ── 期刊库（国内 / 国际两个面板） ── */
  function jnlSummary(kind){
    var cn=kind==='cn',panel=cn?'jnl-panel-cn':'jnl-panel-int',inp=cn?'jnlCnSearch':'jnlIntSearch';
    var f=cn?window.jnlCnActiveFilter:window.jnlIntActiveFilter,parts=[],q=val(inp);
    if(q)parts.push(['q','搜索',q]);
    if(f&&f!=='all')parts.push(['f','收录',chipLabel(panel,f)]);
    paint(host(cn?'jnlCnAf':'jnlIntAf',cn?'jnlCnInfo':'jnlIntInfo'),parts,function(keys){
      if(keys.indexOf('q')>=0){var e=document.getElementById(inp);if(e)e.value='';}
      if(keys.indexOf('f')>=0){var all=document.querySelector('#'+panel+' .jnl-chip[data-f="all"]');if(all){all.click();return;}}
      (cn?window.jnlCnFilter:window.jnlIntFilter)();
    });
  }
  /* ── 立项查询 ── */
  function selText(id,v){var s=document.getElementById(id);if(!s)return v;var o=[].find.call(s.options,function(o){return o.value===v;});return o?o.textContent.trim():v;}
  function projSummary(){
    var parts=[],q=val('projSearch');
    if(q)parts.push(['q','搜索',q]);
    if(window.nopssProjectYear&&nopssProjectYear!=='all')parts.push(['year','年份',selText('projYearSelect',nopssProjectYear)]);
    if(typeof nopssProjectProv!=='undefined'&&nopssProjectProv!=='all')parts.push(['prov','省份',selText('projProvSelect',nopssProjectProv)]);
    if(window.nopssProjectCat&&nopssProjectCat!=='all'){var b=document.querySelector('.proj-chip[data-proj-cat="'+nopssProjectCat+'"]');parts.push(['cat','类别',b?b.textContent.trim():nopssProjectCat]);}
    var ref=document.querySelector('.proj-panel .cssd-legend');if(ref&&!ref.id)ref.id='projLegend';
    paint(host('projAf','projLegend'),parts,function(keys){
      if(keys.indexOf('q')>=0){var e=document.getElementById('projSearch');if(e)e.value='';}
      if(keys.indexOf('year')>=0){var y=document.getElementById('projYearSelect');if(y)y.value='all';nopssProjectYear='all';}
      if(keys.length===1&&keys[0]==='year'&&typeof setNopssProjectYear==='function'){setNopssProjectYear('all');return;}
      if(keys.indexOf('prov')>=0){var p=document.getElementById('projProvSelect');if(p)p.value='all';nopssProjectProv='all';}
      if(keys.indexOf('cat')>=0&&typeof setNopssProjectCat==='function'){setNopssProjectCat('all');return;}
      renderProjects();
    });
  }
  function wrap(name,after){
    var f=window[name];if(typeof f!=='function'||f._af)return typeof f==='function';
    var w=function(){var r=f.apply(this,arguments);try{after();}catch(e){}return r;};w._af=true;window[name]=w;return true;
  }
  function init(){
    var ok=wrap('renderJnlCn',function(){jnlSummary('cn');})&
           wrap('renderJnlInt',function(){jnlSummary('int');})&
           wrap('renderProjectRows',projSummary);
    return !!ok;
  }
  if(!init()){var n=0,t=setInterval(function(){if(init()||++n>100)clearInterval(t);},150);}
})();
