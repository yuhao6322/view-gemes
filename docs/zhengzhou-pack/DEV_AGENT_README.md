# 开发智能体接入手册（《大富翁：郑州环游》40格专版）

将本压缩包解压后放入 `richman-online` 项目根目录（或指定 `public/assets/` 目录），然后直接复制下方提示词发给你的 AI 编程智能体即可开始换皮与开发。

## 目录结构说明
```text
zhengzhou-monopoly-go-assets-pack/
├── assets/
│   ├── ui_mockups/      # 3 张 UI 参考稿（16:9 大屏、9:16 手机端、16:9 棋盘概念）
│   ├── corners/         # 4 张四角格（1:1，含 2 张 .png 与 2 张 .jpg）
│   ├── hubs/            # 4 张交通枢纽（3:4）
│   ├── utilities/       # 2 张市政公用（3:4）
│   ├── events/          # 3 张可复用事件图标（1:1）
│   └── properties/      # 22 张郑州地标卡（3:4）
├── board_config.json    # 40 格完整配置（0..39，含色系、价格、租金、升级费、assetPath）
├── MONOPOLY_GO_GAMEPLAY_SPEC.md  # 玩法与双端 UI 规范
├── QA_AUDIT_REPORT.md   # 素材与配置质检报告
├── pack_and_audit.py    # 在本机一键归集 38 张原图并重跑 QA 的脚本
└── DEV_AGENT_README.md  # 本说明文件
```

## 快速开始
1. 若本包尚未合入 38 张原图，请把 `watermarked_img_*.jpg/.png` 放进同一目录后运行：
   ```bash
   python3 pack_and_audit.py --source /path/to/tool_generated --out ./zhengzhou-monopoly-go-assets-pack.zip
   ```
2. 把解压后的 `assets/` 与 `board_config.json` 复制到 `richman-online` 的静态资源目录。
3. 使用环境变量启动双端口服务（不要在代码里写死 IP 或密码）：
   ```bash
   SCREEN_PORT=3000 REMOTE_PORT=3001 HOST=0.0.0.0 node server.js
   ```

## 一键复制给编程智能体的 Prompt

```markdown
请基于当前仓库 `richman-online`（Node.js + WebSocket `ws`，双端口 `SCREEN_PORT=3000 /screen` + `REMOTE_PORT=3001 /remote`）完成《大富翁：郑州环游》（40格专版）的 Monopoly GO! 风格换皮与玩法升级：

1. **数据源替换**：完整读取并加载 `board_config.json`（index 0..39，4 角格 + 22 地标 + 4 交通枢纽 + 2 市政公用 + 3 机会 + 3 命运 + 2 税费 = 40 格），按 `assetPath` 加载 `assets/` 下的 38 张图，顶部横幅使用 CSS 动态叠加中文地标名（白字深描边）与底部价格胶囊。
2. **玩法升级（严格遵循 `MONOPOLY_GO_GAMEPLAY_SPEC.md`）**：
   - 骰子倍率（`x1 / x2 / x5 / x10`）与长按蓄力掷骰双端同步，棋子显示步数倒计时角标。
   - 22 块地标改为 **0–5 级地标升级**（使用 `landmarkRents` 与 `houseCost`）。
   - 4 个交通枢纽触发 **城市改造突袭（Shutdown）** 与 **中原金库大劫案（Bank Heist）** 派对版交互。
   - 棋盘随机刷新护盾（上限 3 面）以抵消 Shutdown。
3. **双端体验**：
   - 配色严格采用翡翠绿 `#18B46B`、亮金 `#F7B500`、珊瑚红 `#EE3A3A`、奶油白 `#FFF7E6`。
   - 大屏同时兼容 TV 遥控器方向键/键盘 + 鼠标点击，显示圆形玩家头像。
   - 手机端保留竖屏上传头像/昵称注册 → 伪横屏手柄切换，适配 `safe-area-inset`。
4. **安全与验收**：禁止硬编码任何服务器 IP、密码或令牌；完成后输出启动命令、改动文件清单与双端联调自测结果。
```
