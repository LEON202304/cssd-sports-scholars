#!/usr/bin/env python3
"""从公众号“人物志”合集同步新文章到 wechat-articles.json（含 2.35:1 封面）。

只收录比现有最新一篇人物志更新的文章：早先未收录或已下架的旧文不会被补回。
首页按日期排序，最新一篇自动进左侧头条，其后三篇进右侧。
用法：python3 scripts/sync-rwz.py [--dry-run]
"""
import datetime, html, io, json, pathlib, re, sys, urllib.parse
import requests
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "wechat-articles.json"
BIZ, ALBUM_ID = "MzU0MjM4MzY2Ng==", "4746184274632949768"
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
      "Referer": "https://mp.weixin.qq.com/"}
TZ = datetime.timezone(datetime.timedelta(hours=8))


def album():
    params = {"action": "getalbum", "__biz": BIZ, "album_id": ALBUM_ID, "count": 20, "f": "json"}
    while True:
        r = requests.get("https://mp.weixin.qq.com/mp/appmsgalbum", params=params, headers=UA, timeout=30)
        r.raise_for_status()
        resp = r.json()["getalbum_resp"]
        items = resp.get("article_list") or []
        items = items if isinstance(items, list) else [items]
        yield from items
        if str(resp.get("continue_flag")) != "1" or not items:
            return
        params.update(begin_msgid=items[-1]["msgid"], begin_itemidx=items[-1]["itemidx"])


def article(item):
    """读取文章页，返回 (记录, 封面图)。任何字段缺失都抛错，不写半条记录。"""
    q = urllib.parse.parse_qs(urllib.parse.urlparse(item["url"]).query)
    url = "https://mp.weixin.qq.com/s?" + urllib.parse.urlencode({k: q[k][0] for k in ("__biz", "mid", "idx", "sn")}, safe="=")
    page = requests.get(item["url"].replace("http://", "https://").split("#")[0], headers=UA, timeout=60).text
    cover = re.search(r'(?:cdn_url_235_1|msg_cdn_url)\s*=\s*"([^"]+)"', page)[1]
    desc = html.unescape(re.search(r'property="og:description" content="([^"]*)"', page)[1]).strip()
    desc = re.sub(r"^体育学人\s*·\s*人物志\s*[｜|]\s*", "", desc)
    if not desc:
        raise ValueError("摘要为空")
    img = requests.get(cover, headers=UA, timeout=60)
    img.raise_for_status()
    im = Image.open(io.BytesIO(img.content)).convert("RGB")
    if im.width > 1280:
        im = im.resize((1280, round(im.height * 1280 / im.width)), Image.LANCZOS)
    date = datetime.datetime.fromtimestamp(int(item["create_time"]), TZ).date().isoformat()
    aid = f'wx-{date.replace("-", "")}-{q["mid"][0]}-{q["idx"][0]}'
    rec = {"id": aid, "title": item["title"], "summary": desc, "cover": f"assets/wechat/{aid}.jpg",
           "coverW": im.width, "coverH": im.height, "url": url, "date": date,
           "read": "", "like": "", "column": "人物志", "featured": True}
    return rec, im


def main():
    data = json.loads(DATA.read_text(encoding="utf-8"))
    arts = data["articles"]
    latest = max(a["date"] for a in arts if a.get("column") == "人物志")
    titles = {a["title"] for a in arts}
    new, failed = [], 0
    for item in album():
        date = datetime.datetime.fromtimestamp(int(item["create_time"]), TZ).date().isoformat()
        if date < latest or item["title"] in titles:
            continue
        try:
            new.append(article(item))
        except Exception as e:  # 单篇失败不影响其余
            failed += 1
            print(f"跳过 {item['title']}: {e!r}", file=sys.stderr)
    for rec, im in new:
        print("新增", rec["date"], rec["title"])
        if "--dry-run" not in sys.argv:
            out = ROOT / rec["cover"]
            im.save(out, quality=88, optimize=True)
            im.save(out.with_suffix(".webp"), quality=84, method=6)
            # db.html 的 <picture> 首选 AVIF，缺文件会直接显示裂图
            im.save(out.with_suffix(".avif"), quality=60)
    if not new:
        print("人物志已是最新", latest)
    elif "--dry-run" not in sys.argv:
        data["articles"] = sorted([r for r, _ in new], key=lambda a: a["date"], reverse=True) + arts
        data["updatedAt"] = datetime.datetime.now(TZ).date().isoformat()
        DATA.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
