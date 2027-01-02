/* 由 scripts/build-site-theme.py 生成（模板 scripts/site-header.template.js），请勿手改。
   子页面顶部栏：内容取自首页，用 Shadow DOM 与各页面样式互相隔离。 */
(function(){
  var isDb=/\/db(\.html)?$/.test(location.pathname);
  var SCRIPT=document.currentScript;
  var SITE_ROOT=SCRIPT&&SCRIPT.src?new URL('../../',SCRIPT.src).href:'/';
  var host=document.createElement('div');host.id='site-header';host.className=isDb?'on-db wait':'wait';
  var root=host.attachShadow({mode:'open'});
  root.innerHTML=('<link id="hcss" rel="stylesheet" href="__ROOT__assets/css/home-editorial.css?v=84628457">'+
    '<style>:host{--navy:#0a1b31;--ink:#10213f;--mute:#646d7e;--line:#dde1e8;--link:#3d5a80;--gold:#b8975a;--gold-l:#d9bd84;--bg2:#f5f7fa;--serif:"HeaderSerif","Noto Serif SC","Source Han Serif SC","Songti SC",STSong,SimSun,serif;font:16px/1.6 var(--serif);color:var(--ink);text-align:left;letter-spacing:normal}'+
    '.top{position:static;margin:0;background:var(--navy)}:host(.wait) .top{height:76px;overflow:hidden}:host(.wait) .nav{visibility:hidden}:host(.wait.on-db) .top{height:68px}.nav{border-bottom:0}.nav ul a[aria-current]{color:#fff;border-color:var(--gold-l)}'+
    '.tool{background:none;border:1px solid rgba(217,189,132,.5);color:var(--gold-l);font:13px var(--serif);padding:4px 12px;cursor:pointer;white-space:nowrap;margin:0}'+
    ':host(.on-db) .nav{height:68px}'+
    '@media (max-width:1200px){:host(.on-db) .nav{flex-wrap:nowrap;height:68px;padding:0}:host(.on-db) .nav > ul{order:0;width:auto;margin-left:auto;margin-right:0;justify-content:flex-end}:host(.on-db) .nav > ul > li:not(.all-li){display:none}:host(.on-db) .claim{margin-left:0}}'+
    '@media (max-width:960px) and (min-width:701px){:host(.on-db) .brand img{width:58px;height:58px;padding:6px;border-radius:0}:host(.on-db) .brand b{font-size:24px}}'+
    '@media (max-width:700px){:host(.on-db) .top{margin:0}:host(.on-db) .nav{height:60px;flex-wrap:nowrap;padding:0}:host(.on-db) .nav > ul{order:0;width:auto;margin-left:auto;margin-right:0;justify-content:flex-end}:host(.on-db) .claim,:host(.on-db) .tool.en{display:none}.top{margin:0}}'+
    '@media (max-width:420px){:host(.on-db) .brand b{font-size:17px}}</style>'+"<header class=\"top\" id=\"top\">\n  <div class=\"wrap\">\n    <nav class=\"nav\" aria-label=\"主导航\">\n      <a class=\"brand\" href=\"__ROOT__\"><img src=\"__ROOT__assets/logo/emblem-192.png\" alt=\"\" width=\"52\" height=\"52\" decoding=\"async\"><span><b>体育学人</b><small>SPORTS SCHOLARS</small></span></a>\n      <ul>\n        <li><a href=\"__ROOT__\">首页</a></li>\n        <li><a href=\"__ROOT__db.html#scholars\">学者</a></li>\n        <li><a href=\"__ROOT__db.html#institutions\">院校</a></li>\n        <li><a href=\"__ROOT__db.html#journals\">期刊</a></li>\n        <li><a href=\"__ROOT__db.html#projects\">立项</a></li>\n        <li><a href=\"__ROOT__db.html#academicnews\">动态</a></li>\n        <li><a href=\"__ROOT__thinktanks.html?v=20261231\">智库</a></li>\n        <li class=\"all-li\">\n          <details class=\"all\" id=\"all\">\n            <summary><i aria-hidden=\"true\"></i>全部栏目</summary>\n            <div class=\"panel\"><div class=\"wrap\"><div><h3>常用</h3><a href=\"__ROOT__db.html#groupmap\">组谱</a><a href=\"__ROOT__papers.html\">论文库</a><a href=\"__ROOT__db.html#confcal\">会议日历</a><a href=\"__ROOT__thinktanks.html?v=20261231\">智库</a><a href=\"__ROOT__nssf2026.html\">2026 立项</a><a href=\"__ROOT__db.html#claim\">认领 · 纠错</a></div><div><h3>学者目录</h3><a href=\"__ROOT__db.html?menu=scholar&amp;item=%E5%85%A8%E9%83%A8%E5%AD%A6%E8%80%85\">全部学者</a><a href=\"__ROOT__db.html?menu=scholar&amp;item=%E5%88%97%E8%A1%A8%E8%A7%86%E5%9B%BE\">列表视图</a><a href=\"__ROOT__db.html?menu=scholar&amp;item=%E9%9D%92%E5%B9%B4%E5%AD%A6%E8%80%85\">青年学者</a><a href=\"__ROOT__db.html?menu=scholar&amp;item=%E5%A5%B3%E6%80%A7%E5%AD%A6%E8%80%85\">女性学者</a><a href=\"__ROOT__db.html?menu=scholar&amp;item=%E9%99%A2%E9%95%BF/%E7%B3%BB%E4%B8%BB%E4%BB%BB\">院长/系主任</a><a href=\"__ROOT__db.html?menu=scholar&amp;item=%E9%A1%B6%E5%B0%96%E4%BA%BA%E6%89%8D\">顶尖人才</a><a href=\"__ROOT__db.html?menu=scholar&amp;item=%E6%B5%B7%E5%A4%96%E5%8D%8E%E4%BA%BA%E5%AD%A6%E8%80%85\">海外华人学者</a><a href=\"__ROOT__db.html?menu=scholar&amp;item=%E6%B8%AF%E6%BE%B3%E5%8F%B0%E5%B8%88%E8%B5%84%E5%90%8D%E5%BD%95\">港澳台师资名录</a><a href=\"__ROOT__db.html?menu=scholar&amp;item=%E5%AD%A6%E8%80%85%E5%88%86%E7%B1%BB%E6%80%BB%E8%A7%88\">学者分类总览</a></div><div><h3>学科专栏</h3><a href=\"__ROOT__db.html?menu=disc&amp;item=%E4%BD%93%E8%82%B2%E6%95%99%E8%82%B2%E8%AE%AD%E7%BB%83%E5%AD%A6\">体育教育训练学</a><a href=\"__ROOT__db.html?menu=disc&amp;item=%E4%BD%93%E8%82%B2%E4%BA%BA%E6%96%87%E7%A4%BE%E4%BC%9A%E5%AD%A6\">体育人文社会学</a><a href=\"__ROOT__db.html?menu=disc&amp;item=%E8%BF%90%E5%8A%A8%E4%BA%BA%E4%BD%93%E7%A7%91%E5%AD%A6\">运动人体科学</a><a href=\"__ROOT__db.html?menu=disc&amp;item=%E6%B0%91%E6%97%8F%E4%BC%A0%E7%BB%9F%E4%BD%93%E8%82%B2%E5%AD%A6\">民族传统体育学</a><a href=\"__ROOT__db.html?menu=disc&amp;item=%E7%A0%94%E7%A9%B6%E7%94%9F%E5%AD%A6%E7%A7%91%E5%88%86%E7%B1%BB%E6%80%BB%E8%A7%88\">研究生学科分类总览</a><a href=\"__ROOT__db.html?menu=disc&amp;item=%E6%9C%AC%E7%A7%91%E4%B8%93%E4%B8%9A%E7%9B%AE%E5%BD%95\">本科专业目录</a><a href=\"__ROOT__db.html?menu=disc&amp;item=%E4%BA%A4%E5%8F%89%E4%B8%93%E9%A2%98\">交叉专题</a></div><div><h3>院校机构</h3><a href=\"__ROOT__db.html?menu=inst&amp;item=%E6%9C%BA%E6%9E%84%E6%80%BB%E8%A7%88\">机构总览</a><a href=\"__ROOT__db.html?menu=inst&amp;item=%E4%BD%93%E8%82%B2%E4%B8%93%E4%B8%9A%E9%99%A2%E6%A0%A1\">体育专业院校</a><a href=\"__ROOT__db.html?menu=inst&amp;item=%E5%B8%88%E8%8C%83%E7%B1%BB%E9%99%A2%E6%A0%A1\">师范类院校</a><a href=\"__ROOT__db.html?menu=inst&amp;item=%E7%BB%BC%E5%90%88%E7%B1%BB%E9%AB%98%E6%A0%A1\">综合类高校</a><a href=\"__ROOT__db.html?menu=inst&amp;item=%E5%8C%BB%E5%AD%A6%E5%BA%B7%E5%A4%8D%E6%9C%BA%E6%9E%84\">医学康复机构</a><a href=\"__ROOT__db.html?menu=inst&amp;item=%E7%A7%91%E7%A0%94%E4%B8%8E%E6%B2%BB%E7%90%86%E6%9C%BA%E6%9E%84\">科研与治理机构</a><a href=\"__ROOT__db.html?menu=inst&amp;item=%E4%B8%8A%E6%B5%B7%E4%BD%93%E8%82%B2%E5%A4%A7%E5%AD%A6%E6%95%99%E5%B8%88%E5%BA%93\">上海体育大学教师库</a><a href=\"__ROOT__db.html?menu=inst&amp;item=%E4%BD%93%E8%82%B2%E9%99%A2%E6%A0%A1%E5%B8%88%E8%B5%84%E6%A6%82%E8%A7%88\">体育院校师资概览</a><a href=\"__ROOT__db.html?menu=inst&amp;item=%E5%8D%9A%E5%A3%AB%E7%82%B9%E9%99%A2%E6%A0%A1%E5%8D%A1%E7%89%87\">博士点院校卡片</a></div><div><h3>人才项目</h3><a href=\"__ROOT__db.html?menu=hat&amp;item=%E4%BA%BA%E6%89%8D%E8%AE%A1%E5%88%92%E6%80%BB%E8%A7%88\">人才计划总览</a><a href=\"__ROOT__db.html?menu=hat&amp;item=%E9%95%BF%E6%B1%9F%E5%AD%A6%E8%80%85%E4%B8%93%E6%A0%8F\">长江学者专栏</a><a href=\"__ROOT__db.html?menu=hat&amp;item=%E9%9D%92%E5%B9%B4%E5%AD%A6%E8%80%85%E4%B8%93%E6%A0%8F\">青年学者专栏</a></div><div><h3>学位点</h3><a href=\"__ROOT__db.html?menu=deg&amp;item=%E7%A1%95%E5%8D%9A%E5%AD%A6%E4%BD%8D%E7%82%B9%E4%B8%93%E6%A0%8F\">硕博学位点专栏</a><a href=\"__ROOT__db.html?menu=deg&amp;item=%E5%8D%9A%E5%A3%AB%E7%82%B9%E9%99%A2%E6%A0%A1%E5%8D%A1%E7%89%87\">博士点院校卡片</a><a href=\"__ROOT__db.html?menu=deg&amp;item=%E4%BD%93%E8%82%B2%E9%99%A2%E6%A0%A1%E5%B8%88%E8%B5%84%E6%A6%82%E8%A7%88\">体育院校师资概览</a></div><div><h3>资源</h3><a href=\"__ROOT__db.html?menu=journal&amp;item=%E5%9B%BD%E5%86%85%E4%BD%93%E8%82%B2%E5%AD%A6%E6%9C%9F%E5%88%8A\">国内体育学期刊</a><a href=\"__ROOT__db.html?menu=journal&amp;item=%E5%9B%BD%E9%99%85SSCI/SCI%E6%9C%9F%E5%88%8A\">国际SSCI/SCI期刊</a><a href=\"__ROOT__db.html?menu=journal&amp;item=CNKI%E6%9C%80%E6%96%B0%E8%AE%BA%E6%96%87\">CNKI最新论文</a><a href=\"__ROOT__db.html?menu=journal&amp;item=%E6%9C%80%E6%96%B0%E5%AD%A6%E6%9C%AF%E5%8A%A8%E6%80%81\">最新学术动态</a><a href=\"__ROOT__db.html?menu=journal&amp;item=%E5%AD%A6%E6%9C%AFAI%E5%B7%A5%E5%85%B7\">学术AI工具</a><a href=\"__ROOT__db.html?menu=journal&amp;item=%E5%85%A8%E5%9B%BD%E7%B2%BE%E5%93%81%E8%AF%BE%E7%A8%8B\">全国精品课程</a><a href=\"__ROOT__db.html?menu=journal&amp;item=%E6%9C%9F%E5%88%8A%E5%AD%A6%E6%9C%AF%E6%9D%BF%E5%9D%97%E6%80%BB%E8%A7%88\">期刊学术板块总览</a></div><div><h3>动态</h3><a href=\"__ROOT__db.html?menu=academicnews&amp;item=%E6%9C%80%E6%96%B0%E5%AD%A6%E6%9C%AF%E5%8A%A8%E6%80%81\">最新学术动态</a><a href=\"__ROOT__db.html?menu=academicnews&amp;item=%E6%9C%9F%E5%88%8A%E4%B8%8E%E6%9C%80%E6%96%B0%E8%AE%BA%E6%96%87\">期刊与最新论文</a><a href=\"__ROOT__db.html?menu=academicnews&amp;item=%E7%A7%91%E7%A0%94%E9%A1%B9%E7%9B%AE%E9%80%9A%E9%81%93\">科研项目通道</a><a href=\"__ROOT__db.html?menu=academicnews&amp;item=%E5%85%B3%E8%81%94%E5%AD%A6%E8%80%85%E6%A1%A3%E6%A1%88\">关联学者档案</a><a href=\"__ROOT__db.html?menu=academicnews&amp;item=%E8%BF%9B%E5%85%A5%E5%AD%A6%E6%9C%AF%E5%8A%A8%E6%80%81%E9%A6%96%E9%A1%B5\">进入学术动态首页</a></div><div><h3>项目</h3><a href=\"__ROOT__db.html?menu=projects&amp;item=%E5%9B%BD%E7%A4%BE%E7%A7%91%E4%BD%93%E8%82%B2%E5%AD%A6%E9%A1%B9%E7%9B%AE\">国社科体育学项目</a><a href=\"__ROOT__db.html?menu=projects&amp;item=%E9%87%8D%E7%82%B9%E4%B8%8E%E9%9D%92%E5%B9%B4%E9%A1%B9%E7%9B%AE\">重点与青年项目</a><a href=\"__ROOT__db.html?menu=projects&amp;item=%E9%A1%B9%E7%9B%AE%E8%B4%9F%E8%B4%A3%E4%BA%BA%E5%85%A5%E5%BA%93\">项目负责人入库</a><a href=\"__ROOT__db.html?menu=projects&amp;item=%E6%89%BF%E6%8B%85%E5%8D%95%E4%BD%8D%E4%B8%8E%E9%99%A2%E6%A0%A1\">承担单位与院校</a><a href=\"__ROOT__db.html?menu=projects&amp;item=%E8%BF%9B%E5%85%A5%E7%A7%91%E7%A0%94%E9%A1%B9%E7%9B%AE%E6%9F%A5%E8%AF%A2\">进入科研项目查询</a></div><div><h3>奠基人</h3><a href=\"__ROOT__db.html?menu=founders&amp;item=%E5%85%88%E9%A9%B1%E5%BC%80%E5%88%9B%E6%9C%9F\">先驱开创期</a><a href=\"__ROOT__db.html?menu=founders&amp;item=%E5%BB%BA%E5%9B%BD%E5%A5%A0%E5%9F%BA%E6%9C%9F\">建国奠基期</a><a href=\"__ROOT__db.html?menu=founders&amp;item=%E5%AD%A6%E7%A7%91%E5%BB%BA%E8%AE%BE%E6%9C%9F\">学科建设期</a><a href=\"__ROOT__db.html?menu=founders&amp;item=%E4%BD%93%E8%82%B2%E9%99%A2%E6%A0%A1%E6%A0%A1%E5%8F%B2\">体育院校校史</a><a href=\"__ROOT__db.html?menu=founders&amp;item=%E4%BD%93%E8%82%B2%E5%AD%A6%E5%A5%A0%E5%9F%BA%E4%BA%BA%E5%85%A8%E8%A7%88\">体育学奠基人全览</a></div></div></div>\n          </details>\n        </li>\n      </ul>\n      <a class=\"claim\" href=\"__ROOT__db.html#claim\">认领 · 纠错</a>\n    </nav>\n  </div>\n</header>").replace(/__ROOT__/g,SITE_ROOT);
  var hcss=root.getElementById('hcss');hcss.onload=hcss.onerror=function(){host.classList.remove('wait');};
  document.body.insertBefore(host,document.body.firstChild);
  var all=root.getElementById('all'),path=decodeURIComponent(location.pathname);
  function mark(){
    var cur=path.indexOf('/scholar/')>-1?'db.html#scholars':path.indexOf('/institution/')>-1?'db.html#institutions':
      path.indexOf('thinktanks')>-1?'thinktanks.html?v=20261231':path.indexOf('nssf2026')>-1||path.indexOf('nse2026')>-1?'db.html#projects':
      isDb?'db.html'+(location.hash||''):'';
    Array.prototype.forEach.call(root.querySelectorAll('.nav > ul > li > a'),function(a){
      if(a.getAttribute('href')===SITE_ROOT+cur)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  }
  mark();window.addEventListener('hashchange',mark);
  if(isDb){
    var nav=root.querySelector('.nav'),claim=root.querySelector('.claim');
    var tool=function(cls,label,fn){var b=document.createElement('button');b.type='button';b.className='tool '+cls;b.textContent=label;b.onclick=fn;nav.insertBefore(b,claim);};
    tool('search','搜索',function(){if(window.openGlobalSearch)window.openGlobalSearch();});
    tool('en','EN',function(){var b=document.querySelector('header.sp-header .sp-en');if(b)b.click();});
    claim.style.marginLeft='0';
    window.addEventListener('load',function(){if(document.documentElement.classList.contains('cssd-dark')&&window.cssdToggleTheme)window.cssdToggleTheme();});
    window.addEventListener('popstate',mark);
    ['pushState','replaceState'].forEach(function(k){var orig=history[k];if(typeof orig==='function'){history[k]=function(){var r=orig.apply(this,arguments);mark();return r;};}});
  }
  root.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a');
    if(!all.contains(e.target))all.open=false;
    if(!a)return;
    if(a.closest('.panel'))all.open=false;
    if(!isDb||e.ctrlKey||e.metaKey||e.shiftKey)return;
    var u=new URL(a.href),m=u.searchParams.get('menu'),item=u.searchParams.get('item'),view=u.hash.slice(1);
    if(!/\/db\.html$/.test(u.pathname))return;
    if(u.hash==='#claim'&&window.openClaimModal){e.preventDefault();window.openClaimModal(null);return;}
    if(m&&item){
      var btn=Array.prototype.find.call(document.querySelectorAll('#ndd-'+m.replace(/\W/g,'')+' .ndd-p button'),function(b){return (b.querySelector('b')||b).textContent.indexOf(item)>-1;});
      if(btn){e.preventDefault();window.scrollTo(0,0);btn.click();}
    }else if(view&&!u.search&&window.spNavigate){e.preventDefault();window.scrollTo(0,0);window.spNavigate(view);}
  });
  document.addEventListener('click',function(e){if(all.open&&e.composedPath().indexOf(host)<0)all.open=false;});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&all.open){all.open=false;all.querySelector('summary').focus();}});
})();

