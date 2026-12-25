
(function(){
  "use strict";
  var FS_LADDER = [11,12,13,14,16,18,22,28,36];
  var R_LADDER  = [3,6,10,16,22];
  var MAX_NODES = 26000;

  function snap(v, ladder, tol){
    var best = null, bd = Infinity;
    for(var i=0;i<ladder.length;i++){
      var d = Math.abs(v - ladder[i]);
      if(d < bd){ bd = d; best = ladder[i]; }
    }
    return (bd <= tol) ? best : null;
  }

  function num(v){ var n = parseFloat(v); return isNaN(n) ? null : n; }
  function isLight(){ return document.documentElement.classList.contains('cssd-light'); }

  /* 阴影层级具体值（不用 var()，避免 computed 解析后无法判定幂等） */
  function shadowVal(level){
    var L = isLight();
    var S = L ? [
      '0 1px 2px rgba(10,42,67,.05)',
      '0 1px 3px rgba(10,42,67,.06),0 1px 2px rgba(10,42,67,.04)',
      '0 4px 12px rgba(10,42,67,.07)',
      '0 12px 32px rgba(10,42,67,.10)',
      '0 24px 60px rgba(10,42,67,.13)'
    ] : [
      '0 1px 2px rgba(0,0,0,.30)',
      '0 1px 3px rgba(0,0,0,.36),0 1px 2px rgba(0,0,0,.24)',
      '0 4px 12px rgba(0,0,0,.40)',
      '0 12px 32px rgba(0,0,0,.46)',
      '0 24px 60px rgba(0,0,0,.54)'
    ];
    return S[level-1];
  }

  /* 阴影：只归一化中性色系（黑 / 墨蓝灰），保留彩色品牌发光 */
  function shadowLevel(sh){
    if(!sh || sh === 'none') return null;
    var s = sh.toLowerCase();
    if(/inset/.test(s)) return null;                      // 内阴影保留
    if(/rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+/.test(s)){
      var re = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/g, m, neutral = true, found = false;
      while((m = re.exec(s))){
        var r = +m[1], g = +m[2], b = +m[3];
        var mx = Math.max(r,g,b), mn = Math.min(r,g,b);
        /* 只有"鲜艳且够亮"的才算品牌彩色发光（青绿/金/紫/粉），保留不归一化；
           墨蓝 rgb(10,42,67) 等暗色阴影虽然有色相，视觉上就是灰阴影，照常归一化 */
        var sat = mx > 0 ? (mx - mn) / mx : 0;
        if(mx > 100 && sat > 0.4){ neutral = false; break; }
        found = true;
      }
      if(!found || !neutral) return null;
    }
    var px = s.match(/(\d+(?:\.\d+)?)px/g) || [];
    var blur = 0;
    for(var i=0;i<px.length;i++){ var v = parseFloat(px[i]); if(v > blur) blur = v; }
    if(blur <= 3)  return 1;
    if(blur <= 8)  return 2;
    if(blur <= 18) return 3;
    if(blur <= 40) return 4;
    return 5;
  }

  var stat = { fs:0, r:0, sh:0 };

  function normOne(el){
    var tag = el.tagName;
    if(tag === 'SCRIPT' || tag === 'STYLE' || tag === 'BR' ||
       tag === 'IMG' || tag === 'SVG' || tag === 'PATH' || tag === 'CANVAS') return;
    var cs;
    try { cs = getComputedStyle(el); } catch(e){ return; }
    if(!cs || cs.display === 'none' || cs.visibility === 'hidden') return;
    /* 会议日历字号 / 圆角 / 阴影按 portal.polish.css 锁定，不吸附 */
    try{ if(el.closest && el.closest('#confcal')) return; }catch(e){}

    /* ── 字号收敛（同步行高，绝不让行间距变紧） ──
       注意：源文件有 79 处 font-size:...!important，
       必须用 setProperty(...,'important') 才能覆盖 */
    var fs = num(cs.fontSize), lh = num(cs.lineHeight);
    if(fs && fs > 0 && fs < 30){
      if(el.__dsFs && Math.abs(fs - el.__dsFs) < 0.05){
        /* 已吸附，跳过 */
      } else {
        var t = snap(fs, FS_LADDER, 1.5);
        if(t !== null && t !== fs){
          var ratio = (lh && lh > 0) ? (lh / fs) : 1.62;
          el.style.setProperty('font-size', t + 'px', 'important');
          /* 关键：按原比例同步行高，且下限 1.5（学术阅读舒适区） */
          el.style.setProperty('line-height',
            (t * Math.max(ratio, 1.5)).toFixed(2) + 'px', 'important');
          el.__dsFs = t; stat.fs++;
        }
      }
    } else if(fs && fs > 0 && fs < 10.4){
      var r0 = (lh && lh > 0) ? (lh / fs) : 1.62;
      el.style.setProperty('font-size', '11px', 'important');
      el.style.setProperty('line-height',
        (11 * Math.max(r0, 1.5)).toFixed(2) + 'px', 'important');
      el.__dsFs = 11; stat.fs++;
    }

    /* ── 圆角收敛 ── */
    var br = cs.borderTopLeftRadius;
    if(br && br.indexOf('%') === -1 && br !== '0px'){
      var rv = num(br);
      if(rv !== null && rv > 0 && rv <= 26 && !(el.__dsR && Math.abs(rv - el.__dsR) < 0.05)){
        var tr = snap(rv, R_LADDER, 3);
        if(tr !== null && tr !== rv){
          el.style.setProperty('border-radius', tr + 'px', 'important');
          el.__dsR = tr; stat.r++;
        }
      }
    }

    /* ── 阴影归一化 ──
       首页 KPI 条、入口卡、会议日历软阴影由 portal.polish.css 控制。
       这里若写成内联 !important，会把 0 8px 24px 吸成 0 12px 32px，故整块跳过。 */
    var homeSoft = false;
    try{ homeSoft = !!(el.closest && el.closest('#sportsPortal .sp-metrics, #sportsPortal .sp-quick-card, #confcal, #homeNews')); }catch(e){}
    if(!homeSoft){
      var lv = shadowLevel(cs.boxShadow);
      if(lv){
        var sv = shadowVal(lv);
        if(sv && cs.boxShadow !== sv && el.__dsSh !== sv){
          el.style.setProperty('box-shadow', sv, 'important');
          el.__dsSh = sv; stat.sh++;
        }
      }
    }
  }

  function walk(root){
    if(!root) return;
    var tw;
    try { tw = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, null); }
    catch(e){ return; }
    var n = 0;
    while(tw.nextNode() && n < MAX_NODES){ normOne(tw.currentNode); n++; }
  }

  function run(root){ walk(root || document.body); }

  /* 时序：跑在 v4.6-82 行距观察器(200/900/1800ms)之前，
     让行距观察器做最后一道修正，两者叠加而非互相打架 */
  function kick(){
    setTimeout(run, 400);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kick);
  else kick();
  window.addEventListener('hashchange', function(){ setTimeout(run, 420); });

  /* no MutationObserver: style writes were retriggering the other walkers */
  window.__cssdDSStat = stat;
  /* 暴露单次归一化入口：惰性挂载的视图在卡片建成后可传入自己的面板子树补跑一次，
     与加载期 kick() 的 walk(document.body) 行为保持一致。 */
  window.__cssdDSRun = run;
})();
