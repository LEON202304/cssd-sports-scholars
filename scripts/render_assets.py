import os
from PIL import Image, ImageDraw, ImageFont

SERIF_BOLD = "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"
SANS_BOLD = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
SANS_REG = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"

# Locked cssd-light tokens
BRAND_900 = "#0A2A43"
BRAND_700 = "#14476E"
BRAND_500 = "#2C6E9E"
ACCENT = "#2E9A89"
GOLD = "#C8A24B"
BG = "#F5F7FA"
CARD = "#FFFFFF"
TEXT = "#1A2332"
MUTED = "#5B6575"
MUTED2 = "#8A93A3"
LINE = "#E6EAF0"

def font(path, size):
    return ImageFont.truetype(path, size)

def draw_og_image(out_path):
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)

    # Subtle background grid
    for x in range(0, W, 40):
        d.line([(x, 0), (x, H)], fill="#EEF2F6", width=1)
    for y in range(0, H, 40):
        d.line([(0, y), (W, y)], fill="#EEF2F6", width=1)

    # Main white academic card
    pad = 36
    card_box = [pad, pad, W - pad, H - pad]
    d.rounded_rectangle(card_box, radius=16, fill=CARD, outline=LINE, width=2)

    # Left vertical brand bar inside card
    d.rectangle([pad, pad + 16, pad + 8, pad + 260], fill=BRAND_900)
    d.rectangle([pad, pad + 260, pad + 8, pad + 420], fill=BRAND_500)
    d.rectangle([pad, pad + 420, pad + 8, H - pad - 16], fill=ACCENT)

    # Right-side restrained geometric academic motif
    cx, cy = 980, 250
    for r, col in [(175, "#EEF3F8"), (130, "#E4ECF4"), (85, "#DAE6F2")]:
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=col, width=2)
    # Crosshair & subtle scholar-node dots
    d.line([(cx - 195, cy), (cx + 195, cy)], fill="#EDF2F7", width=1)
    d.line([(cx, cy - 195), (cx, cy + 195)], fill="#EDF2F7", width=1)
    for px, py, pr, pcol in [
        (cx - 85, cy - 45, 7, BRAND_500),
        (cx + 68, cy - 72, 6, ACCENT),
        (cx + 92, cy + 38, 7, BRAND_900),
        (cx - 30, cy + 78, 5, GOLD),
        (cx, cy, 9, BRAND_900),
    ]:
        d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=pcol)
    # Subtle connecting lines between nodes
    d.line([(cx, cy), (cx - 85, cy - 45)], fill="#CBD8E6", width=2)
    d.line([(cx, cy), (cx + 68, cy - 72)], fill="#CBE5E0", width=2)
    d.line([(cx, cy), (cx + 92, cy + 38)], fill="#CBD8E6", width=2)
    d.line([(cx, cy), (cx - 30, cy + 78)], fill="#E8DFC5", width=2)

    # Top pill tag
    x0 = 96
    pill_box = [x0, 82, x0 + 368, 118]
    d.rounded_rectangle(pill_box, radius=18, fill="#EEF4F9", outline="#D5E3F0", width=1)
    d.text((x0 + 18, 90), "CHINA SPORTS SCHOLAR DATABASE · CSSD", font=font(SANS_BOLD, 14), fill=BRAND_700)

    # Main Title & Subtitle
    d.text((x0, 140), "体育学人", font=font(SERIF_BOLD, 78), fill=BRAND_900)
    d.text((x0 + 2, 240), "中国体育学术资源数据库", font=font(SANS_BOLD, 30), fill=BRAND_700)
    d.text((x0 + 2, 288), "学者名录 · 院校与学位点 · 国家社科基金 · 学术动态 · 人物志", font=font(SANS_REG, 20), fill=MUTED)

    # Horizontal divider before KPI strip
    d.line([(x0, 356), (W - 88, 356)], fill=LINE, width=2)

    # KPI Strip (verified live stats from tiyuxueren.com meta)
    kpis = [
        ("6,259", "收录学者与运动医学专家", BRAND_900),
        ("594", "覆盖高校、医院与科研机构", BRAND_500),
        ("3,164", "国家社科基金项目记录", ACCENT),
    ]
    col_w = 315
    for idx, (num, label, bar_col) in enumerate(kpis):
        kx = x0 + idx * col_w
        if idx > 0:
            d.line([(kx - 28, 384), (kx - 28, 492)], fill=LINE, width=2)
        d.rectangle([kx, 386, kx + 36, 390], fill=bar_col)
        d.text((kx, 400), num, font=font(SANS_BOLD, 48), fill=BRAND_900)
        d.text((kx, 464), label, font=font(SANS_REG, 18), fill=MUTED)

    # Footer bar inside card
    d.line([(x0, 526), (W - 88, 526)], fill="#EEF2F6", width=1)
    d.text((x0, 542), "公开来源可核验 · 面向体育学研究者、硕博生与体育院校", font=font(SANS_REG, 16), fill=MUTED2)
    d.text((W - 285, 541), "www.tiyuxueren.com", font=font(SANS_BOLD, 18), fill=BRAND_500)

    img.save(out_path, "PNG", optimize=True)