/* 配色与首页统一：就地把页面样式里的青绿色系换成深蓝，大圆角改直角（保留原层叠顺序；圆形与胶囊不动） */
(function () {
  var COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])|rgba?\([\d.,%\s\/]+\)/gi;
  var done = new WeakSet();
  function navy(c) {
    var v, a = null;
    if (c[0] === '#') {
      var h = c.slice(1);
      if (h.length < 6) h = h.replace(/./g, '$&$&');
      v = [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); });
      if (h.length === 8) a = +(parseInt(h.substr(6), 16) / 255).toFixed(3);
    } else {
      var p = c.match(/[\d.]+%?/g);
      if (!p || p.length < 3) return c;
      v = p.slice(0, 3).map(Number); a = p[3] || null;
    }
    var r = v[0] / 255, g = v[1] / 255, b = v[2] / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
    if (!d || max !== g) return c;
    var hue = 60 * ((b - r) / d + 2), s = d / (1 - Math.abs(2 * l - 1));
    if (hue < 145 || hue > 190 || s < 0.15) return c;
    var C = (1 - Math.abs(2 * l - 1)) * Math.min(s * 0.65, 0.55), m = l - C / 2;
    var rgb = [m, m + C * 0.4, m + C].map(function (x) { return Math.round(x * 255); });
    return (a === null ? 'rgb(' : 'rgba(') + rgb.join(',') + (a === null ? ')' : ',' + a + ')');
  }
  function fix(text) {
    return text.replace(COLOR, navy).replace(/(radius[\w-]*\s*:)([^;]+)/gi, function (_, k, val) {
      return k + val.replace(/(\d+(?:\.\d+)?)px/g, function (px, n) { return +n >= 6 && +n <= 40 ? '0px' : px; });
    });
  }
  function style(s) {
    var t = s.cssText, n = fix(t);
    if (n !== t) s.cssText = n;
  }
  function rules(list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].style) style(list[i].style);
      if (list[i].cssRules) rules(list[i].cssRules);
    }
  }
  function sheets() {
    Array.prototype.forEach.call(document.styleSheets, function (sheet) {
      if (done.has(sheet)) return;
      try { rules(sheet.cssRules); done.add(sheet); } catch (e) { /* 跨域或尚未就绪 */ }
    });
  }
  function inline(root) {
    if (root.nodeType !== 1) return;
    if (root.hasAttribute('style')) style(root.style);
    Array.prototype.forEach.call(root.querySelectorAll('[style]'), function (el) { style(el.style); });
  }
  function all() { sheets(); inline(document.body); }
  document.addEventListener('load', function (e) { if (e.target.tagName === 'LINK') sheets(); }, true);
  var _moCssTm=null;
  var _mo=new MutationObserver(function (list) {
    var css = false;
    try {
      list.forEach(function (m) {
        if (m.type === 'attributes') { if (m.target.hasAttribute('style')) style(m.target.style); return; }
        m.addedNodes.forEach(function (n) {
          if (n.nodeName === 'STYLE' || n.nodeName === 'LINK') css = true; else inline(n);
        });
      });
    } finally { _mo.takeRecords(); }
    if (css && !_moCssTm) _moCssTm=setTimeout(function(){ _moCssTm=null; sheets(); }, 80);
  });
  _mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  window.addEventListener('load', all);
})();

