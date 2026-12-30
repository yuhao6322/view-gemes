'use strict';

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');
const { WebSocketServer } = require('ws');
const QRCode = require('qrcode');
const {
  ALLOWED_AVATARS,
  ALLOWED_COLORS,
  sanitizeNickname,
  publicProfile,
  createGameEngine
} = require('../game-core/engine');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const BIG_SCREEN_DIR = path.join(REPO_ROOT, 'packages', 'big-screen');
const MOBILE_H5_DIR = path.join(REPO_ROOT, 'packages', 'mobile-h5');
const GAME_CORE_DIR = path.join(REPO_ROOT, 'packages', 'game-core');

/* ==================== LIGHTWEIGHT .env LOADER ==================== */
function loadDotEnv(envPath) {
  const target = envPath || path.join(REPO_ROOT, '.env');
  if (!fs.existsSync(target)) return;
  const lines = fs.readFileSync(target, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

function getLanIp() {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family !== 'IPv4' || net.internal) continue;
      const ip = net.address;
      if (ip.startsWith('169.254.') || ip.startsWith('198.18.')) continue;
      if (ip.startsWith('192.168.')) candidates.unshift({ ip, prio: 1 });
      else if (ip.startsWith('10.')) candidates.push({ ip, prio: 2 });
      else if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) candidates.push({ ip, prio: 3 });
      else candidates.push({ ip, prio: 4 });
    }
  }
  candidates.sort((a, b) => a.prio - b.prio);
  return candidates.length ? candidates[0].ip : '127.0.0.1';
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 160 * 1024) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try { resolve(JSON.parse(body)); } catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

function jsonResp(res, code, data) {
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(data));
}

function extractBearer(req) {
  const auth = String(req.headers.authorization || '');
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return null;
}

function serveFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

function listenOnAvailablePort(server, host, preferredPort, maxTries = 10) {
  return new Promise((resolve, reject) => {
    let attempt = 0;
    const tryListen = (port) => {
      const onError = (err) => {
        server.off('listening', onListening);
        if (err.code === 'EADDRINUSE' && attempt < maxTries) {
          attempt++;
          tryListen(port + 1);
        } else {
          reject(err);
        }
      };
      const onListening = () => {
        server.off('error', onError);
        const addr = server.address();
        resolve(typeof addr === 'object' && addr ? addr.port : port);
      };
      server.once('error', onError);
      server.once('listening', onListening);
      server.listen(port, host);
    };
    tryListen(preferredPort);
  });
}

/**
 * Start both Big Screen server and Mobile Remote server.
 * Can be called standalone (`node packages/server/index.js`) or embedded inside Electron.
 */
