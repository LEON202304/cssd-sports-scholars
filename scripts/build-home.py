#!/usr/bin/env python3
"""生成轻量静态首页 index.html（编辑风改版）。

完整数据库应用已迁至 db.html；首页只做门户：所有数字与条目均由仓库内数据构建期生成，
不在浏览器端加载学者分片（首页零数据脚本）。

数据口径：
  - 学者/机构/期刊/立项总数：data/stats.json（运行时快照，见 dump-runtime-stats.py）
  - 学科版图：data/stats.json 的 byDisc（运行时 window.S 按 disc 计数）
  - 人物志：wechat-articles.json 中 column=人物志 的最新 4 篇
  - 立项：nssf2026.html 重点项目 2 条 + enhanced-scholars.js 教育部项目 1 条
  - 学界：curated-dynamics.json、news-snapshot.json（中译取 latest_papers.json）、daily-dynamics.json 院校动态各 1 条；
          data/home-titles.json 可按链接指定首页短标题
  - 学脉：data/home-lineage.json（人工核定）
  - 智库观点：data/thinktank-views.json（真实发表文章，含作者、职务、来源与原文链接）

依赖：pip install fonttools brotli pillow（仅生成时需要，--check 不需要）
用法：
  python3 scripts/dump-runtime-stats.py --base http://localhost:8811/db.html   # 先刷新统计
  python3 scripts/build-home.py
"""
import hashlib
import html
import json
import math
import os
import pathlib
import re
import sys
import urllib.parse
import urllib.request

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

# 公众号“体育学人前沿”的人物志合集
ALBUM = "https://mp.weixin.qq.com/mp/appmsgalbum?__biz=MzU0MjM4MzY2Ng==&action=getalbum&album_id=4746184274632949768"

# ── 立项（2026 国家社科基金） ──
nssf = json.loads(re.search(r"const DATA = (\[.*?\]);", (ROOT / "nssf2026.html").read_text(encoding="utf-8"), re.S).group(1))
order = {"重点项目": 0, "青年项目": 1, "西部项目": 2, "一般项目": 3}
proj = sorted([x for x in nssf if not x.get("cross")], key=lambda x: (order.get(x["cat"], 9), int(x["no"])))[:2]
items = [{"tag": "国社科·" + x["cat"].replace("项目", ""), "who": x["who"], "org": x["org"], "title": x["title"], "link": "nssf2026.html"} for x in proj]
# 教育部项目：enhanced-scholars.js 的 MOE_RAW [序号, 是否青年, 课题, 申请人, 单位, …]，序号 ≤90 为西部和边疆项目
m = re.search(r"var MOE_RAW = \[\[(\d+),([01]),\"(.*?)\",\"(.*?)\",\"(.*?)\"", (ROOT / "enhanced-scholars.js").read_text(encoding="utf-8"))
items.append({"tag": "教育部" + ("西部" if int(m[1]) <= 90 else "") + ("·青年" if m[2] == "1" else "·规划"), "who": m[4], "org": m[5], "title": m[3], "link": "db.html#projects"})
proj = items

# ── 学界 ──
TITLES = load("data/home-titles.json")  # 首页用的精简/中译标题（键为原文链接）
cur = sorted(load("curated-dynamics.json")["items"], key=lambda x: x["date"], reverse=True)
paper = sorted(load("news-snapshot.json")["items"], key=lambda x: x.get("date", ""), reverse=True)[0]
zh = {p["link"]: p.get("titleZh") for p in load("latest_papers.json")}
school = sorted([x for x in load("daily-dynamics.json")["items"] if x.get("cat") == "院校" and x.get("source") != cur[0].get("org")],
                key=lambda x: x.get("date", ""), reverse=True)[0]
quote = lambda t: t.replace("「", "“").replace("」", "”")
news = [
    {"tag": cur[0].get("org", ""), "title": quote(cur[0]["title"]), "link": cur[0].get("link", ""), "date": cur[0]["date"]},
    {"tag": "研究成果", "sub": paper["journal"], "title": TITLES.get(paper["link"]) or zh.get(paper["link"]) or paper["title"], "link": paper["link"], "date": paper.get("date", "")},
    {"tag": school["source"], "title": TITLES.get(school["link"]) or school["title"], "link": school["link"], "date": school.get("date", "")},
]
news_date = cur[0]["date"]

