#!/usr/bin/env python3
"""Apply the 2026-12-25 verified scholar-db fix pack to runtime split files.

Runtime source of truth is scholars-index.js + scholars-chunk-*.js.
The unused monolith sports-scholars-data.*.js is left untouched.
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

DISC_DL = {
    "pe": "体育教育学",
    "psych": "运动心理学",
    "hu": "体育人文社会学",
    "mgmt": "体育管理学",
    "train": "运动训练学",
    "sci": "运动人体科学",
    "trad": "民族传统体育学",
    "rehab": "运动医学与康复",
}

# Conservative field patches: only values stated by the verified pack
# or already present on the same record.
CORRECTIONS = {
    334: {"disc": "pe", "dL": "体育教育学"},
    616: {
        "disc": "pe",
        "dL": "体育教育学",
        "title": "教授、党委副书记、校长",
        "role": "vp",
        "hon_replace": {
            "教育部全国高等教育体育教学指导委员会公体组组长": "全国高等学校体育教学指导委员会副主任委员"
        },
    },
    404: {
        "institution": "扬州大学",
        "s": "扬大",
        "title": "教授、博导",
        "hon_add": ["原江苏师范大学体育学院"],
    },
    607: {
        "institution": "河南体育学院",
        "s": "河南体院",
        "cat": "sports",
        "hon_add": ["原河南大学体育学院"],
    },
    300: {"disc": "psych", "dL": "运动心理学"},
    525: {
        "title": "二级教授、博导",
        "role": "former",
        "hon_add": ["苏州大学东吴体育智库首席专家", "原体育学院院长"],
    },
    784: {"title": "教授、博导"},
    4665: {"title": "教授、博导", "dept": "体育与运动学院"},
    65: {"title": "教授、博导"},
    520: {"title": "教授、博导"},
    4718: {"title": "教授、博导"},
    4721: {"title": "教授、博导"},
    528: {"title": "讲席教授、博导、原体育系主任"},
}

# 程志理 1047/6361 kept separate: departments and research fields differ,
# and the source pack itself asked for namesake verification.
MERGES = [
    {"keep": 121, "drop": [5498, 5796], "former": ["上海交通大学", "福建师范大学"]},
    {"keep": 36, "drop": [5927], "former": ["国家体育总局体育科学研究所"]},
    {"keep": 37, "drop": [509], "former": ["上海体育大学"]},
    {"keep": 87, "drop": [5089, 5630], "former": ["国家体育总局", "宁波大学"]},
    {"keep": 126, "drop": [4565], "former": ["扬州大学"]},
    {"keep": 681, "drop": [5643], "former": ["清华大学"]},
    {"keep": 6657, "drop": [674, 4846, 5787], "former": ["吉林体育学院", "吉林省体育局", "山东大学"]},
    {
        "keep": 155,
        "drop": [1570, 4992],
        "former": ["北京体育大学", "广州体育学院"],
        "institution": "温州大学",
        "s": "温州大学",
        "cat": "comprehensive",
    },
    {"keep": 52, "drop": [1616], "former": ["上海体育大学"]},
    {"keep": 60, "drop": [1615], "former": ["上海体育大学"]},
]

NEW_SCHOLAR = {
    "id": 7879,
    "n": "王雪莉",
    "e": "Wang Xueli",
    "g": "female",
    "institution": "清华大学",
    "s": "清华",
    "dept": "经济管理学院领导力与组织管理系",
    "title": "长聘副教授、博导",
    "disc": "mgmt",
    "dL": "体育管理学",
    "hats": ["国家体育总局决策咨询专家"],
    "hon": [
        "清华大学体育产业发展研究中心主任",
        "2020年全国体育事业突出贡献奖",
    ],
    "r": "体育产业政策、体育消费、体育服务贸易",
    "url": "https://www.sem.tsinghua.edu.cn/info/1209/32093.htm",
    "iu": "https://www.tsinghua.edu.cn",
    "i": "王",
    "c": "#2C6E9E",
    "role": "lead",
    "cat": "985",
    "sourceName": "清华大学经济管理学院师资页",
    "sourceUrl": "https://www.sem.tsinghua.edu.cn/info/1209/32093.htm",
    "sourceDate": "2026-12-25",
}


def load_chunk(path: Path):
    text = path.read_text(encoding="utf-8")
    eq = text.find("=")
    raw = text[eq + 1 :].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    data, end = json.JSONDecoder().raw_decode(raw)
    if raw[end:].strip():
        raise SystemExit(f"extra data in {path}")
    prefix = text[: eq + 1]
    return prefix, data


def dump_chunk(path: Path, prefix: str, data) -> None:
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    path.write_text(prefix + payload, encoding="utf-8")


def uniq(seq):
    out = []
    seen = set()
    for item in seq or []:
        key = json.dumps(item, ensure_ascii=False, sort_keys=True) if isinstance(item, (dict, list)) else item
        if key in seen:
            continue
        seen.add(key)
        out.append(item)
    return out


def apply_correction(rec: dict, patch: dict) -> None:
    hon_replace = patch.get("hon_replace") or {}
    hon_add = patch.get("hon_add") or []
    for key, value in patch.items():
        if key in {"hon_replace", "hon_add"}:
            continue
        rec[key] = value
    if hon_replace or hon_add:
        hon = list(rec.get("hon") or [])
        hon = [hon_replace.get(x, x) for x in hon]
        for item in hon_add:
            if item not in hon:
                hon.append(item)
        rec["hon"] = hon


def merge_into(primary: dict, secondary: dict, former: list[str]) -> None:
    primary["hats"] = uniq((primary.get("hats") or []) + (secondary.get("hats") or []))
    primary["hon"] = uniq((primary.get("hon") or []) + (secondary.get("hon") or []))
    if secondary.get("fundedProjects"):
        primary["fundedProjects"] = uniq((primary.get("fundedProjects") or []) + secondary["fundedProjects"])
        primary["projectCount"] = len(primary["fundedProjects"])
    if not primary.get("e") and secondary.get("e"):
        primary["e"] = secondary["e"]
    if not primary.get("g") and secondary.get("g"):
        primary["g"] = secondary["g"]
    if (not primary.get("r")) and secondary.get("r"):
        primary["r"] = secondary["r"]
    for inst in former:
        note = f"曾任单位：{inst}"
        if note not in primary["hon"]:
            primary["hon"].append(note)
    primary["mergedFrom"] = uniq((primary.get("mergedFrom") or []) + [secondary["id"]])


def chunk_key_for_disc(disc: str, manifest: dict) -> str:
    candidates = []
    for key, meta in manifest["chunks"].items():
        if meta.get("parent") == disc or key == disc:
            candidates.append((meta.get("size") or 0, key))
    if not candidates:
        raise SystemExit(f"no chunk for disc {disc}")
    candidates.sort()
    return candidates[0][1]


def main() -> None:
    manifest = json.loads((ROOT / "scholars-manifest.json").read_text(encoding="utf-8"))
    chunks = {}
    prefixes = {}
    loc = {}
    for key, meta in manifest["chunks"].items():
        path = ROOT / meta["file"]
        prefix, data = load_chunk(path)
        chunks[key] = data
        prefixes[key] = prefix
        for rec in data:
            loc[rec["id"]] = key

    by_id = {rec["id"]: rec for data in chunks.values() for rec in data}

    for sid, patch in CORRECTIONS.items():
        if sid not in by_id:
            raise SystemExit(f"missing correction id {sid}")
        apply_correction(by_id[sid], patch)

    drop_ids = set()
    id_map = {}
    for group in MERGES:
        keep = group["keep"]
        if keep not in by_id:
            raise SystemExit(f"missing keep id {keep}")
        primary = by_id[keep]
        for did in group["drop"]:
            if did not in by_id:
                raise SystemExit(f"missing drop id {did}")
            merge_into(primary, by_id[did], [])
            drop_ids.add(did)
            id_map[did] = keep
        for inst in group.get("former") or []:
            note = f"曾任单位：{inst}"
            if note not in (primary.get("hon") or []):
                primary.setdefault("hon", []).append(note)
        if group.get("institution"):
            primary["institution"] = group["institution"]
            primary["s"] = group.get("s") or group["institution"]
        if group.get("cat"):
            primary["cat"] = group["cat"]

    # Move records whose disc changed, and drop merged secondaries.
    for key in list(chunks):
        chunks[key] = [rec for rec in chunks[key] if rec["id"] not in drop_ids]

    by_id = {rec["id"]: rec for data in chunks.values() for rec in data}
    loc = {rec["id"]: key for key, data in chunks.items() for rec in data}

    for sid, patch in CORRECTIONS.items():
        rec = by_id[sid]
        dest = chunk_key_for_disc(rec["disc"], manifest)
        if loc[sid] != dest:
            chunks[loc[sid]] = [r for r in chunks[loc[sid]] if r["id"] != sid]
            chunks[dest].append(rec)
            loc[sid] = dest

    if NEW_SCHOLAR["id"] in by_id:
        raise SystemExit("new scholar id already exists")
    dest = chunk_key_for_disc(NEW_SCHOLAR["disc"], manifest)
    chunks[dest].append(NEW_SCHOLAR)

    # Write chunks + manifest
    all_recs = []
    for key, meta in manifest["chunks"].items():
        data = chunks[key]
        path = ROOT / meta["file"]
        dump_chunk(path, prefixes[key], data)
        blob = path.read_bytes()
        meta["count"] = len(data)
        meta["size"] = len(blob)
        meta["hash"] = hashlib.sha256(blob).hexdigest()[:8]
        all_recs.extend(data)

    all_recs.sort(key=lambda r: r["id"])
    index = []
    by_disc = {}
    for rec in all_recs:
        hats = rec.get("hats") or []
        index.append(
            {
                "id": rec["id"],
                "n": rec.get("n") or "",
                "e": rec.get("e") or "",
                "disc": rec.get("disc") or "",
                "institution": rec.get("institution") or "",
                "s": rec.get("s") or "",
                "cat": rec.get("cat") or "",
                "title": rec.get("title") or "",
                "hasHat": 1 if hats else 0,
                "role": rec.get("role") or "",
            }
        )
        by_disc[rec.get("disc") or "other"] = by_disc.get(rec.get("disc") or "other", 0) + 1

    (ROOT / "scholars-index.js").write_text(
        "window.CSSD_SCHOLAR_INDEX=" + json.dumps(index, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    manifest["total"] = len(index)
    (ROOT / "scholars-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "scholars-meta.json").write_text(
        json.dumps({"total": len(index), "byDisc": by_disc}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    # Remap NOPSS scholarId in the runtime engine.
    core_path = ROOT / "scholars-core.js"
    core = core_path.read_text(encoding="utf-8")
    for old, new in id_map.items():
        core = core.replace(f'"scholarId":{old}', f'"scholarId":{new}')
        core = core.replace(f'"scholarId": {old}', f'"scholarId": {new}')
    core_path.write_text(core, encoding="utf-8")

    institutions = sorted({r.get("institution") for r in all_recs if r.get("institution")})
    report = {
        "scholars": len(index),
        "institutions": len(institutions),
        "dropped": sorted(drop_ids),
        "id_map": id_map,
        "added": NEW_SCHOLAR["id"],
        "skipped_merge": {"程志理": [1047, 6361], "reason": "院系与研究方向不一致，来源包亦要求先核验是否同名"},
        "byDisc": by_disc,
    }
    (ROOT / "data" / "scholar-fixes-20261225-result.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