def draw_default_cover(out_path, tag, title, subtitle, accent_col, motif_type):
    W, H = 1200, 400
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)

    # Subtle dot/line background
    for x in range(40, W, 60):
        d.line([(x, 0), (x, H)], fill="#EFF3F7", width=1)

    # Inner clean card
    d.rounded_rectangle([24, 24, W - 24, H - 24], radius=16, fill=CARD, outline=LINE, width=2)

    # Left accent bar
    d.rectangle([24, 40, 32, H - 40], fill=accent_col)

    # Right visual zone (clean academic wireframe)
    rx0, ry0, rx1, ry1 = 830, 52, W - 52, H - 52
    d.rounded_rectangle([rx0, ry0, rx1, ry1], radius=12, fill="#F8FAFC", outline="#E6EAF0", width=1)

    cx, cy = (rx0 + rx1) // 2, (ry0 + ry1) // 2
    if motif_type == "conference":
        # Concentric forum rings & nodes
        for r in (96, 64, 32):
            d.ellipse([cx - r, cy - r, cx + r, cy + r], outline="#D5E3F0", width=2)
        for dx, dy, col in [(-64, -20, BRAND_500), (58, -32, ACCENT), (40, 56, BRAND_900), (-42, 52, GOLD)]:
            d.line([(cx, cy), (cx + dx, cy + dy)], fill="#CBD8E6", width=2)
            d.ellipse([cx + dx - 6, cy + dy - 6, cx + dx + 6, cy + dy + 6], fill=col)
        d.ellipse([cx - 8, cy - 8, cx + 8, cy + 8], fill=BRAND_900)
    elif motif_type == "cfp":
        # Clean manuscript / journal page grid
        px0, py0, px1, py1 = cx - 88, cy - 96, cx + 88, cy + 96
        d.rounded_rectangle([px0, py0, px1, py1], radius=8, fill=CARD, outline="#CBD8E6", width=2)
        d.rectangle([px0 + 22, py0 + 26, px0 + 92, py0 + 36], fill=ACCENT)
        for i in range(4):
            yy = py0 + 58 + i * 24
            w_end = px1 - 22 if i != 3 else px0 + 110
            d.rectangle([px0 + 22, yy, w_end, yy + 8], fill="#DDE6F0")
        d.rounded_rectangle([px0 + 22, py1 - 36, px0 + 104, py1 - 18], radius=4, fill="#E6F4F1")
    elif motif_type == "policy":
        # Structured three-tier framework blocks
        for idx, (lbl_w, col) in enumerate([(130, BRAND_900), (168, BRAND_500), (196, ACCENT)]):
            by = cy - 78 + idx * 58
            bx0 = cx - lbl_w // 2
            d.rounded_rectangle([bx0, by, bx0 + lbl_w, by + 38], radius=6, fill=CARD, outline=col, width=2)
            d.rectangle([bx0 + 10, by + 12, bx0 + 26, by + 26], fill=col)
            d.rectangle([bx0 + 36, by + 15, bx0 + lbl_w - 16, by + 23], fill="#DDE6F0")
    else:
        # Institution colonnade / scholarly pillars
        base_y = cy + 72
        top_y = cy - 58
        d.line([(cx - 104, base_y), (cx + 104, base_y)], fill=BRAND_900, width=3)
        d.polygon([(cx - 106, top_y), (cx, top_y - 34), (cx + 106, top_y)], outline=BRAND_700, fill="#EEF4F9")
        d.line([(cx - 106, top_y), (cx + 106, top_y)], fill=BRAND_700, width=3)
        for px in (cx - 72, cx - 24, cx + 24, cx + 72):
            d.rectangle([px - 8, top_y + 8, px + 8, base_y - 4], fill="#DCE6F0", outline=BRAND_500, width=1)
        d.rectangle([cx - 28, top_y - 12, cx + 28, top_y - 8], fill=GOLD)

    # Left typography zone (safe margins >= 76px)
    x0 = 76
    # Category pill
    pill_w = len(tag) * 20 + 36
    d.rounded_rectangle([x0, 68, x0 + pill_w, 108], radius=8, fill="#EEF4F9", outline="#D5E3F0", width=1)
    d.ellipse([x0 + 14, 83, x0 + 24, 93], fill=accent_col)
    d.text((x0 + 34, 76), tag, font=font(SANS_BOLD, 18), fill=BRAND_700)

    # Main Title
    d.text((x0, 134), title, font=font(SERIF_BOLD, 46), fill=BRAND_900)

    # Subtitle
    d.text((x0, 212), subtitle, font=font(SANS_REG, 22), fill=MUTED)

    # Footer metadata
    d.line([(x0, 294), (780, 294)], fill=LINE, width=1)
    d.text((x0, 314), "体育学人 · 学术动态", font=font(SANS_BOLD, 18), fill=BRAND_700)
    d.text((x0 + 188, 315), "来源可核验 · 默认分类封面", font=font(SANS_REG, 17), fill=MUTED2)

    img.save(out_path, "PNG", optimize=True)


