/* ==========================================================================
   首页 A 批修复脚本（2026-12-27）
   只做展示层补丁：隐私提示条的占位与收起、公众号卡片的计数口径标注、
   首页 KPI 的统计口径说明。不改任何数据字段。
   ========================================================================== */
(function () {
  'use strict';

  function txt(el) { return el ? String(el.textContent || '').trim() : ''; }

  /* —— 1. 隐私提示条：出现时给正文留出等高空白，收起后立刻还原 —— */
  var banner = document.getElementById('consent-banner');
  function syncConsentSpace() {
    if (!banner) return;
    var shown = banner.classList.contains('show') && banner.style.display !== 'none';
    if (shown) {
      var h = banner.offsetHeight || 0;
      if (h) document.documentElement.style.setProperty('--consent-h', h + 'px');
    }
    document.body.classList.toggle('consent-open', shown);
  }
  if (banner) {
    try {
      new MutationObserver(syncConsentSpace).observe(banner, { attributes: true, attributeFilter: ['class', 'style'] });
    } catch (e) {}
    window.addEventListener('resize', syncConsentSpace);
    window.addEventListener('orientationchange', syncConsentSpace);
  }

  /* —— 2. 公众号卡片：标题里带计数的推文，标明它用的是哪一套口径 —— */
  var SCOPES = [
    {
      test: function (t) { return /体育学与健康管理/.test(t) && /\d+\s*项/.test(t); },
      build: function (t) {
        var n = (t.match(/(\d+)\s*项/) || [])[1] || '';
        return '推文口径：体育学与健康管理' + (n ? '·' + n + ' 项' : '') + '（推文自述），与站内「体育学」学科口径不是同一统计范围';
      }
    },
    {
      test: function (t) { return /教育部/.test(t) && /108/.test(t); },
      build: function () { return '推文口径：教育部人文社科·体育学 108 项，与站内 108 项同口径'; }
    },
    {
      test: function (t) { return /体育社科立项榜/.test(t) && /\d+\s*个?项目?/.test(t); },
      build: function (t) {
        var n = (t.match(/(\d+)\s*(?:个\s*)?项目/) || [])[1] || '';
        return '推文口径：体育社科立项榜' + (n ? '·' + n + ' 个项目' : '') + '，聚合范围大于站内单口径计数（详见推文）';
      }
    }
  ];

  function annotateWechat() {
    var feed = document.getElementById('wechat-feed');
    if (!feed) return;
    feed.querySelectorAll('a.wx-lead, a.wx-mid, a.wx-item').forEach(function (card) {
      if (card.getAttribute('data-scope-done') === '1') return;
      var head = card.querySelector('h3, h4');
      if (!head) return;
      var title = txt(head);
      for (var i = 0; i < SCOPES.length; i++) {
        if (!SCOPES[i].test(title)) continue;
        var chip = document.createElement('span');
        chip.className = 'wx-scope';
        chip.textContent = SCOPES[i].build(title);
        head.insertAdjacentElement('afterend', chip);
        card.setAttribute('data-scope-done', '1');
        break;
      }
    });
  }

  /* —— 3. 首页 KPI：在计数行下方补一句统计口径 —— */
  function annotateMetrics() {
    var m = document.getElementById('sp-metrics');
    if (!m || !m.children.length) return;
    if (document.getElementById('sp-metrics-scope')) return;
    var p = document.createElement('p');
    p.id = 'sp-metrics-scope';
    p.className = 'sp-metrics-scope';
    p.textContent = '统计口径：收录学者与机构按官网公开名录去重计数；收录期刊为国内期刊与国际期刊条目合计；项目记录为立项条目累计（含历年）。';
    m.insertAdjacentElement('afterend', p);
  }

  function runAll() {
    syncConsentSpace();
    annotateWechat();
    annotateMetrics();
  }

  /* 首页多个区块是运行时注入的，用一次性观察 + 少量定时兜底，不轮询不停机 */
  var pending = 0;
  function schedule() {
    if (pending) return;
    pending = window.setTimeout(function () { pending = 0; runAll(); }, 260);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runAll);
  } else {
    runAll();
  }
  window.addEventListener('load', runAll);
  try {
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  var ticks = 0;
  var timer = window.setInterval(function () {
    runAll();
    if (++ticks >= 20) window.clearInterval(timer);
  }, 900);
})();
