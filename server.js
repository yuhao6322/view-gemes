'use strict';

const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');
const { WebSocketServer } = require('ws');
const QRCode = require('qrcode');

/* ==================== LIGHTWEIGHT .env LOADER ==================== */
function loadDotEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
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
loadDotEnv();

const HOST = process.env.HOST || '0.0.0.0';
const SCREEN_PORT = Number(process.env.SCREEN_PORT || 3000);
const REMOTE_PORT = Number(process.env.REMOTE_PORT || 3001);
const ROOM_TTL_MS = Number(process.env.ROOM_TTL_MS || 2 * 60 * 60 * 1000);
const INVITE_CODE = String(process.env.INVITE_CODE || '').trim();
const PUBLIC_REMOTE_URL = String(process.env.PUBLIC_REMOTE_URL || '').trim().replace(/\/+$/, '');
const USERS_FILE = path.resolve(process.env.USERS_FILE || path.join(__dirname, 'data', 'users.json'));
const PUBLIC_DIR = path.join(__dirname, 'public');

function getLanIp() {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family !== 'IPv4' || net.internal) continue;
      const ip = net.address;
      // Skip link-local and common TUN fake-ip ranges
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

function buildRemoteJoinUrl(roomCode = '', reqHost = '') {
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
  let hostIp = getLanIp();
  if (hostIp === '127.0.0.1' && reqHost) {
    const bare = String(reqHost).split(':')[0].trim();
    if (bare && bare !== 'localhost' && bare !== '127.0.0.1') hostIp = bare;
  }
  const base = `http://${hostIp}:${REMOTE_PORT}/remote`;
  return code ? `${base}?room=${encodeURIComponent(code)}` : base;
}

const SESSION_SECRET = process.env.SESSION_SECRET && process.env.SESSION_SECRET !== 'REPLACE_WITH_LONG_RANDOM_SECRET'
  ? process.env.SESSION_SECRET
  : crypto.randomBytes(32).toString('hex');

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === 'REPLACE_WITH_LONG_RANDOM_SECRET') {
  console.warn('[WARN] 未设置 SESSION_SECRET，已使用本次启动的临时随机密钥（重启后旧令牌将失效）。');
}

/* ==================== USER STORE & CRYPTO AUTH ==================== */
const guestUsers = new Map();

function findUserById(uid) {
  if (!uid) return null;
  if (guestUsers.has(uid)) return guestUsers.get(uid);
  const store = ensureUsersStore();
  return store.users.find((u) => u.id === uid && !u.disabled) || null;
}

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

function publicProfile(user) {
  return {
    id: user.id,
    username: user.username,
    nickname: user.nickname || user.username,
    avatar: user.avatar || '🚗',
    color: user.color || '#2f6fed'
  };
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
  return findUserById(data.uid);
}

function extractBearer(req) {
  const auth = String(req.headers.authorization || '');
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return null;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 64 * 1024) reject(new Error('Body too large'));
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

function sanitizeNickname(raw, fallback = '旅人') {
  const s = String(raw || '').trim().replace(/[<>]/g, '').slice(0, 12);
  return s || fallback;
}

const ALLOWED_AVATARS = ['🚗', '🚀', '⛵', '✈️', '🐼', '🦊', '🐱', '🐶', '🦄', '👑', '🎯', '💎'];
const ALLOWED_COLORS = ['#e15241', '#2f6fed', '#169a68', '#7c4dff', '#d99b26', '#c85c8e', '#3ba3a8', '#4c5c6e'];

/* ==================== 40-TILE BIG MAP DATA ==================== */
const STARTING_CASH = 15000;
const GO_BONUS = 2000;
const PARK_BONUS = 500;
const MAX_ROUNDS_MODE = 15;
const MAX_PLAYERS = 4;

const GROUP_META = {
  A: { name: '棕栗组', color: '#9a6b4e' },
  B: { name: '天蓝组', color: '#429cc9' },
  C: { name: '蔷薇组', color: '#c85c8e' },
  D: { name: '琥珀组', color: '#dc7d2e' },
  E: { name: '朱红组', color: '#d94f3d' },
  F: { name: '流金组', color: '#cf9c1e' },
  G: { name: '翡翠组', color: '#2f9664' },
  H: { name: '紫禁组', color: '#7048b8' },
  ST: { name: '交通枢纽', color: '#4c5c6e' },
  UT: { name: '公用事业', color: '#2e8f8c' }
};

const STATION_RENTS = [0, 300, 650, 1200, 2000];

