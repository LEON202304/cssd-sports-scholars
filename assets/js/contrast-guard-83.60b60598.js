
(function(){
  "use strict";
  /* v4.6-88 性能改造：与 cssd-light-autofix82 同样的记忆化 + 两阶段遍历。
     本脚本 3.6s / 5.2s 各跑一趟全量 DOM，是首屏之后主线程卡顿的主因。
     判定规则、阈值与调度时序完全不变。 */
  var _csCache=null, _bgCache=null, _decCache=null;
  var BLOCK_RE=/\bsd-|\bproj-|\bpledge-modal|\bprivacy-modal|\bclaim-modal|\bmodal\b|\bcrs-chip\b|\bfdr-chip\b/;
  var BG_FALLBACK=[247,244,238,1];
  function csOf(el){
    var cs=_csCache.get(el);
    if(cs===undefined){ cs=getComputedStyle(el); _csCache.set(el,cs); }
    return cs;
  }
  function pc(c){
    if(!c) return null; c = String(c).trim();
    if(c==='transparent'||c==='rgba(0, 0, 0, 0)'||c==='rgba(0,0,0,0)') return null;
    var m = c.match(/rgba?\(([^)]+)\)/);
    if(m){ var p = m[1].split(',').map(parseFloat);
           return [p[0],p[1],p[2],(p[3]===undefined?1:p[3])]; }
    if(c[0]==='#'){ var h=c.slice(1);
      if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
      var n=parseInt(h,16); return [(n>>16)&255,(n>>8)&255,n&255,1]; }
    return null;
  }
  function lum(c){
    function f(x){ x=x/255; return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4); }
    return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2]);
  }
  function clsOf(n){ try{ return String(n.className && n.className.baseVal !== undefined ? n.className.baseVal : (n.className||'')); }catch(e){ return ''; } }
  function effBg(el){
    if(!el || el.nodeType!==1) return BG_FALLBACK;
    if(_bgCache.has(el)) return _bgCache.get(el);
    var res;
    if(BLOCK_RE.test(clsOf(el))){
      res=null;
    } else {
      var cs=csOf(el);
      if(cs.backgroundImage && cs.backgroundImage!=='none' && /gradient/.test(cs.backgroundImage)){
        res=null;
      } else {
        var b=pc(cs.backgroundColor);
        res=(b && b[3]>0.5) ? b : effBg(el.parentElement);
      }
    }
    _bgCache.set(el,res);
    return res;
  }
  function hueOf(fg){
    var r=fg[0]/255,g=fg[1]/255,b=fg[2]/255;
    var mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
    if(d<0.15) return -1;
    var h;
    if(mx===r) h=((g-b)/d)%6; else if(mx===g) h=(b-r)/d+2; else h=(r-g)/d+4;
    h*=60; if(h<0) h+=360; return h;
  }
  function mxOf(fg){ var r=fg[0]/255,g=fg[1]/255,b=fg[2]/255; return Math.max(r,g,b); }
  function dark(fg){
    var h=hueOf(fg), mx=mxOf(fg);
    if(h<0) return mx>0.8?'#475569':(mx>0.5?'#33415C':'#0A2A43');
    if(h>=110&&h<=200) return '#0F5B4F';
    if(h>=35&&h<=65)   return '#8A6D1F';
    if(h>=200&&h<=260) return '#14476E';
    if(h>=260&&h<=320) return '#14476E';
    return '#0A2A43';
  }
  function light(fg){
    var h=hueOf(fg);
    var r=fg[0]/255,g=fg[1]/255,b=fg[2]/255;
    var mn=Math.min(r,g,b);
    if(h<0) return mn<0.3?'#F4F8FF':'#D9E3F5';
    if(h>=110&&h<=200) return '#7CD3C4';
    if(h>=35&&h<=65)   return '#E7C77A';
    if(h>=200&&h<=260) return '#7FB3DC';
    if(h>=260&&h<=320) return '#B19BE0';
    if(h>=330||h<=20)  return '#F08FA3';   /* 玫红/朱红：保留品牌色相但提亮 */
    return '#F4F8FF';
  }
  function run(){
    if(!document.body) return;
    _csCache=new Map(); _bgCache=new Map(); _decCache=new Map();
    var els=document.body.querySelectorAll('*');
    var isLightTheme=document.documentElement.classList.contains('cssd-light');
    // ── 阶段一：全量判定（只读） ──
    var pend=[];
    for(var i=0;i<els.length;i++){
      var el=els[i], tag=el.tagName;
      try{ if(el.closest && el.closest('#homeNews .af-all')) continue; }catch(e){}
      if(tag==='SCRIPT'||tag==='STYLE'||tag==='BR'||tag==='IMG'||
         tag==='SVG'||tag==='PATH'||tag==='CANVAS'||tag==='OPTION') continue;
      var cs; try{ cs=csOf(el); }catch(e){ continue; }
      if(!cs||cs.display==='none'||cs.visibility==='hidden') continue;
      var cn=el.childNodes, ht=false;
      for(var k=0;k<cn.length;k++){ if(cn[k].nodeType===3&&cn[k].textContent.trim()){ ht=true; break; } }
      if(!ht) continue;
      var fg=pc(cs.color);
      if(!fg) continue;
      var bg=effBg(el);
      if(!bg){
        /* 渐变/保留深底容器无法判定明暗时的启发式：
           深色主题下，若文字本身过暗（lum<0.22）则提亮，避免"深底深字" */
        if(!isLightTheme && lum(fg) < 0.22){ pend.push(el, light(fg)); }
        continue;
      }
      var sz=parseFloat(cs.fontSize)||14;
      var w=cs.fontWeight, bold=(w==='bold'||w==='700'||w==='800'||w==='900'||(+w>=700));
      // 纯函数缓存：判定只取决于 (fg, bg, 字号是否>=18, 是否粗体)
      var _k=fg[0]+','+fg[1]+','+fg[2]+','+fg[3]+'|'+bg[0]+','+bg[1]+','+bg[2]+','+bg[3]+'|'+(sz>=18?1:0)+(bold?1:0);
      var _c=_decCache.get(_k);
      if(_c===undefined){
        var L1=lum(fg), L2=lum(bg);
        if(L1<L2){ var t=L1; L1=L2; L2=t; }
        var r=(L1+0.05)/(L2+0.05);
        var thr=(sz>=18||bold)?3.0:4.5;
        _c = (r>=thr) ? null : (lum(bg)>=0.5 ? dark(fg) : light(fg));
        _decCache.set(_k,_c);
      }
      if(!_c) continue;
      pend.push(el, _c);
    }
    // ── 阶段二：一次性落笔（只写） ──
    for(var j=0;j<pend.length;j+=2){ pend[j].style.setProperty('color', pend[j+1], 'important'); }
    _csCache=null; _bgCache=null; _decCache=null;
  }
  setTimeout(run, 1400);
  var _hc;
  window.addEventListener('hashchange', function(){ clearTimeout(_hc); _hc = setTimeout(run, 700); });
})();
