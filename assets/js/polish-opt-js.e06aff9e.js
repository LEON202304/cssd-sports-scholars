
(function(){
  function ready(fn){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn,{once:true});else fn();}
  /* Shared KPI formatter — zh-CN thousand separators; NaN-safe */
  window.cssdFormatNumber=function(n){
    var x=Number(n);
    if(!isFinite(x)) return String(n);
    try{return x.toLocaleString('zh-CN');}catch(e){return String(n);}
  };
  function fmt(n){return window.cssdFormatNumber(n);}
  function instSetSize(){
    var set=new Set();
    if(typeof S==='undefined'||!S)return 0;
    for(var i=0;i<S.length;i++){if(S[i]&&S[i].institution)set.add(S[i].institution);}
    return set.size;
  }
  function jnlStats(){
    var cn=(typeof JNL_CN!=='undefined'&&JNL_CN)?JNL_CN.length:0;
    var intl=(typeof JNL_INT!=='undefined'&&JNL_INT)?JNL_INT.length:0;
    var q1=0,maxIf=0;
    if(typeof JNL_INT!=='undefined'&&JNL_INT){
      for(var i=0;i<JNL_INT.length;i++){
        var j=JNL_INT[i];
        if(String(j.jcrQ||'').toUpperCase()==='Q1') q1++;
        var v=Number(j.if2023||0); if(v>maxIf) maxIf=v;
      }
    }
    return {cn:cn,intl:intl,q1:q1,maxIf:maxIf};
  }
  function projStats(){
    var projects=(typeof NOPSS_SPORTS_PROJECTS!=='undefined'&&NOPSS_SPORTS_PROJECTS)?NOPSS_SPORTS_PROJECTS:[];
    var uniq=new Set();
    var matched=0;
    for(var i=0;i<projects.length;i++){
      var p=projects[i];
      if(p&&p.scholarId!=null&&p.scholarId!=='') uniq.add(p.scholarId);
      if(p&&p.scholarMatched&&p.scholarMatched!=='auto_added') matched++;
    }
    return {total:projects.length, winners:uniq.size, matched:matched};
  }
  function setText(el,val){ if(el) el.textContent=val; }
  function overseasCount(){
    var d=window.CSSD_OVERSEAS_SCHOLARS;
    return (Array.isArray(d)&&d.length)?d.length:0;
  }
  function fillOverseasKpis(){
    var n=overseasCount();
    if(!n)return;
    var o=document.getElementById('schKpiOverseas');
    if(o)o.textContent=fmt(n);
    var br=document.getElementById('schBranchOverseasCnt')
      ||document.querySelector('#scholarBranchTabs .sch-branch-tab[data-branch="overseas"] small');
    if(br)br.textContent=fmt(n);
    var nav=document.getElementById('scholarOverseasNavCnt');
    if(nav)nav.textContent='ICSPAH · 国际学术网络 · '+fmt(n)+'位';
  }
  function fillScholarKpis(){
    var a=document.getElementById('schKpiScholars');
    var b=document.getElementById('schKpiInst');
    var o=document.getElementById('schKpiOverseas');
    if(!a&&!b&&!o)return;
    if(typeof S==='undefined'||!S||!S.length){setTimeout(fillScholarKpis,200);return;}
    if(a)a.textContent=fmt(S.length);
    var domCnt=document.getElementById('schBranchDomesticCnt');
    if(domCnt)domCnt.textContent=fmt(S.length);
    if(b)b.textContent=fmt(instSetSize());
    fillOverseasKpis();
  }
  /* Single-source fill for home banner / journals / projects KPIs + overseas + CNKI tab. */
  function fillSiteKpis(){
    if(typeof S==='undefined'||!S||!S.length){setTimeout(fillSiteKpis,200);return;}
    var js=jnlStats();
    var ps=projStats();
    var papers=(typeof CNKI_P!=='undefined'&&CNKI_P)?CNKI_P.length:null;

    fillOverseasKpis();

    /* Home journal banner (.cssd-jb-stat) */
    var jb=document.querySelectorAll('#vw-home .cssd-jb-stat b');
    if(jb.length>=4){
      setText(jb[0], fmt(js.cn));
      setText(jb[1], fmt(js.intl));
      setText(jb[2], fmt(js.q1));
      setText(jb[3], fmt(js.maxIf));
    }

    /* Journals page KPIs + tab counts */
    var jn=document.querySelectorAll('#vw-journals .jnl-kpi-n');
    if(jn.length>=4){
      setText(jn[0], fmt(js.cn));
      setText(jn[1], fmt(js.intl));
      setText(jn[2], fmt(js.q1));
      setText(jn[3], fmt(js.maxIf));
    }
    var tabs=document.querySelectorAll('#vw-journals .jnl-tab-cnt');
    if(tabs.length>=2){
      setText(tabs[0], fmt(js.cn));
      setText(tabs[1], fmt(js.intl));
      /* CNKI tab: only write after lazy load — never invent a placeholder count */
      if(tabs.length>=3){
        if(papers!=null){ tabs[2].hidden=false; setText(tabs[2], fmt(papers)); }
        else { tabs[2].hidden=true; setText(tabs[2], ''); }
      }
    }
    var navCnki=document.getElementById('navCnkiCnt');
    if(navCnki){
      if(papers!=null) navCnki.textContent=fmt(papers)+'篇 · 体育核心期刊 · 2022—2026';
      else navCnki.textContent='体育核心期刊 · 2022—2026';
    }

    /* Projects page KPIs */
    var pb=document.querySelectorAll('#vw-projects .proj-kpi b');
    if(pb.length>=4){
      setText(pb[0], fmt(ps.total));
      setText(pb[1], fmt(ps.winners));
      setText(pb[2], fmt(ps.matched));
      setText(pb[3], fmt(S.length));
    }

    /* Legacy #kpis static fallbacks (v46-43 may rewrite innerHTML) */
    var kpiBs=document.querySelectorAll('#kpis.cssd-stats .cssd-stat b, #kpis .cssd-stat b');
    if(kpiBs.length>=4 && !document.querySelector('#kpis .kn')){
      setText(kpiBs[0], fmt(S.length));
      setText(kpiBs[1], fmt(instSetSize()));
      setText(kpiBs[2], fmt(js.cn+js.intl));
      setText(kpiBs[3], fmt(ps.total));
    }
  }
  window.cssdFillSiteKpis=fillSiteKpis;
  window.cssdFillOverseasKpis=fillOverseasKpis;
  function setNewsState(state,text){
    var el=document.getElementById('spNewsStatus');
    var tx=document.getElementById('spNewsStatusText');
    if(el)el.setAttribute('data-state',state);
    if(tx)tx.textContent=text;
  }
  function dayDiff(iso){
    /* 以北京时间日期比较，避免 new Date('YYYY-MM-DD') 按 UTC 解析导致的跨时区差一天 */
    try{
      var m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})/);
      if(!m)return 999;
      var bj=new Date(Date.now()+8*3600000);
      var today=Date.UTC(bj.getUTCFullYear(),bj.getUTCMonth(),bj.getUTCDate());
      return Math.floor((today-Date.UTC(+m[1],+m[2]-1,+m[3]))/86400000);
    }catch(e){return 999;}
  }
  var _snapCache=null;
  function loadNewsSnapshot(cb,force){
    if(_snapCache&&!force){cb(_snapCache);return;}
    fetch('news-snapshot.json',{cache:'no-store'}).then(function(r){
      if(!r.ok)throw new Error('snapshot '+r.status);
      return r.json();
    }).then(function(j){_snapCache=j;cb(j);}).catch(function(){cb(_snapCache||null);});
  }
  /* 每日自动抓取的期刊最新论文（news-snapshot.json，由 GitHub Actions 生成）
     → 作为「论文」动态置顶；不足 10 条时用 CNKI 论文索引轮换补齐 */
  function patchBuildItems(){
    if(typeof window.anBuildItems!=='function'||window.anBuildItems.__spLatest)return;
    var ob=window.anBuildItems;
    window.anBuildItems=function(){
      var items=ob.apply(this,arguments);
      var snap=window.__spNewsSnap;
      if(!snap||!Array.isArray(snap.items)||!snap.items.length)return items;
      var latest=snap.items.filter(function(it){return it&&it.title;}).slice(0,10).map(function(it){
        var src=it.journal||'体育学核心期刊';
        if(it.journalZh) src=src+' · '+it.journalZh;
        return {type:'paper',latest:true,date:it.date||'最新',title:it.title,titleZh:it.titleZh||'',
          journal:it.journal||'',journalZh:it.journalZh||'',
          desc:(it.authors?'作者：'+it.authors+' · ':'')+'来源：'+src,
          url:it.link||'',action:'阅读论文'};
      });
      var seen={};latest.forEach(function(x){seen[x.title]=1;});
      var cnki=items.filter(function(x){return x.type==='paper'&&!seen[x.title];});
      var rest=items.filter(function(x){return x.type!=='paper';});
      return latest.concat(cnki).slice(0,Math.max(10,latest.length)).concat(rest);
    };
    window.anBuildItems.__spLatest=true;
  }
  function applySnapState(snap){
    if(!snap||!snap.generatedAt){setNewsState('stale','数据稍旧 · 最新论文快照不可用');return;}
    var dd=dayDiff(snap.generatedAt);
    var note=document.getElementById('anRefreshNote');
    if(note)note.textContent='期刊论文更新于 '+String(snap.generatedAt).slice(5);
    if(dd<=0)setNewsState('live','实时聚合 · 今日已更新');
    else if(dd===1)setNewsState('live','实时聚合 · 昨日已更新');
    else setNewsState('stale','数据稍旧 · 更新于 '+snap.generatedAt);
  }
  function patchAcademicNews(){
    patchBuildItems();
    if(typeof window.renderAcademicNews!=='function'||window.renderAcademicNews.__spNewsPatched)return;
    var orig=window.renderAcademicNews;
    window.renderAcademicNews=function(force){
      try{
        var online=navigator.onLine!==false;
        if(!online){
          setNewsState('offline','离线 · 读取本地快照');
          loadNewsSnapshot(function(snap){
            if(!snap){setNewsState('offline','离线 · 快照不可用');}
            else{
              var note=document.getElementById('anRefreshNote');
              if(note)note.textContent='离线快照 · '+ (snap.generatedAt||'');
              var spot=document.getElementById('anSpotlight');
              if(spot&&Array.isArray(snap.items)&&snap.items.length){
                spot.innerHTML=snap.items.slice(0,3).map(function(it){
                  var title=it.title||'学术动态';
                  var desc=(it.authors?('作者：'+it.authors+' · '):'')+(it.journal||it.desc||'本地快照');
                  var href=it.link||'javascript:void(0)';
                  return '<article class="an-card" style="--an-c:#2C6E9E"><span class="an-card-type">快照</span><h3>'+String(title).replace(/[<>&]/g,function(c){return ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]);})+'</h3><p>'+String(desc).replace(/[<>&]/g,function(c){return ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]);})+'</p><a href="'+href+'" '+(it.link?'target="_blank" rel="noopener"':'')+'>查看详情</a></article>';
                }).join('');
              }
            }
          });
          return;
        }
      }catch(e){}
      var self=this,args=arguments;
      loadNewsSnapshot(function(snap){
        window.__spNewsSnap=snap||null;
        orig.apply(self,args);
        try{
          applySnapState(snap);
          // journal color: rewrite purple CSS vars on cards
          document.querySelectorAll('#vw-academicnews .an-card, #vw-academicnews .an-news').forEach(function(el){
            var c=el.style.getPropertyValue('--an-c')||'';
            if(/a78bfa|A855F7|7c3aed/i.test(c)) el.style.setProperty('--an-c','#2C6E9E');
          });
          // 英文论文：标题下补中文对照（来自 news-snapshot 的 titleZh）
          try{
            var byTitle={};
            (snap&&snap.items||[]).forEach(function(it){
              if(it&&it.title&&it.titleZh) byTitle[it.title]=it.titleZh;
            });
            document.querySelectorAll('#vw-academicnews .an-card h3, #vw-academicnews .an-news h3').forEach(function(h){
              var t=h.textContent||'';
              if(!byTitle[t]||h.parentNode.querySelector('.an-title-zh')) return;
              var p=document.createElement('p');
              p.className='an-title-zh';
              p.textContent=byTitle[t];
              h.insertAdjacentElement('afterend',p);
            });
          }catch(eZh){}
          // also refresh KPI after data ready
          fillScholarKpis(); fillSiteKpis();
        }catch(e){}
      },!!force);
    };
    window.renderAcademicNews.__spNewsPatched=true;
  }
  function patchAnTypeMeta(){
    if(typeof window.anTypeMeta!=='function'||window.anTypeMeta.__patched)return;
    var old=window.anTypeMeta;
    window.anTypeMeta=function(type){
      var m=old.apply(this,arguments);
      if(type==='journal') return ['期刊','#2C6E9E'];
      return m;
    };
    window.anTypeMeta.__patched=true;
  }
  function onRoute(){
    fillScholarKpis(); fillSiteKpis();
    patchAcademicNews();
    patchAnTypeMeta();
  }
  ready(function(){
    onRoute();
    setTimeout(onRoute,400);
    setTimeout(onRoute,1200);
    window.addEventListener('online',function(){setNewsState('live','网络已恢复 · 可刷新');});
    window.addEventListener('offline',function(){setNewsState('offline','离线 · 读取本地快照');if(typeof renderAcademicNews==='function')renderAcademicNews(true);});
    if(typeof go==='function' && !go.__spNewsGoPatched){
      var og=go;
      window.go=function(name){
        var r=og.apply(this,arguments);
        setTimeout(function(){
          fillScholarKpis(); fillSiteKpis();
          if(name==='academicnews'){patchAcademicNews();patchAnTypeMeta();try{renderAcademicNews();}catch(e){}}
        },30);
        return r;
      };
      go.__spNewsGoPatched=true;
    }
  });
})();
