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
