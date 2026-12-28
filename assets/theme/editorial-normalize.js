/* editorial-normalize.js — 主题层文字规范化补丁（仅在 html.theme-editorial 生效）
 *
 * 只做一件事：把各栏目里当图标用的彩色 emoji 从文本中摘掉。
 * 这些 emoji 来自早期模板的硬编码（如「🏫 体育教育」「👤 1618位」），
 * 一栏一色，在编辑风里是最扎眼的残余；摘掉后文字本身即是标签，
 * 与首页、奠基人页的「文字优先、不靠彩色图标」保持一致。
 *
 * 边界：
 * · 只处理 #vw-* 视图与全站导航下拉（.ndd-menu）；
 * · 跳过 script/style/code/pre/textarea，不碰文章正文以外的属性；
 * · 保留 ★ ☆ ✓ ✔ ✗ ✘ ● ○ → ← 等排版符号（不属于彩色 emoji）；
 * · 不改数据、不改路由、不改筛选逻辑；去掉 theme-editorial 时本补丁不动作。
 */
(function () {
  var THEME_CLASS = 'theme-editorial';
  // 彩色 emoji 区间（排除 ★☆✓✔✗✘ 与箭头），另含变体选择符与零宽连接符
  var EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{2604}\u{2607}-\u{2612}\u{2614}-\u{2712}\u{2715}-\u{2716}\u{2719}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{20E3}\u{200D}]/gu;
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1, NOSCRIPT: 1, SVG: 1 };

  function active() {
    return document.documentElement.classList.contains(THEME_CLASS);
  }

  function cleanNode(node) {
    var v = node.nodeValue;
    if (!v || !EMOJI.test(v)) return false;
    EMOJI.lastIndex = 0;
    var next = v.replace(EMOJI, '').replace(/[ \t]{2,}/g, ' ');
    if (next === v) return false;
    node.nodeValue = next;
    return true;
  }

  function cleanElement(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || SKIP[p.nodeName.toUpperCase()]) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var touched = false, n;
    while ((n = walker.nextNode())) { if (cleanNode(n)) touched = true; }
    // 摘掉 emoji 后行首常留下空格，收一下
    if (touched) {
      root.querySelectorAll('*').forEach(function (el) {
        if (SKIP[el.nodeName.toUpperCase()]) return;
        var f = el.firstChild;
        if (f && f.nodeType === 3 && /^[ \t]+/.test(f.nodeValue)) {
          f.nodeValue = f.nodeValue.replace(/^[ \t]+/, '');
        }
      });
    }
    return touched;
  }

  function cleanView(v) {
    if (v.getAttribute('data-edx') === '1') return;
    cleanElement(v);
    v.setAttribute('data-edx', '1');
  }

  function run() {
    if (!active()) return;
    document.querySelectorAll('.vw').forEach(cleanView);
    var menu = document.querySelector('.ndd-menu');
    if (menu && menu.getAttribute('data-edx') !== '1') {
      cleanElement(menu);
      menu.setAttribute('data-edx', '1');
    }
  }

  var timer = 0;
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = 0; run(); }, 120);
  }

  function onMutate(mutations) {
    if (!active()) return;
    var need = false;
    for (var i = 0; i < mutations.length; i++) {
      var t = mutations[i].target;
      var el = t && t.nodeType === 1 ? t : (t && t.parentNode);
      var view = el && el.closest ? el.closest('.vw') : null;
      if (view) { view.removeAttribute('data-edx'); need = true; }
      else if (el && el.closest && el.closest('.ndd-menu')) {
        var m = el.closest('.ndd-menu');
        m.removeAttribute('data-edx');
        need = true;
      }
    }
    if (need) schedule();
  }

  function boot() {
    run();
    if (window.MutationObserver) {
      new MutationObserver(onMutate).observe(document.body, { childList: true, subtree: true });
    }
    window.addEventListener('hashchange', function () { setTimeout(run, 60); setTimeout(run, 400); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