async function startServer(options = {}) {
  loadDotEnv(options.envPath);

  const HOST = options.host || process.env.HOST || '0.0.0.0';
  const preferredScreenPort = Number(options.screenPort || process.env.SCREEN_PORT || 3000);
  const preferredRemotePort = Number(options.remotePort || process.env.REMOTE_PORT || 3001);
  const ROOM_TTL_MS = Number(options.roomTtlMs || process.env.ROOM_TTL_MS || 2 * 60 * 60 * 1000);
  const INVITE_CODE = String(options.inviteCode !== undefined ? options.inviteCode : (process.env.INVITE_CODE || '')).trim();
  const PUBLIC_REMOTE_URL = String(options.publicRemoteUrl !== undefined ? options.publicRemoteUrl : (process.env.PUBLIC_REMOTE_URL || '')).trim().replace(/\/+$/, '');
  const USERS_FILE = path.resolve(options.usersFile || process.env.USERS_FILE || path.join(REPO_ROOT, 'data', 'users.json'));
  const allowPortFallback = Boolean(options.allowPortFallback);

  const SESSION_SECRET = process.env.SESSION_SECRET && process.env.SESSION_SECRET !== 'REPLACE_WITH_LONG_RANDOM_SECRET'
    ? process.env.SESSION_SECRET
    : (options.sessionSecret || crypto.randomBytes(32).toString('hex'));

  if (!options.silent && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === 'REPLACE_WITH_LONG_RANDOM_SECRET')) {
    console.warn('[WARN] 未设置 SESSION_SECRET，已使用本次启动的临时随机密钥（重启后旧令牌将失效）。');
  }

  let actualRemotePort = preferredRemotePort;

  function extractHostnameOnly(rawHost) {
    const h = String(rawHost || '').trim();
    if (!h) return '';
    if (h.startsWith('[')) {
      const end = h.indexOf(']');
      return end !== -1 ? h.slice(1, end) : h;
    }
    return h.split(':')[0].trim();
  }

  function buildRemoteJoinUrl(roomCode = '', reqHost = '', reqHeaders = {}) {
    const code = String(roomCode || '').trim().toUpperCase();
    if (PUBLIC_REMOTE_URL) {
      try {
        const u = new URL(PUBLIC_REMOTE_URL);
        if (code) u.searchParams.set('room', code);
        return u.toString();
      } catch {
        return code ? `${PUBLIC_REMOTE_URL}?room=${encodeURIComponent(code)}` : PUBLIC_REMOTE_URL;
      }
    }
    const headers = reqHeaders || {};
    const fwdHost = String(headers['x-forwarded-host'] || '').split(',')[0].trim();
    const effectiveHost = fwdHost || String(reqHost || '').trim();
    const singlePort = String(headers['x-richman-single-port'] || '') === '1';
    if (singlePort && effectiveHost) {
      const proto = String(headers['x-forwarded-proto'] || 'https').split(',')[0].trim() === 'https' ? 'https' : 'http';
      const base = `${proto}://${effectiveHost}/remote`;
      return code ? `${base}?room=${encodeURIComponent(code)}` : base;
    }
    let hostName = extractHostnameOnly(effectiveHost);
    if (!hostName || hostName === 'localhost' || hostName === '127.0.0.1' || hostName === '::1') {
      hostName = getLanIp();
    }
    const base = `http://${hostName}:${actualRemotePort}/remote`;
    return code ? `${base}?room=${encodeURIComponent(code)}` : base;
  }

  /* ==================== OPTIONAL PERSISTENT USER STORE ==================== */
  function ensureUsersStore() {
    const dir = path.dirname(USERS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(USERS_FILE)) {
      fs.writeFileSync(USERS_FILE, JSON.stringify({ users: [] }, null, 2), 'utf8');
    }
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.users)) parsed.users = [];
    return parsed;
  }

  function saveUsersStore(store) {
    fs.writeFileSync(USERS_FILE, JSON.stringify(store, null, 2), 'utf8');
  }

  function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    return { salt, hash };
  }

  function verifyPassword(password, salt, expectedHex) {
    if (!password || !salt || !expectedHex) return false;
    const derived = crypto.scryptSync(String(password), String(salt), 64);
    const expected = Buffer.from(String(expectedHex), 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }

  function signToken(userId) {
    const payload = Buffer.from(JSON.stringify({
      uid: userId,
      iat: Date.now(),
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000
    })).toString('base64url');
    const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
    return `${payload}.${sig}`;
  }

  let engine;

  function findStoredUser(uid) {
    if (!uid) return null;
    try {
      const store = ensureUsersStore();
      return store.users.find((u) => u.id === uid && !u.disabled) || null;
    } catch {
      return null;
    }
  }

  function verifyToken(token) {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payload, sig] = parts;
    const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    let data;
    try { data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')); } catch { return null; }
    if (!data || !data.uid || data.exp < Date.now()) return null;
    return engine.findUserById(data.uid);
  }

  engine = createGameEngine({
    randomInt: crypto.randomInt,
    remotePort: actualRemotePort,
    getRemoteJoinUrl: (code) => (PUBLIC_REMOTE_URL ? buildRemoteJoinUrl(code) : ''),
    findExternalUser: findStoredUser,
    verifyExternalToken: verifyToken
  });

  /* ==================== SERVER 1: BIG SCREEN ==================== */
  const screenServer = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const urlPath = url.pathname;

    if (urlPath === '/health') {
      return jsonResp(res, 200, {
        ok: true,
        role: 'screen',
        rooms: engine.rooms.size,
        remotePort: actualRemotePort,
        lanIp: getLanIp()
      });
    }

    if (urlPath === '/api/qr') {
      const rawRoom = String(url.searchParams.get('room') || '').trim().toUpperCase();
      if (rawRoom && !/^[A-Z0-9]{4,8}$/.test(rawRoom)) {
        return jsonResp(res, 400, { error: '无效的房间号格式' });
      }
      try {
        const joinUrl = buildRemoteJoinUrl(rawRoom, req.headers.host, req.headers);
        const png = await QRCode.toBuffer(joinUrl, { type: 'png', width: 360, margin: 1 });
        res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'no-store' });
        res.end(png);
      } catch {
        return jsonResp(res, 500, { error: '二维码生成失败' });
      }
      return;
    }

    if (urlPath === '/' || urlPath === '/screen' || urlPath === '/index.html') {
      return serveFile(res, path.join(BIG_SCREEN_DIR, 'index.html'), 'text/html; charset=utf-8');
    }
    if (urlPath === '/tv-shell-bridge.js') {
      return serveFile(res, path.join(BIG_SCREEN_DIR, 'tv-shell-bridge.js'), 'application/javascript; charset=utf-8');
    }
    if (urlPath === '/city-scenes.js') {
      return serveFile(res, path.join(BIG_SCREEN_DIR, 'city-scenes.js'), 'application/javascript; charset=utf-8');
    }
    if (urlPath === '/sound-engine.js') {
      return serveFile(res, path.join(BIG_SCREEN_DIR, 'sound-engine.js'), 'application/javascript; charset=utf-8');
    }
    if (urlPath === '/game-core/engine.js') {
      return serveFile(res, path.join(GAME_CORE_DIR, 'engine.js'), 'application/javascript; charset=utf-8');
    }
    if (urlPath === '/vendor/qrcode.js') {
      return serveFile(res, path.join(BIG_SCREEN_DIR, 'vendor', 'qrcode.js'), 'application/javascript; charset=utf-8');
    }
    if (urlPath === '/board_config.json') {
      return serveFile(res, path.join(BIG_SCREEN_DIR, 'board_config.json'), 'application/json; charset=utf-8');
    }
    if (urlPath.startsWith('/assets/')) {
      const assetsRoot = path.join(BIG_SCREEN_DIR, 'assets');
      const rel = decodeURIComponent(urlPath.slice('/assets/'.length));
      const resolved = path.resolve(assetsRoot, rel);
      if (resolved.startsWith(assetsRoot + path.sep)) {
        const ext = path.extname(resolved).toLowerCase();
        const mimeMap = {
          '.png': 'image/png',
          '.jpg': 'image/jpeg',
          '.jpeg': 'image/jpeg',
          '.webp': 'image/webp',
          '.svg': 'image/svg+xml'
        };
        if (mimeMap[ext]) return serveFile(res, resolved, mimeMap[ext]);
      }
      res.writeHead(404);
      res.end('Not Found');
      return;
    }

    res.writeHead(404);
    res.end('Not Found');
  });

  const screenWss = new WebSocketServer({ server: screenServer, path: '/ws-screen' });
  screenWss.on('connection', (ws, req) => {
    const connBaseUrl = buildRemoteJoinUrl('', req.headers.host, req.headers);
    const screenClient = {
      isOpen: () => ws.readyState === 1,
      close: () => { try { ws.close(); } catch {} },
      send: (raw) => {
        if (ws.readyState !== 1) return;
        if (!PUBLIC_REMOTE_URL && typeof raw === 'string' && raw.includes('"state_snapshot"')) {
          try {
            const obj = JSON.parse(raw);
            if (obj && obj.type === 'state_snapshot' && !obj.remoteJoinUrl && obj.roomCode && connBaseUrl) {
              obj.remoteJoinUrl = `${connBaseUrl}?room=${encodeURIComponent(obj.roomCode)}`;
              ws.send(JSON.stringify(obj));
              return;
            }
          } catch {}
        }
        ws.send(raw);
      }
    };
    engine.handleScreenConnect(screenClient, {
      remotePort: actualRemotePort,
      remoteJoinBaseUrl: connBaseUrl
    });
    ws.on('message', (raw) => engine.handleScreenMessage(screenClient, String(raw)));
    ws.on('close', () => engine.handleScreenDisconnect(screenClient));
  });

  /* ==================== SERVER 2: MOBILE REMOTE + API ==================== */
  const remoteServer = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const urlPath = url.pathname;

    if (urlPath === '/health') {
      return jsonResp(res, 200, { ok: true, role: 'remote', rooms: engine.rooms.size, inviteRequired: Boolean(INVITE_CODE) });
    }

    // Guest quick-join (no registration / password required)
    if (req.method === 'POST' && urlPath === '/api/auth/guest') {
      try {
        const body = await readJsonBody(req);
        const { guest, profile } = engine.createGuest(body);
        const token = signToken(guest.id);
        return jsonResp(res, 201, { token, user: profile });
      } catch {
        return jsonResp(res, 400, { error: '请求格式错误' });
      }
    }

    // Optional account login/register (kept compatible)
    if (req.method === 'POST' && urlPath === '/api/auth/login') {
      try {
        const { username, password } = await readJsonBody(req);
        const uname = String(username || '').trim().toLowerCase();
        const store = ensureUsersStore();
        const user = store.users.find((u) => u.username === uname);
        if (!user || user.disabled || !verifyPassword(password, user.passwordSalt, user.passwordHash)) {
          return jsonResp(res, 401, { error: '用户名或密码错误（或账号已被禁用）' });
        }
        const token = signToken(user.id);
        return jsonResp(res, 200, { token, user: publicProfile(user) });
      } catch {
        return jsonResp(res, 400, { error: '请求格式错误' });
      }
    }

    if (req.method === 'POST' && urlPath === '/api/auth/register') {
      if (!INVITE_CODE) {
        return jsonResp(res, 403, { error: '当前服务器已关闭自助注册，请联系房主使用 manage-users.js 开通账号' });
      }
      try {
        const { username, password, inviteCode, nickname, avatar, color } = await readJsonBody(req);
        if (String(inviteCode || '').trim() !== INVITE_CODE) {
          return jsonResp(res, 403, { error: '邀请码无效' });
        }
        const uname = String(username || '').trim().toLowerCase();
        if (!/^[a-z0-9_]{3,20}$/.test(uname)) {
          return jsonResp(res, 400, { error: '用户名需为 3–20 位字母、数字或下划线' });
        }
        if (!password || String(password).length < 6) {
          return jsonResp(res, 400, { error: '密码长度至少 6 位' });
        }
        const store = ensureUsersStore();
        if (store.users.some((u) => u.username === uname)) {
          return jsonResp(res, 409, { error: '该用户名已存在' });
        }
        const { salt, hash } = hashPassword(String(password));
        const user = {
          id: 'u_' + crypto.randomBytes(6).toString('hex'),
          username: uname,
          passwordSalt: salt,
          passwordHash: hash,
          nickname: sanitizeNickname(nickname, uname),
          avatar: ALLOWED_AVATARS.includes(avatar) ? avatar : '🚗',
          color: ALLOWED_COLORS.includes(color) ? color : ALLOWED_COLORS[store.users.length % ALLOWED_COLORS.length],
          disabled: false,
          createdAt: new Date().toISOString()
        };
        store.users.push(user);
        saveUsersStore(store);
        const token = signToken(user.id);
        return jsonResp(res, 201, { token, user: publicProfile(user) });
      } catch {
        return jsonResp(res, 400, { error: '请求格式错误' });
      }
    }

    if (req.method === 'GET' && urlPath === '/api/me') {
      const user = verifyToken(extractBearer(req));
      if (!user) return jsonResp(res, 401, { error: '未登录或会话已过期' });
      return jsonResp(res, 200, { user: publicProfile(user), registerOpen: Boolean(INVITE_CODE) });
    }

    if (req.method === 'PUT' && urlPath === '/api/me') {
      const user = verifyToken(extractBearer(req));
      if (!user) return jsonResp(res, 401, { error: '未登录或会话已过期' });
      try {
        const body = await readJsonBody(req);
        if (engine.guestUsers.has(user.id)) {
          const updated = engine.updateGuest(user.id, body);
          return jsonResp(res, 200, { user: publicProfile(updated) });
        }
        const store = ensureUsersStore();
        const target = store.users.find((u) => u.id === user.id);
        if (!target) return jsonResp(res, 404, { error: '用户不存在' });
        if (body.nickname !== undefined) target.nickname = sanitizeNickname(body.nickname, target.username);
        if (body.avatar !== undefined && ALLOWED_AVATARS.includes(body.avatar)) target.avatar = body.avatar;
        if (body.avatarUrl !== undefined) target.avatarUrl = typeof body.avatarUrl === 'string' && /^data:image\/(jpeg|jpg|png|webp);base64,/i.test(body.avatarUrl) && body.avatarUrl.length <= 85000 ? body.avatarUrl : '';
        if (body.color !== undefined && ALLOWED_COLORS.includes(body.color)) target.color = body.color;
        saveUsersStore(store);
        engine.syncUserProfileToRooms(target);
        return jsonResp(res, 200, { user: publicProfile(target) });
      } catch {
        return jsonResp(res, 400, { error: '请求格式错误' });
      }
    }

    if (urlPath === '/' || urlPath === '/remote' || urlPath === '/index.html') {
      return serveFile(res, path.join(MOBILE_H5_DIR, 'index.html'), 'text/html; charset=utf-8');
    }

    res.writeHead(404);
    res.end('Not Found');
  });

  const remoteWss = new WebSocketServer({ noServer: true });
  remoteServer.on('upgrade', (req, socket, head) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (url.pathname !== '/ws') {
      socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
      socket.destroy();
      return;
    }
    const token = url.searchParams.get('token') || '';
    const user = verifyToken(token);
    if (!user) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }
    remoteWss.handleUpgrade(req, socket, head, (ws) => {
      remoteWss.emit('connection', ws, req, user);
    });
  });

  remoteWss.on('connection', (ws, _req, user) => {
    engine.handleRemoteConnect(ws, user);
    ws.on('message', (raw) => engine.handleRemoteMessage(ws, String(raw)));
    ws.on('close', () => engine.handleRemoteDisconnect(ws));
  });

  const cleanupTimer = setInterval(() => engine.cleanupIdleRooms(ROOM_TTL_MS), 60 * 1000);
  if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref();

  const screenPort = allowPortFallback
    ? await listenOnAvailablePort(screenServer, HOST, preferredScreenPort)
    : await new Promise((resolve, reject) => {
      screenServer.once('error', reject);
      screenServer.listen(preferredScreenPort, HOST, () => resolve(preferredScreenPort));
    });

  actualRemotePort = allowPortFallback
    ? await listenOnAvailablePort(remoteServer, HOST, preferredRemotePort)
    : await new Promise((resolve, reject) => {
      remoteServer.once('error', reject);
      remoteServer.listen(preferredRemotePort, HOST, () => resolve(preferredRemotePort));
    });

  if (!options.silent) {
    console.log(`[SCREEN] 大屏端只读服务已启动: http://${HOST}:${screenPort}/screen (WS: /ws-screen)`);
    console.log(`[REMOTE] 手机遥控端+免注册接口已启动: http://${HOST}:${actualRemotePort}/remote (WS: /ws?token=...)`);
  }

  return {
    screenServer,
    remoteServer,
    screenPort,
    remotePort: actualRemotePort,
    lanIp: getLanIp(),
    stop: () => new Promise((resolve) => {
      clearInterval(cleanupTimer);
      try { screenWss.close(); } catch {}
      try { remoteWss.close(); } catch {}
      let left = 2;
      const done = () => { if (--left <= 0) resolve(); };
      screenServer.close(done);
      remoteServer.close(done);
    })
  };
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('[FATAL] 服务启动失败:', err);
    process.exit(1);
  });
}

module.exports = { startServer, getLanIp };
