# 经典大富翁：城市环游（40格双端联动联机版 v2.0）

采用类似 Jackbox 的 **「TV / 投影大屏 + 手机遥控器」** 双端口架构，并内置 **服务端用户鉴权**（加盐 `scrypt` 密码哈希 + HMAC-SHA256 签名会话令牌）。

## 架构说明

- **大屏端（默认 `SCREEN_PORT=3000`，路径 `/` 或 `/screen`）**：只读显示 40 格（11×11）棋盘、房间号、动态骰子、实时棋子移动、玩家资产排行与行程记录；不接受任何玩家操作指令。
- **手机遥控器端（默认 `REMOTE_PORT=3001`，路径 `/` 或 `/remote`）**：每位玩家在手机浏览器登录、修改个人资料（昵称/头像/棋子颜色），输入 6 位房间号加入，查看私人资产并远程掷骰、买地、升级。
- **WebSocket 握手鉴权**：遥控器 `/ws?token=...` 会在升级前验证签名令牌；未登录客户端无法加入房间、冒充席位或代掷骰子。

## 部署步骤（Linux / VPS）

### 1. 安装依赖与配置环境变量

```bash
cd richman-online
npm install --omit=dev
cp .env.example .env
```

编辑 `.env`，务必设置一个强随机 `SESSION_SECRET`（可通过 `openssl rand -hex 32` 生成）。如需开放好友凭邀请码注册，再设置 `INVITE_CODE`。

### 2. 创建玩家账号（CLI 工具）

所有密码均使用随机盐 + Node 内置 `crypto.scryptSync` 哈希存储到 `./data/users.json`：

```bash
node scripts/manage-users.js add alice "你的强密码" "阿丽" "🚗" "#e15241"
node scripts/manage-users.js add bob "你的强密码" "小波" "🚀" "#2f6fed"
node scripts/manage-users.js list
node scripts/manage-users.js disable bob
node scripts/manage-users.js enable bob
```

### 3. 启动服务

```bash
npm start
# 或使用 Docker
docker build -t richman-online .
docker run -d --name richman-online \
  --env-file .env \
  -v $(pwd)/data:/app/data \
  -p 3000:3000 -p 3001:3001 \
  --restart unless-stopped \
  richman-online
```

启动后：
- 大屏端访问：`http://你的服务器地址:3000/screen`
- 手机遥控器访问：`http://你的服务器地址:3001/remote`

生产环境建议配合 `nginx.conf.example` 与 HTTPS 证书使用（前端会自动适配 `wss://`）。

## 安全提示

- 仓库与示例文件不包含任何硬编码 IP 或明文密码。
- 如未配置 `SESSION_SECRET`，服务启动时会生成临时随机密钥（重启后旧令牌失效）。
- 所有游戏状态保存在内存中，服务重启后会清空当前对局房间。
