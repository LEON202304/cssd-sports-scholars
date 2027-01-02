/* === assets/js/inline-02.1101f401.js === */
(function(){var el=document.getElementById('projRows');if(!el||!window.MutationObserver)return;var t=null;new MutationObserver(function(){if(t)return;t=setTimeout(function(){t=null;el.querySelectorAll('.proj-title-cell').forEach(function(e){if(!e.title)e.title=e.textContent.trim();});},100);}).observe(el,{childList:true,subtree:true});})();
;

/* === assets/js/home-fix-a.812b9da4.js === */
/* ==========================================================================
   首页 A 批修复脚本（2026-12-27）
   只做展示层补丁：隐私提示条的占位与收起、公众号卡片的计数口径标注、
   首页 KPI 的统计口径说明。不改任何数据字段。
   ========================================================================== */
(function () {
  'use strict';

  function txt(el) { return el ? String(el.textContent || '').trim() : ''; }

  /* —— 1. 隐私提示条：出现时给正文留出等高空白，收起后立刻还原 —— */
  var banner = document.getElementById('consent-banner');
  function syncConsentSpace() {
    if (!banner) return;
    var shown = banner.classList.contains('show') && banner.style.display !== 'none';
    if (shown) {
      var h = banner.offsetHeight || 0;
      if (h) document.documentElement.style.setProperty('--consent-h', h + 'px');
    }
    document.body.classList.toggle('consent-open', shown);
  }
  if (banner) {
    try {
      new MutationObserver(syncConsentSpace).observe(banner, { attributes: true, attributeFilter: ['class', 'style'] });
    } catch (e) {}
    window.addEventListener('resize', syncConsentSpace);
    window.addEventListener('orientationchange', syncConsentSpace);
  }

  /* —— 2. 公众号卡片：标题里带计数的推文，标明它用的是哪一套口径 —— */
  var SCOPES = [
    {
      test: function (t) { return /体育学与健康管理/.test(t) && /\d+\s*项/.test(t); },
      build: function (t) {
        var n = (t.match(/(\d+)\s*项/) || [])[1] || '';
        return '推文口径：体育学与健康管理' + (n ? '·' + n + ' 项' : '') + '（推文自述），与站内「体育学」学科口径不是同一统计范围';
      }
    },
    {
      test: function (t) { return /教育部/.test(t) && /108/.test(t); },
      build: function () { return '推文口径：教育部人文社科·体育学 108 项，与站内 108 项同口径'; }
    },
    {
      test: function (t) { return /体育社科立项榜/.test(t) && /\d+\s*个?项目?/.test(t); },
      build: function (t) {
        var n = (t.match(/(\d+)\s*(?:个\s*)?项目/) || [])[1] || '';
        return '推文口径：体育社科立项榜' + (n ? '·' + n + ' 个项目' : '') + '，聚合范围大于站内单口径计数（详见推文）';
      }
    }
  ];

  function annotateWechat() {
    var feed = document.getElementById('wechat-feed');
    if (!feed) return;
    feed.querySelectorAll('a.wx-lead, a.wx-mid, a.wx-item').forEach(function (card) {
      if (card.getAttribute('data-scope-done') === '1') return;
      var head = card.querySelector('h3, h4');
      if (!head) return;
      var title = txt(head);
      for (var i = 0; i < SCOPES.length; i++) {
        if (!SCOPES[i].test(title)) continue;
        var chip = document.createElement('span');
        chip.className = 'wx-scope';
        chip.textContent = SCOPES[i].build(title);
        head.insertAdjacentElement('afterend', chip);
        card.setAttribute('data-scope-done', '1');
        break;
      }
    });
  }

  /* —— 3. 首页 KPI：在计数行下方补一句统计口径 —— */
  function annotateMetrics() {
    var m = document.getElementById('sp-metrics');
    if (!m || !m.children.length) return;
    if (document.getElementById('sp-metrics-scope')) return;
    var p = document.createElement('p');
    p.id = 'sp-metrics-scope';
    p.className = 'sp-metrics-scope';
    p.textContent = '统计口径：收录学者与机构按官网公开名录去重计数；收录期刊为国内期刊与国际期刊条目合计；项目记录为立项条目累计（含历年）。';
    m.insertAdjacentElement('afterend', p);
  }

  function runAll() {
    syncConsentSpace();
    annotateWechat();
    annotateMetrics();
  }

  /* 首页多个区块是运行时注入的，用一次性观察 + 少量定时兜底，不轮询不停机 */
  var pending = 0;
  function schedule() {
    if (pending) return;
    pending = window.setTimeout(function () { pending = 0; runAll(); }, 260);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runAll);
  } else {
    runAll();
  }
  window.addEventListener('load', runAll);
  try {
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  var ticks = 0;
  var timer = window.setInterval(function () {
    runAll();
    if (++ticks >= 20) window.clearInterval(timer);
  }, 900);
})();
;