const TILES = [
  { id: 0, type: 'go', name: '起点', icon: '🚩', sub: '+¥2,000', row: 11, col: 11 },
  { id: 1, type: 'city', group: 'A', name: '哈尔滨', price: 600, baseRent: 90, upgradeCost: 450, row: 11, col: 10 },
  { id: 2, type: 'fate', name: '命运', icon: '🎴', sub: '命运卡', row: 11, col: 9 },
  { id: 3, type: 'city', group: 'A', name: '郑州', price: 700, baseRent: 110, upgradeCost: 450, row: 11, col: 8 },
  { id: 4, type: 'tax', name: '所得税', icon: '🧾', amount: 1500, sub: '-¥1,500', row: 11, col: 7 },
  { id: 5, type: 'station', group: 'ST', name: '京沪高铁', icon: '🚄', price: 1800, row: 11, col: 6 },
  { id: 6, type: 'city', group: 'B', name: '昆明', price: 900, baseRent: 140, upgradeCost: 500, row: 11, col: 5 },
  { id: 7, type: 'chance', name: '机会', icon: '❓', sub: '机会卡', row: 11, col: 4 },
  { id: 8, type: 'city', group: 'B', name: '合肥', price: 950, baseRent: 150, upgradeCost: 500, row: 11, col: 3 },
  { id: 9, type: 'city', group: 'B', name: '大连', price: 1100, baseRent: 170, upgradeCost: 550, row: 11, col: 2 },
  { id: 10, type: 'jail', name: '休息站', icon: '☕', sub: '休整/探监', row: 11, col: 1 },

  { id: 11, type: 'city', group: 'C', name: '珠海', price: 1200, baseRent: 190, upgradeCost: 650, row: 10, col: 1 },
  { id: 12, type: 'utility', group: 'UT', name: '国家电网', icon: '⚡', price: 1500, sub: '点数×60', row: 9, col: 1 },
  { id: 13, type: 'city', group: 'C', name: '宁波', price: 1300, baseRent: 210, upgradeCost: 650, row: 8, col: 1 },
  { id: 14, type: 'city', group: 'C', name: '厦门', price: 1450, baseRent: 230, upgradeCost: 700, row: 7, col: 1 },
  { id: 15, type: 'station', group: 'ST', name: '浦东机场', icon: '✈️', price: 1800, row: 6, col: 1 },
  { id: 16, type: 'city', group: 'D', name: '长沙', price: 1550, baseRent: 260, upgradeCost: 750, row: 5, col: 1 },
  { id: 17, type: 'fate', name: '命运', icon: '🎴', sub: '命运卡', row: 4, col: 1 },
  { id: 18, type: 'city', group: 'D', name: '青岛', price: 1650, baseRent: 280, upgradeCost: 750, row: 3, col: 1 },
  { id: 19, type: 'city', group: 'D', name: '天津', price: 1800, baseRent: 310, upgradeCost: 800, row: 2, col: 1 },

  { id: 20, type: 'park', name: '免费停车', icon: '🌳', sub: '津贴+¥500', row: 1, col: 1 },
  { id: 21, type: 'city', group: 'E', name: '武汉', price: 1900, baseRent: 330, upgradeCost: 900, row: 1, col: 2 },
  { id: 22, type: 'chance', name: '机会', icon: '❓', sub: '机会卡', row: 1, col: 3 },
  { id: 23, type: 'city', group: 'E', name: '重庆', price: 2000, baseRent: 350, upgradeCost: 900, row: 1, col: 4 },
  { id: 24, type: 'city', group: 'E', name: '成都', price: 2150, baseRent: 380, upgradeCost: 950, row: 1, col: 5 },
  { id: 25, type: 'station', group: 'ST', name: '京广高铁', icon: '🚄', price: 1800, row: 1, col: 6 },
  { id: 26, type: 'city', group: 'F', name: '苏州', price: 2300, baseRent: 410, upgradeCost: 1050, row: 1, col: 7 },
  { id: 27, type: 'city', group: 'F', name: '南京', price: 2400, baseRent: 440, upgradeCost: 1050, row: 1, col: 8 },
  { id: 28, type: 'utility', group: 'UT', name: '城市水务', icon: '💧', price: 1500, sub: '点数×60', row: 1, col: 9 },
  { id: 29, type: 'city', group: 'F', name: '西安', price: 2550, baseRent: 470, upgradeCost: 1100, row: 1, col: 10 },
  { id: 30, type: 'goto_jail', name: '前往休息', icon: '🚧', sub: '直达休息站', row: 1, col: 11 },

  { id: 31, type: 'city', group: 'G', name: '杭州', price: 2700, baseRent: 510, upgradeCost: 1200, row: 2, col: 11 },
  { id: 32, type: 'city', group: 'G', name: '广州', price: 2850, baseRent: 550, upgradeCost: 1200, row: 3, col: 11 },
  { id: 33, type: 'fate', name: '命运', icon: '🎴', sub: '命运卡', row: 4, col: 11 },
  { id: 34, type: 'city', group: 'G', name: '深圳', price: 3000, baseRent: 600, upgradeCost: 1250, row: 5, col: 11 },
  { id: 35, type: 'station', group: 'ST', name: '大兴机场', icon: '🛫', price: 1800, row: 6, col: 11 },
  { id: 36, type: 'chance', name: '机会', icon: '❓', sub: '机会卡', row: 7, col: 11 },
  { id: 37, type: 'city', group: 'H', name: '上海', price: 3400, baseRent: 720, upgradeCost: 1500, row: 8, col: 11 },
  { id: 38, type: 'tax', name: '奢侈税', icon: '💎', amount: 1800, sub: '-¥1,800', row: 9, col: 11 },
  { id: 39, type: 'city', group: 'H', name: '北京', price: 3800, baseRent: 840, upgradeCost: 1600, row: 10, col: 11 }
];

