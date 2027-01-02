/* === assets/js/db-projects-a.239bd63c.js === */
/* ============================================================================
   db-projects-a.js · 科研项目查询页（db.html#projects）A 批修复 · 2026-12-29
   仅展示层，不改数据字段、不改 projects 数据 js、不改 portal 包：
   1) 隐私告知条：由 fixed 压屏浮层改为「文档流内条带」，出现时不覆盖任何页面元素，
      关闭即还原；关闭/同意写入 localStorage.cssd_consent（键名与首页一致），下次不再出现；
      选择「我已了解，继续」后按首页同一门控补挂百度统计。
   2) 表格「来源」列：nopss.gov.cn 链接文案「项目库」→「国家社科基金官网」；
      已失效公告链接加「来源待核实」标记（tip 说明原页面已失效）并强制 rel="noopener noreferrer"。
   3) 供核验用的审计口径（window.CSSD_PROJ_SRC_AUDIT），主体样式见同名 css。
   ============================================================================ */
(function () {
  'use strict';

  var CONSENT_KEY = 'cssd_consent';
  var CONSENT_TS = 'cssd_consent_ts';

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ───────────────── 1 · 隐私告知条：入流，不遮挡 ───────────────── */
  var banner = document.getElementById('consent-banner');

  function hideBanner() {
    if (!banner) return;
    banner.classList.remove('show', 'consent-inline');
    banner.style.display = 'none';
    document.body.classList.remove('consent-open', 'db-consent-on', 'db-consent-bottom');
    document.documentElement.style.removeProperty('--consent-h');
  }

  function placeBanner() {
    if (!banner) return;
    var nav = document.getElementById('navEl');
    if (nav && nav.parentNode && nav.nextSibling !== banner) {
      nav.parentNode.insertBefore(banner, nav.nextSibling);
    }
    banner.classList.add('consent-inline');
    banner.classList.remove('show');
    banner.style.display = 'flex';
    banner.removeAttribute('aria-hidden');
    /* 手机端贴底显示，不占页面高度，因此不加 db-consent-on（那个类用于收掉入流时的重复留白） */
    if (window.matchMedia && window.matchMedia('(max-width:600px)').matches) {
      banner.classList.add('consent-bottom');
      document.body.classList.add('db-consent-bottom');
      return;
    }
    document.body.classList.add('db-consent-on');   /* 供 css 收掉重复让位留白 */
  }

  if (banner) {
    if (lsGet(CONSENT_KEY)) {
      hideBanner();               // 已同意 / 已关闭：本次及以后都不出现
    } else {
      placeBanner();              // 首次访问：入流展示，立即出现（不延迟、不浮层）
      try {
        new MutationObserver(function () {
          if (banner.classList.contains('show')) banner.classList.remove('show');
        }).observe(banner, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
  }

  /* 同意后补挂统计：analytics-consent.js 只在 .consent-accept 的点击事件里检查 localStorage，
     而它注册的是捕获阶段监听，早于按钮上的 onclick，因此这里在写入 accepted 之后补发一次点击。 */
  function bootAnalytics() {
    var probe = document.createElement('button');
    probe.type = 'button';
    probe.className = 'consent-accept';
    probe.setAttribute('aria-hidden', 'true');
    probe.tabIndex = -1;
    probe.style.cssText = 'position:absolute;width:0;height:0;padding:0;border:0;opacity:0;pointer-events:none';
    document.body.appendChild(probe);
    try { probe.click(); } catch (e) {}
    if (probe.parentNode) probe.parentNode.removeChild(probe);
  }

  window.acceptConsent = function () {
    lsSet(CONSENT_KEY, 'accepted');
    lsSet(CONSENT_TS, String(Date.now()));
    hideBanner();
    bootAnalytics();
  };
  window.dismissConsent = function () {
    lsSet(CONSENT_KEY, 'dismissed');
    lsSet(CONSENT_TS, String(Date.now()));
    hideBanner();
  };

  /* ───────────────── 2 · 来源列：死链文案与标记 ───────────────── */
  var DEAD = /^https?:\/\/www\.nopss\.gov\.cn\/n1\/2026\/1008\/c431027-40810871\.html$/;
  var OFFICIAL = /^https?:\/\/www\.nopss\.gov\.cn\//;

  var audit = {
    deadInData: 0,      // 数据层命中条数（与页面无关，用于口径核验）
    deadOnPage: 0,      // 当前页命中条数
    deadSeen: {},       // 已渲染过的失效来源行（跨翻页累计，key=行文本）
    officialOnPage: 0   // 当前页 nopss 官方来源链接数
  };
  function deadSeenCount() { return Object.keys(audit.deadSeen).length; }

  function auditData() {
    try {
      if (typeof NOPSS_SPORTS_PROJECTS === 'undefined' || !NOPSS_SPORTS_PROJECTS.length) return;
      var n = 0;
      for (var i = 0; i < NOPSS_SPORTS_PROJECTS.length; i++) {
        var r = NOPSS_SPORTS_PROJECTS[i];
        if (DEAD.test(r.sourceUrl || '') || DEAD.test(r.articleUrl || '')) n++;
      }
      audit.deadInData = n;
    } catch (e) {}
  }

  function fixSources(root) {
    if (!root) return 0;
    var links = root.querySelectorAll('a.proj-link'), dead = 0;
    audit.officialOnPage = 0;
    for (var i = 0; i < links.length; i++) {
      var a = links[i], href = a.getAttribute('href') || '';
      if (!OFFICIAL.test(href)) continue;
      audit.officialOnPage++;
      if (a.textContent !== '国家社科基金官网') a.textContent = '国家社科基金官网';
      a.setAttribute('rel', 'noopener noreferrer');
      if (!DEAD.test(href)) continue;
      dead++;
      a.classList.add('proj-src-dead');
      var td = a.parentNode;
      if (td && !td.querySelector('.cssd-st--src-verify')) {
        var st = document.createElement('span');
        st.className = 'cssd-st cssd-st--src cssd-st--src-verify';
        st.textContent = '来源待核实';
        st.title = '原页面已失效：nopss.gov.cn 该公告链接已返回 404，链接仅作备查';
        td.appendChild(st);
      }
      var tr = a.closest ? a.closest('tr') : null;
      var key = tr ? String(tr.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80) : '';
      if (key) audit.deadSeen[key] = 1;
    }
    audit.deadOnPage = dead;
    return dead;
  }

  audit.deadSeenCount = deadSeenCount;
  window.CSSD_PROJ_SRC_AUDIT = audit;

  /* ───────────────── 3 · 绑定项目表（初渲染 + 每次重绘） ───────────────── */
  function bind() {
    var rows = document.getElementById('projRows');
    if (!rows) { setTimeout(bind, 400); return; }
    fixSources(rows);
    try {
      new MutationObserver(function () { fixSources(rows); })
        .observe(rows, { childList: true });
    } catch (e) {}
    auditData();
    setTimeout(auditData, 1200);
    setTimeout(auditData, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
;

/* === assets/js/db-projects-b.001b63dc.js === */
/* ============================================================================
   db-projects-b.js · 科研项目查询页（db.html#projects）B 批展示层收敛 · 2026-12-29
   仅改本页展示结构，不改数据字段、不改 projects 数据 js、不改增强脚本：
   1) 顶部双专刊信息条：4 个按钮收敛为「国家社科名单 / 教育部名单 / 统计报告（文字链）」，
      删除重复的第二个统计报告按钮；窄屏隐藏说明副串，减少占高。
   2) 筛选 chips：类别（重大…后期资助）与专项（中华学术外译/成果文库/体育学）分组，
      之间加 1px 分隔线 + 小标题；≤640 单行横向滚动。
   3) 图例：≤640 默认收起为「数据标记说明 ▾」，点击展开 4 条；桌面保持展开。
   主体样式见同名 css。
   ============================================================================ */
(function () {
  'use strict';

  var MOBILE = '(max-width:640px)';

  /* ───────────────── 1 · 顶部信息条收敛 ───────────────── */
  function composeBanner() {
    var banner = document.querySelector('#vw-projects .cssd-moe-banner');
    if (!banner || banner.dataset.cssdBComposed === '1') return;

    // 去掉重复的「教育部统计报告」按钮，保留国家社科那一支
    var moeStat = banner.querySelector('#bn-moe-stat');
    if (moeStat) moeStat.remove();

    // 两个名单入口一律只留纯名称：去掉括号计数（站点 nssfc.total 实测 7，与其它口径不可核对）
    var NAME = {
      'bn-nssfc-list': '2026国家社科基金名单',
      'bn-moe-list': '2026教育部名单'
    };
    Object.keys(NAME).forEach(function (id) {
      var btn = banner.querySelector('#' + id);
      if (!btn) return;
      var cnt = btn.querySelector('.cssd-nssfc-cnt');
      if (cnt) cnt.remove();
      btn.textContent = NAME[id];
      btn.setAttribute('title', NAME[id]);
      btn.setAttribute('aria-label', NAME[id]);
    });

    // 余下的统计报告改为文字链
    var stat = banner.querySelector('#bn-nssfc-stat');
    if (stat) {
      stat.classList.add('cssd-moe-statlink');
      stat.textContent = '统计报告';
      stat.setAttribute('title', '2026 年度体育学立项统计报告（国家社科基金 / 教育部人文社科）');
    }

    // 说明副串独立成元素，窄屏可隐藏
    var head = banner.firstElementChild;
    if (head) {
      var sub = head.querySelector('span');
      if (sub) sub.classList.add('cssd-moe-banner__sub');
    }
    banner.dataset.cssdBComposed = '1';
    banner.classList.add('cssd-moe-banner--liten');
  }

  /* ───────────────── 2 · chips 分组（类别 / 专项） ───────────────── */
  function groupChips() {
    var tools = document.querySelector('#vw-projects .proj-tools');
    if (!tools || tools.dataset.cssdBGrouped === '1') return;
    var chips = [].slice.call(tools.querySelectorAll('.proj-chip'));
    if (!chips.length) return;

    var SPECIAL = { '中华学术外译': 1, '成果文库': 1, '体育学': 1 };
    var firstSpecial = null;
    for (var i = 0; i < chips.length; i++) {
      if (SPECIAL[chips[i].textContent.trim()]) { firstSpecial = chips[i]; break; }
    }
    if (!firstSpecial) return;

    var wrap = document.createElement('div');
    wrap.className = 'proj-chips';

    // 类别组：小标题 + 全部类别…后期资助
    // 平板换行锚：641–900 让「类别」组整体另起一行（桌面不生效，保持紧凑）
    var brkCat = document.createElement('span');
    brkCat.className = 'proj-chips__brk proj-chips__brk--cat';
    brkCat.setAttribute('aria-hidden', 'true');
    wrap.appendChild(brkCat);

    var labCat = document.createElement('span');
    labCat.className = 'proj-chip-lab proj-chip-lab--cat';
    labCat.textContent = '类别';
    wrap.appendChild(labCat);
    var idx = chips.indexOf(firstSpecial);
    for (var a = 0; a < idx; a++) wrap.appendChild(chips[a]);

    // 换行锚：桌面/平板让「专项」组整体另起一行，避免两类混排或落单
    var brk = document.createElement('span');
    brk.className = 'proj-chips__brk';
    brk.setAttribute('aria-hidden', 'true');
    wrap.appendChild(brk);

    // 专项组：小标题自带 1px 左框，作为两组之间的分隔线（跟随小标题，不会被换行甩到行尾）
    var labSp = document.createElement('span');
    labSp.className = 'proj-chip-lab proj-chip-lab--sp';
    labSp.textContent = '专项';
    wrap.appendChild(labSp);
    for (var b = idx; b < chips.length; b++) wrap.appendChild(chips[b]);

    tools.appendChild(wrap);
    tools.dataset.cssdBGrouped = '1';
  }

  /* ───────────────── 3 · 图例折叠（≤640） ───────────────── */
  function setupLegend() {
    var legend = document.querySelector('#vw-projects .cssd-legend');
    if (!legend || legend.dataset.cssdBReady === '1') return;
    var items = legend.querySelectorAll('.cssd-legend__i');
    if (!items.length) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cssd-legend__toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '数据标记说明<span class="cssd-legend__caret" aria-hidden="true">▾</span>';
    legend.insertBefore(btn, legend.firstChild);

    btn.addEventListener('click', function () {
      var open = legend.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.querySelector('.cssd-legend__caret').textContent = open ? '▴' : '▾';
    });

    legend.dataset.cssdBReady = '1';
    // 桌面视口下若从移动端放大，复位展开状态
    try {
      if (window.matchMedia && !window.matchMedia(MOBILE).matches) legend.classList.remove('is-open');
    } catch (e) {}
  }

  /* ───────────────── 调度 ───────────────── */
  function applyAll() {
    try { composeBanner(); } catch (e) {}
    try { groupChips(); } catch (e) {}
    try { setupLegend(); } catch (e) {}
  }

  function boot() {
    applyAll();
    [400, 1200, 3000, 6000].forEach(function (t) { setTimeout(applyAll, t); });
    window.addEventListener('hashchange', function () { setTimeout(applyAll, 120); });
    var once = new MutationObserver(function () {
      applyAll();
    });
    var host = document.getElementById('vw-projects');
    if (host) once.observe(host, { childList: true, subtree: true });
    // 观察代价可控：三个目标都打了完成标记，命中后不再改 DOM
    setTimeout(function () { once.disconnect(); }, 12000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
;

/* === assets/js/db-projects-c.5f4673e4.js === */
/* ============================================================================
   db-projects-c.js · 科研项目查询页（db.html#projects）C 批修复 · 2026-12-30
   仅展示层，不改数据字段、不改 projects 数据 js：
   1) 顶栏实高写入 --cssd-nav-h，供锚点 scroll-margin-top 与吸顶导航对齐（390 = 60，桌面 = 68）。
   2) 筛选条（类别 / 专项 chips）：横滚能力探测 → is-hscroll / at-end 状态，右缘渐隐提示可继续滑；
      容器可键盘聚焦、左右方向键横滚。
   3) 来源（名单附件）列：长文案包一层 .proj-annex-clamp，并写入 title / aria-label 保留完整文案；
      表格布局单行省略号收口，卡片布局（≤640）整段换行。文案与数据一字不改。
   主体样式见同名 css。
   ============================================================================ */
(function () {
  'use strict';

  var NAV_VAR = '--cssd-nav-h';

  function navEl() {
    return document.getElementById('site-header') || document.getElementById('navEl');
  }

  /* ───────────────── 0 · 顶栏实高 → CSS 变量 ───────────────── */
  function syncNavVar() {
    var n = navEl();
    if (!n) return;
    var h = Math.round(n.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty(NAV_VAR, h + 'px');
  }

  /* ───────────────── 1 · 筛选条横滚提示 ───────────────── */
  function chipsBox() {
    return document.querySelector('#vw-projects .proj-tools .proj-chips');
  }

  function syncChips() {
    var box = chipsBox();
    if (!box) return;
    var max = box.scrollWidth - box.clientWidth;
    var scrollable = max > 4;
    box.classList.toggle('is-hscroll', scrollable);
    box.classList.toggle('at-end', scrollable && box.scrollLeft >= max - 2);
    box.classList.toggle('at-start', box.scrollLeft <= 1);
  }

  function initChips() {
    var box = chipsBox();
    if (!box) return;
    if (box.dataset.cssdCReady !== '1') {
      box.dataset.cssdCReady = '1';
      box.setAttribute('tabindex', '0');
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', '项目类别与专项筛选，可横向滑动查看全部');
      box.addEventListener('scroll', function () {
        window.requestAnimationFrame(syncChips);
      }, { passive: true });
      box.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var step = Math.max(120, Math.round(box.clientWidth * 0.6));
        box.scrollLeft += (e.key === 'ArrowRight' ? 1 : -1) * step;
      });
    }
    syncChips();
  }

  /* ───────────────── 2 · 来源列：完整文案可读 ───────────────── */
  function initAnnex() {
    var tbody = document.getElementById('projSourceRows');
    if (!tbody) return;
    var cells = tbody.querySelectorAll('tr > td:nth-child(6)');

    for (var i = 0; i < cells.length; i++) {
      var td = cells[i];
      if (td.dataset.cssdCReady === '1') continue;

      var link = td.querySelector('a');
      var full = (link ? link.textContent : td.textContent).replace(/\s+/g, ' ').trim();
      if (!full) continue;

      td.dataset.cssdCReady = '1';
      td.classList.add('proj-annex-cell');
      td.setAttribute('title', full);
      if (link) {
        link.setAttribute('title', full);
        link.setAttribute('aria-label', full);
      }

      var span = document.createElement('span');
      span.className = 'proj-annex-clamp';
      while (td.firstChild) span.appendChild(td.firstChild);
      td.appendChild(span);
    }
  }

  /* ───────────────── 调度 ───────────────── */
  function applyAll() {
    try { syncNavVar(); } catch (e) {}
    try { initChips(); } catch (e) {}
    try { initAnnex(); } catch (e) {}
  }

  function boot() {
    applyAll();
    [300, 1200, 3000, 6000].forEach(function (t) { setTimeout(applyAll, t); });

    window.addEventListener('hashchange', function () { setTimeout(applyAll, 160); });

    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { syncNavVar(); syncChips(); }, 160);
    });

    /* 表格重渲染后补包裹：只观察行级 childList，不观察自身包裹操作（tr 内部） */
    try {
      var tbody = document.getElementById('projSourceRows');
      if (tbody) {
        var mo = new MutationObserver(function () { initAnnex(); });
        mo.observe(tbody, { childList: true });
      }
    } catch (e) {}

    /* 其他脚本 6s 内仍可能在插 DOM，兜底刷新一次横滚态 */
    setTimeout(syncChips, 7000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
;

/* === assets/js/db-confcal.57793740.js === */
/* ─────────────────────────────────────────────────────────────
   D 批 · 会议日历 #vw-confcal 结构微调（配合 db-confcal.css）
   - 顶部深色带补一行的眉题（纯装饰性栏目名，不涉及任何会议事实）
   - 把「时间 / 地点」并入当前会议白卡内（同一容器、细线分隔）
   - 把「时间　2027年…」「地点　吉林…」拆成 标签 + 值 两个节点
   - 关键节点：日期后的「（已截止）」等括号注记拆成注记标签，
     已截止的节点补纯文字「已完成」，并加 is-done 供样式弱化
   - 四个动作卡的英文副行改写成说明行（只描述按钮功能，不新增事实）
   全部改动幂等：观察节点文本变化（切换会议会重写文本）后重新拆一次，
   不改任何数据字段、不改 enhanced-scholars.js 的数据与交互逻辑。
   ───────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var READY = 'ccDReady';
  var bar = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 1) 眉题：与「科研项目查询」那块 hero 的 proj-eyebrow 同节奏 */
  function addEyebrow() {
    var hero = document.querySelector('#vw-confcal .cc-hero');
    if (!hero || hero.querySelector('.cc-eyebrow')) return;
    var h2 = hero.querySelector('h2');
    var eye = document.createElement('div');
    eye.className = 'cc-eyebrow';
    eye.textContent = 'CONFERENCE CALENDAR · 国内外重点会议';
    if (h2 && h2.parentNode === hero) hero.insertBefore(eye, h2);
    else hero.insertBefore(eye, hero.firstChild);
  }

  /* 2) 「时间 / 地点」并进白卡：包一层 .cal-detail，卡内细线分隔 */
  function wrapDetail() {
    if (!bar) return;
    var heroBox = bar.querySelector('.cssd-cal-hero');
    var meta = bar.querySelector('.cssd-cal-meta');
    if (!heroBox || !meta) return;
    var host = heroBox.parentNode;
    if (host && host.classList && host.classList.contains('cal-detail')) return;
    var detail = document.createElement('div');
    detail.className = 'cal-detail';
    host.insertBefore(detail, heroBox);
    detail.appendChild(heroBox);
    detail.appendChild(meta);
  }

  /* 3) 时间 / 地点：标签 + 值（每次文本被重写都重拆一次） */
  function splitMeta() {
    [['cal-pill-time', '时间'], ['cal-pill-loc', '地点']].forEach(function (pair) {
      var el = document.getElementById(pair[0]);
      if (!el) return;
      var raw = el.textContent || '';
      var val = raw.replace(new RegExp('^\\s*' + pair[1] + '\\s*'), '').trim();
      if (el.dataset.ccMeta === val && el.querySelector('.cal-v')) return;
      el.dataset.ccMeta = val;
      el.innerHTML = '<span class="cal-k">' + pair[1] + '</span><span class="cal-v">' + esc(val) + '</span>';
    });
  }

  /* 4) 关键节点：括号注记独立成标签；已截止 → 弱化 + 「已完成」 */
  function splitNodes() {
    var box = document.querySelector('#vw-confcal .cssd-cal-nodes');
    if (!box) return;
    if (!box.parentNode.querySelector('.cal-tl-head')) {
      var head = document.createElement('div');
      head.className = 'cal-tl-head';
      head.innerHTML = '关键节点<span>KEY DATES</span>';
      box.parentNode.insertBefore(head, box);
    }
    var nodes = box.querySelectorAll('.cal-node');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.hidden) continue;
      var dateEl = node.querySelector('.cssd-cal-node-date');
      if (!dateEl) continue;
      var raw = (dateEl.textContent || '').trim();
      if (!raw) continue;
      var m = raw.match(/^(.*?)[（(]([^）)]*)[）)]\s*$/);
      var base = m ? m[1].trim() : raw;
      var anno = m ? m[2].trim() : '';
      /* 数据里也有不带括号、把「已截止」直接接在日期后面的写法，同样拆出来 */
      if (!anno) {
        var tail = base.match(/^(.*?)\s*(已截止|已结束)\s*$/);
        if (tail) { base = tail[1].trim(); anno = tail[2]; }
      }
      var done = /已截止|已结束/.test(anno) || /已截止/.test(raw);
      if (dateEl.dataset.ccRaw === raw && dateEl.querySelector('.cal-v')) {
        node.classList.toggle('is-done', done);
        if (done && !node.querySelector('.cal-state')) appendDone(node);
        if (!done && node.querySelector('.cal-state')) node.querySelector('.cal-state').remove();
        continue;
      }
      dateEl.dataset.ccRaw = raw;
      var html = '<span class="cal-v">' + esc(base) + '</span>';
      if (anno) html += '<span class="cal-anno">' + esc(anno) + '</span>';
      dateEl.innerHTML = html;
      node.classList.toggle('is-done', done);
      var st = node.querySelector('.cal-state');
      if (done && !st) appendDone(node);
      else if (!done && st) st.remove();
    }
  }
  function appendDone(node) {
    var st = document.createElement('span');
    st.className = 'cal-state';
    st.textContent = '已完成';
    node.appendChild(st);
  }

  /* 5) 动作卡说明行：只写按钮功能，不编造节点或数字 */
  function relabelActs() {
    var allBtn = document.getElementById('open-full-cal');
    var n = allBtn ? (allBtn.textContent.match(/(\d+)\s*场/) || [])[1] : '';
    var map = [
      ['cal-act-cfp', '摘要 / 全文投稿'],
      ['cal-act-reg', '报名与缴费'],
      ['cal-act-ics', '导出 .ics 日历'],
      ['cal-act-all', n ? '全部 ' + n + ' 场' : '全部收录']
    ];
    map.forEach(function (pair) {
      var btn = document.getElementById(pair[0]);
      if (!btn) return;
      var small = btn.querySelector('small');
      if (!small) {
        small = document.createElement('small');
        btn.appendChild(small);
      }
      if (small.textContent !== pair[1]) small.textContent = pair[1];
    });
  }

  /* 6) 窄屏 chips 横滚可达性：给出「还有内容」的渐隐提示与状态类 */
  function chipsScroll() {
    var tabs = document.getElementById('cssd-cal-tabs');
    if (!tabs) return;
    function sync() {
      var more = tabs.scrollWidth - tabs.clientWidth;
      var on = more > 2;
      tabs.classList.toggle('is-hscroll', on);
      tabs.classList.toggle('at-end', on && tabs.scrollLeft >= more - 2);
      tabs.classList.toggle('at-start', !on || tabs.scrollLeft <= 2);
    }
    if (!tabs.dataset.ccScroll) {
      tabs.dataset.ccScroll = '1';
      tabs.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync);
      /* 容器可聚焦，窄屏可直接用方向键横滚；不加 role=tablist（子项是按钮而非 tab，避免错误 ARIA） */
      if (tabs.tabIndex < 0) tabs.tabIndex = 0;
      if (!tabs.getAttribute('aria-label')) tabs.setAttribute('aria-label', '会议列表，可横向滚动');
    }
    sync();
  }

  function refine() {
    bar = document.getElementById('cssd-academic-calendar-bar');
    if (!bar) return;
    addEyebrow();
    wrapDetail();
    splitMeta();
    splitNodes();
    relabelActs();
    chipsScroll();
    bar.dataset[READY] = '1';
    watch();
  }

  /* 6) 观察：切换会议会重写节点/元信息文本，需重新拆；栏目重挂载也要重做 */
  var mo = null;
  function watch() {
    if (mo || !bar) return;
    var pending = false;
    function schedule() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; splitMeta(); splitNodes(); });
    }
    mo = new MutationObserver(schedule);
    ['#cal-pill-time', '#cal-pill-loc'].forEach(function (sel) {
      var el = bar.querySelector(sel);
      if (el) mo.observe(el, { childList: true, characterData: true, subtree: true });
    });
    var nodes = bar.querySelector('.cssd-cal-nodes');
    if (nodes) mo.observe(nodes, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    var host = document.querySelector('#vw-confcal .cc-body');
    if (host && !host.dataset.ccDWatch) {
      host.dataset.ccDWatch = '1';
      new MutationObserver(function () { refine(); }).observe(host, { childList: true, subtree: false });
    }
  }

  function boot() {
    if (document.getElementById('cssd-academic-calendar-bar')) refine();
    else {
      var tries = 0;
      var tm = setInterval(function () {
        tries++;
        if (document.getElementById('cssd-academic-calendar-bar')) { clearInterval(tm); refine(); }
        else if (tries > 120) clearInterval(tm);
      }, 250);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
;
