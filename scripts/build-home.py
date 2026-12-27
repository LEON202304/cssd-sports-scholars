#!/usr/bin/env python3
"""生成轻量静态首页 index.html（编辑风改版）。

完整数据库应用已迁至 db.html；首页只做门户：所有数字与条目均由仓库内数据构建期生成，
不在浏览器端加载学者分片（首页零数据脚本）。

数据口径：
  - 学者/机构/期刊/立项总数：data/stats.json（运行时快照，见 dump-runtime-stats.py）
  - 学科版图：data/stats.json 的 byDisc（运行时 window.S 按 disc 计数）
  - 人物志：wechat-articles.json 中 column=人物志 的最新 4 篇
  - 立项：nssf2026.html 内 DATA（2026 年国家社科基金体育学立项）
  - 学界：curated-dynamics.json / news-snapshot.json / xuejie-snapshot.json 各取最新 1 条
  - 学脉：db.html 中「体育院校源流」状态为「已核定」的单位，按年份排序

用法：
  python3 scripts/dump-runtime-stats.py --base http://localhost:8811/db.html   # 先刷新统计
  python3 scripts/build-home.py
"""
import html
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
E = html.escape


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def md(d):  # 2026-12-22 -> 12月22日
    m = re.match(r"\d{4}-(\d{2})-(\d{2})", d or "")
    return f"{int(m.group(1))}月{int(m.group(2))}日" if m else ""


def cover(path):
    """优先 webp，退回原图。"""
    if not path:
        return ""
    p = pathlib.Path(path)
    webp = p.with_suffix(".webp")
    return str(webp) if (ROOT / webp).exists() else path


stats = load("data/stats.json")
C = stats["counts"]
BY = stats.get("byDisc") or {}

# ── 人物志 ──
arts = [a for a in load("wechat-articles.json")["articles"] if a.get("column") == "人物志"]
arts.sort(key=lambda a: a["date"], reverse=True)
lead, side = arts[0], arts[1:4]

# ── 立项（2026 国家社科基金） ──
nssf = json.loads(re.search(r"const DATA = (\[.*?\]);", (ROOT / "nssf2026.html").read_text(encoding="utf-8"), re.S).group(1))
order = {"重点项目": 0, "青年项目": 1, "西部项目": 2, "一般项目": 3}
proj = sorted([x for x in nssf if not x.get("cross")], key=lambda x: (order.get(x["cat"], 9), int(x["no"])))
proj = proj[:2] + [x for x in proj if x["cat"] == "青年项目"][:1]
CAT = {"重点项目": "国社科·重点", "青年项目": "国社科·青年", "西部项目": "国社科·西部", "一般项目": "国社科·一般"}

# ── 学界 ──
cur = sorted(load("curated-dynamics.json")["items"], key=lambda x: x["date"], reverse=True)
paper = sorted(load("news-snapshot.json")["items"], key=lambda x: x.get("date", ""), reverse=True)
xj = sorted(load("xuejie-snapshot.json")["items"], key=lambda x: x.get("date", ""), reverse=True)
news = [
    {"tag": cur[0].get("org", ""), "title": cur[0]["title"], "link": cur[0].get("link", ""), "date": cur[0]["date"]},
    {"tag": "研究成果", "sub": paper[0]["journal"], "title": paper[0]["title"], "link": paper[0].get("link", ""), "date": paper[0].get("date", "")},
]
for x in xj:
    if x.get("org") != cur[0].get("org"):
        news.append({"tag": x.get("org", ""), "title": x["title"].lstrip("▸ ").strip(), "link": x.get("link", ""), "date": x.get("date", "")})
        break
news_date = max(n["date"] for n in news)

# ── 学脉 ──
db = (ROOT / "db.html").read_text(encoding="utf-8")
origins = []
for card in re.findall(r'<article class="school-origin-card">(.*?)</article>', db, re.S):
    g = lambda c: (re.search(rf'class="{c}[^"]*">(.*?)</', card, re.S) or [None, ""])[1].strip()
    if g("school-origin-status") != "已核定":
        continue
    note = re.sub(r"<[^>]+>", "", g("school-origin-note"))
    m = re.match(r"([^首；，]{2,10}?)(首任|前身)", note)
    origins.append({"inst": g("school-origin-name"), "year": g("school-origin-year"), "person": g("school-origin-person"),
                    "then": m.group(1) if m and m.group(2) == "首任" else "",
                    "link": (re.search(r'href="([^"]+)"', card) or [None, ""])[1]})
origins = sorted({o["inst"]: o for o in origins}.values(), key=lambda o: o["year"])[:5]

# ── 学科版图 ──
DISC = [("pe", "体育教育学"), ("mgmt", "体育管理学"), ("hu", "体育人文社会学"), ("train", "运动训练学"),
        ("sci", "运动人体科学"), ("trad", "民族传统体育学"), ("rehab", "运动康复学"), ("psych", "运动心理学")]