# ── 智库观点（首页底部「体育学人智库」栏） ──
views = load("data/thinktank-views.json")["items"][:3]

# ── 学脉（人工核定的史实，年份为首任院长/所长到任或任命时间） ──
origins = load("data/home-lineage.json")

# ── 学科版图 ──
DISC = [("pe", "体育教育学"), ("mgmt", "体育管理学"), ("hu", "体育人文社会学"), ("train", "运动训练学"),
        ("sci", "运动人体科学"), ("trad", "民族传统体育学"), ("rehab", "运动康复学"), ("psych", "运动心理学"),
        ("pet", "体育教育训练学"), ("law", "体育法")]
disc = sorted([(k, n, BY.get(k, 0)) for k, n in DISC], key=lambda x: -x[2])
dmax = max(v for *_, v in disc) or 1
dsum = sum(v for *_, v in disc) or 1
# 环形图配色：只用首页的古金与藏青蓝两个色系，按人数从多到少排列
ATLAS = ["#17335a", "#3d5a80", "#5f7a9f", "#94a8c3", "#bccadb", "#b8975a", "#d0b988", "#8c93a0", "#b4bac4", "#d5d9df"]
ATLAS_LIGHT = {3, 4, 5, 6, 7, 8, 9}  # 浅色扇区，占比数字用藏青


def atlas_svg():
    """学科版图环形图（构建期生成的静态 SVG，不依赖脚本即可显示；交互见 assets/js/home-atlas.js）。
    扇区内直接标方向名与占比（两层横排，不随弧线旋转，任意方位都正读）；弧长不足以承载名字的
    极小扇区改为环外引线标注，省得桌面端来回对照右侧表格才知道每块是什么方向。
    画布顶部多留 16 个单位（viewBox 0 -16 500 516）作引线标注的独立横带，内容整体上移 8 个单位，
    使环形中心正好落在画布垂直中线（.at-mid 用 inset 百分比居中才不会偏）。"""
    at = lambda r, t: f"{250 + r * math.sin(t):.2f} {250 - r * math.cos(t):.2f}"
    ticks = {True: "", False: ""}
    for i in range(100):
        t = i * math.tau / 100
        if i >= 94:  # 340°—360° 让给极小扇区的引线
            continue
        ticks[i % 5 == 0] += f"M{at(228 if i % 5 == 0 else 232, t)}L{at(236, t)}"
    body = [f'<path class="tk" d="{ticks[False]}"/><path class="tk mj" d="{ticks[True]}"/>',
            '<circle class="rg" cx="250" cy="250" r="223"/><circle class="rg" cx="250" cy="250" r="110"/>']
    LBL_R = 175  # 环带厚 92px（120—212），标签两行横排居中于扇区，任意方位都正读
    callouts = []  # (mid, 方向名, 占比)：弧长不足的极小扇区，循环结束后统一在顶部横带错层排布
    a = 0.0
    for i, (_, n, v) in enumerate(disc):
        z = a + v / dsum * math.tau
        big = int(z - a > math.pi)
        s, e = a + .008, max(z - .008, a + .009)
        share = v / dsum
        mid = (a + z) / 2
        pct = f"{share * 100:.1f}%"
        if share >= .04:  # 弧长够：名字在上、占比在下，两行横排居中于扇区，任意方位都正读
            nx, ny = at(LBL_R, mid).split()
            ny = float(ny)
            label = (f'<text class="nm" x="{nx}" y="{ny - 8 - 7:.2f}">{E(n)}</text>'
                     f'<text class="pc" x="{nx}" y="{ny - 8 + 7:.2f}">{pct}</text>')
        else:  # 弧长不足（<4%）：留给环外引线标注
            label = ""
            callouts.append((mid, n, pct))
        cls = "sg lt" if i in ATLAS_LIGHT else "sg"
        body.append(f'<g class="{cls}" data-i="{i}"><path fill="{ATLAS[i]}" d="M{at(212, s)}A212 212 0 {big} 1 {at(212, e)}L{at(120, e)}A120 120 0 {big} 0 {at(120, s)}Z"/>{label}</g>')
        a = z
    lead = []
    for k, (t, n, pct) in enumerate(callouts):  # 逐行下移，避免多个极小扇区的标签叠在一起
        mx, my = at(212, t).split()
        ex, ey = at(234, t).split()
        ex, ey = float(ex), float(ey) - 8
        y = -7 + 15 * k
        side = -1 if ex < 250 else 1
        lx = ex - 8 if side < 0 else ex + 8
        anchor = "end" if side < 0 else "start"
        lead.append(f'<path class="ld" d="M{mx} {float(my) - 8:.2f}L{ex:.2f} {ey:.2f}L{ex:.2f} {y}L{lx:.2f} {y}"/>'
                    f'<circle class="ld-dot" cx="{mx}" cy="{float(my) - 8:.2f}" r="1.8"/>'
                    f'<text class="nm out" x="{lx:.2f}" y="{y}" text-anchor="{anchor}">{E(n)} {pct}</text>')
    return ('<svg viewBox="0 -16 500 516" aria-hidden="true" focusable="false">'
            f'<g transform="translate(0,-8)">{"".join(body)}</g>{"".join(lead)}</svg>')