const CHANCE_CARDS = [
  { title: '城市旅游节分红', text: '投资项目客流高峰，获得分红 ¥1,600。', effect: 'cash', amount: 1600 },
  { title: '直达起点', text: '搭乘特快直达【起点】，领取奖金 ¥2,000！', effect: 'goto', target: 0, bonus: true },
  { title: '赴沪参加峰会', text: '前往【上海】（37号格），经过起点可领补贴。', effect: 'goto', target: 37, bonus: true },
  { title: '直奔免费停车', text: '前往【免费停车】（20号格）领取公园津贴。', effect: 'goto', target: 20, bonus: true },
  { title: '前进 3 步', text: '顺风而行，向前移动 3 格！', effect: 'move', steps: 3 },
  { title: '交通违章罚款', text: '不小心越线行驶，缴纳罚款 ¥800。', effect: 'cash', amount: -800 },
  { title: '市政维修分摊', text: '名下每级升级建筑缴纳维护费 ¥300。', effect: 'repair', perLevel: 300 },
  { title: '朋友请客', text: '每位在场对手向你支付礼金 ¥400。', effect: 'collectAll', amount: 400 },
  { title: '强制休整', text: '直接前往【休息站】休整 1 回合。', effect: 'jail' },
  { title: '旧城改造补贴', text: '获得城市更新奖励金 ¥1,300。', effect: 'cash', amount: 1300 }
];

const FATE_CARDS = [
  { title: '年终奖到账', text: '业绩表现亮眼，收获奖金 ¥1,800！', effect: 'cash', amount: 1800 },
  { title: '房屋保险费', text: '为旗下地产续保，支出 ¥1,000。', effect: 'cash', amount: -1000 },
  { title: '惊喜大红包', text: '向每位在场对手派发礼金 ¥300。', effect: 'payAll', amount: 300 },
  { title: '进京述职', text: '直奔【北京】（39号格），经过起点可领补贴。', effect: 'goto', target: 39, bonus: true },
  { title: '误机改签', text: '临时改签机票，支出 ¥650。', effect: 'cash', amount: -650 },
  { title: '彩票中奖', text: '好运降临！中得幸运奖金 ¥2,400。', effect: 'cash', amount: 2400 },
  { title: '后退 3 步', text: '往回走 3 格。', effect: 'move', steps: -3 },
  { title: '慈善捐款', text: '捐助社区图书馆，支出 ¥750。', effect: 'cash', amount: -750 },
  { title: '前往浦东机场', text: '赶往【浦东机场】（15号格）乘机。', effect: 'goto', target: 15, bonus: true },
  { title: '休息一天', text: '前往【休息站】休息 1 回合。', effect: 'jail' }
];

/* ==================== SHARED ROOM ENGINE ==================== */
const rooms = new Map();
const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRoomCode() {
  for (let i = 0; i < 20; i++) {
    let code = '';
    for (let j = 0; j < 6; j++) code += ROOM_CHARS[crypto.randomInt(0, ROOM_CHARS.length)];
    if (!rooms.has(code)) return code;
  }
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const fmtMoney = (n) => '¥' + Math.round(n).toLocaleString('zh-CN');
const groupTileIds = (g) => TILES.filter((t) => t.group === g).map((t) => t.id);

function hasFullGroup(room, playerId, group) {
  if (!group || group === 'ST' || group === 'UT') return false;
  return groupTileIds(group).every((id) => room.ownership[id] && room.ownership[id].ownerId === playerId);
}

function countByType(room, playerId, type) {
  return TILES.filter((t) => t.type === type && room.ownership[t.id] && room.ownership[t.id].ownerId === playerId).length;
}

function calcTileRent(room, tileId, levelOverride) {
  const tile = TILES[tileId];
  const own = room.ownership[tileId];
  if (!tile || !own) return 0;
  if (tile.type === 'station') {
    return STATION_RENTS[Math.min(countByType(room, own.ownerId, 'station'), 4)] || 300;
  }
  if (tile.type === 'utility') {
    const mult = countByType(room, own.ownerId, 'utility') >= 2 ? 140 : 60;
    return (room.lastDice.sum || 7) * mult;
  }
  const lv = levelOverride !== undefined ? levelOverride : own.level;
  let rent = Math.round(tile.baseRent * ([1, 1.9, 3.1, 4.8][lv] || 1));
  if (hasFullGroup(room, own.ownerId, tile.group)) rent *= 2;
  return rent;
}

function calcNetWorth(room, player) {
  let total = player.cash;
  for (const [idStr, own] of Object.entries(room.ownership)) {
    if (own.ownerId === player.id) {
      const tile = TILES[Number(idStr)];
      total += tile.price;
      if (tile.type === 'city' && own.level > 0) total += own.level * tile.upgradeCost;
    }
  }
  return total;
}

function createRoom(mode = 'elimination') {
  const code = generateRoomCode();
  const room = {
    code,
    phase: 'lobby',
    mode: mode === 'rounds15' ? 'rounds15' : 'elimination',
    hostUserId: null,
    round: 1,
    currentIdx: 0,
    players: [],
    screenWatchers: new Set(),
    ownership: {},
    pendingAction: null,
    lastDice: { d1: 1, d2: 6, sum: 7, rollerId: null, seq: 0 },
    lastCard: null,
    winnerIds: [],
    logs: [],
    chanceDeck: shuffle(CHANCE_CARDS),
    fateDeck: shuffle(FATE_CARDS),
    cardSeq: 0,
    updatedAt: Date.now()
  };
  rooms.set(code, room);
  return room;
}

function addLog(room, text, player = null) {
  room.logs.unshift({ ts: Date.now(), color: player ? player.color : '#8b7d6b', text });
  if (room.logs.length > 45) room.logs.pop();
}

function buildSnapshot(room) {
  return {
    type: 'state_snapshot',
    roomCode: room.code,
    remoteJoinUrl: buildRemoteJoinUrl(room.code),
    phase: room.phase,
    mode: room.mode,
    hostUserId: room.hostUserId,
    round: room.round,
    maxRounds: MAX_ROUNDS_MODE,
    currentIdx: room.currentIdx,
    players: room.players.map((p) => ({
      id: p.id,
      userId: p.userId,
      name: p.name,
      avatar: p.avatar,
      color: p.color,
      ready: p.ready,
      connected: Boolean(p.ws && p.ws.readyState === 1),
      cash: p.cash,
      netWorth: calcNetWorth(room, p),
      pos: p.pos,
      skipTurns: p.skipTurns,
      bankrupt: p.bankrupt
    })),
    ownership: room.ownership,
    pendingAction: room.pendingAction,
    lastDice: room.lastDice,
    lastCard: room.lastCard,
    winnerIds: room.winnerIds,
    logs: room.logs
  };
}

function sendJson(ws, payload) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(payload));
}

