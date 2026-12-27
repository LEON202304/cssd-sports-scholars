/* editorial.js — 主题层渲染补丁（仅在 html.theme-editorial 生效）
 * 只做一件事：把公众号精选大卡的封面从「1280×544 含标题字海报」换成同一张官方海报
 * 右侧人像的干净裁图（4:5），避免卡片里再叠一遍海报标题字、也避免裁切放大失真。
 * 不改任何数据加载 / 路由 / 筛选 / 弹窗逻辑；去掉 theme-editorial 时本补丁不动作。
 *
 * 注意：公众号精选卡片由首页脚本运行时注入，注入可能晚于 DOMContentLoaded，
 * 也会在同一会话里重渲染覆盖，因此观察器常驻并按帧节流，不做一次性断开。
 */
(function () {
  var THEME_CLASS = 'theme-editorial';
  var PORTRAIT = 'assets/wechat/wx-20261222-wangjian-portrait.jpg';
  var ALT = '王健：从田径少年到长江学者的学校体育之路（人物照片）';
  var pending = false;

  function active() {
    return document.documentElement.classList.contains(THEME_CLASS);
  }

  function swap() {
    if (!active()) return true;
    var media = document.querySelector('#wechat-feed .wx-lead-media');
    if (!media) return false;
    var img = media.querySelector('img');
    if (!img) return false;
    if (img.getAttribute('src') === PORTRAIT) return true;
    // picture 里的 avif/webp 源会把 jpg 换回去，先摘掉
    var pic = media.querySelector('picture');
    if (pic) {
      pic.querySelectorAll('source').forEach(function (s) { s.remove(); });
    }
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
    img.setAttribute('src', PORTRAIT);
    img.setAttribute('width', '1090');
    img.setAttribute('height', '1251');
    img.setAttribute('alt', ALT);
    return true;
  }

  function schedule() {
    if (pending) return;
    pending = true;
    (window.requestAnimationFrame || setTimeout)(function () {
      pending = false;
      swap();
    });
  }

  function boot() {
    schedule();
    var host = document.getElementById('wechat-feed')
      || document.getElementById('wechat-section')
      || document.body;
    new MutationObserver(schedule).observe(host, { childList: true, subtree: true });
    setTimeout(schedule, 800);
    setTimeout(schedule, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
