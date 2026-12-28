# QA 质检报告 — 《大富翁：郑州环游》（40格专版）

## 1. 总览
- **源目录检查**：`/working_dir/c_cbc1c6c505e1d2cc/user_uploaded_files/ttl=63d/tool_generated/` 在当前沙箱 VM 中 **不存在 / 未挂载**（已在 `/working_dir/` 下全盘检索 `watermarked_img_*`，返回 0 条结果）。
- **38 个图片素材校验状态**：`0 / 38` 可访问（需上传原图或在持有原图的环境运行包内 `pack_and_audit.py` 完成像素、比例与完整性校验）。
- **`board_config.json` 校验**：**PASS** — 共 **40** 格，索引连续覆盖 `0..39`，分布为：4 角格 + 22 地标 + 4 交通枢纽 + 2 市政公用 + 3 机会 + 3 命运 + 2 税费。
- **规范文档与脚本**：**PASS** — 已包含 `MONOPOLY_GO_GAMEPLAY_SPEC.md`、`DEV_AGENT_README.md`、`pack_and_audit.py`（无硬编码服务器 IP 或凭据）。

## 2. 预检发现的格式一致性提示
- `assets/corners/` 中存在格式混用：`00_start_erqi_square.png` 与 `30_jinshui_rush_hour.png` 为 `.png`，而 `10_rest_hulatang.jpg` 与 `20_cbd_central_park.jpg` 为 `.jpg`。前端 `board_config.json` 已按精确后缀映射，如需统一格式可在打包前转码。
- 顶部空白横幅高度、像素尺寸与长宽比（`16:9` / `9:16` / `1:1` / `3:4`）待拿到 38 张原图后自动复核。

## 3. 完整 38 项映射清单（当前状态：PENDING SOURCE）

| 目标路径 | 源文件名 | 目标比例 | 当前状态 |
| --- | --- | --- | --- |
| `assets/ui_mockups/big_screen_16x9_mockup.jpg` | `watermarked_img_16533309005015327407.jpg` | 16:9 | 源文件不可访问（待补齐） |
| `assets/ui_mockups/mobile_remote_9x16_mockup.jpg` | `watermarked_img_10585307847482499575.jpg` | 9:16 | 源文件不可访问（待补齐） |
| `assets/ui_mockups/board_map_concept_16x9.jpg` | `watermarked_img_7608657009098173957.jpg` | 16:9 | 源文件不可访问（待补齐） |
| `assets/corners/00_start_erqi_square.png` | `watermarked_img_7557956643859964340.png` | 1:1 | 源文件不可访问（待补齐） |
| `assets/corners/10_rest_hulatang.jpg` | `watermarked_img_5594838093608457882.jpg` | 1:1 | 源文件不可访问（待补齐） |
| `assets/corners/20_cbd_central_park.jpg` | `watermarked_img_1155601060936488093.jpg` | 1:1 | 源文件不可访问（待补齐） |
| `assets/corners/30_jinshui_rush_hour.png` | `watermarked_img_6260922564058429069.png` | 1:1 | 源文件不可访问（待补齐） |
| `assets/hubs/hub_zhengzhou_station.jpg` | `watermarked_img_17596750908816388581.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/hubs/hub_erqi_metro.jpg` | `watermarked_img_16968426061455590838.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/hubs/hub_zhengzhou_east.jpg` | `watermarked_img_18111326369741202564.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/hubs/hub_xinzheng_airport.jpg` | `watermarked_img_12962527792461334271.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/utilities/util_zhengzhou_heating.jpg` | `watermarked_img_16603618988403176342.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/utilities/util_zhengzhou_water.jpg` | `watermarked_img_1242094395887200458.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/events/event_chance.jpg` | `watermarked_img_412296064053306977.jpg` | 1:1 | 源文件不可访问（待补齐） |
| `assets/events/event_fate_chest.jpg` | `watermarked_img_16303788472205476599.jpg` | 1:1 | 源文件不可访问（待补齐） |
| `assets/events/event_city_tax.jpg` | `watermarked_img_16506179225687917413.jpg` | 1:1 | 源文件不可访问（待补齐） |
| `assets/properties/p01_dehua_street.jpg` | `watermarked_img_1525434644259751817.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p02_pingdeng_street.jpg` | `watermarked_img_11822858983738984833.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p03_youhuachang_park.jpg` | `watermarked_img_2300619606594371312.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p04_jiankang_night_market.jpg` | `watermarked_img_7105468744069639566.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p05_huayuan_shopping.jpg` | `watermarked_img_16792758609790948663.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p06_guancheng_wall.jpg` | `watermarked_img_14443970102927330604.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p07_shangdu_museum.jpg` | `watermarked_img_11720860099781196943.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p08_zhengzhou_museum_new.jpg` | `watermarked_img_9743678208684568848.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p09_zijingshan_park.jpg` | `watermarked_img_685438586872394714.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p10_yellow_river_park.jpg` | `watermarked_img_4423896162124644761.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p11_yanhuang_statues.jpg` | `watermarked_img_9812028748340608320.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p12_green_expo_park.jpg` | `watermarked_img_2477821225053694473.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p13_jianye_film_town.jpg` | `watermarked_img_1943311362509965454.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p14_only_henan.jpg` | `watermarked_img_12704533428197228699.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p15_songyang_academy.jpg` | `watermarked_img_9709461151004590677.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p16_zhongyue_temple.jpg` | `watermarked_img_7362177367156133086.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p17_shaolin_temple.jpg` | `watermarked_img_4146805131304721937.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p18_erqi_tower.jpg` | `watermarked_img_17122673213964626963.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p19_henan_museum.jpg` | `watermarked_img_2445605209601799469.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p20_ruyi_lake.jpg` | `watermarked_img_8134650949921023822.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p21_finance_island.jpg` | `watermarked_img_2658137025853535381.jpg` | 3:4 | 源文件不可访问（待补齐） |
| `assets/properties/p22_big_corn_plaza.jpg` | `watermarked_img_14788268640736720507.jpg` | 3:4 | 源文件不可访问（待补齐） |
