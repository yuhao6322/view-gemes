# 经典大富翁：城市环游（40格多端联动版 v2.1）

采用 **「单一纯 JS 游戏引擎 + 四端全部内置本地服务」** 架构：无需域名或自备服务器，打开大屏即自动建房并展示二维码，手机连同一 Wi-Fi 扫码**免注册直接开玩**。

## 支持平台
- **Web / Docker**：`npm start` 同时启动大屏端（`3000/screen`）与手机遥控端（`3001/remote`）。
- **macOS & Windows**：Electron 桌面客户端（`.dmg` / `.exe`），内置本地服务，启动即全屏沉浸、防息屏休眠。
- **Android TV**：Capacitor + 内置纯 Java 局域网网关（`.apk`），支持电视桌面 `LEANBACK_LAUNCHER`、Banner、强制横屏常亮与遥控器按键防误退。
- **HarmonyOS**：兼容鸿蒙 4.x 及以下直接安装 APK；同时提供 HarmonyOS NEXT（ArkTS + ArkWeb + `LocalLanServer.ets`）工程模板打包 `.hap`。

完整开发、四端打包、签名与电视/鸿蒙安装步骤请参阅 **[BUILD_GUIDE.md](./BUILD_GUIDE.md)**。

## 快速开始（本地 Web 试玩）

```bash
npm install
npm test      # 运行核心引擎单元测试
npm start     # 启动大屏端 (:3000) 与手机遥控端 (:3001)
```

启动后打开 `http://localhost:3000/screen`，用手机（同一 Wi-Fi）扫描大屏中央二维码即可免注册进房开玩。

## 可选进阶配置
- 复制 `.env.example` 为 `.env` 可调整端口、邀请码或公网域名（`PUBLIC_REMOTE_URL`）。
- 可通过 `npm run manage-users` 管理持久化账号（默认游客免注册直玩无需配置）。
- 推送 `v*` 标签会自动触发 `.github/workflows/release.yml` 构建并发布 macOS / Windows / Android TV 安装包。
