/* CSSD 展示防护层 v4（原型，仅本机副本）
 * v4 相对 v3 的变更（仅呈现层，判定规则与文案完全继承 v3）：
 *   a) 所有标记统一为 .cssd-st 状态组件（三族：todo 待核实 / miss 未登记 / src 来源待补），
 *      标记文案与 v3 逐字一致，便于既有验收脚本比对；
 *   b) 去掉内联 opacity，改由样式表控制；title 保留原生提示（不会被表格滚动容器裁切）；
 *   c) 新增：学者表格「职称」列占位职称 / 空值 统一标记，避免占位值被当成真实职称展示；
 *   d) stats 键沿用 v3，另增 schTitleCell / schTitleEmpty 两个计数。
 * 原则：不改原始数据、不做任何推断，只在“渲染后”的 DOM 上做最小防护，
 *      原值一律写入 data-cssd-raw 与 title，可随时还原。
 * 规则：
 *   1) 非法年份（非 19xx/20xx 四位）→ 显示“待核实”；
 *   2) 非法日期（0000-00-00、YYYY-MM-00、YYYY-00-00）→ 显示“待核实”；
 *   3) 不可用来源：本地磁盘路径（C:/、file://）、空 href / href="#" / javascript: → 显示“来源待补”，去链接；
 *   4) 项目名称为空 → 显示“（名称未登记）”，不补写任何名称；
 *   5) 指向不存在学者的“负责人”按钮 → “姓名（待核实）”，并隐藏误示“已入库”的绿点；
 *   6) 学者表格/弹层职称列占位职称（青年学者、教授/副教授）→ “职称待核实”，空值 → “职称未登记”。
 */
