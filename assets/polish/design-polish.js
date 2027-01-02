/* 体育学人 · 设计优化（2026-12-26 上线版）
   由预览层收敛而来：首页入口分组 / 学者目录筛选默认收起 + 摘要条 / 可读性与键盘增强。
   不改数据、不改站点函数，所有交互仍走站点自身逻辑。 */
(function () {
  'use strict';
  if (!document.documentElement.classList.contains('pv-on')) return;

  /* ---------- 1. 首页入口分组 ---------- */
  var GROUPS = [
    { t: '找学者', en: 'PEOPLE', keys: ['学者目录', '学者分类总览', '人才计划'] },
    { t: '查机构与学位点', en: 'INSTITUTIONS', keys: ['院校机构导航', '学位点专栏'] },
    { t: '看研究与期刊', en: 'RESEARCH', keys: ['期刊数据库', '科研项目查询', '学术动态'] }
  ];

  function groupQuick() {
    if (!document.documentElement.classList.contains('pv-on')) return;
    var quick = document.querySelector('#sportsPortal .sp-quick, .sp-quick');
    if (!quick) return;
    var old = document.querySelector('.pv-groups');
    if (old) {
      if (old.querySelectorAll('.sp-quick-card').length >= 8) return;
      ungroupQuick();
    }
    var cards = Array.prototype.slice.call(quick.querySelectorAll('.sp-quick-card'));
    if (cards.length < 6) {
      setTimeout(groupQuick, 500);
      return;
    }

    var wrap = document.createElement('div');
    wrap.className = 'pv-groups';
    var used = [];

    GROUPS.forEach(function (g) {
      var col = document.createElement('div');
      col.className = 'pv-group';
      var h = document.createElement('h3');
      h.innerHTML = g.t + ' <span>' + g.en + '</span>';
      col.appendChild(h);
      g.keys.forEach(function (k) {
        for (var i = 0; i < cards.length; i++) {
          var c = cards[i];
          if (!c || used.indexOf(i) > -1) continue;
          var label = (c.querySelector('b') || {}).textContent || '';
          if (label.trim() === k) { col.appendChild(c); used.push(i); break; }
        }
      });
      if (col.children.length > 1) wrap.appendChild(col);
    });

    /* 未归类的卡片兜底放进最后一组，避免丢入口 */
    var rest = cards.filter(function (_, i) { return used.indexOf(i) === -1; });
    if (rest.length) {
      var col = wrap.lastElementChild;
      if (!col) { col = document.createElement('div'); col.className = 'pv-group'; wrap.appendChild(col); }
      rest.forEach(function (c) { col.appendChild(c); });
    }

    function compact(card) {
      var st = card.style, set = function (k, v) { st.setProperty(k, v, 'important'); };
      set('background', 'transparent');
      set('box-shadow', 'none');
      set('border', '0');
      set('border-bottom', '1px dashed rgba(10,42,67,.10)');
      set('border-radius', '8px');
      set('padding', '5px 6px');
      set('min-height', '44px');
      set('height', 'auto');
      set('width', '100%');
      set('gap', '10px');
      var logo = card.querySelector('.sp-logo-wrap');
      if (logo) {
        logo.style.setProperty('width', '30px', 'important');
        logo.style.setProperty('height', '30px', 'important');
        logo.style.setProperty('border-radius', '0', 'important');
        logo.style.setProperty('background', 'rgba(184,151,90,.10)', 'important');
      }
      var b = card.querySelector('b'), sm = card.querySelector('small');
      if (b) { b.style.setProperty('font-size', '13.5px', 'important'); b.style.setProperty('color', '#0A1B31', 'important'); }
      if (sm) { sm.style.setProperty('font-size', '13px', 'important'); sm.style.setProperty('color', '#5B6673', 'important'); }
    }
    cards.forEach(function (c, i) {
      if (!c.dataset.pvIdx) c.dataset.pvIdx = String(i);
      if (!c.dataset.pvStyle) c.dataset.pvStyle = c.getAttribute('style') || '';
    });
    Array.prototype.forEach.call(wrap.querySelectorAll('.sp-quick-card'), compact);

    quick.dataset.pvGrouped = '1';
    quick.style.display = 'none';
    quick.parentNode.insertBefore(wrap, quick.nextSibling);

    /* 站点异步重渲染时可能只抓到部分卡片：校验后重建，最多重试 3 次 */
    var tries = +(wrap.dataset.pvTries || 0);
    setTimeout(function () {
      var cur = document.querySelector('.pv-groups');
      if (!cur || !document.documentElement.classList.contains('pv-on')) return;
      if (cur.querySelectorAll('.sp-quick-card').length >= 8 || tries >= 3) return;
      cur.dataset.pvTries = String(tries + 1);
      ungroupQuick();
      groupQuick();
    }, 600);
  }

  function ungroupQuick() {
    var quick = document.querySelector('#sportsPortal .sp-quick, .sp-quick');
    var wrap = document.querySelector('.pv-groups');
    if (!quick || !wrap) return;
    var cards = Array.prototype.slice.call(wrap.querySelectorAll('.sp-quick-card'));
    cards.sort(function (a, b) { return (+a.dataset.pvIdx || 0) - (+b.dataset.pvIdx || 0); });
    cards.forEach(function (c) {
      c.setAttribute('style', c.dataset.pvStyle || '');
      quick.appendChild(c);
    });
    wrap.parentNode.removeChild(wrap);
    quick.style.removeProperty('display');
    delete quick.dataset.pvGrouped;
  }

  /* ---------- 2. 学者目录：筛选收起 ---------- */
  var fb = null;

  function activeChips() {
    var out = [];
    var q = document.getElementById('qinp');
    if (q && q.value.trim()) out.push({ label: '搜索：' + q.value.trim(), kind: 'q' });

    var inst = document.getElementById('fins');
    if (inst && inst.value.trim()) out.push({ label: '机构：' + inst.value.trim(), kind: 'inst' });

    [['fcat', '类型'], ['fgen', '性别'], ['fprov', '省份'], ['fsort', '排序']].forEach(function (p) {
      var el = document.getElementById(p[0]);
      if (el && el.value) {
        var txt = el.options[el.selectedIndex] ? el.options[el.selectedIndex].text : el.value;
        out.push({ label: p[1] + '：' + txt, kind: 'sel', id: p[0] });
      }
    });

    [['disc', '学科'], ['gdisc', '四大类'], ['hat', '称号'], ['role', '角色']].forEach(function (p) {
      var el = document.querySelector('#vw-scholars .ctlb .chip.on[data-' + p[0] + ']');
      if (el && el.getAttribute('data-' + p[0])) {
        out.push({ label: p[1] + '：' + el.textContent.trim(), kind: 'chip', attr: p[0], back: el.dataset.back || '' });
      }
    });
    return out;
  }

  function resultCount() {
    var r = document.getElementById('rinfo');
    if (!r) return '—';
    var m = (r.textContent || '').match(/([\d,]+)\s*位学者/);
    return m ? m[1] : '—';
  }

  function clearOne(item) {
    if (item.kind === 'q') {
      var q = document.getElementById('qinp');
      q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); return;
    }
    if (item.kind === 'inst') {
      var i = document.getElementById('fins');
      i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); return;
    }
    if (item.kind === 'sel') {
      var s = document.getElementById(item.id);
      s.selectedIndex = 0; s.dispatchEvent(new Event('change', { bubbles: true })); s.dispatchEvent(new Event('input', { bubbles: true })); return;
    }
    if (item.kind === 'chip') {
      var all = document.querySelector('#vw-scholars .ctlb .chip.on[data-' + item.attr + ']');
      var host = document.querySelector('#vw-scholars .ctlb');
      var target = host.querySelector('.chip[data-' + item.attr + '=""]');
      if (target) target.click();
    }
  }

  function renderBar() {
    if (!fb) return;
    var chips = activeChips();
    var box = fb.querySelector('.pv-active');
    box.innerHTML = '';
    chips.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pv-chip';
      b.innerHTML = c.label + ' <i>×</i>';
      b.title = '移除该条件';
      b.addEventListener('click', function () { clearOne(c); setTimeout(renderBar, 120); });
      box.appendChild(b);
    });
    var clr = fb.querySelector('.pv-clear');
    if (clr) clr.disabled = chips.length === 0;
    var tg = fb.querySelector('.pv-toggle');
    var ctlb = document.querySelector('#vw-scholars .ctlb');
    var collapsed = ctlb && ctlb.classList.contains('pv-collapsed');
    if (tg) {
      tg.innerHTML = (collapsed ? '筛选 ▾' : '收起筛选 ▴') + (chips.length ? '（' + chips.length + '）' : '');
      tg.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    }
  }

  function unmountFilterBar() {
    var ctlb = document.querySelector('#vw-scholars .ctlb');
    if (fb && fb.parentNode) fb.parentNode.removeChild(fb);
    fb = null;
    if (ctlb) {
      ctlb.classList.remove('pv-collapsed');
      delete ctlb.dataset.pvBar;
    }
  }

  function mountFilterBar() {
    if (!document.documentElement.classList.contains('pv-on')) return;
    var ctlb = document.querySelector('#vw-scholars .ctlb');
    if (!ctlb || ctlb.dataset.pvBar === '1') return;
    var ci = ctlb.querySelector('.ci') || ctlb;
    ctlb.classList.add('pv-collapsed');
    ctlb.dataset.pvBar = '1';

    fb = document.createElement('div');
    fb.className = 'pv-fbar';
    fb.innerHTML =
      '<button type="button" class="pv-toggle" aria-expanded="false">筛选 ▾</button>' +
      '<div class="pv-active"></div>' +
      '<button type="button" class="pv-clear">清除筛选</button>';
    var cr1 = ci.querySelector('.cr1');
    if (cr1 && cr1.nextSibling) ci.insertBefore(fb, cr1.nextSibling);
    else ci.appendChild(fb);

    fb.querySelector('.pv-toggle').addEventListener('click', function () {
      ctlb.classList.toggle('pv-collapsed');
      renderBar();
    });
    fb.querySelector('.pv-clear').addEventListener('click', function () {
      var clr = document.querySelector('#vw-scholars .ctlb .chip.clr');
      if (clr) clr.click();
      else if (window.clrAll) window.clrAll();
      setTimeout(renderBar, 200);
    });

    /* 任何筛选动作后同步摘要 */
    ctlb.addEventListener('change', function () { setTimeout(renderBar, 120); }, true);
    ctlb.addEventListener('click', function () { setTimeout(renderBar, 160); }, true);
    var q = document.getElementById('qinp');
    if (q) q.addEventListener('input', function () { setTimeout(renderBar, 160); });
    var inf = document.getElementById('rinfo');
    if (inf && window.MutationObserver) {
      new MutationObserver(function () { renderBar(); }).observe(inf, { childList: true, subtree: true, characterData: true });
    }
    setTimeout(renderBar, 400);
  }

  /* ---------- 3. 可读性与键盘 ---------- */
  function applyHeroCompact() {
    if (document.documentElement.classList.contains('theme-editorial')) return;
    var ph = document.querySelector('#vw-scholars > .ph');
    if (!ph) return;
    var mob = window.matchMedia('(max-width:768px)').matches;
    var h2 = ph.querySelector('h2'), p = ph.querySelector('p'),
        kpis = ph.querySelector('.sch-hero-kpis'), tabs = ph.querySelector('.sch-hero-tabs'),
        sey = ph.querySelector('.sey');
    var set = function (el, k, v) { if (el) el.style.setProperty(k, v, 'important'); };
    set(ph, 'padding', mob ? '14px 16px 12px' : '18px 24px 16px');
    set(ph, 'min-height', '0');
    set(ph, 'margin-bottom', mob ? '10px' : '12px');
    set(h2, 'font-size', mob ? '23px' : '30px');
    set(h2, 'line-height', '1.18');
    set(p, 'font-size', '13px');
    set(p, 'line-height', mob ? '1.55' : '1.6');
    if (mob) { set(p, 'display', '-webkit-box'); set(p, 'webkit-line-clamp', '2'); set(p, 'webkit-box-orient', 'vertical'); set(p, 'overflow', 'hidden'); }
    else { set(p, 'display', ''); set(p, 'webkit-line-clamp', ''); set(p, 'overflow', ''); }
    if (mob) { set(kpis, 'display', 'none'); if (sey) set(sey, 'display', 'none'); }
    else { set(kpis, 'display', ''); if (sey) set(sey, 'display', ''); }
    var note = ph.querySelector('.phi > p, .phi p');
    if (mob) set(note, 'display', 'none'); else set(note, 'display', '');
    if (tabs) {
      set(tabs, 'display', 'flex');
      set(tabs, 'flex-direction', 'row');
      set(tabs, 'flex-wrap', 'nowrap');
      set(tabs, 'overflow-x', 'auto');
      set(tabs, 'gap', '6px');
      /* 只压缩 tab 按钮，容器本身保持可收缩，避免整行被撑到 869px 而折行 */
      Array.prototype.forEach.call(tabs.querySelectorAll('.sch-branch-tab'), function (c) {
        c.style.setProperty('flex', '0 0 auto', 'important');
        c.style.setProperty('font-size', '13px', 'important');
        c.style.setProperty('padding', mob ? '6px 10px' : '7px 12px', 'important');
        c.style.setProperty('white-space', 'nowrap', 'important');
        c.style.setProperty('height', 'auto', 'important');
      });
      ['.sch-branch-tabs', '.sch-hero-tabs'].forEach(function (sel) {
        var box = ph.querySelector(sel);
        if (!box) return;
        set(box, 'flex', '0 1 auto');
        set(box, 'max-width', '100%');
        set(box, 'min-width', '0');
        set(box, 'display', 'flex');
        set(box, 'flex-wrap', 'nowrap');
        set(box, 'overflow-x', 'auto');
        set(box, 'overflow-y', 'hidden');
        set(box, 'padding', mob ? '0' : '6px 10px');
        set(box, 'scrollbar-width', 'none');
      });
      var note = ph.querySelector('.sch-branch-note');
      if (note) set(note, 'display', mob ? 'none' : '');
    }
  }

  function mountPlaceholders() {
    if (!document.documentElement.classList.contains('pv-on')) return;
    var q = document.getElementById('qinp');
    if (q) {
      if (!q.dataset.pvPh) q.dataset.pvPh = q.placeholder;
      q.placeholder = '搜索姓名 / 机构 / 方向 / 称号';
    }
    var fi = document.getElementById('fins');
    if (fi) {
      if (!fi.dataset.pvPh) fi.dataset.pvPh = fi.placeholder;
      fi.placeholder = '机构';
    }
  }

  function restorePlaceholders() {
    [['qinp'], ['fins']].forEach(function (x) {
      var el = document.getElementById(x[0]);
      if (el && el.dataset.pvPh) {
        el.placeholder = el.dataset.pvPh;
        delete el.dataset.pvPh;
      }
    });
  }

  function mountKbd() {
    var form = document.querySelector('.sp-search');
    if (!form || form.querySelector('.pv-kbd')) return;
    var k = document.createElement('kbd');
    k.className = 'pv-kbd';
    k.textContent = '/';
    k.title = '按 / 快速聚焦搜索';
    form.appendChild(k);
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target;
    if (t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    var q = document.getElementById('sp-query');
    if (q) { e.preventDefault(); q.focus(); }
  });

  /* ---------- 启动 ---------- */
  function patchNavigate() {
    if (window.__pvNavPatched || typeof window.spNavigate !== 'function') return;
    var orig = window.spNavigate;
    window.spNavigate = function (v) {
      var r = orig.apply(this, arguments);
      if (v === 'home') {
        [0, 150, 450].forEach(function (d) {
          setTimeout(function () {
            if (window.scrollY < 120) window.scrollTo(0, 0);
          }, d);
        });
      }
      return r;
    };
    window.__pvNavPatched = true;
  }

  function boot() {
    groupQuick();
    mountFilterBar();
    mountKbd();
    mountPlaceholders();
    applyHeroCompact();
    patchNavigate();
    window.addEventListener('resize', applyHeroCompact);
    var _dpTm = null;
    var mo = new MutationObserver(function () {
      if (_dpTm) return;
      _dpTm = setTimeout(function () { _dpTm = null; groupQuick(); mountFilterBar(); mountKbd(); mountPlaceholders(); applyHeroCompact(); }, 80);
    });
    var portal = document.getElementById('sportsPortal') || document.body;
    mo.observe(portal, { childList: true, subtree: true });
    setTimeout(function () { groupQuick(); mountFilterBar(); mountKbd(); mountPlaceholders(); applyHeroCompact(); }, 800);
    setTimeout(function () { groupQuick(); mountFilterBar(); renderBar(); }, 2500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