/* === assets/js/home-fix-b.b4f5f47a.js === */
/* ==========================================================================
   preview-b 首页改造覆盖层（2026-12-27）
   仅作用于：顶部主导航、首屏 KPI、#cssd-home-projects-showcase 立项区。
   不改数据、不改既有交互逻辑；只做 DOM 收敛 / 配色 / 折叠后处理。
   ========================================================================== */
(function () {
  'use strict';

  /* 桌面端顶部主导航保留的 6 项，其余全部收进「更多」下拉 */
  var KEEP_ROUTES = ['home', 'scholars', 'institutions', 'journals', 'academicnews', 'confcal'];

  var EMOJI_RE = /[\u{1F1E6}-\u{1F1FF}\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}\u{FE0F}]/gu;

  /* 红 / 蓝 / 绿 / 橙杂色 → 深蓝 #0a1b31 与金 #b8975a 系 */
  var COLOR_MAP = {
    '#dc2626': '#0A1B31', '#991b1b': '#0A1B31', '#b42318': '#0A1B31', '#fecaca': '#EAF0F6', '#fdebec': '#EAF0F6', '#9d174d': '#0A1B31', '#9a3412': '#83662A',
    '#2563eb': '#0A1B31', '#1e40af': '#0A1B31', '#1d4ed8': '#0A1B31', '#bfdbfe': '#F7F0DF', '#93c5fd': '#F7F0DF', '#eff6ff': '#EAF0F6', '#38bdf8': '#83662A',
    '#166534': '#0A1B31', '#15803d': '#0A1B31', '#854d0e': '#83662A', '#a16207': '#83662A',
    '#ea580c': '#83662A', '#c2410c': '#83662A', '#db2777': '#0A1B31', '#be185d': '#83662A',
    '#059669': '#0A1B31', '#16a34a': '#0A1B31', '#18181b': '#0A1B31', '#fff7ed': '#F7F0DF', '#fed7aa': '#F7F0DF'
  };
  function hexRgb(h) { var x = h.slice(1); return [parseInt(x.slice(0,2),16), parseInt(x.slice(2,4),16), parseInt(x.slice(4,6),16)]; }
  var COLOR_RGB = {};
  Object.keys(COLOR_MAP).forEach(function (k) { COLOR_RGB[k] = hexRgb(k); });
  function matchColor(v) {
    var m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(v || '');
    if (m) {
      var c = [+m[1], +m[2], +m[3]];
      for (var k in COLOR_RGB) {
        var t = COLOR_RGB[k];
        if (Math.abs(c[0]-t[0]) < 14 && Math.abs(c[1]-t[1]) < 14 && Math.abs(c[2]-t[2]) < 14) return COLOR_MAP[k];
      }
      return null;
    }
    var lv = (v || '').toLowerCase();
    for (var k2 in COLOR_MAP) { if (lv.indexOf(k2) >= 0) return COLOR_MAP[k2]; }
    return null;
  }
  function recolorInline(el) {
    var propMap = { color: 'color', backgroundColor: 'background-color', borderColor: 'border-color' };
    Object.keys(propMap).forEach(function (prop) {
      var v = el.style[prop];
      if (!v) return;
      var nv = matchColor(v);
      if (nv) el.style.setProperty(propMap[prop], nv, 'important');
    });
  }

  function stripEmoji(el) {
    if (!el) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walker.nextNode())) {
      var t = n.nodeValue || '';
      var nt = t.replace(EMOJI_RE, '').replace(/\s+/g, ' ').trim();
      if (nt !== t.trim()) n.nodeValue = nt;
    }
  }

  /* 1. 主导航收敛：6 项平铺，其余移入「更多」下拉（含分组下拉整体收纳） */
  function applyNav() {
    var links = document.querySelector('nav.sp-links');
    if (!links) return;
    var more = document.querySelector('details.sp-more');
    var host = more ? more.querySelector('div') : null;
    var keep = {};
    KEEP_ROUTES.forEach(function (r) { keep[r] = 1; });
    var seen = {};
    if (more) [...more.querySelectorAll('button[data-route]')].forEach(function (b) { seen[b.dataset.route] = 1; });
    links.querySelectorAll('button[data-route]').forEach(function (b) {
      var r = b.dataset.route;
      if (keep[r]) return;
      b.classList.add('cssd-nav-extra');
      if (more && host && !more.contains(b) && !seen[r]) { seen[r] = 1; host.appendChild(b); }
    });
    /* 人才 / 学位两个分组下拉整体收进更多（其条目已在更多内） */
    links.querySelectorAll('details.sp-nav-group').forEach(function (g) { g.classList.add('cssd-nav-extra'); });
    /* 更多内与保留项重复的按钮隐藏 */
    if (more) more.querySelectorAll('button[data-route]').forEach(function (b) {
      if (keep[b.dataset.route]) b.classList.add('cssd-nav-keepdup');
    });
    if (more) {
      var s = more.querySelector('summary');
      if (s && s.textContent.trim() !== '更多') s.textContent = '更多';
    }
  }

  /* 2. 首屏 KPI：只保留前 4 个核心计数 */
  function applyHero() {
    var m = document.getElementById('sp-metrics');
    if (m) {
      var bs = m.querySelectorAll('button');
      bs.forEach(function (b, i) { b.style.display = i < 4 ? '' : 'none'; });
    }
    /* 首屏搜索主按钮强制深蓝（覆盖后加载 polish 主题色；用 important 内联） */
    var q = document.querySelector('.sp-search .sp-btn--primary, .sp-search button');
    if (q) {
      q.style.setProperty('background', '#0A1B31', 'important');
      q.style.setProperty('background-color', '#0A1B31', 'important');
      q.style.setProperty('background-image', 'none', 'important');
      q.style.setProperty('border-color', '#0A1B31', 'important');
      q.style.setProperty('color', '#F4F8FF', 'important');
      q.style.setProperty('-webkit-text-fill-color', '#F4F8FF', 'important');
    }
  }

  /* 2b. 390 首屏压缩：保证「找学者」首条落在 564px 内（内联 important 压过后加载主题层） */
  function compactMobileHero() {
    if (window.innerWidth > 620) return;
    var imp = function (el, k, v) { if (el) el.style.setProperty(k, v, 'important'); };
    var bn = document.querySelector('.sp-banner');
    imp(bn, 'padding-top', '6px'); imp(bn, 'padding-bottom', '8px');
    imp(document.querySelector('.sp-banner h1'), 'font-size', '26px');
    imp(document.querySelector('.sp-banner h1'), 'margin', '2px 0 0');
    imp(document.querySelector('.sp-banner h1'), 'line-height', '1.25');
    var sl = document.querySelector('.sp-slogan');
    if (sl) { imp(sl, 'display', 'none'); }
    var f = document.querySelector('.sp-search');
    imp(f, 'margin-top', '8px'); imp(f, 'gap', '8px');
    var q = document.querySelector('#sp-query'); imp(q, 'height', '42px');
    var sb = document.querySelector('.sp-search button'); imp(sb, 'height', '42px'); imp(sb, 'min-height', '42px');
    var m = document.getElementById('sp-metrics');
    imp(m, 'margin-top', '10px'); imp(m, 'padding', '8px 10px'); imp(m, 'gap', '4px 8px');
    if (m) { [].forEach.call(m.querySelectorAll('button'), function (b) { imp(b, 'padding', '4px 2px'); }); }
    var metric = m && m.querySelector('.sp-metric');
    if (metric) { var sz = getComputedStyle(metric).fontSize; imp(metric, 'font-size', '21px'); }
    var note = document.querySelector('#sp-metrics-note, .sp-metrics-note');
    if (note) { imp(note, 'font-size', '10px'); imp(note, 'line-height', '1.45'); imp(note, 'margin-top', '5px'); imp(note, 'margin-bottom', '4px'); }
    var firstCard = document.querySelector('#vw-home .sp-h2, #vw-home h2');
    if (firstCard) { imp(firstCard, 'margin-top', '8px'); }
  }

  /* 3. 立项区：去 emoji、按钮收敛、列表折叠 */
  function foldList(listId, moreBtnId, label) {
    var list = document.getElementById(listId);
    if (!list) return;
    var moreBtn = document.getElementById(moreBtnId);
    if (!moreBtn) return;
    var items = function () { return list.querySelectorAll('.c-it'); };
    if (items().length <= 4) { moreBtn.style.display = 'none'; return; }
    moreBtn.classList.add('hm-more-link');
    moreBtn.removeAttribute('onclick');
    moreBtn.setAttribute('data-fold-for', listId);
    /* 转纯文字链：透明底、无边框、深蓝文字（important 覆盖原主按钮底色） */
    moreBtn.style.setProperty('width', 'auto', 'important');
    moreBtn.style.setProperty('background', 'none', 'important');
    moreBtn.style.setProperty('background-color', 'transparent', 'important');
    moreBtn.style.setProperty('background-image', 'none', 'important');
    moreBtn.style.setProperty('border', 'none', 'important');
    moreBtn.style.setProperty('border-width', '0', 'important');
    moreBtn.style.setProperty('box-shadow', 'none', 'important');
    moreBtn.style.setProperty('padding', '4px 0', 'important');
    moreBtn.style.setProperty('color', '#0A1B31', 'important');
    moreBtn.style.setProperty('-webkit-text-fill-color', '#0A1B31', 'important');
    moreBtn.style.setProperty('font-weight', '600', 'important');
    var open = moreBtn.dataset.open === '1';
    function apply() { items().forEach(function (it, idx) { it.style.display = open ? '' : (idx < 4 ? '' : 'none'); }); }
    function render() {
      moreBtn.textContent = open ? '收起 ↑' : label + '（' + (items().length - 4) + '）↓';
    }
    moreBtn.onclick = function () {
      open = !open;
      moreBtn.dataset.open = open ? '1' : '0';
      apply(); render();
    };
    apply(); render();
  }

  function applyShowcase() {
    var sh = document.getElementById('cssd-home-projects-showcase');
    if (!sh) return;
    stripEmoji(sh);
    sh.querySelectorAll('[style]').forEach(recolorInline);

    /* 大数字统一深蓝（important 覆盖内联 !important 原色） */
    ['cssd-hm-nssfc-num'].forEach(function (id) {
      var n = document.getElementById(id);
      if (n) n.style.setProperty('color', '#0A1B31', 'important');
    });
    var moeNum = document.querySelector('#hm-kpi-moe .hm-num-row div');
    if (moeNum) moeNum.style.setProperty('color', '#0A1B31', 'important');
    /* 「统计报告 →」链接统一深蓝 */
    sh.querySelectorAll('span, a, button').forEach(function (el) {
      if (/统计报告/.test(el.textContent || '') && el.children.length === 0) {
        el.style.setProperty('color', '#0A1B31', 'important');
      }
    });

    /* 工具条：保留国家社科主按钮，其余隐藏 */
    ['hm-btn-cmd', 'hm-btn-moe', 'hm-btn-cal', 'hm-btn-rank'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e) e.style.display = 'none';
    });

    /* 主按钮并入标题行右侧，不单独成行 */
    var head = sh.querySelector('.c-fxb');
    var primary = document.getElementById('hm-btn-nssfc');
    if (head && primary) {
      head.appendChild(primary);
      primary.style.setProperty('margin-left', 'auto', 'important');
      primary.style.setProperty('align-self', 'center', 'important');
      var chip = head.querySelector('.hm-chiprow');
      if (chip && !chip.contains(primary)) chip.style.display = 'none';
    }

    /* 两列底部按钮转文字链 */
    ['hm-more-nssfc', 'hm-more-moe'].forEach(function (id) {
      var e = document.getElementById(id);
      if (e) e.classList.add('hm-more-link');
    });

    foldList('hm-nssfc-list', 'hm-more-nssfc', '查看更多国家社科立项');
    foldList('hm-moe-list', 'hm-more-moe', '查看更多教育部立项');
  }

  function applyAll() {
    applyNav();
    applyHero();
    compactMobileHero();
    applyShowcase();
  }

  var timer = null;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(applyAll, 120);
  }

  if ('MutationObserver' in window) {
    var mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
  }
  applyAll();
  setTimeout(applyAll, 600);
  setTimeout(applyAll, 1600);
  setTimeout(applyAll, 3200);
})();
;
