#!/usr/bin/env python3
"""门禁渲染验收：pageerror / 4xx / 四视口溢出 / 七路由 / 详情弹窗 / KPI / 学者卡 / 封面图。

用法：python3 scripts/preflight_render.py [--base URL] [--chromium PATH]
退出码 0 = 全绿。
"""
import argparse
import json
import os
import sys

from playwright.sync_api import sync_playwright

VIEWPORTS = [(320, 800), (375, 812), (768, 1024), (1280, 900)]
ROUTES = ["scholars", "institutions", "projects", "journals", "classify", "hats", "home", "confcal"]
KPI_CELLS = 6


def probe(pg, base):
    """单页探测：返回实测数据。"""
    errs, bad = [], []
    pg.on("pageerror", lambda e: errs.append(str(e)[:120]))
    pg.on("response", lambda r: bad.append((r.status, r.url.split("/")[-1][:40])) if r.status >= 400 else None)
    pg.goto(base, wait_until="load")
    pg.wait_for_timeout(3500)  # 等数据装配 + 懒加载策略生效

    info = pg.evaluate(
        """() => ({
        doc: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
        body: document.body.scrollWidth,
        kpi: (document.querySelector('#sp-metrics') || {}).innerText || '',
        kpiCells: document.querySelectorAll('#sp-metrics > *').length,
        fprov: document.querySelectorAll('#fprov option').length,
        go: typeof go,
        scan: window.S ? window.S.length : 0,
        coverImgs: Array.from(document.querySelectorAll('.wx-lead-media img, .wx-mid-media img, .wx-item-thumb img'))
            .map(i => ({ w: i.naturalWidth, lazy: i.getAttribute('loading') || '' }))
      })"""
    )

    # 七路由
    route_hits = {}
    for r in ROUTES:
        try:
            pg.evaluate("(r) => { if (typeof go === 'function') go(r); }", r)
            pg.wait_for_timeout(700)
            route_hits[r] = pg.evaluate("() => Array.from(document.querySelectorAll('.vw.on')).map(e => e.id)")
        except Exception as exc:  # noqa: BLE001
            route_hits[r] = [f"ERR:{exc}"]

    # 学者卡 + 详情弹窗
    pg.evaluate("() => { if (typeof go === 'function') go('scholars'); }")
    pg.wait_for_timeout(2000)
    cards = pg.evaluate("() => document.querySelectorAll('#vw-scholars .sc2, #vw-scholars table tbody tr').length")
    modal = pg.evaluate(
        """() => {
        const c = document.querySelector('#vw-scholars .sc2') || document.querySelector('#vw-scholars table tbody tr');
        if (!c) return 'no-card';
        c.click();
        const o = document.querySelector('#ov');
        if (!o) return 'no-ov';
        const st = getComputedStyle(o);
        return (st.visibility === 'visible' && st.display !== 'none') ? 'visible' : st.display + '/' + st.visibility;
      }"""
    )
    return {"info": info, "routes": route_hits, "cards": cards, "modal": modal, "errs": errs, "bad": bad}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://localhost:8811/db.html")
    ap.add_argument("--chromium", default="/usr/local/bin/chromium")
    args = ap.parse_args()

    failures = []
    with sync_playwright() as p:
        # 本地默认用系统 Chromium；CI 里没装系统浏览器时回落到 Playwright 自带内核
        exe = args.chromium if args.chromium and os.path.exists(args.chromium) else None
        browser = p.chromium.launch(executable_path=exe, args=["--no-sandbox"])
        for w, h in VIEWPORTS:
            pg = browser.new_page(viewport={"width": w, "height": h})
            r = probe(pg, args.base)
            info = r["info"]
            overflow = info["doc"] - info["client"]
            row = {
                "viewport": w,
                "scrollWidth": info["doc"],
                "client": info["client"],
                "overflow": overflow,
                "kpiCells": info["kpiCells"],
                "kpi": " ".join(info["kpi"].split())[:70],
                "fprov": info["fprov"],
                "go": info["go"],
                "S": info["scan"],
                "cards": r["cards"],
                "modal": r["modal"],
                "coverNoSize": len([c for c in info["coverImgs"] if c["w"] == 0 and c["lazy"] != "lazy"]),
                "errs": len(r["errs"]),
                "4xx": len(r["bad"]),
            }
            print(json.dumps(row, ensure_ascii=False))
            if overflow != 0:
                failures.append(f"{w}px 横向溢出 {overflow}px")
            if info["kpiCells"] < KPI_CELLS:
                failures.append(f"{w}px KPI 仅 {info['kpiCells']} 格")
            if info["go"] != "function":
                failures.append(f"{w}px go 缺失")
            if r["cards"] == 0:
                failures.append(f"{w}px 学者卡为 0")
            if r["modal"] not in ("visible",):
                failures.append(f"{w}px 详情弹窗异常：{r['modal']}")
            if row["errs"]:
                failures.append(f"{w}px pageerror {row['errs']} 条")
            if row["4xx"]:
                failures.append(f"{w}px 4xx/5xx {row['4xx']} 条")
            if row["coverNoSize"]:
                failures.append(f"{w}px 封面图有 {row['coverNoSize']} 张非懒加载却 naturalWidth=0")
            if w == 1280:  # 七路由只需在桌面判定一次
                expect = {
                    "scholars": "vw-scholars", "institutions": "vw-institutions", "projects": "vw-projects",
                    "journals": "vw-journals", "classify": "vw-classify", "hats": "vw-hats", "home": "vw-home", "confcal": "vw-confcal",
                }
                for route, view in expect.items():
                    if view not in r["routes"].get(route, []):
                        failures.append(f"路由 {route} 未命中 {view}（实际 {r['routes'].get(route)}）")
                print("routes:", json.dumps({k: v for k, v in r["routes"].items()}, ensure_ascii=False))
            pg.close()
        browser.close()

    if failures:
        print("\n✗ 渲染验收未通过：")
        for f in failures:
            print("  -", f)
        sys.exit(1)
    print("\n✓ 渲染验收全绿（pageerror 0 / 4xx 0 / 四视口无溢出 / 七路由通 / 详情弹窗可见）")


if __name__ == "__main__":
    main()