/* 学者/院校详情页：把面包屑与标题区并入同一条藏青主视觉（不改数据与正文结构） */
(function () {
  if (!/\/scholar\/|\/institution\//.test(location.pathname)) return;
  function buildProfileHero() {
    var body = document.body;
    if (!body || !body.classList.contains('ed-profile')) return;
    var main = document.querySelector('body > main.wrap');
    var card = main && main.querySelector(':scope > .card');
    if (!main || !card || main.querySelector('.ed-profile-hero')) return;
    var h1 = Array.prototype.find.call(card.children, function (c) { return c.tagName === 'H1'; });
    if (!h1) return;
    var hero = document.createElement('section');
    hero.className = 'ed-profile-hero';
    hero.setAttribute('aria-label', '页面标题');
    hero.setAttribute('data-kind', location.pathname.indexOf('/scholar/') > -1 ? 'scholar' : 'institution');
    var moving = [h1], n = h1.nextElementSibling;
    while (n) {
      if (n.tagName === 'P') { moving.push(n); n = n.nextElementSibling; }
      else if (n.tagName === 'DIV' && !n.classList.contains('section') && n.querySelector('.tag')) { moving.push(n); n = n.nextElementSibling; }
      else break;
    }
    moving.forEach(function (el) { hero.appendChild(el); });
    main.insertBefore(hero, card);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildProfileHero);
  else buildProfileHero();
})();

/* 学者/院校详情页：标题区上方的全局搜索框（联想组件 assets/js/site-search.js，与首页共用） */
(function () {
  if (!/\/scholar\/|\/institution\//.test(location.pathname)) return;
  var SCRIPT = document.currentScript, ROOT = SCRIPT && SCRIPT.src ? new URL('../../', SCRIPT.src).href : '/';
  function mount() {
    var main = document.querySelector('body > main.wrap');
    if (!main || document.querySelector('form.ed-sub-search')) return;
    var f = document.createElement('form');
    f.className = 'search ed-sub-search'; f.action = ROOT + 'db.html'; f.method = 'get'; f.setAttribute('role', 'search');
    f.innerHTML = '<label class="ed-sr" for="ss-sub-q">检索</label>' +
      '<input id="ss-sub-q" name="q" type="search" placeholder="搜索学者、院校、期刊、立项或研究方向" autocomplete="off" enterkeyhint="search">' +
      '<button type="submit">检索</button>';
    var hero = main.querySelector('.ed-profile-hero');
    if (hero) { f.classList.add('on-hero'); hero.insertBefore(f, hero.firstChild); }
    else main.insertBefore(f, main.firstChild);
    var s = document.createElement('script');
    s.src = ROOT + 'assets/js/site-search.js?v=038b3237'; s.setAttribute('data-index', 'assets/data/search-index.json?v=f488fb21'); s.defer = true;
    document.head.appendChild(s);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