function broadcastRoom(room) {
  room.updatedAt = Date.now();
  const snap = JSON.stringify(buildSnapshot(room));
  for (const p of room.players) {
    if (p.ws && p.ws.readyState === 1) p.ws.send(snap);
  }
  for (const sw of room.screenWatchers) {
    if (sw.readyState === 1) sw.send(snap);
    else room.screenWatchers.delete(sw);
  }
}

function syncUserProfileToRooms(user) {
  for (const room of rooms.values()) {
    let changed = false;
    for (const p of room.players) {
      if (p.userId === user.id) {
        p.name = user.nickname;
        p.avatar = user.avatar;
        p.color = user.color;
        changed = true;
      }
    }
    if (changed) broadcastRoom(room);
  }
}

function activePlayers(room) { return room.players.filter((p) => !p.bankrupt); }

function checkBankruptcy(room, player) {
  if (player.cash < 0 && !player.bankrupt) {
    player.bankrupt = true;
    let released = 0;
    for (const idStr of Object.keys(room.ownership)) {
      if (room.ownership[idStr].ownerId === player.id) {
        delete room.ownership[idStr];
        released++;
      }
    }
    addLog(room, `${player.name} 破产淘汰${released ? `，${released} 处房产收归公有` : ''}！`, player);
  }
}

function checkGameOver(room) {
  const alive = activePlayers(room);
  if (alive.length <= 1) {
    room.phase = 'finished';
    room.pendingAction = null;
    room.winnerIds = alive.map((p) => p.id);
    addLog(room, alive.length === 1 ? `🏆 ${alive[0].name} 获得最终胜利！` : '对局结束！', alive[0] || null);
    return true;
  }
  if (room.mode === 'rounds15' && room.round > MAX_ROUNDS_MODE) {
    room.phase = 'finished';
    room.pendingAction = null;
    const ranked = alive.slice().sort((a, b) => calcNetWorth(room, b) - calcNetWorth(room, a));
    const topWorth = calcNetWorth(room, ranked[0]);
    room.winnerIds = ranked.filter((p) => calcNetWorth(room, p) === topWorth).map((p) => p.id);
    addLog(room, `🏆 已满 ${MAX_ROUNDS_MODE} 回合，总资产冠军：${ranked[0].name}（${fmtMoney(topWorth)}）！`, ranked[0]);
    return true;
  }
  return false;
}

function advanceTurn(room) {
  if (checkGameOver(room)) return;
  const total = room.players.length;
  let next = room.currentIdx;
  let wrapped = false;
  for (let i = 0; i < total; i++) {
    next = (next + 1) % total;
    if (next === 0) wrapped = true;
    if (!room.players[next].bankrupt) break;
  }
  if (wrapped) {
    room.round += 1;
    if (checkGameOver(room)) return;
  }
  room.currentIdx = next;
}

function drawCard(room, type) {
  if (type === 'chance') {
    if (!room.chanceDeck.length) room.chanceDeck = shuffle(CHANCE_CARDS);
    return room.chanceDeck.pop();
  }
  if (!room.fateDeck.length) room.fateDeck = shuffle(FATE_CARDS);
  return room.fateDeck.pop();
}

