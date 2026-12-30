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
