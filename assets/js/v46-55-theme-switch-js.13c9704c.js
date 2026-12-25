
(function(){
  var KEY='cssd-theme', AUTO_ID='cssd-light-auto';
  var autoStyle=null, cache=null;

  function isLight(){return document.documentElement.classList.contains('cssd-light');}

  /* 自动反转：把"深色体系专用"的硬编码颜色转为浅色体系。
     仅处理两类安全模式——低透明度白色叠加（表面提亮）与深色蒙版底色。
     文字色（--tx/--mu 等变量驱动）与高不透明度实色交由变量层与精修层处理。 */
  /* 自动反转：仅把深色模式下用于"表面微提亮"的低透明度白色叠加
     转换为深色体系下的低透明度黑色叠加（这样浅底上的边框/分隔线才可见）。
     深色实色背景（如 #0D1228 / rgb(8,14,34) 等）分布太广且语义复杂，
     统一交由 html.cssd-light 精修层手动覆盖，避免 auto CSS 误注入深色规则。 */
  var RE_WHITE=/rgba\(\s*255\s*,\s*255\s*,\s*255\s*,\s*(\d*\.?\d+)\s*\)/g;

  function conv(text){
    var src=text;
    text=text.replace(RE_WHITE,function(m,a){
      return (parseFloat(a)<=0.15)?('rgba(10,42,67,'+a+')'):m;
    });
    return (text===src)?null:text;
  }

  function walk(rules,out){
    for(var i=0;i<rules.length;i++){
      var r=rules[i];
      if(!r)continue;
      /* @media / @supports：递归并保留条件 */
      if(r.type===4||r.type===12){
        var inner=[];walk(r.cssRules,inner);
        if(inner.length){
          var cond=(r.conditionText)||(r.media&&r.media.mediaText)||'all';
          out.push('@media '+cond+'{'+inner.join('')+'}');
        }
        continue;
      }
      if(!r.selectorText||!r.cssText)continue;
      var c=conv(r.cssText);
      if(c)out.push(c);
    }
  }

  function buildAutoCSS(){
    if(cache!==null)return cache;
    /* 拆包批次：浅色反转已在构建期预生成为 assets/css/light-auto.*.css（:where(html.cssd-light) 零特异性守卫），
       运行时不再遍历 styleSheets 复制一遍，避免外部样式表未就绪时生成不完整副本。 */
    if(document.getElementById('cssd-light-auto-file')){cache='';return cache;}
    var out=[];
    try{
      for(var i=0;i<document.styleSheets.length;i++){
        var s=document.styleSheets[i];
        if(s.id===AUTO_ID)continue;
        var rules=null;
        try{rules=s.cssRules;}catch(e){continue;}
        if(!rules||!rules.length)continue;
        var buf=[];walk(rules,buf);
        if(buf.length)out.push(buf.join('\n'));
      }
    }catch(e){}
    cache=out.join('\n');
    return cache;
  }

  function syncUI(theme){
    var lbl=document.getElementById('cssdThemeLabel');
    if(lbl)lbl.textContent=(theme==='light')?'浅色':'深色';
    var btn=document.getElementById('cssdThemeToggle');
    if(btn){
      btn.setAttribute('title',(theme==='light')?'当前：浅色主题 · 点击切换为深色':'当前：深色主题 · 点击切换为浅色');
      btn.setAttribute('aria-pressed',(theme==='light')?'true':'false');
    }
  }

  function apply(theme){
    var root=document.documentElement;
    if(theme==='light'){
      root.classList.add('cssd-light');
      var css=buildAutoCSS();
      if(css){
        if(!autoStyle){
          autoStyle=document.createElement('style');
          autoStyle.id=AUTO_ID;
          var ref=document.getElementById('cssd-v46-55-theme-switch');
          if(ref&&ref.parentNode)ref.parentNode.insertBefore(autoStyle,ref);
          else document.head.appendChild(autoStyle);
        }
        autoStyle.textContent=css;
      }
    }else{
      root.classList.remove('cssd-light');
      if(autoStyle)autoStyle.textContent='';
    }
    try{localStorage.setItem(KEY,theme);}catch(e){}
    syncUI(theme);
  }

  window.cssdSetTheme=apply;
  window.cssdToggleTheme=function(){
    var next=isLight()?'dark':'light';
    var reduce=(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if(document.startViewTransition&&!reduce){
      try{document.startViewTransition(function(){apply(next);});return;}catch(e){}
    }
    apply(next);
  };

  function init(){
    apply(isLight()?'light':'dark');
    /* 跟随系统偏好变化（仅在用户未手动选择过时） */
    try{
      if(window.matchMedia){
        var mq=window.matchMedia('(prefers-color-scheme: light)');
        var onChange=function(e){
          var saved=null;try{saved=localStorage.getItem(KEY);}catch(err){}
          if(!saved)apply(e.matches?'light':'dark');
        };
        if(mq.addEventListener)mq.addEventListener('change',onChange);
        else if(mq.addListener)mq.addListener(onChange);
      }
    }catch(e){}
    /* 快捷键：Shift + D 切换主题 */
    document.addEventListener('keydown',function(e){
      if(e.shiftKey&&(e.key==='D'||e.key==='d')){
        var t=document.activeElement;
        if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
        if(e.metaKey||e.ctrlKey||e.altKey)return;
        e.preventDefault();window.cssdToggleTheme();
      }
    });
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
