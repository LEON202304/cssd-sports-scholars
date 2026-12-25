#!/usr/bin/env python3
"""视觉审核基线：过期倒计时、空破折号、来源星标、学科图标对比度、右下角浮钮遮挡。

用法：python3 scripts/audit-visual.py [--base URL] [--chromium PATH]
退出码 0 = 全绿。
"""
import argparse
import os
import sys

from playwright.sync_api import sync_playwright


def rel_luminance(rgb):
    def chan(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (chan(x) for x in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    l1, l2 = rel_luminance(a), rel_luminance(b)
    lighter, darker = max(l1, l2), min(l1, l2)
    return (lighter + 0.05) / (darker + 0.05)


def parse_rgb(value):
    text = str(value or "").strip()
    if text.startswith("color(srgb"):
        parts = text[text.find(" ") + 1 :].rstrip(")").split()
        return tuple(int(round(float(p) * 255)) for p in parts[:3])
    nums = [int(float(x)) for x in text.replace("rgba(", "").replace("rgb(", "").replace(")", "").split(",")[:3]]
    return tuple(nums)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:8811/index.html")
    ap.add_argument("--chromium", default=os.environ.get("CHROMIUM", "/usr/bin/google-chrome"))
    args = ap.parse_args()
    fails = []

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=args.chromium, args=["--no-sandbox"])
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        page.goto(args.base, wait_until="load")
        page.wait_for_timeout(4500)

        digits = page.evaluate(
            """() => {
              const box = document.querySelector('#confcal .cssd-cal-count');
              if (!box || box.hidden) return '';
              return [...document.querySelectorAll('#confcal .cal-digit')].map(e => (e.textContent || '').trim()).join(' ');
            }"""
        )
        if digits.replace(" ", "") == "00000000" or "00 00 00 00" in (page.inner_text("body") or ""):
            # body text may contain unrelated zeros; the countdown digits are the assertion.
            if digits.replace(" ", "") == "00000000":
                fails.append("expired countdown still shows 00 00 00 00")
        badge = page.evaluate("() => (document.querySelector('#cal-hero-badge')||{}).textContent || ''")
        title = page.evaluate("() => (document.querySelector('#cal-hero-title')||{}).textContent || ''")
        if "即将召开" in badge and "2026年11月" in (page.evaluate("() => (document.querySelector('#cal-pill-time')||{}).textContent || ''")):
            fails.append(f"featured conference still marked upcoming after end: {title}")

        page.evaluate("() => typeof go === 'function' && go('journals')")
        page.wait_for_timeout(800)
        dash_tabs = page.evaluate(
            """() => [...document.querySelectorAll('.jnl-tab-cnt')].filter(el => !el.hidden && (el.textContent || '').trim() === '—').length"""
        )
        if dash_tabs:
            fails.append(f"journal tab still shows bare dash count: {dash_tabs}")

        page.evaluate("() => typeof go === 'function' && go('scholars')")
        page.wait_for_timeout(1800)
        star_imports = page.evaluate(
            """() => [...document.querySelectorAll('.sp-star')].filter(el => /官网导入/.test((el.parentElement && el.parentElement.textContent) || '')).length"""
        )
        if star_imports:
            fails.append(f"import-source hats still use .sp-star: {star_imports}")

        opened = page.evaluate(
            """() => {
              const card = [...document.querySelectorAll('#vw-scholars .sc2')].find(el => /官网/.test(el.textContent || '')) || document.querySelector('#vw-scholars .sc2');
              if (!card) return false;
              card.click();
              return true;
            }"""
        )
        page.wait_for_timeout(600)
        if opened:
            empty_rows = page.evaluate(
                """() => {
                  const kv = document.querySelector('#ov .sd-kv');
                  if (!kv) return [];
                  const bad = [];
                  [...kv.querySelectorAll('span')].forEach(sp => {
                    if ((sp.textContent || '').trim() === '—') bad.push(sp.previousElementSibling ? sp.previousElementSibling.textContent : '—');
                  });
                  const dir = [...document.querySelectorAll('#ov .sd-action')].find(b => /同方向/.test(b.textContent || ''));
                  if (dir && !String(dir.getAttribute('data-term') || '').trim()) bad.push('同方向学者');
                  return bad;
                }"""
            )
            if empty_rows:
                fails.append("scholar modal empty dash fields: " + ", ".join(empty_rows))
            page.evaluate("() => typeof closeMod === 'function' && closeMod()")

        page.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
        page.wait_for_timeout(400)
        overlap = page.evaluate(
            """() => {
              const btn = document.querySelector('#backToTop');
              if (!btn) return [];
              const br = btn.getBoundingClientRect();
              if (br.width < 2 || br.height < 2) return [];
              const hits = [];
              document.querySelectorAll('#vw-scholars .sc2').forEach(card => {
                const r = card.getBoundingClientRect();
                const ox = Math.min(br.right, r.right) - Math.max(br.left, r.left);
                const oy = Math.min(br.bottom, r.bottom) - Math.max(br.top, r.top);
                if (ox > 1 && oy > 1) hits.push(card.id || 'card');
              });
              return hits;
            }"""
        )
        if overlap:
            fails.append("back-to-top overlaps scholar cards: " + ", ".join(overlap[:4]))

        page.evaluate("() => typeof go === 'function' && go('disciplines')")
        page.wait_for_timeout(800)
        samples = page.evaluate(
            """() => [...document.querySelectorAll('#vw-disciplines .l3-disc-icon-wrap')].slice(0, 4).map(el => {
              const cs = getComputedStyle(el);
              return { fg: cs.color, bg: cs.backgroundColor };
            })"""
        )
        if len(samples) < 4:
            fails.append(f"discipline icons missing: {len(samples)}")
        for i, sample in enumerate(samples):
            ratio = contrast(parse_rgb(sample["fg"]), parse_rgb(sample["bg"]))
            if ratio < 4.5:
                fails.append(f"discipline icon {i} contrast {ratio:.2f} < 4.5 ({sample})")

        # Direct #journals must render cards without a TDZ error.
        jpage = browser.new_page(viewport={"width": 1280, "height": 800})
        jerrs = []
        jpage.on("pageerror", lambda e: jerrs.append(str(e)))
        jpage.goto(args.base.split("#")[0] + "#journals", wait_until="load")
        jpage.wait_for_timeout(2500)
        jcards = jpage.evaluate("() => document.querySelectorAll('#vw-journals .jnl-cn-card').length")
        if jerrs:
            fails.append("direct #journals pageerror: " + jerrs[0][:160])
        if jcards < 1:
            fails.append(f"direct #journals rendered no journal cards: {jcards}")
        nav = jpage.evaluate("""() => {
          const btn = document.querySelector('header.sp-header button[data-route="journals"]');
          return btn ? {active: btn.classList.contains('active'), current: btn.getAttribute('aria-current')} : null;
        }""")
        if not nav or not nav["active"] or nav["current"] != "page":
            fails.append(f"direct #journals nav not marked current: {nav}")
        jpage.close()

        origin = args.base.split("/index.html")[0]
        for path in ("/thinktanks.html", "/scholar/1.html"):
            sp = browser.new_page(viewport={"width": 1280, "height": 800})
            bad = []
            cons = []
            sp.on("response", lambda r: bad.append(r.url) if r.status >= 400 else None)
            sp.on("console", lambda m: cons.append(m.text) if m.type == "error" else None)
            sp.goto(origin + path, wait_until="load")
            sp.wait_for_timeout(1200)
            if bad:
                fails.append(path + " 404: " + ", ".join(bad[:3]))
            csp = [c for c in cons if "Content Security Policy" in c or "CSP" in c or "favicon" in c]
            if csp:
                fails.append(path + " CSP: " + csp[0][:160])
            sp.close()

        np = browser.new_page(viewport={"width": 390, "height": 844})
        np.goto(origin + "/nssf2026.html", wait_until="load")
        np.wait_for_timeout(800)
        overflow = np.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
        if overflow > 1:
            fails.append(f"nssf2026.html 390px horizontal overflow {overflow}")
        np.close()

        spage = browser.new_page(viewport={"width": 1280, "height": 800})
        spage.goto(args.base.split("#")[0] + "#scholars", wait_until="load")
        spage.wait_for_timeout(2500)
        prov = spage.evaluate("() => document.querySelectorAll('#fprov option').length")
        if prov <= 1:
            fails.append(f"#fprov option count {prov} <= 1")
        spage.fill("#qinp", "刘")
        spage.wait_for_timeout(400)
        covered = spage.evaluate("""() => {
          const box = document.querySelector('#qsugg');
          const btn = document.querySelector('#vw-scholars button.chip.clr');
          if (!box || !btn || getComputedStyle(box).display === 'none') return false;
          const a = box.getBoundingClientRect(), b = btn.getBoundingClientRect();
          const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          return ox > 1 && oy > 1;
        }""")
        if covered:
            fails.append("#qsugg overlaps clear-filter button")
        spage.keyboard.press("Enter")
        spage.wait_for_timeout(200)
        still = spage.evaluate("() => getComputedStyle(document.querySelector('#qsugg')).display !== 'none'")
        if still:
            fails.append("#qsugg stayed open after Enter")
        spage.close()

        browser.close()

    if fails:
        print("✗ audit-visual failed:")
        for f in fails:
            print(" -", f)
        sys.exit(1)
    print("✓ audit-visual passed")


if __name__ == "__main__":
    main()
