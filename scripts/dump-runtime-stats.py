#!/usr/bin/env python3
"""生成部署期统计快照 data/stats.json。

口径（见 docs/team-operating-standard.md §7）：页面 KPI 一律来自本快照，
不在运行时现算；快照写清生成时间、来源 URL/文件与各计数字段。

用法：
  python3 scripts/dump-runtime-stats.py --base http://localhost:8811/db.html
  python3 scripts/dump-runtime-stats.py --base https://tiyuxueren.com/index.html --out data/stats.json
"""
import argparse
import datetime
import json
import pathlib

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://localhost:8811/db.html")
    ap.add_argument("--out", default="data/stats.json")
    ap.add_argument("--chromium", default="/usr/local/bin/chromium")
    args = ap.parse_args()

    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=args.chromium, args=["--no-sandbox"]) if pathlib.Path(args.chromium).exists() else p.chromium.launch()
        pg = b.new_page(viewport={"width": 1280, "height": 900})
        pg.goto(args.base, wait_until="load")
        pg.wait_for_function("window.S && window.S.length > 6000", timeout=60000)
        pg.wait_for_timeout(3500)
        data = pg.evaluate(
            """() => {
            const S = window.S || [];
            const insts = new Set(S.map(s => s.institution || s.inst).filter(Boolean));
            let jc = 0, ji = 0;
            try { jc = (typeof JNL_CN !== 'undefined' ? JNL_CN.length : 0); } catch (e) {}
            try { ji = (typeof JNL_INT !== 'undefined' ? JNL_INT.length : 0); } catch (e) {}
            const nopss = (typeof NOPSS_SPORTS_PROJECTS !== 'undefined' && NOPSS_SPORTS_PROJECTS.length) || 0;
            return {
              scholars: S.length,
              institutions: insts.size,
              journals: jc + ji,
              journals_cn: jc,
              journals_intl: ji,
              nopss_projects: nopss,
              moe_projects: (window.MOE_SPORTS_PROJECTS || []).length,
              nopss_new_scholar: (typeof NOPSS_SPORTS_PROJECTS !== 'undefined' ? NOPSS_SPORTS_PROJECTS.filter(r => r.scholarMatched === 'auto_added').length : 0),
              nopss_matched_scholar: (typeof NOPSS_SPORTS_PROJECTS !== 'undefined' ? NOPSS_SPORTS_PROJECTS.filter(r => r.scholarMatched && r.scholarMatched !== 'auto_added').length : 0),
              by_disc: S.reduce((m, s) => { const k = s.disc || ''; m[k] = (m[k] || 0) + 1; return m; }, {}),
              kpi_text: (document.querySelector('#sp-metrics') || {}).innerText || ''
            };
          }"""
        )
        b.close()

    snap = {
        "generated_at": datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).isoformat(timespec="seconds"),
        "source": args.base,
        "method": "headless Chromium 读取运行时全局量（window.S / NOPSS_SPORTS_PROJECTS / JNL_CN / JNL_INT）",
        "counts": {
            "scholars": data["scholars"],
            "institutions": data["institutions"],
            "journals": data["journals"],
            "journals_cn": data["journals_cn"],
            "journals_intl": data["journals_intl"],
            "nopss_projects": data["nopss_projects"],
            "moe_projects": data["moe_projects"],
            "nopss_new_scholar": data["nopss_new_scholar"],
            "nopss_matched_scholar": data["nopss_matched_scholar"],
            "disc_groups": 4,
            "undergrad_majors": 18,
        },
        "byDisc": data["by_disc"],
        "kpi_text": " ".join(data["kpi_text"].split()),
    }
    out_prev = ROOT / args.out
    if out_prev.exists():  # 保留快照中其他工具写入的字段（如 legacy_monolith）
        prev = json.loads(out_prev.read_text(encoding="utf-8"))
        snap = {**prev, **snap}
    out = ROOT / args.out
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(snap, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(snap, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
