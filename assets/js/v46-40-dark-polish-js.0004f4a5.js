
(function(){
  var VERSION='v4.6-87';
  function ready(fn){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);
    else fn();
  }
  function goSafe(route){
    if(typeof window.go==='function')window.go(route);
  }
  function label(route){
    var map={
      scholars:'\u5b66\u8005\u76ee\u5f55',
      institutions:'\u9662\u6821\u673a\u6784',
      disciplines:'\u5b66\u79d1\u4e13\u680f',
      hats:'\u4eba\u624d\u9879\u76ee',
      degreepoint:'\u7855\u535a\u5b66\u4f4d\u70b9',
      journals:'\u671f\u520a\u8d44\u6e90',
      academicnews:'\u5b66\u672f\u52a8\u6001',
      projects:'\u79d1\u7814\u9879\u76ee'
    };
    return map[route]||route;
  }
  function addSearch(){
    if(document.querySelector('.cssd-dark-search'))return;
    var heroDesc=document.getElementById('heroDesc');
    if(!heroDesc)return;
    var box=document.createElement('div');
    box.className='cssd-dark-search';
    box.innerHTML=[
      '<div class="cssd-dark-search-row">',
      '<button type="button" class="cssd-dark-search-input" data-action="global-search">',
      '<b>\u68c0\u7d22\u5b66\u8005\u3001\u673a\u6784\u3001\u5b66\u79d1\u65b9\u5411\u3001\u4eba\u624d\u9879\u76ee</b>',
      '<span>\u652f\u6301\u59d3\u540d\u3001\u5355\u4f4d\u3001\u7814\u7a76\u4e3b\u9898\u548c\u79f0\u53f7\u5feb\u901f\u5b9a\u4f4d</span>',
      '</button>',
      '<button type="button" class="cssd-dark-search-submit" data-action="global-search">\u5f00\u59cb\u68c0\u7d22</button>',
      '</div>',
      '<div class="cssd-dark-search-links">',
      '<button type="button" data-route="scholars">\u5217\u8868\u4f18\u5148\u6d4f\u89c8\u5b66\u8005</button>',
      '<button type="button" data-route="institutions">\u6309\u9662\u6821\u673a\u6784\u67e5\u770b</button>',
      '<button type="button" data-route="disciplines">\u6309\u5b66\u79d1\u65b9\u5411\u7b5b\u9009</button>',
      '<button type="button" data-route="hats">\u6309\u4eba\u624d\u9879\u76ee\u7b5b\u9009</button>',
      '</div>'
    ].join('');
    heroDesc.insertAdjacentElement('afterend',box);
    box.addEventListener('click',function(ev){
      var global=ev.target.closest('[data-action="global-search"]');
      var route=ev.target.closest('[data-route]');
      if(global){
        if(typeof window.openGlobalSearch==='function')window.openGlobalSearch();
        else goSafe('scholars');
      }
      if(route)goSafe(route.getAttribute('data-route'));
    });
  }
  function preferListDirectory(){
    var tableBtn=document.querySelector('#vw-scholars .view-btn[data-v="table"]');
    var gridBtn=document.querySelector('#vw-scholars .view-btn[data-v="grid"]');
    if(!tableBtn||!gridBtn||tableBtn.dataset.cssd40Bound)return;
    tableBtn.dataset.cssd40Bound='1';
    var originalGo=window.go;
    if(typeof originalGo==='function'&&!window.__cssd40GoWrapped){
      window.__cssd40GoWrapped=true;
      window.go=function(name,opts){
        /* Set preferred desktop view BEFORE paint — avoids grid→table double renderSc */
        if(name==='scholars'&&window.innerWidth>=860){
          /* 学者目录默认卡片视图；列表视图由用户手动切换 */
        }
        originalGo.call(this,name,opts);
        if(name==='scholars'&&window.innerWidth>=860){
          /* Sync toggle UI only; do not call setScholarView (would re-render) */
          try{
            document.querySelectorAll('.view-btn').forEach(function(b){
              b.classList.toggle('on',b.dataset.v===(window.scholarsViewMode||'grid'));
            });
          }catch(e){}
        }
      };
    }
  }
  function fixScholarTableMode(){
    var grid=document.getElementById('scgrid');
    if(!grid)return;
    grid.classList.toggle('cssd40-table-mode',!!grid.querySelector('.scholar-table'));
  }
  function installDisciplineFallback(){
    window.renderDisc=function(){
      var el=document.getElementById('discg');
      if(!el)return;
      var groups=(typeof GRAD_DISC_GROUPS!=='undefined')?GRAD_DISC_GROUPS:{
        edu_train:{label:'\u4f53\u80b2\u6559\u80b2\u8bad\u7ec3\u5b66',icon:'\u25cf',color:'#2C6E9E',disc:['pe','pet','train']},
        human:{label:'\u4f53\u80b2\u4eba\u6587\u793e\u4f1a\u5b66',icon:'\u25cf',color:'#2C6E9E',disc:['hu','law','mgmt','outdoor']},
        science:{label:'\u8fd0\u52a8\u4eba\u4f53\u79d1\u5b66',icon:'\u25cf',color:'#2C6E9E',disc:['sci','rehab','psych','eng']},
        trad:{label:'\u6c11\u65cf\u4f20\u7edf\u4f53\u80b2\u5b66',icon:'\u25cf',color:'#2C6E9E',disc:['trad']}
      };
      var detail={
        psych:{name:'\u8fd0\u52a8\u5fc3\u7406\u5b66',color:'#2C6E9E',lab:'psychlab'},
        sci:{name:'\u8fd0\u52a8\u4eba\u4f53\u79d1\u5b66',color:'#2C6E9E',lab:'scilab'},
        hu:{name:'\u4f53\u80b2\u4eba\u6587\u793e\u4f1a\u5b66',color:'#2C6E9E',lab:'hulab'},
        train:{name:'\u8fd0\u52a8\u8bad\u7ec3\u5b66',color:'#2C6E9E',lab:'trainlab'},
        trad:{name:'\u6c11\u65cf\u4f20\u7edf\u4f53\u80b2\u5b66',color:'#2C6E9E',lab:'tradlab'},
        mgmt:{name:'\u4f53\u80b2\u7ba1\u7406\u5b66',color:'#2C6E9E',lab:'mgmtlab'},
        rehab:{name:'\u8fd0\u52a8\u533b\u5b66\u4e0e\u5eb7\u590d',color:'#2C6E9E',lab:'rehablab'},
        pe:{name:'\u4f53\u80b2\u6559\u80b2\u5b66',color:'#2C6E9E',lab:'pelab'},
        eng:{name:'\u4f53\u80b2\u5de5\u7a0b\u5b66',color:'#2C6E9E',lab:'englab'},
        pet:{name:'\u4f53\u80b2\u6559\u80b2\u8bad\u7ec3\u5b66',color:'#2C6E9E',lab:'scholars'},law:{name:'\u4f53\u80b2\u6cd5',color:'#2C6E9E',lab:'scholars'},outdoor:{name:'\u6237\u5916\u8fd0\u52a8',color:'#2C6E9E',lab:'scholars'}
      };
      var source=(typeof S!=='undefined')?S:[];
      var html='';
      Object.keys(groups).forEach(function(key){
        var g=groups[key]||{};
        var discs=Array.isArray(g.disc)?g.disc:[];
        var list=source.filter(function(s){return discs.indexOf(s.disc)>-1;});
        var instCount=new Set(list.map(function(s){return s.institution;}).filter(Boolean)).size;
        var elite=list.filter(function(s){return (s.hats&&s.hats.length)||(s.hon&&s.hon.length);}).length;
        var chips=discs.map(function(k){
          var d=detail[k]||{name:k,color:g.color||'#2E9A89',lab:'scholars'};
          var cnt=source.filter(function(s){return s.disc===k;}).length;
          return '<button type="button" class="l3-disc-chip" data-lab="'+d.lab+'" data-disc="'+k+'" style="--c:'+d.color+'">'+d.name+' <span class="l3-disc-chip-cnt">'+cnt+'</span></button>';
        }).join('');
        html+='<div class="l3-disc-card cssd40-disc-card" data-g="'+key+'" style="--dc:'+(g.color||'#2E9A89')+';">'
          +'<div class="l3-disc-icon-wrap">'+(g.icon||'\u25cf')+'</div>'
          +'<div class="l3-disc-info">'
          +'<div class="l3-disc-name">'+(g.label||key)+'</div>'
          +'<div class="l3-disc-stats">'
          +'<span class="l3-disc-stat" data-icon="&#x1F464;">'+list.length.toLocaleString('zh-CN')+'\u4f4d\u5b66\u8005</span>'
          +'<span class="l3-disc-stat" data-icon="&#x1F3E2;">'+instCount.toLocaleString('zh-CN')+'\u6240\u673a\u6784</span>'
          +'</div>'
          +'<div class="l3-disc-elite">\u2605 \u4eba\u624d\u8ba1\u5212 '+elite.toLocaleString('zh-CN')+'\u4f4d</div>'
          +'<div class="l3-disc-chips">'+chips+'</div>'
          +'</div>'
          +'<span class="l3-disc-arrow" aria-label="\u8fdb\u5165"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg></span>'
          +'</div>';
      });
      html+='<div style="grid-column:1/-1;margin-top:6px;padding:13px 15px;border:1px solid rgba(129,140,248,.22);background:rgba(129,140,248,.07);border-radius:12px;color:#b8c7dc;font-size:.78rem;line-height:1.75;">\u672c\u79d1\u5c42\u9762\u8bf7\u4f7f\u7528 <button type="button" data-v="majorcat" style="border:1px solid rgba(129,140,248,.38);background:rgba(129,140,248,.12);color:#dbe4ff;border-radius:8px;padding:4px 9px;cursor:pointer;font-family:inherit;font-weight:700;">0402\u4f53\u80b2\u5b66\u7c7b18\u4e2a\u672c\u79d1\u4e13\u4e1a\u76ee\u5f55</button>\uff1b\u8fd0\u52a8\u5fc3\u7406\u3001\u8fd0\u52a8\u5eb7\u590d\u3001\u4f53\u80b2\u5de5\u7a0b\u7b49\u4fdd\u7559\u4e3a\u4e13\u9898\u9875\u3002</div>';
      el.innerHTML=html;
      el.onclick=function(ev){
        var major=ev.target.closest('[data-v="majorcat"]');
        var lab=ev.target.closest('[data-lab]');
        var card=ev.target.closest('[data-g]');
        if(major){goSafe('majorcat');return;}
        if(lab){
          ev.stopPropagation();
          var discKey=lab.getAttribute('data-disc');
          if(lab.getAttribute('data-lab')==='scholars'){
            if(typeof disc!=='undefined')disc=discKey;
            if(typeof discGroup!=='undefined')discGroup='';
            goSafe('scholars');
          }else goSafe(lab.getAttribute('data-lab'));
          return;
        }
        if(card&&typeof navGoGradDisc==='function')navGoGradDisc(card.getAttribute('data-g'));
      };
    };
  }
  function updateLabels(){
    document.querySelectorAll('title,.bsb,#brandStats,.hs,.ftn,.pv-date,.cnki-dir-update span').forEach(function(el){
      if(!el)return;
      if(el.tagName==='TITLE')document.title=document.title.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,VERSION.toUpperCase());
      else el.textContent=el.textContent.replace(/v4\.6-\d+/g,VERSION).replace(/V4\.6-\d+/g,VERSION.toUpperCase());
    });
  }
  function addSourceCue(){
    var home=document.getElementById('home-dashboard');
    if(!home||document.querySelector('.cssd40-source-cue'))return;
    var cue=document.createElement('div');
    cue.className='cssd40-source-cue';
    cue.style.cssText='max-width:1240px;margin:16px auto 0;padding:12px 14px;border:1px solid rgba(46,154,137,.24);border-radius:12px;background:rgba(46,154,137,.055);color:#b8c7dc;font-size:.78rem;line-height:1.7;';
    cue.innerHTML='\u6570\u636e\u6765\u6e90\uff1a\u5404\u9ad8\u6821\u3001\u533b\u9662\u53ca\u79d1\u7814\u673a\u6784\u5b98\u65b9\u516c\u5f00\u4fe1\u606f\u6574\u7406\uff1b\u82e5\u53d1\u73b0\u6863\u6848\u4fe1\u606f\u9700\u8981\u66f4\u6b63\uff0c\u53ef\u5728\u9875\u811a\u6216\u5b66\u8005\u8be6\u60c5\u4e2d\u63d0\u4ea4\u4fe1\u606f\u7ea0\u9519 / \u8ba4\u9886\u7533\u8bf7\u3002';
    home.appendChild(cue);
  }
  function fixOverflow(){
    document.documentElement.style.overflowX='hidden';
    document.body.style.overflowX='hidden';
  }
  ready(function(){
    document.documentElement.classList.add('cssd-v46-40');
    document.body.classList.add('cssd-v46-40');
    addSearch();
    preferListDirectory();
    updateLabels();
    addSourceCue();
    fixOverflow();
    installDisciplineFallback();
    var scgrid=document.getElementById('scgrid');
    if(scgrid&&window.MutationObserver){
      new MutationObserver(fixScholarTableMode).observe(scgrid,{childList:true,subtree:false});
    }
    setInterval(fixScholarTableMode,700);
    if(typeof window.initHome==='function')setTimeout(window.initHome,0);
  });
})();