fmt = lambda n: f"{n:,}"
CN_NUM = "零一二三四五六七八九十"


def cn_num(n):
    """方向数用汉字，≤10 直取；超过 10 用阿拉伯数字，避免再出现「八个」对不上十个方向。"""
    return CN_NUM[n] if 0 <= n <= 10 else str(n)

updated = max(stats["generated_at"][:10], lead["date"], *[n["date"] for n in news])


# 人物志小卡缩略图：从公众号封面裁出人像区，不用整张海报缩图——小卡只有 168×112，
# 海报上的长文案在这个尺寸下糊成一团。规则：3:2、头顶约 5% 边距、人像占画面 4—5 成、
# 框内不出现海报标题字。框按封面人工核定（像素，基于 1280×544 原图）。
# 个别封面（马约翰：人物像正好压在海报文字左侧，右侧再宽就切到标题）按 3:2 框不下完整人像，
# 退为「人物区 340×330 等比放大到高 224 + 左右用自身边缘像素拉伸补满」——不裁脸、不带字、不换图。
# 未登记的封面退回居中 3:2 裁切。
THUMB_BOX = {
    "wx-20261215-lvwangang-story": (760, 0, 520, 347),
    "wx-20261211-yanghua-story": (800, 0, 460, 307),
    "wx-20261206-majohn-story": (0, 0, 340, 330),
}
THUMB_PAD = {"wx-20261206-majohn-story"}  # 上述「裁不下完整人像」的封面：左右补边而不是裁脸
THUMB_W, THUMB_H = 336, 224  # 3:2，对应 168×112 CSS 像素（DPR 2）