(function () {
  'use strict';

  var YEAR_OK = /^(19|20)\d{2}$/;
  var DATE_BAD = /^(0000-00-00|\d{4}-\d{2}-00|\d{4}-00-00)$/;
  var LOCAL_PATH = /^(?:[A-Za-z]:[\\/]|file:\/\/)/i;
  var DEAD_HREF = /^(?:|#|javascript:;|javascript:void\(0\);?)$/i;
  var RAW_ATTR = 'data-cssd-raw';
  var NOTE = '（未核实，未作推定）';

  var TITLE_PLACEHOLDER = ['青年学者', '教授/副教授', '青年教师', '教师'];
  var cfg = { emptyTitle: true, deadHref: true, placeholderTitle: true, emptyOwner: true, dupName: true, scholarTableTitle: true,
    /* 学者库职称列：'教师''青年教师'属岗位表述而非职称（库内 924+10 条），
       默认与“青年学者”同族标为「职称待核实」；置 false 可只留“青年学者/教授-副教授”。 */
    teacherAsPlaceholder: false };
  var stats = { year: 0, date: 0, source: 0, ref: 0, title: 0, owner: 0, schTitle: 0, dupName: 0, schTitleCell: 0, schTitleEmpty: 0, passes: 0 };

  /* 三族变体：todo=待核实 / miss=未登记 / src=来源待补 */
  var VARIANT = {
    year: 'todo', date: 'todo', ref: 'todo', schTitle: 'todo', schTitleCell: 'todo',
    title: 'miss', owner: 'miss', dupName: 'miss', schTitleEmpty: 'miss',
    source: 'src'
  };

  var scholarIds = null;
  function ids() {
    if (scholarIds && window.S && scholarIds.size === window.S.length) return scholarIds;
    scholarIds = new Set();
    if (Array.isArray(window.S)) for (var i = 0; i < window.S.length; i++) scholarIds.add(window.S[i].id);
    return scholarIds;
  }

  function bump(kind) {
    if (kind in stats && kind !== 'passes') stats[kind]++;
  }

  /* 生成统一状态芯片 */
  function chip(label, kind, extraClass) {
    var el = document.createElement('span');
    el.className = 'cssd-st cssd-st--' + (VARIANT[kind] || 'miss') + (extraClass ? ' ' + extraClass : '');
    el.setAttribute('data-cssd-guarded', kind);
    el.textContent = label;
    return el;
  }

  function tip(el, raw, text, aria) {
    if (raw !== null) el.setAttribute(RAW_ATTR, raw);
    el.setAttribute('title', text);
    el.setAttribute('aria-label', aria || text);
  }

  /* 按该行所在表格的表头定位列，避免硬编码列序 */
  function colsOf(row) {
    if (row.__cssdCols) return row.__cssdCols;
    var map = {}, table = row.closest ? row.closest('table') : null;
    if (table) {
      var ths = table.querySelectorAll('thead tr:last-child th');
      for (var i = 0; i < ths.length; i++) {
        var key = (ths[i].textContent || '').replace(/[↓↑\s]/g, '');
        if (key && !(key in map)) map[key] = i;
      }
    }
    row.__cssdCols = map;
    return map;
  }
  function cellBy(row, name, fallback) {
    var map = colsOf(row), i = (name in map) ? map[name] : fallback;
    if (i == null) return null;
    var cells = row.cells || row.children;
    return cells && cells[i] ? cells[i] : null;
  }

  /* 整格替换为状态芯片 */
  function markCell(td, label, raw, kind) {
    if (td.getAttribute('data-cssd-guarded') === kind) return;
    var el = chip(label, kind);
    tip(el, raw, '原始值：' + (raw === '' ? '(空)' : raw) + NOTE,
        label + '，原始值 ' + (raw === '' ? '空' : raw) + ' 未核实');
    td.textContent = '';
    td.appendChild(el);
    td.setAttribute('data-cssd-guarded', kind);
    bump(kind);
  }

  function guardYear(row) {
    var td = cellBy(row, '年份', 0);
    if (!td || td.getAttribute('data-cssd-guarded')) return;
    var raw = (td.textContent || '').trim();
    if (!raw || YEAR_OK.test(raw)) return;
    markCell(td, '待核实', raw, 'year');
  }

  function guardDateCells(root) {
    var cells = root.querySelectorAll('td,dd,span,li');
    for (var i = 0; i < cells.length; i++) {
      var el = cells[i];
      if (el.getAttribute('data-cssd-guarded') || el.children.length) continue;
      var raw = (el.textContent || '').trim();
      if (!raw || !DATE_BAD.test(raw)) continue;
      var c = chip('待核实', 'date');
      tip(c, raw, '原始值：' + raw + NOTE, '待核实，原始值 ' + raw + ' 未核实');
      el.textContent = '';
      el.appendChild(c);
      el.setAttribute('data-cssd-guarded', 'date');
      bump('date');
    }
  }

  function guardTitle(row) {
    if (!cfg.emptyTitle) return;
    var td = cellBy(row, '项目名称', null);
    if (!td || td.getAttribute('data-cssd-guarded') || (td.textContent || '').trim()) return;
    var c = chip('（名称未登记）', 'title', 'cssd-guard-title');
    tip(c, '', '该记录项目名称为空' + NOTE, '项目名称未登记');
    td.appendChild(c);
    td.setAttribute('data-cssd-guarded', 'title');
    bump('title');
  }

  function guardSources(root) {
    var links = root.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i], raw = a.getAttribute('href') || '';
      var bad = LOCAL_PATH.test(raw) || (cfg.deadHref && a.classList.contains('proj-link') && DEAD_HREF.test(raw.trim()));
      if (!bad) continue;
      var c = chip('来源待补', 'source', 'cssd-guard-source');
      tip(c, raw, (LOCAL_PATH.test(raw) ? '原记录来源为本地路径：' + raw : '原记录来源链接为空或无效') + NOTE,
          '来源待补，原记录来源不可用，未核实');
      a.replaceWith(c);
      bump('source');
    }
  }

  /* 项目负责人为空：显示“（负责人未登记）”，不补写姓名 */
  function guardOwner(row) {
    if (!cfg.emptyOwner) return;
    var td = cellBy(row, '负责人', null);
    if (!td || td.getAttribute('data-cssd-guarded')) return;
    if (td.querySelector('button.proj-scholar-link')) return;
    var raw = (td.textContent || '').trim();
    if (raw && raw !== '-' && raw !== '—') return;
    var c = chip('（负责人未登记）', 'owner', 'cssd-guard-owner');
    tip(c, raw, '该记录负责人字段为空' + NOTE, '负责人未登记');
    td.textContent = '';
    td.appendChild(c);
    td.setAttribute('data-cssd-guarded', 'owner');
    bump('owner');
  }

  function isPlaceholderTitle(v) {
    var s = String(v == null ? '' : v).trim();
    if (TITLE_PLACEHOLDER.indexOf(s) > -1) return true;
    if (cfg.teacherAsPlaceholder && (s === '教师' || s === '青年教师')) return true;
    return false;
  }

  /* 学者表格：职称列占位值 / 空值统一标记（v4 新增） */
  /* 头像兜底：库内 3 张 src 失效的照片会让浏览器画出破图图标 + 灰框，
     视觉上像“坏数据”。这里只做展示兜底（不改任何字段）：
     加载失败时隐藏 img，用姓名首字 + 浅底圆补齐。 */
  function avatarFallback(im) {
    var host = im.closest('.av, .ph-av') || im.parentElement;
    if (!host || host.classList.contains('sch-av-broken')) return;
    var card = im.closest('.sc2');
    var nameEl = card ? card.querySelector('.cn') : null;
    var name = nameEl ? (nameEl.textContent || '').trim() : '';
    host.classList.add('sch-av-broken');
    host.setAttribute('data-init', name ? name.slice(0, 1) : '学');
    if (!host.querySelector('.sch-av-init')) {
      var sp = document.createElement('span');
      sp.className = 'sch-av-init';
      sp.textContent = name ? name.slice(0, 1) : '学';
      host.appendChild(sp);
    }
  }

  function guardAvatars() {
    var imgs = document.querySelectorAll('#vw-scholars img.cn-ph, #vw-scholars .ph-av img');
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i];
      if (im.__cssdAv) continue;
      im.__cssdAv = 1;
      im.addEventListener('error', function () { avatarFallback(this); });
      if (im.complete && im.naturalWidth === 0) avatarFallback(im);
    }
  }

  function guardScholarTable() {
    if (!cfg.scholarTableTitle) return;
    var rows = document.querySelectorAll('table.scholar-table tbody tr');
    for (var i = 0; i < rows.length; i++) {
      var td = cellBy(rows[i], '职称', 4);
      if (!td || td.getAttribute('data-cssd-guarded') || td.children.length) continue;
      var raw = (td.textContent || '').trim();
      if (raw === '') {
        var c1 = chip('职称未登记', 'schTitleEmpty', 'cssd-guard-title-empty');
        tip(c1, '', '该学者职称字段为空' + NOTE, '职称未登记');
        td.appendChild(c1);
        td.setAttribute('data-cssd-guarded', 'schTitleEmpty');
        bump('schTitleEmpty');
        continue;
      }
      if (!isPlaceholderTitle(raw)) continue;
      var c2 = chip('职称待核实', 'schTitleCell', 'cssd-guard-title-cell');
      tip(c2, raw, '原始值：' + raw + '（非明确职称，未作推定）', '职称待核实，原始值 ' + raw);
      td.textContent = '';
      td.appendChild(c2);
      td.setAttribute('data-cssd-guarded', 'schTitleCell');
      bump('schTitleCell');
    }
  }

  /* 学者卡片：主网格 .sdc 职称行 + PE 目录 .ptitle-badge，占位职称兜底，避免裸显示非明确职称 */
  function guardScholarCards() {
    if (!cfg.placeholderTitle) return;
    var lines = document.querySelectorAll('.sc2.sdc .sdc-line:not(.sdc-org):not(.sdc-res), .pcard .ptitle-badge');
    for (var i = 0; i < lines.length; i++) {
      var el = lines[i];
      if (el.getAttribute('data-cssd-guarded') || el.querySelector('.cssd-st')) continue;
      var raw = (el.textContent || '').trim();
      var clean = raw.replace(/^[\u{1F000}-\u{1FAFF}\u2600-\u27BF]\s*/u, '').trim();
      if (!isPlaceholderTitle(clean)) continue;
      var c = chip('职称待核实', 'schTitleCell', 'cssd-guard-title-cell');
      tip(c, raw, '原始值：' + raw + '（非明确职称，未作推定）', '职称待核实，原始值 ' + raw);
      el.textContent = '';
      el.appendChild(c);
      el.setAttribute('data-cssd-guarded', 'schTitleCell');
      bump('schTitleCell');
    }
  }

  /* 学者弹层：占位职称 → “职称待核实”；姓名重复（A / A）→ 只显示一次 */
  function guardScholarModal() {
    var boxes = document.querySelectorAll('#ov .mo');
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      var kvs = box.querySelectorAll('.sd-kv b');
      for (var j = 0; j < kvs.length; j++) {
        var b = kvs[j], label = (b.textContent || '').trim();
        var val = b.nextElementSibling;
        if (!val || val.tagName !== 'SPAN' || val.getAttribute('data-cssd-guarded')) continue;
        var raw = (val.textContent || '').trim();
        if (label === '职称' && cfg.placeholderTitle && isPlaceholderTitle(raw)) {
          var c = chip('职称待核实', 'schTitle', 'cssd-guard-kv-title');
          tip(c, raw, '原始值：' + raw + '（非明确职称，未作推定）', '职称待核实，原始值 ' + raw);
          val.textContent = '';
          val.appendChild(c);
          val.setAttribute('data-cssd-guarded', 'schTitle');
          bump('schTitle');
        } else if (label === '姓名' && cfg.dupName) {
          var parts = raw.split('/').map(function (x) { return x.trim(); });
          if (parts.length === 2 && parts[0] && parts[0] === parts[1]) {
            val.setAttribute(RAW_ATTR, raw);
            val.setAttribute('data-cssd-guarded', 'dupName');
            val.textContent = parts[0];
            val.setAttribute('title', '原始值：' + raw + '（汉英字段重复，未作推定）');
            bump('dupName');
          }
        }
      }
      var meta = box.querySelector('.sd-meta');
      if (meta && cfg.placeholderTitle && meta.getAttribute('data-cssd-guarded') !== 'meta') {
        var nodes = meta.childNodes;
        for (var k = 0; k < nodes.length; k++) {
          var n = nodes[k];
          if (n.nodeType !== 3) continue;
          var m = /^(\s*🎓\s*)(.+)$/.exec(n.nodeValue || '');
          if (!m) continue;
          if (!isPlaceholderTitle(m[2])) continue;
          meta.setAttribute(RAW_ATTR, (n.nodeValue || '').trim());
          meta.setAttribute('data-cssd-guarded', 'meta');
          meta.setAttribute('title', '原始值：' + (n.nodeValue || '').trim() + '（非明确职称，未作推定）');
          n.nodeValue = m[1];
          meta.appendChild(chip('职称待核实', 'schTitle'));
          bump('schTitle');
          break;
        }
      }
      /* 相近学者卡片：small 内“单位 · 职称”，只替换尾部的占位职称 */
      if (cfg.placeholderTitle) {
        var smalls = box.querySelectorAll('small');
        for (var q = 0; q < smalls.length; q++) {
          var sm = smalls[q];
          if (sm.getAttribute('data-cssd-guarded')) continue;
          var t = (sm.textContent || '').trim();
          var pos = t.lastIndexOf(' · ');
          if (pos < 0) continue;
          var tail = t.slice(pos + 3).trim();
          if (!isPlaceholderTitle(tail)) continue;
          sm.setAttribute(RAW_ATTR, t);
          sm.setAttribute('data-cssd-guarded', 'schTitle');
          sm.setAttribute('title', '原始值：' + t + '（非明确职称，未作推定）');
          sm.textContent = t.slice(0, pos + 3);
          sm.appendChild(chip('职称待核实', 'schTitle'));
          bump('schTitle');
        }
      }
    }
  }

  function guardRefs(row) {
    var set = ids(), btns = row.querySelectorAll('button.proj-scholar-link');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.getAttribute('data-cssd-guarded')) continue;
      var sid = b.getAttribute('data-scholar-id');
      if (sid && set.has(Number(sid))) continue;
      var name = (b.textContent || '').trim() || '负责人';
      var c = chip(name + '（待核实）', 'ref', 'cssd-guard-ref');
      tip(c, sid || '(空)', '原记录学者编号 ' + (sid || '(空)') + '，学者库无对应档案' + NOTE,
          name + '，学者档案待核实');
      var dot = b.parentNode && b.parentNode.querySelector ? b.parentNode.querySelector('.proj-match-dot') : null;
      if (dot) { dot.setAttribute('data-cssd-guarded', 'dot'); dot.style.display = 'none'; }
      b.replaceWith(c);
      bump('ref');
    }
  }

  var busy = false;
  function pass() {
    if (busy) { pendingAgain = true; return; }
    busy = true;
    stats.passes++;
    var rows = document.querySelectorAll('tr.proj-row');
    for (var i = 0; i < rows.length; i++) {
      guardYear(rows[i]);
      guardDateCells(rows[i]);
      guardTitle(rows[i]);
      guardOwner(rows[i]);
      guardSources(rows[i]);
      guardRefs(rows[i]);
    }
    guardScholarTable();
    guardScholarCards();
    guardScholarModal();
    guardAvatars();
    var boxes = document.querySelectorAll('.proj-detail, .proj-modal, #projDetail, .modal, .drawer');
    for (var j = 0; j < boxes.length; j++) {
      guardDateCells(boxes[j]);
      guardSources(boxes[j]);
    }
    setTimeout(function () {
      busy = false;
      if (pendingAgain) { pendingAgain = false; schedule(); }
    }, 0);
  }

  var timer = null;
  var pendingAgain = false;
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; pass(); }, 60);
  }

  function start() {
    pass();
    var mo = new MutationObserver(function (muts) {
      if (busy) return; // 忽略防护层自身的改动，避免自触发循环
      for (var i = 0; i < muts.length; i++) {
        if (muts[i].addedNodes && muts[i].addedNodes.length) { schedule(); return; }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('click', schedule, true);
    window.addEventListener('hashchange', schedule);
  }

  function hookRender() {
    if (typeof window.renderSc === 'function' && !window.renderSc.__cssdHooked) {
      var orig = window.renderSc;
      var wrapped = function () {
        var out = orig.apply(this, arguments);
        setTimeout(schedule, 0);
        return out;
      };
      wrapped.__cssdHooked = true;
      window.renderSc = wrapped;
    }
  }
  setTimeout(hookRender, 0);
  setTimeout(hookRender, 600);
  setTimeout(hookRender, 1500);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();

  window.CSSD_GUARD = {
    version: '4.4',
    config: cfg,
    apply: pass,
    stats: function () { return JSON.parse(JSON.stringify(stats)); },
    reset: function () { stats = { year: 0, date: 0, source: 0, ref: 0, title: 0, owner: 0, schTitle: 0, dupName: 0, schTitleCell: 0, schTitleEmpty: 0, passes: 0 }; },
    isYearOk: function (v) { return YEAR_OK.test(String(v).trim()); },
    isDateBad: function (v) { return DATE_BAD.test(String(v).trim()); },
    isLocalPath: function (v) { return LOCAL_PATH.test(String(v)); }
  };
})();
