/* ============================================================================
   db-projects-a.js · 科研项目查询页（db.html#projects）A 批修复 · 2026-12-29
   仅展示层，不改数据字段、不改 projects 数据 js、不改 portal 包：
   1) 隐私告知条：由 fixed 压屏浮层改为「文档流内条带」，出现时不覆盖任何页面元素，
      关闭即还原；关闭/同意写入 localStorage.cssd_consent（键名与首页一致），下次不再出现；
      选择「我已了解，继续」后按首页同一门控补挂百度统计。
   2) 表格「来源」列：nopss.gov.cn 链接文案「项目库」→「国家社科基金官网」；
      已失效公告链接加「来源待核实」标记（tip 说明原页面已失效）并强制 rel="noopener noreferrer"。
   3) 供核验用的审计口径（window.CSSD_PROJ_SRC_AUDIT），主体样式见同名 css。
   ============================================================================ */
(function () {
  'use strict';

  var CONSENT_KEY = 'cssd_consent';
  var CONSENT_TS = 'cssd_consent_ts';

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ───────────────── 1 · 隐私告知条：入流，不遮挡 ───────────────── */
  var banner = document.getElementById('consent-banner');

  function hideBanner() {
    if (!banner) return;
    banner.classList.remove('show', 'consent-inline');
    banner.style.display = 'none';
    document.body.classList.remove('consent-open', 'db-consent-on', 'db-consent-bottom');
    document.documentElement.style.removeProperty('--consent-h');
  }

  function placeBanner() {
    if (!banner) return;
    var nav = document.getElementById('navEl');
    if (nav && nav.parentNode && nav.nextSibling !== banner) {
      nav.parentNode.insertBefore(banner, nav.nextSibling);
    }
    banner.classList.add('consent-inline');
    banner.classList.remove('show');
    banner.style.display = 'flex';
    banner.removeAttribute('aria-hidden');
    /* 手机端贴底显示，不占页面高度，因此不加 db-consent-on（那个类用于收掉入流时的重复留白） */
    if (window.matchMedia && window.matchMedia('(max-width:600px)').matches) {
      banner.classList.add('consent-bottom');
      document.body.classList.add('db-consent-bottom');
      return;
    }
    document.body.classList.add('db-consent-on');   /* 供 css 收掉重复让位留白 */
  }

  if (banner) {
    if (lsGet(CONSENT_KEY)) {
      hideBanner();               // 已同意 / 已关闭：本次及以后都不出现
    } else {
      placeBanner();              // 首次访问：入流展示，立即出现（不延迟、不浮层）
      try {
        new MutationObserver(function () {
          if (banner.classList.contains('show')) banner.classList.remove('show');
        }).observe(banner, { attributes: true, attributeFilter: ['class'] });
      } catch (e) {}
    }
  }

  /* 同意后补挂统计：analytics-consent.js 只在 .consent-accept 的点击事件里检查 localStorage，
     而它注册的是捕获阶段监听，早于按钮上的 onclick，因此这里在写入 accepted 之后补发一次点击。 */
  function bootAnalytics() {
    var probe = document.createElement('button');
    probe.type = 'button';
    probe.className = 'consent-accept';
    probe.setAttribute('aria-hidden', 'true');
    probe.tabIndex = -1;
    probe.style.cssText = 'position:absolute;width:0;height:0;padding:0;border:0;opacity:0;pointer-events:none';
    document.body.appendChild(probe);
    try { probe.click(); } catch (e) {}
    if (probe.parentNode) probe.parentNode.removeChild(probe);
  }

  window.acceptConsent = function () {
    lsSet(CONSENT_KEY, 'accepted');
    lsSet(CONSENT_TS, String(Date.now()));
    hideBanner();
    bootAnalytics();
  };
  window.dismissConsent = function () {
    lsSet(CONSENT_KEY, 'dismissed');
    lsSet(CONSENT_TS, String(Date.now()));
    hideBanner();
  };

  /* ───────────────── 2 · 来源列：死链文案与标记 ───────────────── */
  var DEAD = /^https?:\/\/www\.nopss\.gov\.cn\/n1\/2026\/1008\/c431027-40810871\.html$/;
  var OFFICIAL = /^https?:\/\/www\.nopss\.gov\.cn\//;

  var audit = {
    deadInData: 0,      // 数据层命中条数（与页面无关，用于口径核验）
    deadOnPage: 0,      // 当前页命中条数
    deadSeen: {},       // 已渲染过的失效来源行（跨翻页累计，key=行文本）
    officialOnPage: 0   // 当前页 nopss 官方来源链接数
  };
  function deadSeenCount() { return Object.keys(audit.deadSeen).length; }

  function auditData() {
    try {
      if (typeof NOPSS_SPORTS_PROJECTS === 'undefined' || !NOPSS_SPORTS_PROJECTS.length) return;
      var n = 0;
      for (var i = 0; i < NOPSS_SPORTS_PROJECTS.length; i++) {
        var r = NOPSS_SPORTS_PROJECTS[i];
        if (DEAD.test(r.sourceUrl || '') || DEAD.test(r.articleUrl || '')) n++;
      }
      audit.deadInData = n;
    } catch (e) {}
  }

  function fixSources(root) {
    if (!root) return 0;
    var links = root.querySelectorAll('a.proj-link'), dead = 0;
    audit.officialOnPage = 0;
    for (var i = 0; i < links.length; i++) {
      var a = links[i], href = a.getAttribute('href') || '';
      if (!OFFICIAL.test(href)) continue;
      audit.officialOnPage++;
      if (a.textContent !== '国家社科基金官网') a.textContent = '国家社科基金官网';
      a.setAttribute('rel', 'noopener noreferrer');
      if (!DEAD.test(href)) continue;
      dead++;
      a.classList.add('proj-src-dead');
      var td = a.parentNode;
      if (td && !td.querySelector('.cssd-st--src-verify')) {
        var st = document.createElement('span');
        st.className = 'cssd-st cssd-st--src cssd-st--src-verify';
        st.textContent = '来源待核实';
        st.title = '原页面已失效：nopss.gov.cn 该公告链接已返回 404，链接仅作备查';
        td.appendChild(st);
      }
      var tr = a.closest ? a.closest('tr') : null;
      var key = tr ? String(tr.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80) : '';
      if (key) audit.deadSeen[key] = 1;
    }
    audit.deadOnPage = dead;
    return dead;
  }

  audit.deadSeenCount = deadSeenCount;
  window.CSSD_PROJ_SRC_AUDIT = audit;

  /* ───────────────── 3 · 绑定项目表（初渲染 + 每次重绘） ───────────────── */
  function bind() {
    var rows = document.getElementById('projRows');
    if (!rows) { setTimeout(bind, 400); return; }
    fixSources(rows);
    try {
      new MutationObserver(function () { fixSources(rows); })
        .observe(rows, { childList: true });
    } catch (e) {}
    auditData();
    setTimeout(auditData, 1200);
    setTimeout(auditData, 3000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
