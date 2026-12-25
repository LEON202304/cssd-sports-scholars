
(function(){
  "use strict";
  function clamp(v){return v<0?0:(v>255?255:v);}
  function parseColor(c){
    if(!c) return null;
    c=c.trim();
    if(c==='transparent'||c==='rgba(0, 0, 0, 0)'||c==='inherit'||c==='currentColor') return null;
    var m;
    if((m=/^rgba?\(([^)]+)\)/.exec(c))){
      var p=m[1].split(',').map(function(x){return parseFloat(x);});
      return [clamp(p[0]),clamp(p[1]),clamp(p[2]),(p[3]==null?1:p[3])];
    }
    if(c[0]==='#'){
      var h=c.slice(1);
      if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
      var n=parseInt(h,16);
      return [(n>>16)&255,(n>>8)&255,n&255,1];
    }
    return null;
  }
  function relLum(rgb){
    var r=rgb[0]/255,g=rgb[1]/255,b=rgb[2]/255;
    function f(x){return x<=0.03928?x/12.92:Math.pow((x+0.055)/1.055,2.4);}
    var L=0.2126*f(r)+0.7152*f(g)+0.0722*f(b);
    if(rgb[3]<1){L=L*rgb[3]+1*(1-rgb[3]);}
    return L;
  }
  function contrast(L1,L2){if(L1<L2){var t=L1;L1=L2;L2=t;}return (L1+0.05)/(L2+0.05);}
  function effBg(el){
    if(!el || el.nodeType!==1) return BG_FALLBACK;
    if(_bgCache.has(el)) return _bgCache.get(el);
    var res;
    // 跳过保留深底的弹窗/项目面板
    if(BLOCK_RE.test(el.className||'')){
      res=null;
    } else {
      var cs=csOf(el);
      var bi=cs.backgroundImage;
      if(bi && bi!=='none' && /gradient/.test(bi)){
        res=null;
      } else {
        var rgb=parseColor(cs.backgroundColor);
        res=(rgb && rgb[3]>0.5) ? rgb : effBg(el.parentElement);
      }
    }
    _bgCache.set(el,res);
    return res;
  }
  // 浅底专用：根据当前 fg 的色相挑一个深色字
  function darkOnLight(rgb){
    var r=rgb[0]/255,g=rgb[1]/255,b=rgb[2]/255;
    var mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
    if(d<0.15){ // 中性灰 — 走墨蓝/灰蓝正文色
      if(mx>0.85) return '#475569'; // 当前已经是接近白的浅色，强制深墨蓝
      if(mx>0.55) return '#33415C'; // 灰蓝
      return '#0A2A43';              // 已经是较深的中性，确保不更浅
    }
    var h=0;
    if(mx===r)h=((g-b)/d)%6; else if(mx===g)h=(b-r)/d+2; else h=(r-g)/d+4;
    h=h*60; if(h<0)h+=360;
    if(h>=110&&h<=200) return '#0F5B4F';   // teal/green
    if(h>=35&&h<=65)   return '#8A6D1F';   // gold
    if(h>=200&&h<=260) return '#14476E';   // blue
    if(h>=260&&h<=320) return '#14476E';   // violet
    return '#0A2A43';                       // fallback 墨蓝
  }
  // 深底专用：选择与 fg 色相一致的浅色字
  function lightOnDark(rgb){
    var r=rgb[0]/255,g=rgb[1]/255,b=rgb[2]/255;
    var mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
    if(d<0.15) return mn<0.3 ? '#F4F8FF' : '#D9E3F5';
    var h=0;
    if(mx===r)h=((g-b)/d)%6; else if(mx===g)h=(b-r)/d+2; else h=(r-g)/d+4;
    h=h*60; if(h<0)h+=360;
    if(h>=110&&h<=200) return '#7CD3C4';   // teal
    if(h>=35&&h<=65)   return '#E7C77A';   // gold
    if(h>=200&&h<=260) return '#7FB3DC';   // blue
    if(h>=260&&h<=320) return '#B19BE0';   // violet
    return '#F4F8FF';
  }
  /* v4.6-88 性能改造（判定规则、阈值与调度时序完全不变）：
     原实现把 getComputedStyle 读取与 style.setProperty 写入交错进行，
     每写一次 color 就把样式树标脏，紧接着的下一次属性读取便触发一次
     同步样式重算；color 会继承，写在树高位就等于重算大半个文档。
     V8 采样显示这一步独占整页 CPU 的约 3/4。改造为：
     ① csOf 缓存「实时」CSSStyleDeclaration 对象（活引用，读取不会过期）；
     ② effBg 按元素记忆化 —— 实测 DOM 最大深度 12，远小于原来的 48 层
        截断，递推与原循环逐元素等价；
     ③ 两阶段遍历：先把全页判定完（只读），再一次性落笔（只写），
        彻底消除读写交错引起的强制重算风暴；
     ④ 纯函数（relLum/contrast/darkOnLight/lightOnDark）按输入元组记忆化。 */
  var _csCache=null, _bgCache=null, _decCache=null;
  var BLOCK_RE=/\bsd-|\bproj-|\bpledge-modal|\bprivacy-modal|\bclaim-modal|\bmodal\b|\bcrs-chip\b|\bfdr-chip\b/;
  var BG_FALLBACK=[247,244,238,1];
  function csOf(el){
    var cs=_csCache.get(el);
    if(cs===undefined){ cs=getComputedStyle(el); _csCache.set(el,cs); }
    return cs;
  }
  var fixed=[];
  /* 只读判定：返回需要写入的 color，或 null 表示无需修正。不产生任何写入。 */
  function decide(el){
    if(el._cssdFix) return null;
    try{ if(el.closest && el.closest('#homeNews .af-all')) return null; }catch(e){}
    var tag=el.tagName;
    if(tag==='SCRIPT'||tag==='STYLE'||tag==='BR'||tag==='IMG'||tag==='SVG'||tag==='PATH'||tag==='CANVAS') return null;
    var cn=el.childNodes, hasText=false;
    for(var k=0;k<cn.length;k++){ if(cn[k].nodeType===3 && cn[k].textContent.trim()){hasText=true;break;} }
    if(!hasText) return null;
    var cs=csOf(el);
    if(cs.display==='none'||cs.visibility==='hidden') return null;
    var fg=parseColor(cs.color); if(!fg) return null;
    var bg=effBg(el); if(!bg) return null; // 跳过保留深底容器与渐变带
    var sz=parseFloat(cs.fontSize)||14;
    var w=cs.fontWeight, bold=(w==='bold'||w==='700'||w==='800'||w==='900'||(+w>=700));
    // 纯函数缓存：判定只取决于 (fg, bg, 字号是否>=18, 是否粗体)
    var _k=fg[0]+','+fg[1]+','+fg[2]+','+fg[3]+'|'+bg[0]+','+bg[1]+','+bg[2]+','+bg[3]+'|'+(sz>=18?1:0)+(bold?1:0);
    var col=_decCache.get(_k);
    if(col===undefined){
      var Lfg=relLum(fg), Lbg=relLum(bg), r=contrast(Lfg,Lbg);
      var thr=(sz>=18||bold)?3.0:4.5;
      if(r>=thr){ col=null; }
      // === 核心修正：仅两个分支 ===
      else if(Lbg >= 0.5){ col = darkOnLight(fg); }
      else               { col = lightOnDark(fg); }
      _decCache.set(_k,col);
    }
    return col;
  }
  function fixTree(root){
    if(!root) return;
    _csCache=new Map(); _bgCache=new Map(); _decCache=new Map();
    var nodes = root.querySelectorAll ? root.querySelectorAll('*') : [root];
    // ── 阶段一：全量判定（只读，不触碰样式树） ──
    var pend=[];
    for(var i=0;i<nodes.length;i++){ var c=decide(nodes[i]); if(c) pend.push(nodes[i],c); }
    var c0=decide(root); if(c0) pend.push(root,c0);
    // ── 阶段二：一次性落笔（只写） ──
    for(var j=0;j<pend.length;j+=2){ pend[j].style.setProperty('color', pend[j+1], 'important'); }
    for(var k2=0;k2<pend.length;k2+=2){ pend[k2]._cssdFix=pend[k2+1]; fixed.push(pend[k2]); }
    _csCache=null; _bgCache=null; _decCache=null;
  }
  function revertAll(){ for(var i=0;i<fixed.length;i++){ var e=fixed[i]; if(e&&e.style) e.style.removeProperty('color'); } fixed.length=0; }
  function isLight(){ return document.documentElement.classList.contains('cssd-light'); }
  function run(){ if(isLight()) fixTree(document.body); }
  function debouncedRun(){ if(!isLight()) return; clearTimeout(_t); _t=setTimeout(function(){ fixTree(document.body); },200); }
  var _t;
  function kick(){ setTimeout(run,500); }
  if(document.readyState!=='loading') kick();
  else document.addEventListener('DOMContentLoaded', kick);
  window.addEventListener('load', function(){ setTimeout(run,500); });
  window.addEventListener('hashchange', function(){ setTimeout(run,400); });
  var obs = new MutationObserver(function(){
    if(!isLight()) return;
    debouncedRun();
  });
  var htmlObs = new MutationObserver(function(){
    if(isLight()) setTimeout(run,200);
    else revertAll();
  });
  function start(){
    try{ obs.observe(document.body,{childList:true,subtree:true}); }catch(e){}
    try{ htmlObs.observe(document.documentElement,{attributes:true,attributeFilter:['class']}); }catch(e){}
  }
  if(document.body) start(); else document.addEventListener('DOMContentLoaded',start);
})();
