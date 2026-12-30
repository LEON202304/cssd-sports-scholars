/* 首页学科版图：悬停预览、点击扇区锁定。数据取自 build-home.py 写入各行的 data-*，不另存一份 */
(function () {
  var box = document.getElementById('atlas');
  if (!box) return;
  var $ = function (id) { return document.getElementById(id); };
  var rows = [].slice.call(box.querySelectorAll('.at-row'));
  var segs = [].slice.call(box.querySelectorAll('.sg'));
  var name = $('at-name'), num = $('at-n'), pct = $('at-p'), hint = $('at-hint'), go = $('at-go'), reset = $('at-reset');
  var all = [name.textContent, num.textContent, pct.textContent];
  var locked = null, preview = null;

  function show() {
    var i = preview === null ? locked : preview;
    var d = i === null ? null : rows[i].dataset;
    name.textContent = d ? d.name : all[0];
    num.textContent = d ? d.n : all[1];
    pct.textContent = d ? '占比 ' + d.p : all[2];
    box.classList.toggle('on', d !== null);
    [rows, segs].forEach(function (list) {
      list.forEach(function (el, k) { el.classList.toggle('cur', k === i); });
    });
    hint.hidden = locked !== null;
    go.hidden = reset.hidden = locked === null;
    if (locked !== null) go.href = rows[locked].getAttribute('href');
  }
  function peek(i) { preview = i; show(); }

  rows.concat(segs).forEach(function (el) {
    var i = +el.getAttribute('data-i');
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') peek(i); });
    el.addEventListener('pointerleave', function () { peek(null); });
  });
  rows.forEach(function (el, i) {
    el.addEventListener('focus', function () { if (el.matches(':focus-visible')) peek(i); });
    el.addEventListener('blur', function () { peek(null); });
  });
  segs.forEach(function (el, i) {
    el.addEventListener('click', function () { locked = locked === i ? null : i; preview = null; show(); });
  });
  reset.addEventListener('click', function () { locked = preview = null; show(); });
})();
