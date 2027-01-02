#!/usr/bin/env python3
"""让子页面与首页同一套顶部栏和主题。

- assets/js/site-header.js：由 index.html 的顶部栏生成（先运行 build-home.py）
- assets/css/site-editorial.css 里 SiteSerif 字体子集（标题用）
- 给目标页面挂上两者并更新版本号
用法：python3 scripts/build-site-theme.py [--check]
"""
import glob, hashlib, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHECK = "--check" in sys.argv
PAGES = ["db.html", "nssf2026.html", "nse2026.html", "papers.html", "thinktanks.html", "404.html"] + \
    sorted(glob.glob("scholar/*.html", root_dir=ROOT) + glob.glob("institution/*.html", root_dir=ROOT))
stale = []


def read(p):
    return (ROOT / p).read_bytes().decode("utf-8")


def emit(p, text):
    if (ROOT / p).exists() and read(p) == text:
        return
    stale.append(p)
    if not CHECK:
        (ROOT / p).write_bytes(text.encode("utf-8"))


def ver(p):
    return f"{p}?v={hashlib.sha1((ROOT / p).read_bytes()).hexdigest()[:8]}"


# ── 顶部栏脚本 ──
header = re.search(r'<header class="top" id="top">.*?</header>', read("index.html"), re.S)[0]
header = re.sub(r'(href|src)="(?!https?:|__ROOT__|#)(\./)?', r'\1="__ROOT__', header)
tpl = read("scripts/site-header.template.js")
emit("assets/js/site-header.js", tpl.replace("__HEADER__", json.dumps(header, ensure_ascii=False))
     .replace("__CSS__", "__ROOT__" + ver("assets/css/home-editorial.css"))
     .replace("__SEARCHJS__", ver("assets/js/site-search.js"))
     .replace("__SEARCHIDX__", ver("assets/data/search-index.json")))

# ── 标题字体（收录各页面静态文字，缺字回退系统宋体） ──
if "--font" in sys.argv:
    import importlib.util
    from fontTools import subset
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    src = pathlib.Path("/tmp/NotoSerifSC.ttf")
    if not src.exists():
        import urllib.request
        urllib.request.urlretrieve("https://github.com/google/fonts/raw/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf", src)

    def make(chars, weight, stem):
        font = TTFont(src)
        sub = subset.Subsetter(subset.Options())
        sub.populate(text="".join(sorted(chars)))
        sub.subset(font)
        font = instantiateVariableFont(font, {"wght": weight})
        font.flavor = "woff2"
        for old in (ROOT / "assets/fonts").glob(stem + ".*.woff2"):
            old.unlink()
        tmp = ROOT / f"assets/fonts/{stem}.woff2"
        font.save(tmp)
        name = f"{stem}.{hashlib.sha1(tmp.read_bytes()).hexdigest()[:8]}.woff2"
        tmp.rename(tmp.with_name(name))
        return name

    ascii_ = {chr(i) for i in range(32, 127)}
    head_chars = ascii_ | set(re.sub(r"<[^>]+>", " ", header))
    body_chars = ascii_ | {c for p in PAGES for c in read(p) if "\u3000" <= c <= "\u9fff" or "\uff00" <= c <= "\uffef"}
    h = make(head_chars, (400, 400, 700), "header-serif")
    s = make(body_chars, 700, "site-serif")
    css = read("assets/css/site-editorial.css")
    css = re.sub(r"header-serif[^)\"']*\.woff2", h, css)
    css = re.sub(r"site-serif[^)\"']*\.woff2", s, css)
    emit("assets/css/site-editorial.css", css)

# ── 挂载 ──
for p in PAGES:
    s = read(p)
    s = re.sub(r'\r?\n?<link rel="stylesheet" href="(?:\.\./)?/?assets/css/site-editorial\.css[^>]*>', "", s)
    s = re.sub(r'\r?\n?<script src="(?:\.\./)?/?assets/js/site-header\.js[^>]*></script>', "", s)
    nl = "\r\n" if "\r\n" in s else "\n"
    rel = "/" if p == "404.html" else ("../" if "/" in p else "")
    link = f'<link rel="stylesheet" href="{rel}{ver("assets/css/site-editorial.css")}">'
    tag = f'<script src="{rel}{ver("assets/js/site-header.js")}"></script>'
    s = s.replace("</head>", link + nl + "</head>", 1) if nl + link not in s else s
    s = re.sub(r"(<body[^>]*>)", lambda m: m[1] + nl + tag, s, count=1)
    # 顶栏样式提前加载；文件名不带哈希的脚本/样式一律加内容版本号，避免浏览器用一年前的旧缓存
    s = re.sub(r'\r?\n?<link rel="preload" as="style" href="[^"]*home-editorial\.css[^>]*>', "", s)
    # 仅当页面真正以 stylesheet 引用 home-editorial.css（目前仅 index.html）时才预载，避免空预载与浏览器警告
    if re.search(r'rel="stylesheet" href="[^"]*home-editorial\.css', s):
        s = s.replace(link, f'<link rel="preload" as="style" href="{rel}{ver("assets/css/home-editorial.css")}">' + nl + link, 1)
    if p == "db.html":
        def bust(m):
            f = m[2]
            if re.search(r"\.[0-9a-f]{8}\.(?:js|css)$", f) or f.startswith(("http", "//")) or not (ROOT / f).is_file():
                return m[0]
            return f'{m[1]}"{ver(f)}"'
        s = re.sub(r'((?:src|href)=)"([^"?]+\.(?:js|css))(?:\?[^"]*)?"', bust, s)
    if p == "thinktanks.html":
        for f in ("assets/js/thinktank-advice.js", "assets/data/thinktank-advice.json"):
            s = re.sub(re.escape(f) + r'(?:\?v=[0-9a-f]+)?"', ver(f) + '"', s)
    if p == "papers.html":
        for f in ("portal.polish.css", "papers.js"):
            s = re.sub(re.escape(f) + r'(?:\?v=[0-9a-f]+)?"', ver(f) + '"', s)
    emit(p, s)

if CHECK and stale:
    sys.exit("以下文件未按首页主题生成，请运行 python3 scripts/build-site-theme.py：" + " ".join(stale))
print("ok" if CHECK else f"updated {len(stale)} files")
