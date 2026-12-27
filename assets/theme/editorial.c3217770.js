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


  /* ─────────────────────────────────────────────────────────────
     学科版图 / 学脉：两块版块的渲染（只在主题层生效）
     · 学科版图：数字全部取自站内既有的学科分类数据（#vw-disciplines 里
       已由既有脚本渲染的细分方向人数），本补丁只做搬运与排序，不重算。
     · 学脉：5 条均为可核实史实，来源为国家体育总局及四所院校官网校史/
       历任领导页，核实日期 2026-12-27；西安体育学院条目年份按官网校正为
       1954（官网明载 1954 年 9 月开学、曾震五 1954 年任校长；1955 年是
       贺龙为该校圈选新校址的年份）。
     ───────────────────────────────────────────────────────────── */
  var LINEAGE = [
    { y: 1952, n: '吴蕴瑞', s: '上海体育学院', o: '时称华东体育学院', u: 'https://www.sus.edu.cn/info/1040/5465.htm' },
    { y: 1953, n: '钟师统', s: '北京体育学院', o: '时称中央体育学院', u: 'https://www.bsu.edu.cn/xxgk/lrld/' },
    { y: 1954, n: '车向忱', s: '沈阳体育学院', o: '时称东北体育学院', u: 'https://www.syty.edu.cn/info/1172/2692.htm' },
    { y: 1954, n: '曾震五', s: '西安体育学院', o: '时称西北体育学院', u: 'https://www.xaipe.edu.cn/xtgk1/lrld/lrxz.htm' },
    { y: 1958, n: '赵斌', s: '总局体育科研所', o: '时称北京体育科学研究所', u: 'https://ciss.cn/sqsqzw/info/2018/30114.html' }
  ];

  function readDisc() {
    // 数字取自首页既有的「研究方向总览」面板（形如「运动人体科学 645 位学者」），
    // 该面板数据由既有脚本渲染，本补丁只做搬运与排序，不重算、不改口径。
    var host = document.getElementById('vw-home');
    if (!host) return [];
    var panels = host.querySelectorAll('.sp-panel');
    var src = null;
    for (var i = 0; i < panels.length; i++) {
      if ((panels[i].innerText || '').indexOf('位学者') > -1) { src = panels[i]; break; }
    }
    if (!src) return [];
    var txt = (src.innerText || '').replace(/\s+/g, ' ');
    var re = /([\u4e00-\u9fa5A-Za-z]{2,14})\s+([\d,]{2,6})\s+位学者/g;
    var out = [], seen = {}, m;
    while ((m = re.exec(txt))) {
      var name = m[1].trim(), num = parseInt(m[2].replace(/,/g, ''), 10);
      if (!num || seen[name]) continue;
      seen[name] = 1;
      out.push({ n: name, c: num });
    }
    return out;
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function buildDisciplines() {
    if (document.getElementById('ed-disc')) return true;
    var host = document.getElementById('sportsPortal') || document.getElementById('vw-home');
    if (!host) return false;
    var items = readDisc();
    if (items.length < 6) return false;
    items.sort(function (a, b) { return b.c - a.c; });
    var top = items.slice(0, 8);
    var max = top[0].c;
    var sum = top.reduce(function (a, b) { return a + b.c; }, 0);
    var sec = el('section', 'ed-sec ed-disc');
    sec.id = 'ed-disc';
    var head = el('div', 'ed-sec-head', '<h2>学科版图</h2><a class="ed-more" href="#vw-disciplines">分类总览 →</a>');
    sec.appendChild(head);
    var grid = el('div', 'ed-disc-grid');
    top.forEach(function (it) {
      var cell = el('a', 'ed-disc-cell');
      cell.href = '#vw-disciplines';
      cell.innerHTML = '<span class="ed-disc-num">' + it.c.toLocaleString('en-US') + '</span>' +
        '<span class="ed-disc-name">' + it.n + '</span>' +
        '<span class="ed-disc-bar"><i style="width:' + Math.max(6, Math.round(it.c / max * 100)) + '%"></i></span>';
      grid.appendChild(cell);
    });
    sec.appendChild(grid);
    sec.appendChild(el('p', 'ed-note',
      '八个主要研究方向合计 ' + sum.toLocaleString('en-US') + ' 人，其余方向未列，不构成学术排名。' +
      '<a class="ed-note-link" href="#vw-disciplines">统计口径说明 →</a>'));
    // 紧接在人物志之后（设计稿段序：人物志 → 立项/学界 → 学科版图 → 学脉），
    // 复用人物志所在的 .sp-wrap 版心（1240）与既有段序。
    var anchor = document.getElementById('ed-two') || document.getElementById('wechat-section');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    else host.appendChild(sec);
    return true;
  }

  function buildLineage() {
    if (document.getElementById('ed-lineage')) return true;
    var host = document.getElementById('sportsPortal') || document.getElementById('vw-home');
    if (!host) return false;
    var sec = el('section', 'ed-sec ed-lineage');
    sec.id = 'ed-lineage';
    sec.appendChild(el('div', 'ed-sec-head ed-sec-head--dark',
      '<h2>学脉</h2><a class="ed-more" href="#vw-disciplines">学科溯源 →</a>'));
    var row = el('div', 'ed-lin-row');
    LINEAGE.forEach(function (it) {
      var cell = el('a', 'ed-lin-cell');
      cell.href = it.u;
      cell.target = '_blank';
      cell.rel = 'noopener';
      cell.title = it.s + '（' + it.o + '）官网校史来源';
      cell.innerHTML = '<span class="ed-lin-year">' + it.y + '</span>' +
        '<span class="ed-lin-dot"></span>' +
        '<span class="ed-lin-name">' + it.n + '</span>' +
        '<span class="ed-lin-school">' + it.s + '</span>' +
        '<span class="ed-lin-old">' + it.o + '</span>';
      row.appendChild(cell);
    });
    sec.appendChild(row);
    sec.appendChild(el('p', 'ed-note ed-note--dark',
      '年份为首任院长（所长）到任或任命时间。来源：上海体育大学、北京体育大学、沈阳体育学院、西安体育学院、' +
      '国家体育总局体育科学研究所官网校史／历任领导页，核实日期 2026-12-27。' +
      '其中西安体育学院条目按官网校史校正为 1954 年（1955 年系贺龙为该院圈选新校址之年）。'));
    var disc = document.getElementById('ed-disc');
    if (disc && disc.parentNode) disc.parentNode.insertBefore(sec, disc.nextSibling);
    else host.appendChild(sec);
    return true;
  }


  function arrange() {
    // 段序对齐设计稿：人物志 → 立项／学界（左右两栏）→ 学科版图 → 学脉。
    // 只搬动既有版块节点，不改其内部结构与数据脚本。
    if (!active()) return;
    var wechat = document.getElementById('wechat-section');
    var proj = document.getElementById('cssd-home-projects-showcase');
    var news = document.getElementById('homeNews');
    if (!wechat || !proj || !news) return;
    var host = wechat.parentNode;
    var two = document.getElementById('ed-two');
    if (!two) {
      two = el('div', 'ed-sec ed-two');
      two.id = 'ed-two';
      host.insertBefore(two, wechat.nextSibling);
    }
    if (proj.parentNode !== two) two.appendChild(proj);
    if (news.parentNode !== two) two.appendChild(news);
    // 设计稿里没有「快捷入口」与三张分组卡：把它们整体下沉到学脉之后，
    // 顶部只保留 首屏 → 人物志 → 立项/学界 → 学科版图 → 学脉 的设计稿段序。
    var edge = document.getElementById('ed-lineage');
    if (edge && edge.parentNode) {
      var tail = edge.nextSibling;
      ['.sp-quick', '.pv-groups'].forEach(function (sel) {
        var b = document.querySelector('#vw-home ' + sel);
        if (b && b.parentNode === host) host.insertBefore(b, edge.nextSibling);
      });
    }
  }

  function buildSections() {
    arrange();
    if (!active()) return;
    buildDisciplines();
    buildLineage();
  }

  function boot() {
    schedule();
    var host = document.getElementById('wechat-feed')
      || document.getElementById('wechat-section')
      || document.body;
    new MutationObserver(function () { schedule(); buildSections(); })
      .observe(host, { childList: true, subtree: true });
    setTimeout(schedule, 800);
    setTimeout(schedule, 2500);
    [600, 1200, 2000, 3200, 5000, 8000, 12000].forEach(function (t) { setTimeout(buildSections, t); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
