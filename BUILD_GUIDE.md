# 多端构建与安装调试指南（BUILD_GUIDE）

本项目采用 **「单一纯 JS 游戏引擎 + 四端全部内置本地服务」** 架构：无需域名、无需自备后端，macOS、Windows、Android TV 与 HarmonyOS NEXT 安装包打开后即可自动启动本地局域网服务并出码，手机连同一 Wi-Fi 扫码免注册直接开玩。

---

## 1. 目录结构

```text
richman-online/
├── packages/
│   ├── game-core/engine.js     # 零依赖纯 JS 游戏核心（唯一真源：40格棋盘/规则/房间/游客）
│   ├── big-screen/             # 大屏前端（16:9 电视比例、离线二维码、遥控器焦点与服务设置弹窗）
│   ├── mobile-h5/              # 手机 H5 遥控端（扫码识别房号、免注册选昵称/头像/颜色直玩）
│   └── server/                 # Node.js 服务端（复用 game-core，供 Web/Docker 与 Electron 内嵌）
├── shells/
│   ├── desktop/                # macOS & Windows 壳（Electron + electron-builder）
│   ├── android-tv/             # Android TV 壳（Capacitor + 纯 Java 内置局域网网关 LocalLanServer.java）
│   └── harmonyos/              # HarmonyOS NEXT 壳（ArkTS + ArkWeb + TCPSocketServer 本地网关）
└── .github/workflows/release.yml
```

> 修改任何玩法规则只需改 `packages/game-core/engine.js`；修改大屏或手机界面只需改 `packages/big-screen/` 或 `packages/mobile-h5/`，再执行 `npm run sync:shells` 同步到 Android TV 和 HarmonyOS。

---

## 2. 本地 Web 开发与测试

```bash
# 安装根目录依赖（首次）
npm install

# 运行核心引擎单元测试
npm test

# 启动双端本地服务（大屏 3000 + 手机遥控 3001）
npm start
```

- 电脑大屏：http://localhost:3000/screen（自动建房并展示二维码）
- 手机遥控（同一 Wi-Fi）：扫大屏二维码，或访问 `http://<电脑局域网IP>:3001/remote`
- 可选配置：复制 `.env.example` 为 `.env` 可调整端口、`PUBLIC_REMOTE_URL`（以后绑定公网域名时填写）或 `INVITE_CODE`。

### 切换远程/云端服务器（可选）
所有客户端默认使用**内置本地服务**（零配置）。如需改为连接自建云端服务，点击大屏端右侧的 **「⚙️」** 按钮，填入大屏服务地址（例如 `http://192.168.1.100:3000` 或未来的 HTTPS 域名）保存即可；留空可随时恢复内置本地服务。

---

## 3. macOS & Windows 桌面端打包（Electron）

桌面端已内置 `packages/server`，双击安装包即可开箱即玩。自带体验优化：
- 启动即全屏沉浸，支持 **`F11` / `Esc`** 切换全屏。
- 隐藏菜单栏，生产环境禁用右键菜单与 DevTools，禁止缩放与拖放跳转。
- 内置 `powerSaveBlocker` 防止大屏游玩期间息屏休眠。

### 本地打包命令
```bash
# 安装桌面端依赖（首次）
cd shells/desktop
npm install

# 本地预览运行
npm start

# 打包 macOS 安装包（.dmg，兼容 Apple Silicon arm64 与 Intel x64）
npm run dist:mac

# 打包 Windows 安装包（.exe NSIS）
npm run dist:win
```

产物输出在 `shells/desktop/dist/`。

> **macOS 首次打开提示「来自身份不明开发者」**：未配置 Apple Developer 签名时，可在「访达」中右键应用 →「打开」，或在终端执行 `xattr -cr "/Applications/大富翁大屏端.app"`。

---

## 4. 安卓电视端打包与安装（Android TV APK）

`shells/android-tv` 使用 Capacitor 封装，并内置纯 Java 局域网网关 `LocalLanServer.java`（零额外三方依赖），监听电视 `3001` 端口：
- 电视 App 打开即运行 `packages/game-core/engine.js` 并生成 `http://<电视IP>:3001/remote?room=XXXXXX` 二维码。
- 手机连同一 Wi-Fi 扫码后，电视直接下发内置 `mobile-h5` 并通过 WebSocket 实时同步。
- 已配置：`LEANBACK_LAUNCHER`（显示在电视桌面）、`tv_banner.png` 横幅图标、强制横屏、沉浸全屏、`FLAG_KEEP_SCREEN_ON` 常亮，以及遥控器 DPAD / OK / 返回键防误退（2.5 秒内连按两次返回键退出）。

