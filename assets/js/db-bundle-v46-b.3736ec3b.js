/* === assets/js/v46-41-focused-fixes-js.f602ca15.js === */

(function(){
  var VERSION='v4.6-87';
  function ready(fn){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);
    else fn();
  }
  function navIcon(){
    return '<svg class="ndd-svg" width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1 1l4 4 4-4"/></svg>';
  }
  function row(route, icon, title, sub, color, extra){
    var action=extra||("navGo('"+route+"')");
    return '<button class="ndd-row" onclick="'+action+'">'
      +'<span class="ndd-ico sm" style="background:'+color+'18;color:'+color+'">'+icon+'</span>'
      +'<span class="ndd-info"><b>'+title+'</b><small>'+sub+'</small></span>'
      +'<svg class="ndd-arr" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg>'
      +'</button>';
  }
  function upgradeDropdown(buttonId, menuId, title, header, rows, footer){
    var btn=document.getElementById(buttonId);
    if(!btn||document.getElementById('ndp-'+menuId))return;
    var li=btn.closest('li');
    if(!li)return;
    li.classList.add('ndd');
    li.id='ndd-'+menuId;
    btn.className='ndd-t nb';
    btn.setAttribute('onclick',"navToggle('"+menuId+"')");
    btn.innerHTML=title+' '+navIcon();
    var panel=document.createElement('div');
    panel.className='ndd-p cssd41-nav-menu';
    panel.id='ndp-'+menuId;
    panel.style.minWidth='320px';
    panel.innerHTML='<div class="ndd-hd">'+header+'</div><div class="ndd-list">'+rows.join('')+'</div>'
      +(footer?'<div class="ndd-ft">'+footer+'</div>':'');
    li.appendChild(panel);
  }
  function upgradeNav(){
    upgradeDropdown('nb-academicnews','academicnews','\u5b66\u672f\u52a8\u6001','\u5b66\u672f\u52a8\u6001 \u00b7 \u8bba\u6587 / \u671f\u520a / \u4f1a\u8bae / \u9879\u76ee',[
      row('academicnews','\u26a1','\u6700\u65b0\u5b66\u672f\u52a8\u6001','\u6bcf\u65e5\u805a\u5408 \u00b7 \u8bba\u6587 / \u671f\u520a / \u4f1a\u8bae','#2E9A89'),
      row('journals','\u25a3','\u671f\u520a\u4e0e\u6700\u65b0\u8bba\u6587','CSSCI / SSCI / SCI \u671f\u520a\u4e0e CNKI \u6700\u65b0\u8bba\u6587','#2C6E9E',"navGo('journals');setTimeout(function(){if(typeof jnlSwitchTab==='function')jnlSwitchTab('cnki');},80)"),
      row('projects','\u25c8','\u79d1\u7814\u9879\u76ee\u901a\u9053','\u56fd\u793e\u79d1\u57fa\u91d1 \u00b7 \u4f53\u80b2\u5b66\u9879\u76ee\u67e5\u8be2','#34d399'),
      row('scholars','\u2295','\u5173\u8054\u5b66\u8005\u6863\u6848','\u4ece\u52a8\u6001\u8ffd\u8e2a\u5230\u5b66\u8005\u76ee\u5f55','#60a5fa',"navGoScholars('all')")
    ],'<button onclick="navGo(\'academicnews\')" style="justify-content:flex-start;color:#8cecff;">\u25ce \u8fdb\u5165\u5b66\u672f\u52a8\u6001\u9996\u9875</button>');
    upgradeDropdown('nb-projects','projects','\u79d1\u7814\u9879\u76ee','\u79d1\u7814\u9879\u76ee \u00b7 \u7acb\u9879 / \u8d1f\u8d23\u4eba / \u5355\u4f4d / \u5b66\u8005',[
      row('projects','\u25c6','\u56fd\u793e\u79d1\u4f53\u80b2\u5b66\u9879\u76ee','\u5e74\u4efd / \u7c7b\u522b / \u7701\u4efd / \u5355\u4f4d\u7ec4\u5408\u67e5\u8be2','#2E9A89'),
      row('projects','\u2605','\u91cd\u70b9\u4e0e\u9752\u5e74\u9879\u76ee','\u91cd\u70b9 / \u9752\u5e74 / \u540e\u671f\u8d44\u52a9 / \u6210\u679c\u6587\u5e93','#D4AE5A',"navGo('projects');setTimeout(function(){var b=document.querySelector('.proj-chip[data-proj-cat]');if(b)b.click();},100)"),
      row('scholars','\u2299','\u9879\u76ee\u8d1f\u8d23\u4eba\u5165\u5e93','\u8df3\u8f6c\u5b66\u8005\u76ee\u5f55\uff0c\u5bf9\u7167\u4e2a\u4eba\u6863\u6848','#34d399',"navGoScholars('all')"),
      row('institutions','\u25a4','\u627f\u62c5\u5355\u4f4d\u4e0e\u9662\u6821','\u6309\u9662\u6821\u67e5\u770b\u9879\u76ee\u548c\u5b66\u8005\u8d44\u6e90','#60a5fa')
    ],'<button onclick="navGo(\'projects\')" style="justify-content:flex-start;color:#8cecff;">\u25ce \u8fdb\u5165\u79d1\u7814\u9879\u76ee\u67e5\u8be2</button>');
  }
  function normalizeFoundersNav(){
    var btn=document.querySelector('#ndd-founders>.ndd-t');
    if(!btn)return;
    btn.style.color='';
    btn.querySelectorAll('[style]').forEach(function(el){
      if(/F59E0B|f59e0b/.test(el.getAttribute('style')||''))el.removeAttribute('style');
    });
  }
  function scholarImpactScore(s){
    var hats=(s.hats||[]), hon=(s.hon||[]);
    var text=hats.concat(hon).join(' ');
    var score=0;
    score+=hats.length*120+hon.length*28;
    if(/\u9662\u58eb|\u957f\u6c5f|\u4e07\u4eba|\u6770\u9752/.test(text))score+=220;
    if(/\u4f18\u9752|\u9752\u5e74\u957f\u6c5f|\u56fd\u52a1\u9662/.test(text))score+=130;
    if(/985/.test(s.cat||''))score+=42;
    if(/211/.test(s.cat||''))score+=26;
    if(/\u6559\u6388/.test(s.title||''))score+=35;
    if(/\u535a\u58eb\u751f\u5bfc\u5e08|\u535a\u5bfc/.test(s.title||''))score+=22;
    if(['dean','vdean','vp','lead'].indexOf(s.role)>-1)score+=38;
    score+=Math.max(0,18-String(s.n||'').length);
    return score;
  }
  function diverseScholarList(list){
    var buckets=new Map();
    list.slice().sort(function(a,b){return scholarImpactScore(b)-scholarImpactScore(a);}).forEach(function(s){
      var key=s.institution||s.s||'\u672a\u6807\u6ce8\u673a\u6784';
      if(!buckets.has(key))buckets.set(key,[]);
      buckets.get(key).push(s);
    });
    var insts=Array.from(buckets.keys()).sort(function(a,b){
      var aa=buckets.get(a)[0], bb=buckets.get(b)[0];
      return scholarImpactScore(bb)-scholarImpactScore(aa);
    });
    var out=[];
    var guard=0;
    while(out.length<list.length&&guard<list.length+insts.length+10){
      guard++;
      var moved=false;
      insts.forEach(function(inst){
        var arr=buckets.get(inst);
        if(arr&&arr.length){out.push(arr.shift());moved=true;}
      });
      if(!moved)break;
    }
    return out;
  }
  function defaultAllScholars(){
    var qv=(typeof q!=='undefined'&&q)||'';
    return !qv&&!disc&&!discGroup&&!hat&&!inst&&!gender&&!cat&&!role&&!prov&&!sortMode;
  }
  function installDiverseDefault(){
    if(typeof window.filt!=='function'||window.__cssd41DiverseFilt)return;
    window.__cssd41DiverseFilt=true;
    var original=window.filt;
    window.filt=function(){
      var list=original.apply(this,arguments);
      try{
        if(defaultAllScholars())return diverseScholarList(list);
      }catch(e){}
      return list;
    };
  }
  function addDiverseNote(){
    var info=document.getElementById('rinfo');
    if(!info||info.querySelector('.cssd41-diverse-note'))return;
    if(defaultAllScholars()){
      var span=document.createElement('span');
      span.className='cssd41-diverse-note';
      span.textContent='\u9ed8\u8ba4\u6309\u5168\u56fd\u9662\u6821\u4ea4\u53c9\u5c55\u793a';
      info.appendChild(span);
    }
  }
  function wrapRenderSc(){
    if(typeof window.renderSc!=='function'||window.__cssd41RenderScWrapped)return;
    window.__cssd41RenderScWrapped=true;
    var original=window.renderSc;
    window.renderSc=function(){
      var result=original.apply(this,arguments);
      addDiverseNote();
      return result;
    };
  }
  function ensureVersion(){
    document.documentElement.classList.add('cssd-v46-41');
    document.body.classList.add('cssd-v46-41');
    document.querySelectorAll('title,.bsb,#brandStats,.hs,.ftn,.pv-date,.cnki-dir-update span').forEach(function(el){
      if(!el)return;
      if(el.tagName==='TITLE')document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
      else el.textContent=el.textContent.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,'V4.6-87');
    });
  }
  ready(function(){
    ensureVersion();
    upgradeNav();
    normalizeFoundersNav();
    installDiverseDefault();
    wrapRenderSc();
    setTimeout(function(){
      if(typeof renderSc==='function'&&document.getElementById('vw-scholars')&&document.getElementById('vw-scholars').classList.contains('on'))renderSc();
    },120);
  });
})();
;

/* === assets/js/v46-42-home-dedupe-js.2c3c10f5.js === */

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
;

/* === assets/js/v46-43-hero-metrics-js.e8b51121.js === */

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
;

/* === assets/js/v46-44-reduced-motion-js.c0fe9a6b.js === */

/* v4.6-53: 已禁用此脚本的原有定时器，避免反复添加 cssd-v46-44 类导致动画被杀死 */
;

/* === assets/js/v46-44-final-override-js.f5069e12.js === */

/* v4.6-53: 已禁用此脚本的原有7个定时器，避免反复覆盖版本号和添加 cssd-v46-44 类 */
;