function resolveLanding(room, player, passedGoThisMove) {
  const tile = TILES[player.pos];
  if (!tile || player.bankrupt) return;

  if (tile.type === 'go') {
    if (!passedGoThisMove) {
      player.cash += GO_BONUS;
      addLog(room, `${player.name} 停在起点，领取 +${fmtMoney(GO_BONUS)}。`, player);
    }
    return;
  }
  if (tile.type === 'park') {
    player.cash += PARK_BONUS;
    addLog(room, `${player.name} 停在免费停车，领取 +${fmtMoney(PARK_BONUS)}。`, player);
    return;
  }
  if (tile.type === 'tax') {
    player.cash -= tile.amount;
    addLog(room, `${player.name} 缴纳 ${tile.name} -${fmtMoney(tile.amount)}。`, player);
    checkBankruptcy(room, player);
    return;
  }
  if (tile.type === 'jail') {
    player.skipTurns = 1;
    addLog(room, `${player.name} 进入休息站，下回合跳过。`, player);
    return;
  }
  if (tile.type === 'goto_jail') {
    player.pos = 10;
    player.skipTurns = 1;
    addLog(room, `${player.name} 前往休息站，下回合跳过。`, player);
    return;
  }
  if (tile.type === 'chance' || tile.type === 'fate') {
    const card = drawCard(room, tile.type);
    room.cardSeq += 1;
    room.lastCard = { seq: room.cardSeq, type: tile.type, title: card.title, text: card.text, playerName: player.name };
    addLog(room, `${player.name} 抽到${tile.type === 'chance' ? '机会' : '命运'}卡：【${card.title}】`, player);
    executeCard(room, player, card);
    return;
  }
  if (tile.type === 'city' || tile.type === 'station' || tile.type === 'utility') {
    const own = room.ownership[tile.id];
    if (!own) {
      room.pendingAction = { type: 'buy', playerId: player.id, tileId: tile.id, cost: tile.price, canAfford: player.cash >= tile.price };
      return;
    }
    if (own.ownerId === player.id) {
      if (tile.type === 'city' && own.level < 3) {
        const nextLevel = own.level + 1;
        room.pendingAction = {
          type: 'upgrade', playerId: player.id, tileId: tile.id, cost: tile.upgradeCost, nextLevel,
          oldRent: calcTileRent(room, tile.id, own.level), newRent: calcTileRent(room, tile.id, nextLevel),
          canAfford: player.cash >= tile.upgradeCost
        };
      }
      return;
    }
    const owner = room.players.find((p) => p.id === own.ownerId);
    if (owner && !owner.bankrupt) {
      const rent = calcTileRent(room, tile.id);
      player.cash -= rent;
      owner.cash += rent;
      let note = '';
      if (tile.type === 'city' && hasFullGroup(room, owner.id, tile.group)) note = '（同色×2）';
      else if (tile.type === 'station') note = `（${countByType(room, owner.id, 'station')}座枢纽）`;
      else if (tile.type === 'utility') note = `（点数${room.lastDice.sum || 7}×${countByType(room, owner.id, 'utility') >= 2 ? 140 : 60}）`;
      addLog(room, `${player.name} 向 ${owner.name} 支付 ${tile.name} 费用 -${fmtMoney(rent)}${note}。`, player);
      checkBankruptcy(room, player);
    }
  }
}

function executeCard(room, player, card) {
  if (card.effect === 'cash') {
    player.cash += card.amount;
    addLog(room, `${player.name} ${card.amount >= 0 ? '获得' : '支出'} ${fmtMoney(Math.abs(card.amount))}。`, player);
    checkBankruptcy(room, player);
  } else if (card.effect === 'goto') {
    let passed = false;
    if (card.bonus && card.target <= player.pos) {
      passed = true; player.cash += GO_BONUS;
      addLog(room, `${player.name} 经过起点，领取 +${fmtMoney(GO_BONUS)}。`, player);
    }
    player.pos = card.target;
    resolveLanding(room, player, passed);
  } else if (card.effect === 'move') {
    const dir = card.steps >= 0 ? 1 : -1;
    let passed = false;
    for (let i = 0; i < Math.abs(card.steps); i++) {
      player.pos = (player.pos + dir + TILES.length) % TILES.length;
      if (dir > 0 && player.pos === 0) {
        passed = true; player.cash += GO_BONUS;
        addLog(room, `${player.name} 经过起点，领取 +${fmtMoney(GO_BONUS)}。`, player);
      }
    }
    resolveLanding(room, player, passed);
  } else if (card.effect === 'jail') {
    player.pos = 10; player.skipTurns = 1;
    addLog(room, `${player.name} 进入休息站，下回合跳过。`, player);
  } else if (card.effect === 'repair') {
    let totalLv = 0;
    for (const own of Object.values(room.ownership)) if (own.ownerId === player.id) totalLv += own.level;
    const fee = totalLv * card.perLevel;
    if (fee > 0) { player.cash -= fee; addLog(room, `${player.name} 支付建筑维护费 -${fmtMoney(fee)}。`, player); checkBankruptcy(room, player); }
  } else if (card.effect === 'collectAll') {
    let sum = 0;
    for (const other of activePlayers(room)) {
      if (other.id === player.id) continue;
      other.cash -= card.amount; sum += card.amount; checkBankruptcy(room, other);
    }
    player.cash += sum;
    if (sum > 0) addLog(room, `${player.name} 收到对手礼金共 +${fmtMoney(sum)}。`, player);
  } else if (card.effect === 'payAll') {
    const others = activePlayers(room).filter((o) => o.id !== player.id);
    const total = others.length * card.amount;
    if (total > 0) {
      player.cash -= total;
      others.forEach((o) => { o.cash += card.amount; });
      addLog(room, `${player.name} 向对手各发红包 ${fmtMoney(card.amount)}。`, player);
      checkBankruptcy(room, player);
    }
  }
}

