/* 首页告知条：与 db.html 共用 localStorage.cssd_consent；统计脚本由 analytics-consent.js 在同意后加载 */
(function () {
  var b = document.getElementById('consent');
  if (!b) return;
  try { if (localStorage.getItem('cssd_consent')) return; } catch (e) {}
  b.hidden = false;
  document.addEventListener('click', function (e) {
    var t = e.target.closest('#consent button');
    if (!t) return;
    if (t.classList.contains('consent-accept')) {
      try { localStorage.setItem('cssd_consent', 'accepted'); localStorage.setItem('cssd_consent_ts', Date.now()); } catch (x) {}
    }
    b.hidden = true;
  }, true);
})();