disc = sorted([(k, n, BY.get(k, 0)) for k, n in DISC], key=lambda x: -x[2])
dmax = max(v for *_, v in disc) or 1
dsum = sum(v for *_, v in disc)

fmt = lambda n: f"{n:,}"
updated = max(stats["generated_at"][:10], news_date, lead["date"])


def tpl():
    side_html = "".join(f'''
        <li><a href="{E(a["url"])}" target="_blank" rel="noopener">
          <img src="{E(cover(a["cover"]))}" alt="" width="104" height="70" loading="lazy" decoding="async">
          <span><b>{E(a["title"])}</b><time datetime="{a["date"]}">{md(a["date"])}</time></span></a></li>''' for a in side)
    proj_html = "".join(f'''
        <li><p class="meta"><em>{E(CAT.get(p["cat"], p["cat"]))}</em>{E(p["who"])}<span>{E(p["org"])}</span></p>
          <a href="nssf2026.html">{E(p["title"])}</a></li>''' for p in proj)
    news_html = "".join(f'''
        <li><p class="meta">{'<em>研究成果</em>' + E(n["sub"]) if n.get("sub") else E(n["tag"])}</p>
          <a href="{E(n["link"]) or 'db.html#academicnews'}" target="_blank" rel="noopener">{E(n["title"])}</a></li>''' for n in news)
    disc_html = "".join(f'''
        <a class="cell" href="db.html?disc={k}#scholars"><b>{fmt(v)}</b><span>{E(n)}</span>
          <i style="--w:{v / dmax * 100:.1f}%"></i></a>''' for k, n, v in disc)
    orig_html = "".join(f'''
        <li><a href="{E(o["link"])}" target="_blank" rel="noopener"><b class="yr">{E(o["year"])}</b><i class="dot"></i>
          <strong>{E(o["person"])}</strong><span>{E(o["inst"])}</span>{f'<span>时称{E(o["then"])}</span>' if o["then"] else ''}</a></li>''' for o in origins)
    desc = f"收录 {fmt(C['scholars'])} 位体育学领域学者，覆盖 {fmt(C['institutions'])} 家高校、医院与科研机构，汇总 {fmt(C['nopss_projects'])} 项国家社科基金项目记录，支持学科、院校、人才称号交叉检索。"
    return f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>体育学人 · 中国体育学术资源数据库</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://tiyuxueren.com/">
<meta name="theme-color" content="#0b1f3f">
<link rel="manifest" href="manifest.json">
<link rel="icon" href="favicon.ico" sizes="48x48 32x32 16x16">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="体育学人">
<meta property="og:title" content="体育学人 · 中国体育学术资源数据库">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="https://tiyuxueren.com/">
<meta property="og:image" content="https://tiyuxueren.com/og-image.png">
<meta property="og:locale" content="zh_CN">
<meta name="twitter:card" content="summary_large_image">
<script>
/* 旧链接兼容：/#view、/?q=、/?scholar= 等原首页深链一律转到 db.html，保持原有行为 */
(function(){{var l=location;if(l.hash.length>1||/[?&](q|scholar|view|disc)=/.test(l.search))l.replace('db.html'+l.search+l.hash);}})();
</script>
<script type="application/ld+json">
{json.dumps({"@context": "https://schema.org", "@graph": [
    {"@type": "WebSite", "name": "体育学人 · 中国体育学术资源数据库", "url": "https://tiyuxueren.com/", "inLanguage": "zh-CN", "description": desc,
     "potentialAction": {"@type": "SearchAction", "target": {"@type": "EntryPoint", "urlTemplate": "https://tiyuxueren.com/db.html?q={search_term_string}"}, "query-input": "required name=search_term_string"}},
    {"@type": "Dataset", "name": "中国体育学者与国家级科研课题数据库", "description": desc, "url": "https://tiyuxueren.com/db.html",
     "license": "https://creativecommons.org/licenses/by-nc/4.0/", "dateModified": updated, "creator": {"@type": "Organization", "name": "体育学人"}}]}, ensure_ascii=False)}