/* ==================== SERVER 1: BIG SCREEN (READ-ONLY) ==================== */
const screenServer = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const urlPath = url.pathname;
  if (urlPath === '/health') return jsonResp(res, 200, { ok: true, role: 'screen', rooms: rooms.size });
  if (urlPath === '/api/qr') {
    const rawRoom = String(url.searchParams.get('room') || '').trim().toUpperCase();
    if (rawRoom && !/^[A-Z0-9]{4,8}$/.test(rawRoom)) {
      return jsonResp(res, 400, { error: '无效的房间号格式' });
    }
    try {
      const joinUrl = buildRemoteJoinUrl(rawRoom, req.headers.host);
      const png = await QRCode.toBuffer(joinUrl, { type: 'png', width: 360, margin: 1 });
      res.writeHead(200, {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-store'
      });
      res.end(png);
    } catch (err) {
      return jsonResp(res, 500, { error: '二维码生成失败' });
    }
    return;
  }
  if (urlPath === '/' || urlPath === '/screen') {
    const htmlPath = path.join(PUBLIC_DIR, 'screen.html');
    fs.readFile(htmlPath, (err, data) => {
      if (err) { res.writeHead(404); res.end('Not Found'); return; }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(data);
    });
    return;
  }
  res.writeHead(404);
  res.end('Not Found');
});

const screenWss = new WebSocketServer({ server: screenServer, path: '/ws-screen' });
screenWss.on('connection', (ws, req) => {
  sendJson(ws, {
    type: 'meta',
    tiles: TILES,
    groups: GROUP_META,
    remotePort: REMOTE_PORT,
    remoteJoinBaseUrl: buildRemoteJoinUrl('', req.headers.host)
  });
  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(String(raw)); } catch { return; }
    if (msg.type === 'create_screen_room') {
      const room = createRoom(msg.mode);
      if (ws.watchedRoom && rooms.has(ws.watchedRoom)) {
        rooms.get(ws.watchedRoom).screenWatchers.delete(ws);
      }
      ws.watchedRoom = room.code;
      room.screenWatchers.add(ws);
      addLog(room, `大屏已创建房间 ${room.code}，等待手机扫码加入。`);
      sendJson(ws, buildSnapshot(room));
      return;
    }
    if (msg.type === 'watch_room') {
      const code = String(msg.roomCode || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (ws.watchedRoom && rooms.has(ws.watchedRoom)) {
        rooms.get(ws.watchedRoom).screenWatchers.delete(ws);
      }
      if (!room) {
        sendJson(ws, { type: 'error', message: `未找到房间 ${code}` });
        return;
      }
      ws.watchedRoom = code;
      room.screenWatchers.add(ws);
      sendJson(ws, buildSnapshot(room));
    }
  });
  ws.on('close', () => {
    if (ws.watchedRoom && rooms.has(ws.watchedRoom)) {
      rooms.get(ws.watchedRoom).screenWatchers.delete(ws);
    }
  });
});

/* ==================== SERVER 2: MOBILE REMOTE + AUTH API ==================== */
const remoteServer = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const urlPath = url.pathname;

  if (urlPath === '/health') return jsonResp(res, 200, { ok: true, role: 'remote', rooms: rooms.size, inviteRequired: Boolean(INVITE_CODE) });

  // REST Guest Quick-Join (no registration / password required)
  if (req.method === 'POST' && urlPath === '/api/auth/guest') {
    try {
      const body = await readJsonBody(req);
      const fallbackName = `玩家${Math.floor(100 + Math.random() * 900)}`;
      const idx = guestUsers.size;
      const guest = {
        id: 'g_' + crypto.randomBytes(6).toString('hex'),
        username: 'guest',
        nickname: sanitizeNickname(body.nickname, fallbackName),
        avatar: ALLOWED_AVATARS.includes(body.avatar) ? body.avatar : ALLOWED_AVATARS[idx % ALLOWED_AVATARS.length],
        color: ALLOWED_COLORS.includes(body.color) ? body.color : ALLOWED_COLORS[idx % ALLOWED_COLORS.length],
        isGuest: true,
        createdAt: new Date().toISOString()
      };
      guestUsers.set(guest.id, guest);
      const token = signToken(guest.id);
      return jsonResp(res, 201, { token, user: publicProfile(guest) });
    } catch {
      return jsonResp(res, 400, { error: '请求格式错误' });
    }
  }

  // REST Auth & Profile API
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
      if (guestUsers.has(user.id)) {
        const guest = guestUsers.get(user.id);
        if (body.nickname !== undefined) guest.nickname = sanitizeNickname(body.nickname, guest.nickname);
        if (body.avatar !== undefined && ALLOWED_AVATARS.includes(body.avatar)) guest.avatar = body.avatar;
        if (body.color !== undefined && ALLOWED_COLORS.includes(body.color)) guest.color = body.color;
        syncUserProfileToRooms(guest);
        return jsonResp(res, 200, { user: publicProfile(guest) });
      }
      const store = ensureUsersStore();
      const target = store.users.find((u) => u.id === user.id);
      if (!target) return jsonResp(res, 404, { error: '用户不存在' });
      if (body.nickname !== undefined) target.nickname = sanitizeNickname(body.nickname, target.username);
      if (body.avatar !== undefined && ALLOWED_AVATARS.includes(body.avatar)) target.avatar = body.avatar;
      if (body.color !== undefined && ALLOWED_COLORS.includes(body.color)) target.color = body.color;
      saveUsersStore(store);
      syncUserProfileToRooms(target);
      return jsonResp(res, 200, { user: publicProfile(target) });
    } catch {
      return jsonResp(res, 400, { error: '请求格式错误' });
    }
  }

  if (urlPath === '/' || urlPath === '/remote') {
    const htmlPath = path.join(PUBLIC_DIR, 'remote.html');
    fs.readFile(htmlPath, (err, data) => {
      if (err) { res.writeHead(404); res.end('Not Found'); return; }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(data);
    });
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

// Authenticate WebSocket upgrade handshake BEFORE accepting connection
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
    ws.user = publicProfile(user);
    remoteWss.emit('connection', ws, req);
  });
});