### 本地打包步骤（需安装 JDK 21 与 Android Studio / Android SDK）
```bash
# 1. 同步最新大屏前端、核心引擎与手机 H5 资源
npm run android:sync

# 2. 进入 Android 工程打包 Debug APK（可直接侧载安装）
cd shells/android-tv/android
./gradlew assembleDebug
```

产物路径：`shells/android-tv/android/app/build/outputs/apk/debug/app-debug.apk`。

### 电视安装与调试
- **U 盘侧载**：将 `.apk` 拷贝到 U 盘，插入电视/电视盒子，用文件管理器打开并允许「安装未知来源应用」。
- **ADB 无线安装**：
  ```bash
  adb connect <电视局域网IP>:5555
  adb install -r shells/android-tv/android/app/build/outputs/apk/debug/app-debug.apk
  ```
- **局域网连不上排查**：确保电视与手机在同一路由器网段（未开启「AP 隔离 / 访客模式」），且电视未连接代理/VPN。

---

## 5. 鸿蒙系统端（HarmonyOS）

### 方案 A：鸿蒙 4.x 及以下设备（兼容模式）
HarmonyOS 4.x 及以下系统原生兼容 Android APK，**可直接安装第 4 节打包的 Android TV `.apk`**，无需重新编译。注意：
- 若系统提示「纯净模式」拦截，需先关闭纯净模式或选择「仍要安装」。
- 确保授予应用局域网/WLAN 权限，保证手机可以扫码访问电视 `3001` 端口。

### 方案 B：纯血鸿蒙（HarmonyOS NEXT / API 12+）
`shells/harmonyos` 提供标准 Stage 模型 **ArkTS + ArkWeb + `LocalLanServer.ets`** 工程模板，已内置：
- 强制横屏、沉浸全屏、`setWindowKeepScreenOn(true)` 常亮。
- `LocalLanServer.ets` 基于 `@kit.NetworkKit` (`TCPSocketServer`) 监听 `3001` 端口，下发内置 `mobile-h5` 并与 ArkWeb 中的 `packages/game-core/engine.js` 桥接。
- 遥控器 DPAD / OK 按键透传与 `onBackPress` 防误退拦截。

#### 在 DevEco Studio 中导入、签名与打包 `.hap`
1. 先在仓库根目录同步前端资源：
   ```bash
   npm run sync:harmony
   ```
2. 打开 **DevEco Studio（NEXT Developer Beta / 5.0+）** → `File` → `Open`，选择 `shells/harmonyos` 目录。
3. 等待 Ohpm / Hvigor 同步完成。
4. **配置签名**：`File` → `Project Structure` → `Project` → `Signing Configs`，勾选 **Automatically generate signature**（需登录华为开发者账号并连接调试设备或使用模拟器）。
5. **真机/模拟器运行与打包**：
   - 调试运行：顶部选择目标设备后点击 Run。
   - 导出 `.hap`：`Build` → `Build Hap(s)/APP(s)` → `Build Hap(s)`，产物位于 `shells/harmonyos/entry/build/default/outputs/default/entry-default-signed.hap`。
6. 使用 `hdc` 安装到测试设备：
   ```bash
   hdc install shells/harmonyos/entry/build/default/outputs/default/entry-default-signed.hap
   ```

> 注：`shells/harmonyos` 工程模板已包含完整权限、生命周期与本地网关代码；由于当前环境未安装 DevEco Studio / HarmonyOS SDK，首次在 DevEco Studio 打开时如提示 SDK 版本小差异，按 IDE 提示一键同步即可。

---

## 6. GitHub Actions 自动构建与发布（CI/CD）

工作流文件位于 `.github/workflows/release.yml`。当推送形如 `v2.1.0` 的版本标签时，GitHub Actions 会自动并行构建并创建 Release 上传附件：
- `RichmanBigScreen-*-mac-arm64.dmg` / `RichmanBigScreen-*-mac-x64.dmg`
- `RichmanBigScreen-*-win-x64.exe`
- `RichmanBigScreen-android-tv.apk`

```bash
# 推送代码与版本标签即可自动触发构建发版
git push origin main
git tag v2.1.0
git push origin v2.1.0
```

也可以在 GitHub 仓库的 **Actions → Release Multi-Platform Installers → Run workflow** 手动触发测试构建。
