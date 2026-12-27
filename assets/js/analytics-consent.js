/* ═══════════════ 访问统计（同意门控 · 占位 ID 未替换前不加载）══════════════
 * 说明：
 * 1. 仅当用户在隐私横幅点击“我已了解，继续”（localStorage.cssd_consent === 'accepted'）后才加载统计脚本；
 *    选择“仅浏览”不加载任何统计脚本。
 * 2. 下列站点 ID 为占位符，未替换前本文件直接跳过，不向外发送任何请求。
 * 3. Cloudflare Web Analytics（无 cookie 匿名）沿用 assets/js/cf-web-analytics.777f1a8b.js，本文件不重复注入。
 * 上线步骤见 evidence 统计功能设计文档。
 */
(function () {
  // —— 配置：在对应统计后台获取后替换占位 ——
  var BAIDU_HM_ID = 'eeb1ac74af492bf4570c42c512b50494'; // 百度统计 hm.js 站点 ID（hm.baidu.com/hm.js? 之后那一段）

  var booted = false;

  function consented() {
    try { return localStorage.getItem('cssd_consent') === 'accepted'; } catch (e) { return false; }
  }

  function loadBaidu() {
    if (!BAIDU_HM_ID || BAIDU_HM_ID.indexOf('PLACEHOLDER') !== -1) return;
    if (typeof window._hmt === 'undefined') { window._hmt = []; }
    var hm = document.createElement('script');
    hm.async = true;
    hm.src = 'https://hm.baidu.com/hm.js?' + BAIDU_HM_ID;
    var first = document.getElementsByTagName('script')[0];
    if (first && first.parentNode) { first.parentNode.insertBefore(hm, first); }
    else { document.head.appendChild(hm); }
  }

  function boot() {
    if (booted || !consented()) return;
    booted = true;
    loadBaidu();
  }

  // 回访用户：此前已同意，页面可交互后启动
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    boot();
  } else {
    window.addEventListener('DOMContentLoaded', boot);
  }

  // 首次访问：点击“我已了解，继续”后补加载（事件委托，不修改 consent.f7abfd54.js）
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('.consent-accept') : null;
    if (btn) { boot(); }
  }, true);
})();