</script>
<link rel="preload" as="image" href="{E(cover(lead["cover"]))}" fetchpriority="high">
<link rel="stylesheet" href="assets/css/home-editorial.css">
</head>
<body>
<a class="skip" href="#main">跳到正文</a>
<header class="hero">
  <div class="wrap">
    <nav class="nav" aria-label="主导航">
      <a class="brand" href="./"><img src="icon-192.png" alt="" width="40" height="40"><span><b>体育学人</b><small>SPORTS SCHOLARS</small></span></a>
      <ul>
        <li><a href="db.html#scholars">学者</a></li>
        <li><a href="db.html#institutions">院校</a></li>
        <li><a href="db.html#journals">期刊</a></li>
        <li><a href="db.html#projects">立项</a></li>
        <li><a href="db.html#academicnews">动态</a></li>
        <li><a href="thinktanks.html">智库</a></li>
      </ul>
      <a class="claim" href="db.html#claim">认领 · 纠错</a>
    </nav>
    <h1>中国体育学术资源数据库</h1>
    <form class="search" action="db.html" method="get" role="search">
      <label class="sr" for="q">检索</label>
      <input id="q" name="q" type="search" placeholder="搜索学者、院校、期刊、立项或研究方向" autocomplete="off" enterkeyhint="search">
      <button type="submit">检索</button>
    </form>
    <p class="hot"><span>热门</span>{"".join(f'<a href="db.html?q={E(t)}">{E(t)}</a>' for t in ["青少年体育", "运动心理", "体育教育", "运动训练", "全民健身", "体育产业"])}</p>
    <dl class="kpi">
      <div><dt>位学者</dt><dd>{fmt(C["scholars"])}</dd></div>
      <div><dt>家机构</dt><dd>{fmt(C["institutions"])}</dd></div>
      <div><dt>种期刊</dt><dd>{fmt(C["journals"])}</dd></div>
      <div><dt>条国社科立项记录</dt><dd>{fmt(C["nopss_projects"])}</dd></div>
    </dl>
    <p class="upd">数据更新至 <time datetime="{updated}">{updated}</time></p>
  </div>
</header>

<main id="main">
  <section class="sec wrap" aria-labelledby="h-rwz">
    <div class="sh"><h2 id="h-rwz">人物志</h2><a href="db.html#founders">全部篇目 →</a></div>
    <div class="rwz">
      <a class="lead" href="{E(lead["url"])}" target="_blank" rel="noopener">
        <img src="{E(cover(lead["cover"]))}" alt="{E(lead["title"])}" width="{lead.get("coverW", 1280)}" height="{lead.get("coverH", 544)}" fetchpriority="high" decoding="async">
        <p>{E(lead["summary"].split("。")[0] + "。" + (lead["summary"].split("。")[1] + "。" if len(lead["summary"].split("。")) > 2 else ""))}</p>
        <time datetime="{lead["date"]}">{md(lead["date"])}</time>
      </a>
      <ul class="side">{side_html}
      </ul>
    </div>
  </section>

  <section class="band"><div class="wrap two">
    <div><div class="sh"><h2>立项</h2><a href="nssf2026.html">站内2026立项 →</a></div><ul class="list">{proj_html}
    </ul></div>
    <div><div class="sh"><h2>学界</h2><span class="d">{news_date}</span><a href="db.html#academicnews">全部动态 →</a></div><ul class="list">{news_html}
    </ul></div>
  </div></section>

  <section class="sec wrap" aria-labelledby="h-xk">
    <div class="sh"><h2 id="h-xk">学科版图</h2><a href="db.html#disciplines">分类总览 →</a></div>
    <div class="grid">{disc_html}
    </div>
    <p class="note">八个主要研究方向合计 {fmt(dsum)} 人，其他方向未列 · 不构成学术排名</p>
  </section>

  <section class="dark" aria-labelledby="h-xm"><div class="wrap">
    <div class="sh"><h2 id="h-xm">学脉</h2><a href="db.html#founders">学科溯源 →</a></div>
    <ol class="tl">{orig_html}
    </ol>
    <p class="note">年份为首任院长（所长）到任或任命时间，依据各校官网历任领导页</p>
  </div></section>
</main>

<footer class="foot"><div class="wrap">
  <div class="qr"><img src="assets/wechat/wx-follow-qr.png" alt="公众号“体育学人前沿”二维码" width="76" height="76" loading="lazy" onerror="this.remove()">
    <p><b>体育学人前沿</b>微信扫码关注，接收最新论文、学界动态与院校资讯</p></div>
  <p class="r">数据来自高校、医院、科研机构官网及主管部门与期刊等公开信息，仅供学术参考<br><a href="db.html#privacy">隐私政策</a> · <a href="db.html">进入完整数据库</a></p>
</div></footer>
<div class="consent" id="consent" role="region" aria-label="隐私与数据说明" hidden>
  <p>本平台数据来自高校及医院官方公开网站，仅供学术研究与师资参考。经您同意后，本站使用百度统计以匿名方式收集访问量、来源渠道、访问时长等信息，用于改进内容与服务，不用于识别个人身份。<a href="db.html#privacy">了解更多</a></p>
  <button type="button" class="consent-reject">仅浏览</button>
  <button type="button" class="consent-accept">我已了解，继续</button>
</div>
<script src="assets/js/home-consent.js" defer></script>
<script src="assets/js/analytics-consent.js" defer></script>
</body>
</html>
'''


out = tpl()
if "--check" in sys.argv:
    if (ROOT / "index.html").read_text(encoding="utf-8") != out:
        sys.exit("index.html 与生成结果不一致：index.html 禁止手改。请改 scripts/build-home.py 后运行 python3 scripts/build-home.py（见 AGENTS.md）")
    print("index.html 与生成结果一致")
else:
    (ROOT / "index.html").write_text(out, encoding="utf-8")
    print("index.html written:", len(out.encode()), "bytes; origins", [o["inst"] for o in origins])