draw_og_image("og-image.png")
draw_default_cover(
    "/workspace/tyxr-optimization/assets/defaults/default-conference.png",
    "学术会议 · 论坛",
    "体育学术会议与研讨动态",
    "学会年会 · 专题论坛 · 学术研修与征文通知",
    BRAND_500,
    "conference",
)
draw_default_cover(
    "/workspace/tyxr-optimization/assets/defaults/default-cfp.png",
    "期刊征稿 · 课题申报",
    "体育学期刊征稿与项目指南",
    "核心期刊选题 · 国家社科基金 · 省级课题申报",
    ACCENT,
    "cfp",
)
draw_default_cover(
    "/workspace/tyxr-optimization/assets/defaults/default-policy.png",
    "政策文件 · 行业标准",
    "体育政策与团体标准速递",
    "部委政策文件 · 赛事组织规范 · 学科标准建设",
    BRAND_900,
    "policy",
)
draw_default_cover(
    "/workspace/tyxr-optimization/assets/defaults/default-institution.png",
    "院校新闻 · 学科建设",
    "体育院校与学科发展动态",
    "硕博学位点 · 教材编写启动 · 高校体育师资动态",
    BRAND_700,
    "institution",
)

# Automated verification
for root, _, files in os.walk("/workspace/tyxr-optimization/assets"):
    for f in sorted(files):
        p = os.path.join(root, f)
        im = Image.open(p)
        print(f"{p} | {im.size[0]}x{im.size[1]} | {os.path.getsize(p)} bytes")
