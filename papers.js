(function () {
  'use strict';
  var DATA = [], view = [], page = 1, PER = 50, lastFocus = null;
  var q = document.getElementById('pwQ');
  var cat = document.getElementById('pwCat');
  var type = document.getElementById('pwType');
  var list = document.getElementById('pwList');
  var pager = document.getElementById('pwPager');
  var countEl = document.getElementById('pwCount');
  var pageInfo = document.getElementById('pwPageInfo');
  var drawer = document.getElementById('pwDrawer');
  var mask = document.getElementById('pwMask');
  var repList = document.getElementById('pwReprintList');
  var repMore = document.getElementById('pwReprintMore');
  var repTabs = document.getElementById('pwReprintTabs');
  var REPRINT = [], repShown = 8, repFilter = 'all';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var OLD_REHAB = '运动医学与康复'; // 分类旧称：旧链接、旧词搜索仍可用
  function param(k) { return new URLSearchParams(location.search).get(k) || ''; }
  function norm(s) { return String(s == null ? '' : s).replace(/[\s，。？?！!：:、“”"‘’（）()·—\-_《》〈〉]/g, ''); }

  function syncUrl() {
    var p = new URLSearchParams();
    if (q.value.trim()) p.set('q', q.value.trim());
    if (cat.value) p.set('cat', cat.value);
    if (type.value) p.set('type', type.value);
    if (page > 1) p.set('p', page);
    var s = p.toString();
    history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
  }

  function apply() {
    var kw = q.value.trim().toLowerCase(), c = cat.value, t = type.value;
    view = [];
    for (var i = 0; i < DATA.length; i++) {
      var r = DATA[i];
      if (c && r[2] !== c) continue;
      if (t && r[3] !== t) continue;
      if (kw && (r[0] + ' ' + r[1] + ' ' + r[2] + (r[2] === '运动康复学' ? ' ' + OLD_REHAB : '')).toLowerCase().indexOf(kw) < 0) continue;
      view.push(i);
    }
    var pages = Math.max(1, Math.ceil(view.length / PER));
    if (page > pages) page = pages;
    render(pages);
    syncUrl();
  }

  function render(pages) {
    var start = (page - 1) * PER;
    var slice = view.slice(start, start + PER);
    if (!view.length) {
      list.innerHTML = '<li class="pw-empty">没有匹配的论文。试试更短的关键词，或把分类改回「全部分类」。</li>';
    } else {
      var html = '';
      for (var k = 0; k < slice.length; k++) {
        var r = DATA[slice[k]];
        html += '<li><button class="pw-item" type="button" data-i="' + slice[k] + '">' +
          '<span class="pw-t">' + esc(r[0]) + (r[1] ? '<span class="pw-au">' + esc(r[1]) + '</span>' : '') + '</span>' +
          '<span class="pw-meta"><span class="pw-cat">' + esc(r[2] || '未分类') + '</span>' +
          '<span class="pw-type">' + esc(r[3]) + '</span></span></button></li>';
      }
      list.innerHTML = html;
    }
    countEl.innerHTML = '共 <b>' + view.length.toLocaleString('zh-CN') + '</b> 篇' +
      (view.length ? '，第 ' + (start + 1) + '–' + Math.min(start + PER, view.length) + ' 条' : '');
    pageInfo.textContent = view.length ? '第 ' + page + ' / ' + pages + ' 页' : '';
    renderPager(pages);
  }

  function renderPager(pages) {
    if (pages <= 1) { pager.innerHTML = ''; return; }
    var win = [1], i;
    for (i = page - 2; i <= page + 2; i++) if (i > 1 && i < pages) win.push(i);
    if (pages > 1) win.push(pages);
    win = win.filter(function (v, k, a) { return a.indexOf(v) === k; }).sort(function (a, b) { return a - b; });
    var out = ['<button class="pw-pg" type="button" data-p="' + Math.max(1, page - 1) + '"' + (page === 1 ? ' disabled' : '') + ' aria-label="上一页">上一页</button>'];
    var prev = 0;
    win.forEach(function (p) {
      if (prev && p - prev > 1) out.push('<span aria-hidden="true">…</span>');
      out.push('<button class="pw-pg" type="button" data-p="' + p + '"' + (p === page ? ' aria-current="page"' : '') + ' aria-label="第 ' + p + ' 页">' + p + '</button>');
      prev = p;
    });
    out.push('<button class="pw-pg" type="button" data-p="' + Math.min(pages, page + 1) + '"' + (page === pages ? ' disabled' : '') + ' aria-label="下一页">下一页</button>');
    pager.innerHTML = out.join('');
  }

  function openDrawer(i, trigger) {
    var r = DATA[i];
    if (!r) return;
    lastFocus = trigger || document.activeElement;
    document.getElementById('pwDTitle').textContent = r[0];
    document.getElementById('pwDAuthor').textContent = r[1] || '（原文未标注）';
    document.getElementById('pwDCat').textContent = r[2] || '未分类';
    document.getElementById('pwDType').textContent = r[3];
    document.getElementById('pwDId').textContent = r[4];
    var n = 0;
    for (var k = 0; k < DATA.length; k++) if (DATA[k][2] === r[2]) n++;
    var tip = r[0].indexOf('未命名') === 0 ? '该文件在 ima 知识库中以编号命名、未含题名信息，请在 ima 中用原文编号定位。' : '';
    document.getElementById('pwDCtx').textContent = tip + '此条目所属分类「' + (r[2] || '未分类') + '」在库内共 ' + n.toLocaleString('zh-CN') + ' 篇，可用筛选条件查看全部。';
    mask.hidden = false;
    drawer.classList.add('on');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    document.getElementById('pwClose').focus();
  }

  function closeDrawer() {
    drawer.classList.remove('on');
    drawer.setAttribute('aria-hidden', 'true');
    mask.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function renderReprint() {
    if (!REPRINT.length) { repList.innerHTML = '<li class="pw-rep-empty">题录归集更新中。</li>'; repMore.hidden = true; return; }
    var matchedN = REPRINT.filter(function (r) { return r.idx >= 0; }).length;
    repTabs.querySelector('[data-f="all"]').textContent = '全部 ' + REPRINT.length.toLocaleString('zh-CN');
    repTabs.querySelector('[data-f="inlib"]').textContent = '库内可查 ' + matchedN.toLocaleString('zh-CN');
    var pool = repFilter === 'inlib' ? REPRINT.filter(function (r) { return r.idx >= 0; }) : REPRINT;
    var open = repMore.dataset.open === '1';
    var shown = open ? pool.length : repShown;
    var html = '';
    for (var k = 0; k < Math.min(shown, pool.length); k++) {
      var r = pool[k];
      var badge = r.year + ' 年第 ' + Number(r.issue) + ' 期';
      if (r.idx >= 0) {
        html += '<li><button class="pw-rep-item" type="button" data-i="' + r.idx + '">' +
          '<span class="pw-rep-t">' + esc(r.title) + (r.author ? '<span class="pw-au">' + esc(r.author) + '</span>' : '') + '</span>' +
          '<span class="pw-rep-meta"><span class="pw-rep-tag">库内条目</span><span class="pw-rep-issue">' + esc(badge) + '</span></span></button></li>';
      } else {
        html += '<li class="is-pending"><div class="pw-rep-item">' +
          '<span class="pw-rep-t">' + esc(r.title) + (r.author ? '<span class="pw-au">' + esc(r.author) + '</span>' : '') + '</span>' +
          '<span class="pw-rep-meta"><span class="pw-rep-issue">' + esc(badge) + '</span></span></div></li>';
      }
    }
    repList.innerHTML = html;
    repMore.hidden = pool.length <= repShown;
    repMore.textContent = open ? '收起' : '展开全部 ' + pool.length.toLocaleString('zh-CN') + ' 条';
  }

  repList.addEventListener('click', function (e) {
    var b = e.target.closest('.pw-rep-item[data-i]');
    if (!b) return;
    openDrawer(Number(b.dataset.i), b);
  });
  repTabs.addEventListener('click', function (e) {
    var t = e.target.closest('.pw-rep-tab');
    if (!t || t.dataset.f === repFilter) return;
    repFilter = t.dataset.f;
    Array.prototype.forEach.call(repTabs.querySelectorAll('.pw-rep-tab'), function (x) {
      var on = x.dataset.f === repFilter;
      x.classList.toggle('is-on', on);
      x.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    repMore.dataset.open = '0';
    renderReprint();
  });
  repMore.addEventListener('click', function () {
    repMore.dataset.open = repMore.dataset.open === '1' ? '0' : '1';
    renderReprint();
  });

  function copy(text, btn) {
    var done = function () {
      var old = btn.textContent;
      btn.textContent = '已复制';
      setTimeout(function () { btn.textContent = old; }, 1200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text, done); });
    } else { fallback(text, done); }
  }
  function fallback(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed'; ta.style.top = '-1000px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) {}
    document.body.removeChild(ta);
  }

  list.addEventListener('click', function (e) {
    var b = e.target.closest('.pw-item');
    if (!b) return;
    openDrawer(Number(b.dataset.i), b);
  });

  pager.addEventListener('click', function (e) {
    var b = e.target.closest('.pw-pg');
    if (!b || b.disabled) return;
    page = Number(b.dataset.p);
    apply();
    var y = list.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top: y, behavior: 'smooth' });
  });

  var timer;
  q.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () { page = 1; apply(); }, 140);
  });
  cat.addEventListener('change', function () { page = 1; apply(); });
  type.addEventListener('change', function () { page = 1; apply(); });

  document.getElementById('pwReset').addEventListener('click', function () {
    q.value = ''; cat.value = ''; type.value = ''; page = 1;
    apply(); q.focus();
  });
  document.getElementById('pwClose').addEventListener('click', closeDrawer);
  mask.addEventListener('click', closeDrawer);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer.classList.contains('on')) { closeDrawer(); return; }
    if (e.key === 'Tab' && drawer.classList.contains('on')) {
      var f = drawer.querySelectorAll('button, a[href]');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    if (e.key === '/' && document.activeElement !== q && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
      e.preventDefault(); q.focus();
    }
  });
  document.getElementById('pwCopyTitle').addEventListener('click', function () {
    copy(document.getElementById('pwDTitle').textContent, this);
  });
  document.getElementById('pwCopyId').addEventListener('click', function () {
    copy(document.getElementById('pwDId').textContent, this);
  });

  fetch('assets/papers/papers.json?v=20261231', { cache: 'force-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (d) {
      var pref = d.idPrefix || '';
      DATA = (d.rows || d).map(function (r) {
        var id = String(r[4] || '');
        return [r[0], r[1], r[2] === OLD_REHAB ? '运动康复学' : r[2], r[3], id.charAt(0) === '!' ? id.slice(1) : pref + id];
      });
      var cats = {}, types = {};
      DATA.forEach(function (r) {
        var c = r[2] || '未分类';
        cats[c] = (cats[c] || 0) + 1;
        types[r[3]] = (types[r[3]] || 0) + 1;
      });
      Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; }).forEach(function (k) {
        var o = document.createElement('option');
        o.value = k; o.textContent = k + '（' + cats[k] + '）';
        cat.appendChild(o);
      });
      Object.keys(types).sort(function (a, b) { return types[b] - types[a]; }).forEach(function (k) {
        var o = document.createElement('option');
        o.value = k; o.textContent = k + '（' + types[k] + '）';
        type.appendChild(o);
      });
      q.value = param('q'); cat.value = param('cat') === OLD_REHAB ? '运动康复学' : param('cat'); type.value = param('type');
      page = Number(param('p')) || 1;
      apply();
      document.body.dataset.papersReady = '1';
      fetch('assets/papers/reprinted.json?v=20270102', { cache: 'force-cache' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (d) {
          var byKey = {};
          DATA.forEach(function (r, i) { byKey[norm(r[1]) + '|' + norm(r[0])] = i; });
          REPRINT = (d.rows || []).map(function (r) {
            var key = norm(r.author) + '|' + norm(r.title);
            return { title: r.title, author: r.author, year: r.year, issue: r.issue, idx: byKey[key] != null ? byKey[key] : -1 };
          });
          renderReprint();
        })
        .catch(function () { repList.innerHTML = ''; repMore.hidden = true; });
    })
    .catch(function (err) {
      list.innerHTML = '<li class="pw-empty">索引载入失败（' + esc(err.message) + '）。请刷新重试，或直接访问 ima 知识库。</li>';
      countEl.textContent = '索引未载入';
    });
})();
