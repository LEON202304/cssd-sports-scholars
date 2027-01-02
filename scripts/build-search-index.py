#!/usr/bin/env python3
"""生成全局搜索索引 assets/data/search-index.json（首页与子页面的搜索框按需加载）。

数据来源：scholars-chunk-*.js（学者）、学者所属单位（机构）、sports-cnki-data*.js（期刊）、
nssf2026.html（2026 国社科立项）、data/search-aliases.json（别名词典）。
用法：python3 scripts/build-search-index.py [--check]
"""
import glob, json, pathlib, re, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/data/search-index.json"

def load_js_array(p):
    t = p.read_text(encoding="utf-8")
    return json.loads(t[t.index("=") + 1:].strip().rstrip(";"))

_PY = None
def _pytab():
    """读取 sports-univ-catalog.<hash>.js 的拼音表（scripts/build-pinyin.py 生成），与数据库检索 cssdSearchRank 同源。"""
    global _PY
    if _PY is None:
        src = pathlib.Path(glob.glob(str(ROOT / "sports-univ-catalog.*.js"))[0]).read_text("utf-8")
        tab = json.loads(re.search(r"var CSSD_PY_TABLE=(\".*?\");", src).group(1))
        alt = json.loads(re.search(r"var CSSD_PY_ALT=(\{.*?\});", src).group(1))
        sur = json.loads(re.search(r"var CSSD_PY_SURNAME=(\{.*?\});", src).group(1))
        py = {}
        for part in tab.split(" "):
            k, v = part.split(":", 1)
            for c in v:
                py.setdefault(c, [k])
        _PY = (py, alt, sur)
    return _PY

def py_syl(name, en):
    """'王家宏' -> 'wang jia hong'：逐字拼音，多读音用 / 分隔（姓氏读音在前）。
    表内缺字时退回英文名字段。前端按此做全拼、首字母与混合匹配。"""
    py, alt, sur = _pytab()
    out = []
    for i, c in enumerate(name):
        o = list(dict.fromkeys((sur.get(c, []) if i == 0 else []) + py.get(c, []) + alt.get(c, [])))
        if not o:
            parts = [w for w in re.split(r"[^a-z]+", (en or "").lower()) if w]
            return " ".join(parts) if len(parts) == len(name) else ""
        out.append("/".join(o))
    return " ".join(out)

def build():
    scholars, inst = {}, {}
    for f in sorted(glob.glob(str(ROOT / "scholars-chunk-*.js"))):
        if f.endswith("loader.js"):
            continue
        for s in load_js_array(pathlib.Path(f)):
            if not s.get("n") or s["id"] in scholars:
                continue
            org = s.get("institution") or ""
            kw = " ".join(x for x in [s.get("dL"), s.get("r"), s.get("dept")] if x)
            scholars[s["id"]] = {"t": "s", "id": s["id"], "n": s["n"], "o": org,
                                 "ti": s.get("title") or "", "k": kw[:80] + (" 运动医学与康复" if s.get("disc") == "rehab" else ""),  # 旧称仍可检索
                                 "p": py_syl(s["n"], s.get("e")),
                                 "h": len(s.get("hats") or [])}
            if org:
                i = inst.setdefault(org, {"t": "i", "n": org, "a": set(), "c": 0})
                i["c"] += 1
                if s.get("s") and s["s"] != org:
                    i["a"].add(s["s"])
    jn = set()
    for f in glob.glob(str(ROOT / "sports-cnki-data*.js")):
        m = re.search(r"var CNKI_JNL=(\[.*?\]);", pathlib.Path(f).read_text(encoding="utf-8"))
        if m:
            jn.update(json.loads(m.group(1)))
    t = (ROOT / "nssf2026.html").read_text(encoding="utf-8")
    proj = json.loads(re.search(r"const DATA = (\[.*?\]);", t, re.S).group(1))
    aliases = json.loads((ROOT / "data/search-aliases.json").read_text(encoding="utf-8"))
    items = sorted(scholars.values(), key=lambda x: x["id"])
    items += [{"t": "i", "n": k, "a": sorted(v["a"]), "c": v["c"]}
              for k, v in sorted(inst.items(), key=lambda kv: -kv[1]["c"])]
    items += [{"t": "j", "n": j} for j in sorted(jn)]
    items += [{"t": "p", "n": p["title"], "w": p["who"], "o": p["org"], "ti": p["cat"], "y": 2026}
              for p in proj]
    for it in items:  # 去掉空字段，压缩体积
        for k in [k for k, v in it.items() if v in ("", [], 0) and k not in ("id",)]:
            del it[k]
    orgs, titles, org_idx, title_idx = [], [], {}, {}
    for it in items:
        if "o" in it:
            val = it["o"]
            idx = org_idx.get(val)
            if idx is None:
                idx = len(orgs)
                orgs.append(val)
                org_idx[val] = idx
            it["o"] = idx
        if "ti" in it:
            val = it["ti"]
            idx = title_idx.get(val)
            if idx is None:
                idx = len(titles)
                titles.append(val)
                title_idx[val] = idx
            it["ti"] = idx
    return json.dumps({"v": 2, "aliases": aliases, "orgs": orgs, "titles": titles, "items": items},
                      ensure_ascii=False, separators=(",", ":")) + "\n"

if __name__ == "__main__":
    data = build()
    if "--check" in sys.argv:
        ok = OUT.exists() and OUT.read_text(encoding="utf-8") == data
        print("search-index: OK" if ok else "search-index: 过期，请运行 python3 scripts/build-search-index.py")
        sys.exit(0 if ok else 1)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(data, encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)} ({len(data.encode())//1024} KB)")
