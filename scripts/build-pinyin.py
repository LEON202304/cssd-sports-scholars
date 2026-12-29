#!/usr/bin/env python3
"""生成检索用的汉字拼音表，写入 sports-univ-catalog.<hash>.js 的 PINYIN 标记之间。

用法：pip install pypinyin opencc-python-reimplemented && python3 scripts/build-pinyin.py [--check]
之后照常运行 node scripts/cache-bust.mjs。

覆盖范围：GB2312 全部汉字 + 学者索引、港澳台名录、海外名录中出现的字。
同时生成繁转简对照（CSSD_T2S），让“沈剑威”能搜到“沈劍威”。
新学者的姓名用字在表内时自动可搜，不必重跑；--check 只报告索引里的姓名缺字。
"""
import glob, json, re, sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXTRA = ["assets/js/hmt-directory-js.*.js", "assets/js/v46-46-overseas-js.*.js", "assets/js/v46-49-overseas-*.js"]
HAN = re.compile(r"[\u3400-\u9fff]")
# 人名语境下的读音（覆盖默认读音）
FIX = {"长": "chang", "行": "xing", "重": "chong", "曾": "zeng", "藏": "zang", "乐": "le", "朝": "chao", "晟": "sheng",
       "茜": "qian", "柏": "bai", "隽": "jun", "召": "zhao", "炅": "jiong", "参": "shen", "莞": "wan", "娜": "na", "阿": "a",
       "仇": "chou", "仔": "zi", "翟": "zhai", "祎": "yi", "調": "tiao", "蔚": "wei", "浚": "jun", "仍": "reng"}
# 同一个字在人名里常见的其他读音，两种输入都能搜到
ALT = {"长": ["zhang"], "行": ["hang"], "重": ["zhong"], "乐": ["yue"], "朝": ["zhao"], "晟": ["cheng"], "茜": ["xi"],
       "柏": ["bo"], "隽": ["juan"], "炅": ["gui"], "参": ["can"], "莞": ["guan"], "娜": ["nuo"], "仔": ["zai"], "朴": ["piao"],
       "颉": ["xie", "jie"], "尉": ["yu"], "纶": ["guan"], "曾": ["ceng"], "藏": ["cang"], "劲": ["jing"], "率": ["lv", "shuai"], "阿": ["e"]}
# 作姓氏时的读音
SURNAME = {"仇": ["qiu"], "单": ["shan"], "解": ["xie"], "查": ["zha"], "朴": ["piao", "pu"], "盖": ["ge", "gai"], "区": ["ou"],
           "任": ["ren"], "华": ["hua"], "缪": ["miao"], "覃": ["qin", "tan"], "薄": ["bo"], "乐": ["yue", "le"], "种": ["chong"],
           "郇": ["xun", "huan"], "郗": ["xi", "chi"], "员": ["yun"], "隗": ["wei", "kui"], "都": ["du"], "降": ["jiang", "xiang"],
           "牟": ["mou", "mu"], "谌": ["chen", "shen"], "尉": ["wei", "yu"], "洗": ["xian"], "冼": ["xian"], "曾": ["zeng"],
           "藏": ["zang"], "召": ["shao", "zhao"], "石": ["shi"], "车": ["che"], "翟": ["zhai", "di"], "黑": ["hei", "he"],
           "繁": ["po", "fan"], "祭": ["zhai", "ji"], "宁": ["ning"], "逯": ["lu"], "应": ["ying"], "盛": ["sheng"], "葛": ["ge"]}


def index():
    t = (ROOT / "scholars-index.js").read_text("utf-8")
    return json.JSONDecoder().raw_decode(t[t.index("["):])[0]


def main():
    cat = Path(glob.glob(str(ROOT / "sports-univ-catalog.*.js"))[0])
    src = cat.read_text("utf-8")
    rows = index()
    if "--check" in sys.argv:
        m = re.search(r"/\* PINYIN:START.*?\*/(.*?)/\* PINYIN:END \*/", src, re.S)
        miss = [r["n"] for r in rows if any(c not in m.group(1) for c in HAN.findall(r["n"]))]
        miss += sorted({c for f in EXTRA for c in HAN.findall(Path(glob.glob(str(ROOT / f))[0]).read_text("utf-8"))} - set(m.group(0)))
        print("姓名用字均已覆盖" if not miss else "拼音表缺字：" + "、".join(miss))
        sys.exit(1 if miss else 0)
    from opencc import OpenCC
    from pypinyin import Style, pinyin
    s2t, t2s = OpenCC("s2t"), OpenCC("t2s")
    chars = {bytes([h, l]).decode("gb2312") for h in range(0xB0, 0xF8) for l in range(0xA1, 0xFF)
             if not (h == 0xD7 and l > 0xF9)}
    gb = set(chars)
    for r in rows:
        chars.update(HAN.findall(r["n"] + (r.get("institution") or "")))
    extra = set()
    for f in EXTRA:
        extra.update(HAN.findall(Path(glob.glob(str(ROOT / f))[0]).read_text("utf-8")))
    # 繁体字：两个名录里出现的，加上主库姓名用字的繁体写法。本身也是规范字的（如“乾”）不转。
    trad = {c: t2s.convert(c) for c in chars | extra | {s2t.convert(c) for r in rows for c in HAN.findall(r["n"])}}
    trad = {c: s for c, s in trad.items() if c not in gb and HAN.fullmatch(s) and len(s) == 1 and s != c}  # 扩展区汉字在 JS 里占两位，会使对照表错位
    chars |= (extra - set(trad)) | set(trad.values())
    by = defaultdict(list)
    for c in sorted(chars):
        p = FIX.get(c) or pinyin(c, style=Style.NORMAL)[0][0].replace("ü", "v")
        if re.fullmatch("[a-z]+", p):
            by[p].append(c)
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    block = ("/* PINYIN:START 由 scripts/build-pinyin.py 生成，勿手改 */\n"
             f"  var CSSD_PY_TABLE={j(' '.join(k + ':' + ''.join(v) for k, v in sorted(by.items())))};\n"
             f"  var CSSD_PY_ALT={j(ALT)};\n  var CSSD_PY_SURNAME={j(SURNAME)};\n  var CSSD_T2S_TABLE={j(''.join(k + v for k, v in sorted(trad.items())))};\n  /* PINYIN:END */")
    if "PINYIN:START" in src:
        src = re.sub(r"/\* PINYIN:START.*?PINYIN:END \*/", lambda _: block, src, flags=re.S)
    else:
        a = src.index("  var CSSD_PINYIN = {")
        b = src.index("  };\n", a) + 5
        src = src[:a] + "  " + block + "\n" + src[b:]
    cat.write_text(src, "utf-8")
    print(f"已写入 {len(chars)} 字，繁简对照 {len(trad)} 组")


main()