def thumb(a):
    """人物志小卡缩略图：裁人像区后按封面内容指纹命名——换内容即换 URL，绕开一年长缓存。"""
    src = ROOT / cover(a["cover"])
    box = THUMB_BOX.get(a["id"])
    pad = a["id"] in THUMB_PAD
    h8 = hashlib.sha1(src.read_bytes() + f'{box or "center"}{"pad" if pad else ""}:{THUMB_W}x{THUMB_H}'.encode()).hexdigest()[:8]
    out = f'assets/wechat/thumb/{a["id"]}.{h8}.webp'
    if not (ROOT / out).exists() and "--check" not in sys.argv:
        from PIL import Image
        (ROOT / out).parent.mkdir(exist_ok=True)
        im = Image.open(src).convert("RGB")
        if box:
            x, y, w, h = box
        else:  # 居中 3:2
            h = min(im.height, round(im.width * THUMB_H / THUMB_W))
            w = round(h * THUMB_W / THUMB_H)
            x, y = (im.width - w) // 2, (im.height - h) // 2
        im = im.crop((x, y, x + w, y + h))
        if pad:  # 等比放大到高 224，左右用自身边缘像素拉伸补满，避免裁掉下巴或带入标题字
            pw = round(im.width * THUMB_H / im.height)
            im = im.resize((pw, THUMB_H), Image.LANCZOS)
            canvas = Image.new("RGB", (THUMB_W, THUMB_H))
            side = max(0, (THUMB_W - pw) // 2)
            canvas.paste(im.crop((0, 0, 8, THUMB_H)).resize((side, THUMB_H), Image.LANCZOS), (0, 0))
            canvas.paste(im, (side, 0))
            canvas.paste(im.crop((pw - 8, 0, pw, THUMB_H)).resize((THUMB_W - side - pw, THUMB_H), Image.LANCZOS), (side + pw, 0))
            im = canvas
        else:
            im = im.resize((THUMB_W, THUMB_H), Image.LANCZOS)
        im.save(ROOT / out, quality=86, method=6)
    return out


def clip(text, limit=52):
    """按分句截断导语。"""
    out = ""
    for part in re.findall(r"[^，。]+[，。]", text):
        if out and len(out) + len(part) > limit:
            break
        out += part
    return out.rstrip("，。") + "。"


def menu():
    """“全部栏目”面板（data/home-menu.json）。分组项链接 db.html?menu=<组>&item=<名称>，由 db-deeplinks.js 代为点击。"""
    m = load("data/home-menu.json")
    col = lambda title, links: f'<div><h3>{E(title)}</h3>' + "".join(f'<a href="{E(h + "?v=20261231" if h == "thinktanks.html" else h)}">{E(n)}</a>' for n, h in links) + "</div>"
    cols = [col("常用", m["links"])]
    for g in m["groups"]:
        cols.append(col(g["title"], [(n, f'db.html?menu={g["id"]}&item={urllib.parse.quote(n)}') for n in g["items"]]))
    return "".join(cols)


# 全局搜索索引：随首页一起生成/校验（脚本 scripts/build-search-index.py）
import subprocess as _sp
_sp.run([sys.executable, str(ROOT / "scripts/build-search-index.py")] + (["--check"] if "--check" in sys.argv else []), check=True)


def ver(path):
    """静态资源带内容指纹，避免浏览器沿用长缓存的旧文件。"""
    return f"{path}?v={hashlib.sha1((ROOT / path).read_bytes()).hexdigest()[:8]}"


def tpl():
    side_html = "".join(f'''
        <li><a href="{E(a["url"])}" target="_blank" rel="noopener">
          <img src="{E(thumb(a))}" alt="" width="{THUMB_W // 2}" height="{THUMB_H // 2}" loading="lazy" decoding="async">
          <span><b>{E(a["title"])}</b><time datetime="{a["date"]}">{md(a["date"])}</time></span></a></li>''' for a in side)
    proj_html = "".join(f'''
        <li><p class="meta"><em>{E(p["tag"])}</em>{E(p["who"])}<span>{E(p["org"])}</span></p>
          <a href="{p["link"]}">{E(p["title"])}</a></li>''' for p in proj)
    news_html = "".join(f'''
        <li><p class="meta">{'<em>研究成果</em>' + E(n["sub"]) if n.get("sub") else E(n["tag"])}</p>
          <a href="{E(n["link"]) or 'db.html#academicnews'}" target="_blank" rel="noopener">{E(n["title"])}</a></li>''' for n in news)
    def view_card(v):
        t = "<br>".join(E(x) for x in v["title_lines"]) if v.get("title_lines") else E(v["title"])
        h3 = f'<a href="{E(v["url"])}" target="_blank" rel="noopener">{t}</a>' if v.get("url") else t
        src = f'来源：{E(v["source"])} · {E(v["date"])}' if v.get("source") else ''
        return (f'<li class="tt-card"><span class="tt-q" aria-hidden="true">“</span><h3>{h3}</h3>'
                f'<p class="tt-sum">{E(v["summary"])}</p>'
                f'<div class="tt-meta"><span class="tt-av" aria-hidden="true">{E(v["author"][0])}</span>'
                f'<span class="tt-who"><b>{E(v["author"])}</b><span>{E(v["role"])}</span></span></div>'
                f'<p class="tt-src">{src}</p></li>')
    tt_html = "".join(view_card(v) for v in views)
    disc_html = "".join(f'''
          <li><a class="at-row" href="db.html?disc={k}#scholars" data-i="{i}" data-name="{E(n)}" data-n="{fmt(v)}" data-p="{v / dsum * 100:.1f}%" style="--c:{ATLAS[i]};--w:{v / dmax * 100:.1f}%">
            <span class="at-name"><i></i>{E(n)}</span><span class="at-bar"><i></i></span><b>{fmt(v)}</b><span class="at-pct">{v / dsum * 100:.1f}%</span></a></li>''' for i, (k, n, v) in enumerate(disc))
    orig_html = "".join(f'''
        <li><a href="{E(o["link"])}" target="_blank" rel="noopener"><b class="yr">{o["year"]}</b><i class="dot"></i>
          <strong>{E(o["person"])}</strong><span>{E(o["inst"])}</span><span>时称{E(o["then"])}</span></a></li>''' for o in origins)
    desc = f"收录 {fmt(C['scholars'])} 位体育学领域学者，覆盖 {fmt(C['institutions'])} 家高校、医院与科研机构，汇总 {fmt(C['nopss_projects'])} 项国家社科基金项目记录，支持学科、院校、人才称号交叉检索。"
    return f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>体育学人 · 中国体育学术资源数据库</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="https://tiyuxueren.com/">
<meta name="theme-color" content="#0a1b31">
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
<link rel="stylesheet" href="{ver("assets/css/home-editorial.css")}">
</head>
<body>
<a class="skip" href="#main">跳到正文</a>
<header class="top" id="top">
  <div class="wrap">
    <nav class="nav" aria-label="主导航">
      <a class="brand" href="./"><img src="assets/logo/emblem-192.png" alt="" width="52" height="52" decoding="async"><span><b>体育学人</b><small>SPORTS SCHOLARS</small></span></a>
      <ul>
        <li><a href="./">首页</a></li>
        <li><a href="db.html#scholars">学者</a></li>
        <li><a href="db.html#institutions">院校</a></li>
        <li><a href="db.html#journals">期刊</a></li>
        <li><a href="db.html#projects">立项</a></li>
        <li><a href="db.html#academicnews">动态</a></li>
        <li><a href="thinktanks.html?v=20261231">智库</a></li>
        <li class="all-li">
          <details class="all" id="all">
            <summary><i aria-hidden="true"></i>全部栏目</summary>
            <div class="panel"><div class="wrap">{menu()}</div></div>
          </details>
        </li>
      </ul>
      <a class="claim" href="db.html#claim">认领 · 纠错</a>
    </nav>
  </div>
</header>
<div class="hero">
  <div class="wrap">
    <p class="eye">体育学人 · 中国体育学术资源数据库</p>
    <h1>体育学术资源，一处在手</h1>
    <p class="lede">查学者、找机构、看期刊、跟会议，为体育学研究与教学提供线索。</p>
    <form class="search" action="db.html" method="get" role="search">
      <label class="sr" for="q">搜索</label>
      <input id="q" name="q" type="search" placeholder="搜索学者、机构、期刊或立项" autocomplete="off" enterkeyhint="search">
      <button type="submit">搜索</button>
    </form>
    <p class="hot"><span>热门</span>{"".join(f'<a href="db.html?q={E(t)}">{E(t)}</a>' for t in ["青少年体育", "运动心理", "体育教育", "运动训练", "全民健身", "体育产业"])}</p>
    <p class="cta"><a class="p" href="db.html#scholars">查找学者</a><a href="db.html#confcal">浏览学术会议</a></p>
    <dl class="kpi">
      <div><dt>学者</dt><dd>{fmt(C["scholars"])}</dd></div>
      <div><dt>机构</dt><dd>{fmt(C["institutions"])}</dd></div>
      <div><dt>种期刊</dt><dd>{fmt(C["journals"])}</dd></div>
      <div><dt>条立项</dt><dd>{fmt(C["nopss_projects"] + C["moe_projects"])}</dd></div>
      <div class="upd"><dt>动态更新至</dt><dd><time datetime="{updated}">{updated}</time></dd></div>
    </dl>
  </div>
</div>

<main id="main">
  <section class="sec wrap" aria-labelledby="h-rwz">
    <div class="sh"><h2 id="h-rwz">人物志</h2><a href="{E(ALBUM)}" target="_blank" rel="noopener">全部篇目 →</a></div>
    <p class="intro">记录中国体育学者的治学轨迹与学术贡献。</p>
    <div class="rwz">
      <a class="lead" href="{E(lead["url"])}" target="_blank" rel="noopener">
        <img src="{E(cover(lead["cover"]))}" alt="{E(lead["title"])}" width="{lead.get("coverW", 1280)}" height="{lead.get("coverH", 544)}" fetchpriority="high" decoding="async">
        <p>{E(clip(lead["summary"]))}</p>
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
    <div class="atlas" id="atlas">
      <div class="at-head"><p><b>体育学科研究方向</b><small>DISCIPLINARY ATLAS</small></p><p class="at-count"><b>{len(disc)}</b>个主要研究方向</p></div>
      <div class="at-body">
        <div class="at-fig">
          <div class="at-ring">{atlas_svg()}
            <div class="at-mid"><span id="at-name">所列方向人数合计</span><b id="at-n">{fmt(dsum)}</b><span>人</span><i></i><em id="at-p">{len(disc)} 个研究方向</em></div>
          </div>
          <p class="at-tip"><span id="at-hint">点击环形扇区，查看该方向占比</span><a id="at-go" href="db.html#scholars" hidden>查看该方向学者 →</a><button type="button" id="at-reset" hidden>恢复总览</button></p>
        </div>
        <div class="at-data">
          <p class="at-cols" aria-hidden="true"><span>研究方向</span><span>相对规模</span><span>人数</span><span>占比</span></p>
          <ol>{disc_html}
          </ol>
        </div>
      </div>
      <p class="at-foot"><span>{cn_num(len(disc))}个主要研究方向合计 <b>{fmt(dsum)}</b> 人，其他方向未列 · 不构成学术排名</span><span>点击方向名称，进入学者列表</span></p>
      <details class="scope" id="scope"><summary>统计口径说明</summary>
        <ul>
          <li>学者、机构、期刊与立项数为 {stats["generated_at"][:10]} 的站内收录快照，不代表全国总量。</li>
          <li>学科版图按每位学者的主要研究方向计数，每人只计一次；占比以所列方向合计 {fmt(dsum)} 人为分母，相对规模以人数最多的方向为基准；另有 {fmt(C["scholars"] - dsum)} 人属于其他方向或尚未标注。</li>
          <li>立项记录含国家社科基金体育学项目 {fmt(C["nopss_projects"])} 条，以及 2026 年教育部人文社科体育学项目 {fmt(C["moe_projects"])} 条。</li>
          <li>国家社科项目按负责人与学者库的对应关系分为两类：“负责人新建学者档案” {fmt(C["nopss_new_scholar"])} 项（负责人原不在库，按项目新建档案）；“负责人匹配已有学者” {fmt(C["nopss_matched_scholar"])} 项（与库内已有学者对上），两者合计 {fmt(C["nopss_projects"])} 项。</li>
        </ul>
      </details>
    </div>
  </section>

  <section class="tt" aria-labelledby="h-tt"><div class="wrap">
    <div class="tt-head">
      <div><p class="tt-eyebrow">THINK TANK · 智库观点</p><h2 id="h-tt">体育学人智库</h2></div>
      <a class="tt-more" href="thinktanks.html?v=20261231#advice">查看全部建言 →</a>
    </div>
    <ul class="tt-grid">{tt_html}</ul>
  </div></section>

  <section class="dark" aria-labelledby="h-xm"><div class="wrap">
    <div class="sh"><h2 id="h-xm">学脉</h2><a href="db.html#founders">学科溯源 →</a></div>
    <ol class="tl">{orig_html}
    </ol>
    <p class="note">年份为首任院长（所长）到任或任命时间</p>
  </div></section>
</main>

<footer class="foot"><div class="wrap">
  <p class="foot-claim"><span><b>学者档案认领</b>　建立个人学术主页，展示研究方向、成果与项目</span><span class="fc-r">已收录 {fmt(C["scholars"])} 位学者 · <a href="db.html#claim">立即认领 →</a></span></p>
  <div class="foot-cols">
    <div class="fc-brand">
      <div class="fc-t">中国体育学人数据库</div>
      <p>体育学人 · 中国体育学术资源数据库：收录学者档案、院校机构、期刊、科研项目与学术动态。数据来自高校、医院、科研机构官网及主管部门、期刊等公开信息，仅供学术参考。</p>
    </div>
    <div class="qr"><img src="assets/wechat/wx-follow-qr.png" alt="公众号“体育学人前沿”二维码" width="84" height="84" decoding="async" onerror="this.remove()">
      <p><b>体育学人前沿</b>微信扫码关注，接收最新论文、学界动态与院校资讯</p></div>
    <nav class="fc-nav" aria-label="站内索引">
      <a href="db.html#scholars">学者目录</a><a href="db.html#institutions">院校机构</a><a href="db.html#journals">期刊数据库</a>
      <a href="db.html#projects">科研项目</a><a href="db.html#academicnews">学术动态</a><a href="thinktanks.html">体育智库</a>
      <a href="db.html#founders">学科溯源</a><a href="db.html#classify">分类统计</a><a href="db.html#privacy">隐私政策</a>
    </nav>
  </div>
  <div class="foot-row"><p class="r">数据来自高校、医院、科研机构官网及主管部门、期刊等公开信息，仅供学术参考 · © 2026 体育学人</p></div>
</div></footer>
<div class="consent" id="consent" role="region" aria-label="隐私与数据说明" hidden>
  <p>经您同意后，本站使用百度统计匿名收集访问量、来源渠道、访问时长等信息，用于改进内容与服务，不识别个人身份。<a href="db.html#privacy">了解更多</a></p>
  <button type="button" class="consent-reject">仅浏览</button>
  <button type="button" class="consent-accept">同意并继续</button>
</div>
<script src="{ver("assets/js/home-consent.js")}" defer></script>
<script src="{ver("assets/js/home-menu.js")}" defer></script>
<script src="{ver("assets/js/home-atlas.js")}" defer></script>
<script src="{ver("assets/js/site-search.js")}" data-index="{ver("assets/data/search-index.json")}" defer></script>
<script src="assets/js/analytics-consent.js" defer></script>
</body>
</html>
'''


def with_font(page):
    """首页自带 Noto Serif SC 子集（只含本页用到的字），保证各系统字形一致。"""
    text = re.sub(r"<script.*?</script>|<style.*?</style>|<head>.*?</head>|<[^>]+>", " ", page, flags=re.S)
    text += "".join(re.findall(r'(?:placeholder|content)="([^"]*)"', page))
    chars = "".join(sorted(set(html.unescape(text)) | set("0123456789-→·，。：“”")))
    name = f"assets/fonts/home-serif.{hashlib.sha1(chars.encode()).hexdigest()[:8]}.woff2"
    if "--check" not in sys.argv and not (ROOT / name).exists():
        subset_font(chars, ROOT / name)
    face = f'<link rel="preload" as="font" type="font/woff2" href="{name}" crossorigin>\n<style>@font-face{{font-family:"HomeSerif";src:url({name}) format("woff2");font-weight:400 700;font-display:swap}}</style>\n'
    return page.replace("</head>", face + "</head>")


def subset_font(chars, target):
    from fontTools import subset
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    src = pathlib.Path(os.environ.get("HOME_FONT_SRC", "/tmp/NotoSerifSC.ttf"))
    if not src.exists():
        urllib.request.urlretrieve("https://github.com/google/fonts/raw/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf", src)
    font = TTFont(src)
    opts = subset.Options()
    sub = subset.Subsetter(opts)
    sub.populate(text=chars)
    sub.subset(font)
    font = instantiateVariableFont(font, {"wght": (400, 400, 700)})
    font.flavor = "woff2"
    target.parent.mkdir(parents=True, exist_ok=True)
    for old in target.parent.glob("home-serif.*.woff2"):
        old.unlink()
    font.save(target)


out = with_font(tpl())
if "--check" in sys.argv:
    if (ROOT / "index.html").read_text(encoding="utf-8") != out:
        sys.exit("index.html 与生成结果不一致：index.html 禁止手改。请改 scripts/build-home.py 后运行 python3 scripts/build-home.py（见 AGENTS.md）")
    print("index.html 与生成结果一致")
else:
    (ROOT / "index.html").write_text(out, encoding="utf-8")
    print("index.html written:", len(out.encode()), "bytes")
