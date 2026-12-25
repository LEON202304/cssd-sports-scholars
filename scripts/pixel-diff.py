#!/usr/bin/env python3
"""逐像素比对两组截图（scripts/visual-regression.mjs 的产物）。

用法：
    python3 scripts/pixel-diff.py /tmp/shot-before /tmp/shot-after \
        --out docs/reports/visual-diff.md [--threshold 0.001]

口径：
    - 同尺寸逐像素比较，单像素任一通道差 > 8 记为「差异像素」
    - 差异率 = 差异像素 / 总像素；≤ threshold（默认 0.1%）判定为无损
    - 同时输出最大差异区块（8×8 网格中最差的一个），便于定位
"""
import sys
import os
import argparse

import numpy as np
from PIL import Image


def compare(a_path, b_path):
    a = Image.open(a_path).convert("RGB")
    b = Image.open(b_path).convert("RGB")
    # 超大整页图先等比缩小，避免内存爆炸（长图不影响首屏观感判定）
    max_side = 1600
    if max(a.size) > max_side:
        scale = max_side / max(a.size)
        a = a.resize((max(1, int(a.size[0] * scale)), max(1, int(a.size[1] * scale))))
        b = b.resize(a.size)
    if a.size != b.size:
        return {"resized": True, "a": a.size, "b": b.size, "ratio": 1.0, "worst": (-1, -1)}
    na = np.asarray(a, dtype=np.int16)
    nb = np.asarray(b, dtype=np.int16)
    d = np.abs(na - nb).max(axis=2)
    mask = d > 8
    total = mask.size
    ratio = float(mask.sum()) / total if total else 0.0
    worst = (-1, -1)
    worst_v = -1
    gh, gw = 8, 8
    hs, ws = a.size[1] // gh, a.size[0] // gw
    for gy in range(gh):
        for gx in range(gw):
            blk = mask[gy * hs:(gy + 1) * hs, gx * ws:(gx + 1) * ws]
            v = float(blk.mean()) if blk.size else 0.0
            if v > worst_v:
                worst_v = v
                worst = (gx, gy)
    return {"resized": False, "ratio": ratio, "worst": worst, "worst_v": worst_v, "size": a.size}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("before")
    ap.add_argument("after")
    ap.add_argument("--out", default="")
    ap.add_argument("--threshold", type=float, default=0.001)
    ap.add_argument("--include-full", action="store_true", help="同时比对整页长图（默认只比首屏）")
    args = ap.parse_args()

    names = sorted(
        f
        for f in os.listdir(args.before)
        if f.endswith(".png") and (args.include_full or "-full" not in f)
    )
    rows = []
    bad = 0
    for n in names:
        pa = os.path.join(args.before, n)
        pb = os.path.join(args.after, n)
        if not os.path.exists(pb):
            rows.append((n, "缺失", "", ""))
            bad += 1
            continue
        r = compare(pa, pb)
        if r["resized"]:
            rows.append((n, f"尺寸不同 {r['a']} vs {r['b']}", "", ""))
            bad += 1
            continue
        ok = r["ratio"] <= args.threshold
        if not ok:
            bad += 1
        rows.append((n, f"{r['ratio'] * 100:.4f}%", f"{r['worst']}", "✓" if ok else "✗"))

    lines = ["| 截图 | 差异像素率 | 最差区块(gx,gy) | 判定 |", "|---|---:|---|---|"]
    for n, ratio, worst, verdict in rows:
        lines.append(f"| {n} | {ratio} | {worst} | {verdict} |")
    text = "\n".join(lines)
    print(text)
    print(f"\n共 {len(names)} 张，未通过 {bad} 张（阈值 {args.threshold * 100:.2f}%）")
    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            f.write("# 视觉回归逐像素比对\n\n" + text + "\n")
    sys.exit(0 if bad == 0 else 1)


if __name__ == "__main__":
    main()
