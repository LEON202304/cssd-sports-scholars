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
