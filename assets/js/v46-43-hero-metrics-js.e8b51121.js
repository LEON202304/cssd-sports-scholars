
(function(){
  var VERSION='v4.6-87';
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});else fn();}
  function metricCard(value,label,sub,actual,extraClass){
    return '<div class="kpi '+(extraClass||'')+'" title="实际数量：'+actual+'">'+
      '<div class="kn">'+value+'</div><div class="kl">'+label+'</div><div class="ks">'+sub+'</div></div>';
  }
  function patchVersion(){
    document.documentElement.classList.add('cssd-v46-43');
    if(document.body)document.body.classList.add('cssd-v46-43');
    document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    document.querySelectorAll('.bsb,#brandStats,.hs,.ftn,.pv-date,.cnki-dir-update span').forEach(function(el){
      if(!el||!el.textContent)return;
      el.textContent=el.textContent.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    });
  }
  function renderMetrics(){
    var box=document.getElementById('kpis');
    if(!box||typeof S==='undefined'||!Array.isArray(S))return;
    var total=S.length;
    var instN=new Set(S.map(function(s){return s.institution;}).filter(Boolean)).size;
    var elite=S.filter(function(s){return (s.hats&&s.hats.length)||(s.hon&&s.hon.length);}).length;
    var youth=S.filter(isYouthScholar).length;
    var governance=S.filter(function(s){return ['dean','vp','vdean'].includes(s.role);}).length;
    var yangtze=S.filter(function(s){return (s.hats||[]).some(function(h){return h.indexOf('长江')>-1;});}).length;
    box.innerHTML=
      metricCard((window.cssdFormatNumber?window.cssdFormatNumber(total):total.toLocaleString('zh-CN')),'收录学者','体育学者与运动医学专家',total,'')+
      metricCard((window.cssdFormatNumber?window.cssdFormatNumber(instN):instN.toLocaleString('zh-CN')),'覆盖机构','高校 / 医院 / 科研机构',instN,'')+
      metricCard((window.cssdFormatNumber?window.cssdFormatNumber(elite):elite.toLocaleString('zh-CN')),'人才荣誉','国家级、省部级与学会荣誉',elite,'')+
      metricCard((window.cssdFormatNumber?window.cssdFormatNumber(youth):youth.toLocaleString('zh-CN')),'青年人才','青年长江 / 优青 / 青年骨干',youth,'')+
      metricCard((window.cssdFormatNumber?window.cssdFormatNumber(governance):governance.toLocaleString('zh-CN')),'治理岗位','院长 / 副院长 / 学科负责人',governance,'')+
      metricCard(String(yangtze),'长江学者','特聘教授与青年长江',yangtze,'');
  }
  function install(){
    patchVersion();
    renderMetrics();
    if(typeof window.initHome==='function'&&!window.__cssd43InitHomeWrapped){
      window.__cssd43InitHomeWrapped=true;
      var original=window.initHome;
      window.initHome=function(){
        var result=original.apply(this,arguments);
        patchVersion();
        renderMetrics();
        return result;
      };
    }
  }
  ready(function(){
    /* v4.6-53: 移除原6个setTimeout + 9秒setInterval，仅执行一次后监听initHome */
    install();
  });
})();