remoteWss.on('connection', (ws) => {
  ws.roomCode = null;
  ws.playerId = null;

  sendJson(ws, { type: 'meta', user: ws.user, tiles: TILES, groups: GROUP_META });

  // Re-attach automatically if user already has a seat in any active room
  for (const room of rooms.values()) {
    const existing = room.players.find((p) => p.userId === ws.user.id);
    if (existing) {
      existing.ws = ws;
      ws.roomCode = room.code;
      ws.playerId = existing.id;
      sendJson(ws, { type: 'joined', roomCode: room.code, playerId: existing.id, reconnected: true });
      broadcastRoom(room);
      break;
    }
  }

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(String(raw)); } catch { return sendJson(ws, { type: 'error', message: '消息格式错误' }); }

    // Refresh authoritative user profile from store on mutations
    const freshUser = findUserById(ws.user.id);
    if (!freshUser) {
      sendJson(ws, { type: 'error', message: '账号已失效，请重新登录' });
      ws.close();
      return;
    }
    ws.user = publicProfile(freshUser);

    const action = msg.type;

    if (action === 'create_room') {
      const room = createRoom(msg.mode);
      const player = {
        id: 0, userId: ws.user.id, name: ws.user.nickname, avatar: ws.user.avatar, color: ws.user.color,
        ready: true, ws, cash: STARTING_CASH, pos: 0, skipTurns: 0, bankrupt: false
      };
      room.hostUserId = ws.user.id;
      room.players.push(player);
      ws.roomCode = room.code;
      ws.playerId = player.id;
      addLog(room, `${player.name} 创建了房间 ${room.code}。`, player);
      sendJson(ws, { type: 'joined', roomCode: room.code, playerId: player.id });
      broadcastRoom(room);
      return;
    }

    if (action === 'join_room') {
      const code = String(msg.roomCode || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) return sendJson(ws, { type: 'error', message: `未找到房间 ${code}` });

      const existing = room.players.find((p) => p.userId === ws.user.id);
      if (existing) {
        existing.ws = ws;
        existing.name = ws.user.nickname;
        existing.avatar = ws.user.avatar;
        existing.color = ws.user.color;
        ws.roomCode = room.code;
        ws.playerId = existing.id;
        sendJson(ws, { type: 'joined', roomCode: room.code, playerId: existing.id, reconnected: true });
        broadcastRoom(room);
        return;
      }

      if (room.phase !== 'lobby') return sendJson(ws, { type: 'error', message: '该房间已开始游戏' });
      if (room.players.length >= MAX_PLAYERS) return sendJson(ws, { type: 'error', message: '房间已满（最多 4 人）' });

      const id = room.players.length;
      const isFirstHost = room.players.length === 0 || !room.hostUserId;
      if (isFirstHost) room.hostUserId = ws.user.id;
      const player = {
        id, userId: ws.user.id, name: ws.user.nickname, avatar: ws.user.avatar, color: ws.user.color,
        ready: isFirstHost, ws, cash: STARTING_CASH, pos: 0, skipTurns: 0, bankrupt: false
      };
      room.players.push(player);
      ws.roomCode = room.code;
      ws.playerId = player.id;
      addLog(room, isFirstHost ? `${player.name} 扫码加入了房间并成为房主。` : `${player.name} 加入了房间。`, player);
      sendJson(ws, { type: 'joined', roomCode: room.code, playerId: player.id });
      broadcastRoom(room);
      return;
    }

    const room = rooms.get(ws.roomCode);
    if (!room) return sendJson(ws, { type: 'error', message: '尚未加入房间' });
    const player = room.players.find((p) => p.userId === ws.user.id);
    if (!player) return sendJson(ws, { type: 'error', message: '席位鉴权失败' });

    if (action === 'toggle_ready') {
      if (room.phase !== 'lobby') return;
      player.ready = !player.ready;
      broadcastRoom(room);
      return;
    }

    if (action === 'start_game') {
      if (room.phase !== 'lobby') return;
      if (ws.user.id !== room.hostUserId) return sendJson(ws, { type: 'error', message: '仅房主可以开始游戏' });
      if (room.players.length < 2) return sendJson(ws, { type: 'error', message: '至少需要 2 位玩家' });
      const unready = room.players.find((p) => p.userId !== room.hostUserId && !p.ready);
      if (unready) return sendJson(ws, { type: 'error', message: `等待 ${unready.name} 点击准备` });

      room.phase = 'playing';
      room.round = 1;
      room.currentIdx = 0;
      room.ownership = {};
      room.pendingAction = null;
      room.winnerIds = [];
      room.lastCard = null;
      room.chanceDeck = shuffle(CHANCE_CARDS);
      room.fateDeck = shuffle(FATE_CARDS);
      room.players.forEach((p) => { p.cash = STARTING_CASH; p.pos = 0; p.skipTurns = 0; p.bankrupt = false; });
      addLog(room, `游戏开始！40 格大地图，模式：${room.mode === 'rounds15' ? '15 回合总资产结算' : '破产淘汰制'}。`);
      broadcastRoom(room);
      return;
    }

    if (action === 'restart_game') {
      if (ws.user.id !== room.hostUserId) return;
      room.phase = 'lobby';
      room.ownership = {};
      room.pendingAction = null;
      room.winnerIds = [];
      room.round = 1;
      room.currentIdx = 0;
      room.players.forEach((p) => { p.ready = p.userId === room.hostUserId; p.cash = STARTING_CASH; p.pos = 0; p.skipTurns = 0; p.bankrupt = false; });
      addLog(room, '房主已重开房间，请重新准备。');
      broadcastRoom(room);
      return;
    }

    if (room.phase !== 'playing') return;

    if (action === 'roll_dice') {
      const current = room.players[room.currentIdx];
      if (!current || current.userId !== ws.user.id) return sendJson(ws, { type: 'error', message: '还没轮到你' });
      if (room.pendingAction) return sendJson(ws, { type: 'error', message: '请先完成当前地块决策' });
      if (player.skipTurns > 0) {
        player.skipTurns -= 1;
        addLog(room, `${player.name} 正在休整，跳过本回合。`, player);
        advanceTurn(room);
        broadcastRoom(room);
        return;
      }
      const d1 = crypto.randomInt(1, 7);
      const d2 = crypto.randomInt(1, 7);
      const sum = d1 + d2;
      room.lastDice = { d1, d2, sum, rollerId: player.id, seq: (room.lastDice.seq || 0) + 1 };
      addLog(room, `${player.name} 掷出 ${d1} + ${d2} = ${sum} 点。`, player);
      let passedGo = false;
      for (let i = 0; i < sum; i++) {
        player.pos = (player.pos + 1) % TILES.length;
        if (player.pos === 0) {
          passedGo = true;
          player.cash += GO_BONUS;
          addLog(room, `${player.name} 经过起点，领取 +${fmtMoney(GO_BONUS)}。`, player);
        }
      }
      resolveLanding(room, player, passedGo);
      if (!room.pendingAction && !checkGameOver(room)) advanceTurn(room);
      broadcastRoom(room);
      return;
    }

    if (action === 'buy_property') {
      const pa = room.pendingAction;
      if (!pa || pa.type !== 'buy' || pa.playerId !== player.id) return;
      const tile = TILES[pa.tileId];
      if (!room.ownership[pa.tileId] && player.cash >= tile.price) {
        player.cash -= tile.price;
        room.ownership[pa.tileId] = { ownerId: player.id, level: 0 };
        addLog(room, `${player.name} 以 ${fmtMoney(tile.price)} 购入 ${tile.name}。`, player);
      }
      room.pendingAction = null;
      if (!checkGameOver(room)) advanceTurn(room);
      broadcastRoom(room);
      return;
    }

    if (action === 'skip_buy') {
      const pa = room.pendingAction;
      if (!pa || pa.type !== 'buy' || pa.playerId !== player.id) return;
      room.pendingAction = null;
      if (!checkGameOver(room)) advanceTurn(room);
      broadcastRoom(room);
      return;
    }

    if (action === 'upgrade_property') {
      const pa = room.pendingAction;
      if (!pa || pa.type !== 'upgrade' || pa.playerId !== player.id) return;
      const own = room.ownership[pa.tileId];
      const tile = TILES[pa.tileId];
      if (own && own.ownerId === player.id && own.level < 3 && player.cash >= tile.upgradeCost) {
        player.cash -= tile.upgradeCost;
        own.level += 1;
        addLog(room, `${player.name} 将 ${tile.name} 升级至 Lv${own.level}。`, player);
      }
      room.pendingAction = null;
      if (!checkGameOver(room)) advanceTurn(room);
      broadcastRoom(room);
      return;
    }

    if (action === 'skip_upgrade') {
      const pa = room.pendingAction;
      if (!pa || pa.type !== 'upgrade' || pa.playerId !== player.id) return;
      room.pendingAction = null;
      if (!checkGameOver(room)) advanceTurn(room);
      broadcastRoom(room);
    }
  });

  ws.on('close', () => {
    const room = rooms.get(ws.roomCode);
    if (!room) return;
    const p = room.players.find((pl) => pl.userId === ws.user.id);
    if (p && p.ws === ws) {
      p.ws = null;
      broadcastRoom(room);
    }
  });
});

setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    const active = room.players.some((p) => p.ws && p.ws.readyState === 1) || room.screenWatchers.size > 0;
    if (!active && now - room.updatedAt > ROOM_TTL_MS) rooms.delete(code);
  }
}, 60 * 1000).unref();

screenServer.listen(SCREEN_PORT, HOST, () => {
  console.log(`[SCREEN] 大屏端只读服务已启动: http://${HOST}:${SCREEN_PORT}/screen (WS: /ws-screen)`);
});
remoteServer.listen(REMOTE_PORT, HOST, () => {
  console.log(`[REMOTE] 手机遥控端+鉴权服务已启动: http://${HOST}:${REMOTE_PORT}/remote (WS: /ws?token=...)`);
});
