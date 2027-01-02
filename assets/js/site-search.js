/* 全局搜索：为页面上的 form.search 增加分组联想（学者 / 机构 / 期刊 / 立项）。
 * 索引 assets/data/search-index.json 由 scripts/build-search-index.py 生成，首次聚焦时才加载。
 * 无 JS 或索引加载失败时，表单照常提交到 db.html?q=。 */
(function () {
  var me = document.currentScript, ROOT = me ? me.src.replace(/assets\/js\/site-search\.js.*$/, '') : '/';
  var IDXURL = (me && me.getAttribute('data-index')) || 'assets/data/search-index.json', IDX = null, loading = null, HKEY = 'cssd-search-history';
  var GROUPS = [['s', '学者', 5], ['i', '机构', 3], ['j', '期刊', 3], ['p', '立项', 3]];
  var norm = function (s) { return (s || '').toLowerCase().replace(/\s+/g, ''); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function load() {
    if (!loading) loading = fetch(ROOT + IDXURL).then(function (r) { return r.json(); }).then(function (d) {
      var orgs = d.orgs || [], titles = d.titles || [];
      d.items.forEach(function (it) {
        if (typeof it.o === 'number') it.o = orgs[it.o] || '';
        if (typeof it.ti === 'number') it.ti = titles[it.ti] || '';
        it._n = norm(it.n);
        it._x = norm([it.o, it.w, it.ti, it.k, (it.a || []).join(' ')].join(' '));
        it._p = it.p ? it.p.split(' ').map(function (x) { return x.split('/'); }) : null;
      });
      IDX = d; return d;
    }).catch(function () { loading = null; });
    return loading;
  }

  // 拼音匹配：每个字写全拼或首字母，末字可写全拼前缀，按顺序连写（wangjiahong、wjh、wangjh、wang jia）
  // 完整匹配 75 起，前缀匹配 60 起；写成全拼的字越多分越高
  function pyMatch(syl, q) {
    function go(i, p, full) {
      if (p === q.length) return (i === syl.length ? 75 : 60) + full;
      if (i === syl.length) return 0;
      var best = 0, opts = syl[i], rest = q.slice(p);
      for (var k = 0; k < opts.length; k++) {
        var o = opts[k];
        if (rest.indexOf(o) === 0) best = Math.max(best, go(i + 1, p + o.length, full + 0.4));
        else if (rest.length > 1 && o.indexOf(rest) === 0) best = Math.max(best, 60 + full + 0.2);
        if (o.charAt(0) === rest.charAt(0)) best = Math.max(best, go(i + 1, p + 1, full));
      }
      return best;
    }
    return go(0, 0, 0);
  }

  function score(it, q) {
    if (it._n === q) return 100;
    if (it._n.indexOf(q) === 0) return 80;
    if (it._p && q.length > 1 && /^[a-z]+$/.test(q)) { var m = pyMatch(it._p, q); if (m) return m; }
    if (it._n.indexOf(q) > 0) return 50;
    if ((it.a || []).some(function (a) { return norm(a) === q; })) return 70;
    if (it._x.indexOf(q) >= 0) return 20;
    return 0;
  }

  function search(raw) {
    var q = norm(raw); if (!q || !IDX) return null;
    var terms = [q], al = IDX.aliases || {};
    Object.keys(al).forEach(function (k) { if (norm(k) === q) terms.push(norm(al[k])); });
    var res = { s: [], i: [], j: [], p: [] };
    IDX.items.forEach(function (it) {
      var best = 0; terms.forEach(function (t) { best = Math.max(best, score(it, t)); });
      if (best) res[it.t].push([best + (it.h ? Math.min(it.h, 5) : 0) + (it.c ? Math.min(it.c / 20, 5) : 0), it]);
    });
    Object.keys(res).forEach(function (k) { res[k].sort(function (a, b) { return b[0] - a[0]; }); });
    return res;
  }

  function hl(text, q) {
    text = String(text || ''); var i = norm(text).indexOf(norm(q));
    if (!q || i < 0 || /\s/.test(text)) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }

  function href(it) {
    var db = ROOT + 'db.html';
    if (it.t === 's') return db + '#scholar-' + it.id;
    return db + '?q=' + encodeURIComponent(it.n);
  }
  function meta(it) {
    if (it.t === 's') return [it.o, it.ti].filter(Boolean).join(' · ');
    if (it.t === 'i') return (it.c ? it.c + ' 位学者' : '') + (it.a && it.a.length ? ' · 简称 ' + it.a.join('、') : '');
    if (it.t === 'j') return '体育类核心期刊';
    return [it.ti, it.w, it.o, it.y].filter(Boolean).join(' · ');
  }

  function history() { try { return JSON.parse(localStorage.getItem(HKEY)) || []; } catch (e) { return []; } }
  function remember(q) {
    q = (q || '').trim(); if (!q) return;
    try { localStorage.setItem(HKEY, JSON.stringify([q].concat(history().filter(function (x) { return x !== q; })).slice(0, 6))); } catch (e) {}
  }

  function attach(form) {
    var input = form.querySelector('input[name="q"]'); if (!input || form._ss) return; form._ss = 1;
    var box = document.createElement('div'), id = 'ss-list-' + Math.random().toString(36).slice(2, 7), active = -1, timer;
    box.className = 'ss-pop'; box.id = id; box.setAttribute('role', 'listbox'); box.setAttribute('aria-label', '搜索建议'); box.hidden = true;
    form.classList.add('ss-host'); document.body.appendChild(box); // 挂在 body 下，不受首屏层叠与裁剪影响
    input.setAttribute('role', 'combobox'); input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', id); input.setAttribute('aria-expanded', 'false');

    function opts() { return box.querySelectorAll('[role="option"]'); }
    // 首页首屏 .hero 为 overflow:hidden，列表改用 fixed 定位贴在搜索框下方，高度按可视区剩余空间（含手机软键盘）自适应
    function place() {
      var r = form.getBoundingClientRect(), vv = window.visualViewport, vh = vv ? vv.height + vv.offsetTop : innerHeight;
      box.style.left = r.left + 'px'; box.style.width = r.width + 'px'; box.style.top = (r.bottom + 6) + 'px';
      box.style.maxHeight = Math.min(460, Math.max(160, vh - r.bottom - 18)) + 'px';
    }
    function show(html) { box.innerHTML = html; box.hidden = !html; if (html) place(); input.setAttribute('aria-expanded', html ? 'true' : 'false'); active = -1; }
    ['resize', 'scroll'].forEach(function (ev) {
      addEventListener(ev, function () { if (!box.hidden) place(); }, { passive: true });
      if (window.visualViewport) visualViewport.addEventListener(ev, function () { if (!box.hidden) place(); });
    });
    function setActive(n) {
      var o = opts(); if (!o.length) return;
      active = (n + o.length) % o.length;
      o.forEach(function (el, i) { el.setAttribute('aria-selected', i === active ? 'true' : 'false'); });
      input.setAttribute('aria-activedescendant', o[active].id); o[active].scrollIntoView({ block: 'nearest' });
    }
    function opt(n, url, main, sub) {
      return '<a role="option" id="' + id + '-' + n + '" class="ss-opt" href="' + esc(url) + '" aria-selected="false"><span class="ss-main">' + main + '</span>' + (sub ? '<span class="ss-sub">' + esc(sub) + '</span>' : '') + '</a>';
    }
    function render() {
      var raw = input.value.trim(), n = 0, html = '';
      if (!raw) {
        var h = history(); if (!h.length) return show('');
        return show('<div class="ss-g">最近搜索</div>' + h.map(function (x) { return opt(n++, ROOT + 'db.html?q=' + encodeURIComponent(x), esc(x)); }).join(''));
      }
      if (!IDX) { show('<div class="ss-empty">正在载入索引…</div>'); return load().then(render); }
      if (raw.length < 2 && !/[\u4e00-\u9fff]/.test(raw)) return show('');
      var res = search(raw), total = 0;
      GROUPS.forEach(function (g) {
        var list = res[g[0]]; if (!list.length) return; total += list.length;
        html += '<div class="ss-g">' + g[1] + '<span>' + list.length + '</span></div>';
        list.slice(0, g[2]).forEach(function (r) { html += opt(n++, href(r[1]), hl(r[1].n, raw), meta(r[1])); });
      });
      html += opt(n++, ROOT + 'db.html?q=' + encodeURIComponent(raw), total ? '在数据库中查看全部 ' + total + ' 条结果' : '未找到直接匹配，在数据库中全文检索“' + esc(raw) + '”', '');
      show(html);
    }
    input.addEventListener('focus', function () { load(); render(); });
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(render, 150); });
    input.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Escape') { show(''); }
      else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); remember(input.value); location.href = opts()[active].href; }
    });
    box.addEventListener('mousedown', function (e) { if (e.target.closest('.ss-opt')) remember(input.value); });
    form.addEventListener('submit', function () { remember(input.value); });
    document.addEventListener('click', function (e) { if (!form.contains(e.target) && !box.contains(e.target)) show(''); });
  }

  var CSS = '.ss-host{position:relative}.ss-pop{position:fixed;z-index:60;max-height:min(70vh,460px);overflow:auto;background:#fff;color:#1d2a2a;border:1px solid rgba(0,0,0,.12);border-radius:10px;box-shadow:0 12px 32px rgba(0,0,0,.14);padding:6px 0;text-align:left}.ss-g{display:flex;justify-content:space-between;padding:8px 14px 4px;font-size:12px;color:#6b7676;letter-spacing:.05em}.ss-g span{font-variant-numeric:tabular-nums}.ss-opt{display:block;padding:8px 14px;color:inherit;text-decoration:none;line-height:1.4}.ss-opt[aria-selected="true"],.ss-opt:hover{background:#eef3f1}.ss-main{display:block;font-size:15px}.ss-main mark{background:none;color:#a23b2a;font-weight:600}.ss-sub{display:block;font-size:12.5px;color:#6b7676;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ss-opt:last-child{border-top:1px solid rgba(0,0,0,.08);margin-top:4px;font-size:14px;color:#2d5e57}.ss-empty{padding:12px 14px;font-size:14px;color:#6b7676}';
  function injectCss() {
    if (document.getElementById('ss-css')) return;
    var s = document.createElement('style'); s.id = 'ss-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  function init() { injectCss(); document.querySelectorAll('form.search, form[role="search"]').forEach(attach); }
  document.addEventListener('keydown', function (e) {
    var t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if ((e.key === '/' && !typing) || (e.key === 'k' && (e.ctrlKey || e.metaKey))) {
      var i = document.querySelector('form.search input[name="q"]'); if (i) { e.preventDefault(); i.focus(); i.select(); }
    }
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
