/* 首页学者姓名联想：聚焦搜索框时才加载 assets/data/home-suggest.json（由 scripts/build-home.py 生成）。
   支持 汉字姓名 / 全拼（wangjiahong、wang jia hong）/ 首字母（wjh）/ 混合（wangjh）。 */
(function () {
  var me = document.currentScript, input = document.getElementById('q'), box = document.getElementById('q-sug');
  if (!input || !box) return;
  var data = null, loading = null, items = [], cur = -1, MAX = 8;

  function load() {
    if (!loading) loading = fetch(me.getAttribute('data-src')).then(function (r) { return r.json(); })
      .then(function (rows) {
        data = rows.map(function (r) {
          var syl = r[2].split(' ').map(function (x) { return x.split('/'); });
          return { n: r[0], inst: r[1], syl: syl };
        });
        if (document.activeElement === input) update();
      }).catch(function () { loading = null; });
    return loading;
  }
  // 拼音匹配：每个字可写全拼或首字母，末字可写全拼前缀，按顺序连写。返回 0=不中，越大越好
  function pyMatch(syl, q) {
    function go(i, p, full) {
      if (p === q.length) return (i === syl.length ? 50 : 30) + full;
      if (i === syl.length) return 0;
      var best = 0, opts = syl[i], rest = q.slice(p);
      for (var k = 0; k < opts.length; k++) {
        var o = opts[k];
        if (rest.indexOf(o) === 0) best = Math.max(best, go(i + 1, p + o.length, full + 2));
        else if (rest.length > 1 && o.indexOf(rest) === 0) best = Math.max(best, 30 + full + 1);
        if (o.charAt(0) === rest.charAt(0)) best = Math.max(best, go(i + 1, p + 1, full));
      }
      return best;
    }
    return go(0, 0, 0);
  }
  function score(s, q, isPy) {
    if (isPy) return pyMatch(s.syl, q);
    if (s.n === q) return 100;
    if (s.n.indexOf(q) === 0) return 80;
    if (s.n.indexOf(q) > 0) return 60;
    return 0;
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mark(n, q) {
    var i = n.indexOf(q);
    return i < 0 ? esc(n) : esc(n.slice(0, i)) + '<b>' + esc(q) + '</b>' + esc(n.slice(i + q.length));
  }
  function close() { box.hidden = true; box.innerHTML = ''; items = []; cur = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
  function update() {
    var raw = input.value.trim();
    if (!raw || !data) return close();
    var isPy = /^[a-z\s]+$/i.test(raw), q = isPy ? raw.toLowerCase().replace(/\s+/g, '') : raw;
    if (isPy && q.length < 2) return close();
    var hits = [];
    for (var i = 0; i < data.length; i++) { var sc = score(data[i], q, isPy); if (sc) hits.push([sc, data[i]]); }
    hits.sort(function (a, b) { return b[0] - a[0] || a[1].n.length - b[1].n.length || a[1].n.localeCompare(b[1].n, 'zh'); });
    items = hits.slice(0, MAX).map(function (h) { return h[1]; });
    if (!items.length) return close();
    box.innerHTML = items.map(function (s, k) {
      return '<li id="q-sug-' + k + '" role="option"><a href="db.html?q=' + encodeURIComponent(s.n) + '"><span class="sn">' +
        (isPy ? esc(s.n) : mark(s.n, q)) + '</span><span class="si">' + esc(s.inst || '') + '</span></a></li>';
    }).join('') + (hits.length > MAX ? '<li class="more"><a href="db.html?q=' + encodeURIComponent(raw) + '">查看全部 ' + hits.length + ' 位学者 →</a></li>' : '');
    box.hidden = false; place(); cur = -1; input.setAttribute('aria-expanded', 'true');
  }
  function move(d) {
    if (!items.length) return;
    cur += d;
    if (cur >= items.length) cur = -1; else if (cur < -1) cur = items.length - 1;
    [].forEach.call(box.querySelectorAll('[role=option]'), function (li, k) { li.setAttribute('aria-selected', k === cur ? 'true' : 'false'); });
    if (cur >= 0) input.setAttribute('aria-activedescendant', 'q-sug-' + cur); else input.removeAttribute('aria-activedescendant');
  }
  // 首屏 .hero 为 overflow:hidden，列表用 fixed 定位贴在搜索框下方
  function place() {
    var r = input.form.getBoundingClientRect();
    box.style.left = r.left + 'px'; box.style.width = r.width + 'px'; box.style.top = r.bottom + 'px';
    box.style.maxHeight = Math.max(160, innerHeight - r.bottom - 12) + 'px';
  }
  addEventListener('resize', function () { if (!box.hidden) place(); });
  addEventListener('scroll', function () { if (!box.hidden) place(); }, { passive: true });
  var t;
  input.addEventListener('focus', load, { once: true });
  input.addEventListener('input', function () { clearTimeout(t); t = setTimeout(function () { data ? update() : load(); }, 120); });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Escape') close();
    else if (e.key === 'Enter' && cur >= 0) { e.preventDefault(); location.href = 'db.html?q=' + encodeURIComponent(items[cur].n); }
  });
  document.addEventListener('click', function (e) { if (!input.form.contains(e.target)) close(); });
})();
