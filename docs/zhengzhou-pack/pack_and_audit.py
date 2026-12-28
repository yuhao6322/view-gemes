#!/usr/bin/env python3
"""
QA Audit & Packaging Script for 《大富翁：郑州环游》（40格专版）
Usage:
    python3 pack_and_audit.py --source /path/to/tool_generated --out zhengzhou-monopoly-go-assets-pack.zip
"""
import argparse
import json
import shutil
import zipfile
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    Image = None

EXPECTED_RATIO = {
    "1:1": 1.0,
    "3:4": 0.75,
    "16:9": 16.0 / 9.0,
    "9:16": 9.0 / 16.0,
}

MANIFEST = [
    [
        "assets/ui_mockups/big_screen_16x9_mockup.jpg",
        "watermarked_img_16533309005015327407.jpg",
        "16:9",
        "ui_mockup"
    ],
    [
        "assets/ui_mockups/mobile_remote_9x16_mockup.jpg",
        "watermarked_img_10585307847482499575.jpg",
        "9:16",
        "ui_mockup"
    ],
    [
        "assets/ui_mockups/board_map_concept_16x9.jpg",
        "watermarked_img_7608657009098173957.jpg",
        "16:9",
        "ui_mockup"
    ],
    [
        "assets/corners/00_start_erqi_square.png",
        "watermarked_img_7557956643859964340.png",
        "1:1",
        "corner"
    ],
    [
        "assets/corners/10_rest_hulatang.jpg",
        "watermarked_img_5594838093608457882.jpg",
        "1:1",
        "corner"
    ],
    [
        "assets/corners/20_cbd_central_park.jpg",
        "watermarked_img_1155601060936488093.jpg",
        "1:1",
        "corner"
    ],
    [
        "assets/corners/30_jinshui_rush_hour.png",
        "watermarked_img_6260922564058429069.png",
        "1:1",
        "corner"
    ],
    [
        "assets/hubs/hub_zhengzhou_station.jpg",
        "watermarked_img_17596750908816388581.jpg",
        "3:4",
        "hub"
    ],
    [
        "assets/hubs/hub_erqi_metro.jpg",
        "watermarked_img_16968426061455590838.jpg",
        "3:4",
        "hub"
    ],
    [
        "assets/hubs/hub_zhengzhou_east.jpg",
        "watermarked_img_18111326369741202564.jpg",
        "3:4",
        "hub"
    ],
    [
        "assets/hubs/hub_xinzheng_airport.jpg",
        "watermarked_img_12962527792461334271.jpg",
        "3:4",
        "hub"
    ],
    [
        "assets/utilities/util_zhengzhou_heating.jpg",
        "watermarked_img_16603618988403176342.jpg",
        "3:4",
        "utility"
    ],
    [
        "assets/utilities/util_zhengzhou_water.jpg",
        "watermarked_img_1242094395887200458.jpg",
        "3:4",
        "utility"
    ],
    [
        "assets/events/event_chance.jpg",
        "watermarked_img_412296064053306977.jpg",
        "1:1",
        "event"
    ],
    [
        "assets/events/event_fate_chest.jpg",
        "watermarked_img_16303788472205476599.jpg",
        "1:1",
        "event"
    ],
    [
        "assets/events/event_city_tax.jpg",
        "watermarked_img_16506179225687917413.jpg",
        "1:1",
        "event"
    ],
    [
        "assets/properties/p01_dehua_street.jpg",
        "watermarked_img_1525434644259751817.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p02_pingdeng_street.jpg",
        "watermarked_img_11822858983738984833.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p03_youhuachang_park.jpg",
        "watermarked_img_2300619606594371312.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p04_jiankang_night_market.jpg",
        "watermarked_img_7105468744069639566.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p05_huayuan_shopping.jpg",
        "watermarked_img_16792758609790948663.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p06_guancheng_wall.jpg",
        "watermarked_img_14443970102927330604.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p07_shangdu_museum.jpg",
        "watermarked_img_11720860099781196943.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p08_zhengzhou_museum_new.jpg",
        "watermarked_img_9743678208684568848.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p09_zijingshan_park.jpg",
        "watermarked_img_685438586872394714.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p10_yellow_river_park.jpg",
        "watermarked_img_4423896162124644761.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p11_yanhuang_statues.jpg",
        "watermarked_img_9812028748340608320.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p12_green_expo_park.jpg",
        "watermarked_img_2477821225053694473.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p13_jianye_film_town.jpg",
        "watermarked_img_1943311362509965454.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p14_only_henan.jpg",
        "watermarked_img_12704533428197228699.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p15_songyang_academy.jpg",
        "watermarked_img_9709461151004590677.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p16_zhongyue_temple.jpg",
        "watermarked_img_7362177367156133086.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p17_shaolin_temple.jpg",
        "watermarked_img_4146805131304721937.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p18_erqi_tower.jpg",
        "watermarked_img_17122673213964626963.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p19_henan_museum.jpg",
        "watermarked_img_2445605209601799469.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p20_ruyi_lake.jpg",
        "watermarked_img_8134650949921023822.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p21_finance_island.jpg",
        "watermarked_img_2658137025853535381.jpg",
        "3:4",
        "property"
    ],
    [
        "assets/properties/p22_big_corn_plaza.jpg",
        "watermarked_img_14788268640736720507.jpg",
        "3:4",
        "property"
    ]
]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", required=True, help="Directory containing watermarked_img_* files")
    parser.add_argument("--out", default="zhengzhou-monopoly-go-assets-pack.zip", help="Output zip path")
    parser.add_argument("--pkg-dir", default=".", help="Directory containing board_config.json and markdown docs")
    args = parser.parse_args()

    src_dir = Path(args.source)
    pkg_dir = Path(args.pkg_dir)
    out_zip = Path(args.out)

    stage = Path("_stage_zz_pack")
    if stage.exists():
        shutil.rmtree(stage)
    stage.mkdir(parents=True)

    rows = []
    missing = 0
    corrupt = 0
    ratio_warn = 0

    for rel_dest, src_name, target_ratio, kind in MANIFEST:
        src_path = src_dir / src_name
        dest_path = stage / rel_dest
        dest_path.parent.mkdir(parents=True, exist_ok=True)
        if not src_path.exists():
            missing += 1
            rows.append((rel_dest, src_name, "MISSING", "-", target_ratio, "File not found"))
            continue

        shutil.copy2(src_path, dest_path)
        size_kb = round(src_path.stat().st_size / 1024, 1)
        note = "OK"
        dims = "-"
        if Image is not None:
            try:
                with Image.open(dest_path) as im:
                    im.verify()
                with Image.open(dest_path) as im:
                    w, h = im.size
                    fmt = im.format
                    dims = f"{w}x{h} ({fmt})"
                    actual_ratio = w / h if h else 0
                    exp = EXPECTED_RATIO[target_ratio]
                    if abs(actual_ratio - exp) / exp > 0.08:
                        ratio_warn += 1
                        note = f"RATIO_DRIFT ({actual_ratio:.2f} vs {exp:.2f})"
            except Exception as exc:
                corrupt += 1
                note = f"CORRUPT: {exc}"
        else:
            note = "OK (Pillow not installed, skipped pixel verify)"

        rows.append((rel_dest, src_name, note, dims, target_ratio, f"{size_kb} KB"))

    # Copy config & docs
    for extra in ["board_config.json", "MONOPOLY_GO_GAMEPLAY_SPEC.md", "DEV_AGENT_README.md", "pack_and_audit.py"]:
        p = pkg_dir / extra
        if p.exists():
            shutil.copy2(p, stage / extra)

    # Validate board_config.json
    bc = json.loads((stage / "board_config.json").read_text(encoding="utf-8"))
    indices = [t["index"] for t in bc["tiles"]]
    board_ok = (len(indices) == 40 and indices == list(range(40)))

    # Write QA report
    report_lines = [
        "# QA 质检报告 — 《大富翁：郑州环游》（40格专版）",
        "",
        f"- 清单总计：{len(MANIFEST)} 个素材",
        f"- 缺失：{missing} | 损坏：{corrupt} | 比例偏差：{ratio_warn}",
        f"- `board_config.json` 40 格连续索引 (`0..39`) 校验：{'PASS' if board_ok else 'FAIL'}",
        "",
        "| 目标路径 | 源文件 | 状态 | 分辨率/格式 | 目标比例 | 大小 |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    for r in rows:
        report_lines.append(f"| `{r[0]}` | `{r[1]}` | {r[2]} | {r[3]} | {r[4]} | {r[5]} |")
    (stage / "QA_AUDIT_REPORT.md").write_text("\n".join(report_lines) + "\n", encoding="utf-8")

    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for f in sorted(stage.rglob("*")):
            if f.is_file():
                zf.write(f, f.relative_to(stage).as_posix())

    with zipfile.ZipFile(out_zip, "r") as zf:
        bad = zf.testzip()
        assert bad is None, f"Zip integrity test failed on {bad}"

    print(f"Done! Output: {out_zip} | missing={missing}, corrupt={corrupt}, ratio_warn={ratio_warn}")


if __name__ == "__main__":
    main()
