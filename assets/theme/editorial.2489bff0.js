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

  function makeDisc() {
    var items = readDisc();
    if (items.length < 6) return null;
    items.sort(function (a, b) { return b.c - a.c; });
    var top = items.slice(0, 8);
    var max = top[0].c;
    var sum = top.reduce(function (a, b) { return a + b.c; }, 0);
    var sec = el('section', 'ed-sec ed-disc');
    sec.id = 'ed-disc';
    sec.appendChild(el('div', 'ed-sec-head', '<h2>学科版图</h2><a class="ed-more" href="#vw-disciplines">分类总览 →</a>'));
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
    return sec;
  }

  function makeLineage() {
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
    return sec;
  }

  /* 段序对齐设计稿：首屏 → 人物志 → 立项／学界（两栏）→ 学科版图 → 学脉 → 其余。
   * 只搬动既有版块节点并插入两块只读展板，不改任何数据/路由/筛选/弹层逻辑。
   * 全部步骤容错：任何一步 DOM 不在预期位置都不抛错，下次调用会自愈。 */
  function arrange() {
    if (!active()) return;
    var wechat = document.getElementById('wechat-section');
    if (!wechat || !wechat.parentNode) return;
    var host = wechat.parentNode;

    var proj = document.getElementById('cssd-home-projects-showcase');
    var news = document.getElementById('homeNews');
    var two = document.getElementById('ed-two');
    if (proj && news) {
      if (!two) { two = el('div', 'ed-sec ed-two'); two.id = 'ed-two'; }
      if (two.parentNode !== host) host.insertBefore(two, wechat.nextSibling);
      else if (two !== wechat.nextElementSibling) host.insertBefore(two, wechat.nextSibling);
      if (proj.parentNode !== two) two.appendChild(proj);
      if (news.parentNode !== two) two.appendChild(news);
    }

    var disc = document.getElementById('ed-disc') || makeDisc();
    if (disc) {
      var afterTwo = (two && two.parentNode === host) ? two : wechat;
      if (disc.parentNode !== host) host.insertBefore(disc, afterTwo.nextSibling);
      else if (disc !== afterTwo.nextElementSibling) host.insertBefore(disc, afterTwo.nextSibling);
    }

    var lin = document.getElementById('ed-lineage') || makeLineage();
    if (lin && disc) {
      if (disc.parentNode === host) {
        if (lin.parentNode !== host) host.insertBefore(lin, disc.nextSibling);
        else if (lin !== disc.nextElementSibling) host.insertBefore(lin, disc.nextSibling);
      }
    }

    // 「快捷入口」与三张分组卡下沉到学脉之后（设计稿里顶部没有这两块）
    var tail = lin && lin.parentNode === host ? lin : disc;
    if (tail && tail.parentNode === host) {
      var ref = tail.nextSibling;
      var quick = document.querySelector('#vw-home .sp-quick');
      var groups = document.querySelector('#vw-home .pv-groups');
      var order = [groups, quick]; // 连续 insertBefore 会倒序，这里反着放
      order.forEach(function (b) {
        if (b && b.parentNode === host) host.insertBefore(b, ref);
      });
    }
  }

  function buildSections() {
    if (!active()) return;
    try { arrange(); } catch (e) { /* 结构未就绪时静默跳过，下次重试 */ }
  }

  /* ─────────────────────────────────────────────────────────────
     栏目视图归一化（2026-12-28）：全部 #vw-* 视图共用一套编辑风 token
     · 形态：去圆角 / 去投影由 editorial.<hash>.css 的 .vw * 规则兜底；
       这里清理写在行内样式上的 borderRadius / boxShadow / 渐变。
     · 字号：正文最小 13px（注释下限），不再出现 11–12px 密集小字。
     · 颜色：旧青绿 / 蓝 / 红 / 紫 等彩色统一并入 藏青 #0A1B31 + 古金
       #B8975A（白底）；深色首屏区（含 hero）与中性灰不动。
     · 只改呈现，不碰数据、路由、筛选与弹层逻辑；幂等，可重复执行。
     ───────────────────────────────────────────────────────────── */
  var V_SKIP = { 'vw-home': 1, 'vw-courses': 1 };  /* vw-home：旧门户首页头条卡为纯渐变底白字，归一化会误判浅底；vw-courses：动态插入的精品课程视图，由 editorial.css 第 31 节整页手工定色（JS 只去 emoji） */
  var V_NAVY = '#0A1B31', V_GOLD = '#B8975A', V_GOLD_INK = '#8A6B34', V_PAPER2 = '#F5F7FA', V_RULE = '#E3E6EA', V_MUTED = '#5B6673', V_BODY = '#12202E';
  var vScheduled = false, vLastView = '', vScanning = false;

  function parseRGB(s) {
    if (!s) return null;
    var m = /^rgba?\(([^)]+)\)$/.exec(s);
    if (!m) return null;
    var p = m[1].split(/[,\/\s]+/).filter(function (x) { return x !== ''; }).map(parseFloat);
    if (p.length < 3 || isNaN(p[0])) return null;
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }

  function rgbLum(c) { return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255; }

  function rgbTone(c) {
    if (!c || c.a < 0.03) return null;
    var r = c.r / 255, g = c.g / 255, b = c.b / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d > 0) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (mx === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;
    }
    if (s < 0.12) return null;                 // 中性灰不动
    if (h >= 18 && h <= 62) return 'gold';     // 金 / 琥珀 / 橙 / 棕
    if (h >= 185 && h <= 258) return l < 0.34 ? 'navy' : 'pale';
    return 'chroma';                            // 红 / 绿 / 青 / 紫……
  }

  function hasDirectText(el) {
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && n.textContent && n.textContent.trim().length > 0) return true;
    }
    return false;
  }

  /* 深色区判定：自元素向上找第一个不透明背景；遇到 hero / 深色版面直接判真 */
  function onDark(el) {
    var n = el;
    while (n && n.nodeType === 1) {
      var cn = typeof n.className === 'string' ? n.className : '';
      if (/(^|\s)(ph|ph2|gm-page|gm-hero|sp-cta|.*[Hh]ero)(\s|$)/.test(cn)) return true;
      var bg = parseRGB(getComputedStyle(n).backgroundColor);
      if (bg && bg.a > 0.6) return rgbLum(bg) < 0.42;
      n = n.parentElement;
    }
    return false;
  }

  function normEl(el) {
    // 小圆点状态指示（匹配到学者档案）：保留圆点形态，颜色交给主题层 CSS（古金），不走通用归一
    if (el.classList && el.classList.contains('proj-match-dot')) return;
    // 等级/资质小徽标（评估等级、博士点·双授权、学科标签）：底色与文字交给主题层 CSS（纸白底 + 金墨字 + 发丝线），不参与通用颜色归一
    if (el.classList && (el.classList.contains('sc-rank-badge') || el.classList.contains('l3-badge'))) return;
    var cs = getComputedStyle(el);
    if (!cs || cs.display === 'none') return;
    var st = el.style;
    // 行内形态清理 + 以计算值为准再兜底（旧样式表里 html.cssd-light #vw-* 的 !important 带 ID，会压过主题层 CSS）
    var radFixed = st.getPropertyValue('border-radius') === '0px' && st.getPropertyPriority('border-radius') === 'important';
    var shFixed = st.getPropertyValue('box-shadow') === 'none' && st.getPropertyPriority('box-shadow') === 'important';
    if (st.borderRadius && !radFixed) st.removeProperty('border-radius');
    if (st.boxShadow && !shFixed) st.removeProperty('box-shadow');
    if (st.backgroundImage && st.backgroundImage.indexOf('gradient') > -1) st.removeProperty('background-image');
    if (!radFixed && parseFloat(cs.borderTopLeftRadius) > 0.5) st.setProperty('border-radius', '0', 'important');
    if (!shFixed && cs.boxShadow && cs.boxShadow !== 'none') st.setProperty('box-shadow', 'none', 'important');

    // 字号下限 13px（只给承载文字的元素加）
    var isField = /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
    if ((isField || hasDirectText(el)) && cs.fontSize) {
      var fs = parseFloat(cs.fontSize);
      if (fs > 0 && fs < 12.5) st.setProperty('font-size', '13px', 'important');
    }

    if (el.tagName === 'svg' || el.closest('svg')) return;
    if (onDark(el)) {
      // 深色首屏 / 深色版面：保留浅色文字，只把残留的彩字（靛蓝/荧光绿/红…）收进浅金
      var cd = parseRGB(cs.color), td = rgbTone(cd);
      var dcol = null;
      if (td === 'chroma') dcol = '#D9BD84';
      else if (td === 'navy') dcol = '#FFFFFF';
      if (dcol) { st.setProperty('color', dcol, 'important'); st.setProperty('-webkit-text-fill-color', dcol, 'important'); }
      else {
        // 深色底上的浅色文字：旧样式表可能另写了 -webkit-text-fill-color（如 .jnl-tab.on / th），与 color 不一致时以 color 为准，避免白字被刷成深色看不见
        var tf0 = cs.getPropertyValue('-webkit-text-fill-color');
        var tfc = parseRGB(tf0);
        if (tfc && cd && Math.abs(rgbLum(tfc) - rgbLum(cd)) > 0.2 && cd.r + cd.g + cd.b > 300) {
          st.setProperty('-webkit-text-fill-color', cs.color, 'important');
        }
      }
      return;
    }
    // 浅色区：旧渐变底（米色渐变、蓝渐变、按钮渐变）统一去成纯色
    if (cs.backgroundImage && cs.backgroundImage.indexOf('gradient') > -1) st.setProperty('background-image', 'none', 'important');

    // 文字色（浅色区里若还留着近白色文字，说明是旧深色版面残留，一并压回墨色）
    var col = parseRGB(cs.color);
    var t = rgbTone(col);
    var vColor = null;
    if (t === 'gold') vColor = V_GOLD_INK;
    else if (t === 'navy' || t === 'chroma') vColor = V_NAVY;
    else if (t === 'pale') vColor = V_MUTED;
    else if (col && col.a > 0.5 && rgbLum(col) > 0.72) vColor = V_BODY;
    if (vColor) {
      st.setProperty('color', vColor, 'important');
      st.setProperty('-webkit-text-fill-color', vColor, 'important');
    }

    // 背景色
    var bg = parseRGB(cs.backgroundColor);
    var tb = rgbTone(bg);
    if (tb === 'gold') {
      // 淡金底视作纸白提示带；浓金底保留古金
      st.setProperty('background-color', bg.a < 0.9 ? 'rgba(184,151,90,.10)' : V_GOLD, 'important');
    } else if (tb === 'pale' || tb === 'chroma') {
      var eff = bg.a >= 0.999 ? rgbLum(bg) : rgbLum(bg) * bg.a + (1 - bg.a); // 半透明底按白底合成
      st.setProperty('background-color', eff > 0.62 ? V_PAPER2 : V_NAVY, 'important');
    }

    // 边框色：粗竖线（>=2px）走古金，其余发丝线
    ['Top', 'Right', 'Bottom', 'Left'].forEach(function (side) {
      var w = parseFloat(cs['border' + side + 'Width']) || 0;
      if (w <= 0) return;
      var bc = parseRGB(cs['border' + side + 'Color']);
      var tbd = rgbTone(bc);
      if (!tbd) return;
      if (w >= 2) st.setProperty('border-' + side + '-color', V_GOLD, 'important');
      else st.setProperty('border-' + side + '-color', V_RULE, 'important');
    });
  }

  /* 顶尖人才视图（#vw-hats）直链进入时，renderHats 在学者分片尚未合并前就跑了，
   记下的 dataset.init 让后续不再重算 → 整页 0 人空白。等分片落定（cssd:chunks-settled）
   后重跑一次既有 renderHats（不新增数据口径）。 */
  var vBootAt = Date.now(), vHatsSig = '';
  function hatsSig() {
    var S = window.S;
    if (!S || !S.length) return '';
    var n = 0, h = 0;
    for (var i = 0; i < S.length; i++) {
      var s = S[i];
      if (s.hats && s.hats.length) n++;
      if (s.hon && s.hon.length) h++;
    }
    return S.length + '/' + n + '/' + h;
  }
  function fixHats(v, force) {
    if (v.id !== 'vw-hats') return;
    var g = document.getElementById('hatg');
    if (!g) return;
    if (g.children.length && !force) return;
    if (typeof window.S === 'undefined' || !window.S || !window.S.length) return;
    if (!force && Date.now() - vBootAt < 15000) return;
    if (typeof window.renderHats !== 'function') return;
    var k = document.getElementById('hatKpiRow'), l = document.getElementById('hatL1Tabs');
    if (k) { k.innerHTML = ''; try { delete k.dataset.init; } catch (e) {} }
    if (l) { l.innerHTML = ''; try { delete l.dataset.init; } catch (e) {} }
    try { window.renderHats(); } catch (e) {}
  }

  /* 编辑部风格不收装饰性 emoji（首页无 emoji）：栏目视图内文字节点去掉彩绘表情，保留 → ▾ ★ 等排版符号 */
  var EMO_RE = /[\u{1F000}-\u{1FAFF}\u{2B50}\u{2705}\u{26A1}\u{274C}\u{FE0F}\u{200D}]/gu;
  function stripEmoji(root) {
    if (!window.NodeFilter) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false), n, dirty = [];
    while ((n = w.nextNode())) {
      var t = n.nodeValue;
      if (!t || t.length > 300) continue;
      EMO_RE.lastIndex = 0;
      if (EMO_RE.test(t)) dirty.push(n);
    }
    for (var i = 0; i < dirty.length; i++) {
      var node = dirty[i], p = node.parentNode;
      if (!p || (p.closest && p.closest('script,style,textarea,code'))) continue;
      var v = node.nodeValue.replace(EMO_RE, '').replace(/^[\s\u00a0]+|[\s\u00a0]+$/g, '');
      if (v) node.nodeValue = v; else if (node.nodeValue.trim()) node.nodeValue = '';
    }
  }

  function normalizeView() {
    if (!active()) return;
    var v = document.querySelector('.vw.on');
    if (!v) return;
    if (V_SKIP[v.id]) {
      if (v.id === 'vw-courses') { if (vScanning) return; vScanning = true; try { stripEmoji(v); } finally { vScanning = false; } }
      return;
    }
    if (v.id === 'vw-hats') { fixHats(v); v = document.querySelector('.vw.on'); }
    if (vScanning) return;
    vScanning = true;
    try {
      var els = v.getElementsByTagName('*');
      for (var i = 0; i < els.length; i++) {
        try { normEl(els[i]); } catch (e) {}
      }
      stripEmoji(v);
    } finally { vScanning = false; }
  }

  function scheduleNorm() {
    if (vScheduled) return;
    vScheduled = true;
    setTimeout(function () {
      vScheduled = false;
      try { normalizeView(); } catch (e) {}
    }, 60);
  }

  function watchViews() {
    if (!active()) return;
    var cur = document.querySelector('.vw.on');
    if (cur && cur.id !== vLastView) { vLastView = cur.id; scheduleNorm(); }
    if (cur && cur.id === 'vw-hats') {
      // 学者分片是异步合并的：人才计划的统计数字随分片落定而变，签名变了就按既有 renderHats 重算
      var sig = hatsSig();
      if (sig && sig !== vHatsSig) { vHatsSig = sig; fixHats(cur, true); scheduleNorm(); }
    }
  }

  /* 深层链接兜底：?q= / ?scholar= 原本由 enhanced-scholars.js 在 DOMContentLoaded 后 600ms 调 triggerSearch，
     但学者页的 #sp-scholars-q 输入框是异步渲染的，偶发晚于该定时器 → 深链搜索落空（并行会话前已存在此竞态）。
     这里在输入框出现后再补一次，逻辑与 triggerSearch 完全一致（写隐藏输入框 → input 事件 → 过滤重绘），幂等、限时 12s。 */
  var _dlTries = 0, _dlDone = false;
  function deepLinkFallback() {
    try {
      if (_dlDone || _dlTries > 14) return;
      _dlTries++;
      var sp = location.search || '';
      if (!/[?&](q|scholar)=/.test(sp)) { _dlDone = true; return; }
      var h = location.hash || '';
      if (h && h.indexOf('scholars') < 0) return;
      var usp = new URLSearchParams(sp);
      var kw = usp.get('scholar') || usp.get('q');
      if (!kw) { _dlDone = true; return; }
      var el = document.getElementById('sp-scholars-q');
      if (!el) return;
      if (el.value === kw) { _dlDone = true; return; }
      el.value = kw;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      if (typeof window.spFilterScholarsLive === 'function') window.spFilterScholarsLive();
      else if (typeof window.renderSc === 'function') window.renderSc();
      _dlDone = true;
    } catch (e) {}
  }

  function initViews() {
    try {
      window.addEventListener('cssd:chunks-settled', function () {
        scheduleNorm();
        deepLinkFallback();
      });
    } catch (e) {}
    [500, 1100, 1800, 2600, 3600, 4800, 6500, 8500].forEach(function (t) { setTimeout(deepLinkFallback, t); });
    [400, 1500, 3000, 6000, 10000].forEach(function (t) { setTimeout(watchViews, t); });
    setInterval(watchViews, 600);
    if (window.MutationObserver) {
      try {
        new MutationObserver(function () { scheduleNorm(); })
          .observe(document.body, { childList: true, subtree: true });
      } catch (e) {}
    }
    window.addEventListener('hashchange', function () { setTimeout(watchViews, 80); });
  }

  function boot() {
    schedule();
    initViews();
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
