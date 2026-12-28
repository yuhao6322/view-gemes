(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.RichmanCore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ==================== 40-TILE BIG MAP DATA ==================== */
  const STARTING_CASH = 15000;
  const GO_BONUS = 2000;
  const PARK_BONUS = 500;
  const MAX_ROUNDS_MODE = 15;
  const MAX_PLAYERS = 4;

  const ALLOWED_AVATARS = ['🚗', '🚀', '⛵', '✈️', '🐼', '🦊', '🐱', '🐶', '🦄', '👑', '🎯', '💎'];
  const ALLOWED_COLORS = ['#e15241', '#2f6fed', '#169a68', '#7c4dff', '#d99b26', '#c85c8e', '#3ba3a8', '#4c5c6e'];

  const GROUP_META = {
    A: { name: '可可积木', color: '#c58b67' },
    B: { name: '晴空积木', color: '#5bb8f0' },
    C: { name: '草莓积木', color: '#f282a8' },
    D: { name: '蜜橘积木', color: '#ff9e4f' },
    E: { name: '珊瑚积木', color: '#ff6f6f' },
    F: { name: '奶油黄积木', color: '#f2bf38' },
    G: { name: '薄荷积木', color: '#45c28d' },
    H: { name: '香芋积木', color: '#9c7ce8' },
    ST: { name: '交通枢纽', color: '#4a90e2' },
    UT: { name: '公用事业', color: '#39b8ab' }
  };

  const STATION_RENTS = [0, 300, 650, 1200, 2000];

  const TILES = [
    { id: 0, type: 'go', name: '起点', icon: '🚩', sub: '+¥2,000', row: 11, col: 11 },
    { id: 1, type: 'city', group: 'A', name: '哈尔滨', price: 600, baseRent: 90, upgradeCost: 450, row: 11, col: 10 },
    { id: 2, type: 'fate', name: '命运', icon: '🎴', sub: '命运卡', row: 11, col: 9 },
    { id: 3, type: 'city', group: 'A', name: '郑州', price: 700, baseRent: 110, upgradeCost: 450, row: 11, col: 8 },
    { id: 4, type: 'tax', name: '所得税', icon: '🧾', amount: 1500, sub: '-¥1,500', row: 11, col: 7 },
    { id: 5, type: 'station', group: 'ST', name: '京沪高铁', icon: '🚄', price: 1800, routeLabel: '京沪高铁专线', lineCities: [39, 19, 27, 26, 37], ticketFee: 300, sub: '沿线5城', row: 11, col: 6 },
    { id: 6, type: 'city', group: 'B', name: '昆明', price: 900, baseRent: 140, upgradeCost: 500, row: 11, col: 5 },
    { id: 7, type: 'chance', name: '机会', icon: '❓', sub: '机会卡', row: 11, col: 4 },
    { id: 8, type: 'city', group: 'B', name: '合肥', price: 950, baseRent: 150, upgradeCost: 500, row: 11, col: 3 },
    { id: 9, type: 'city', group: 'B', name: '大连', price: 1100, baseRent: 170, upgradeCost: 550, row: 11, col: 2 },
    { id: 10, type: 'jail', name: '休息站', icon: '☕', sub: '休整/探监', row: 11, col: 1 },

    { id: 11, type: 'city', group: 'C', name: '珠海', price: 1200, baseRent: 190, upgradeCost: 650, row: 10, col: 1 },
    { id: 12, type: 'utility', group: 'UT', name: '国家电网', icon: '⚡', price: 1500, sub: '点数×60', row: 9, col: 1 },
    { id: 13, type: 'city', group: 'C', name: '宁波', price: 1300, baseRent: 210, upgradeCost: 650, row: 8, col: 1 },
    { id: 14, type: 'city', group: 'C', name: '厦门', price: 1450, baseRent: 230, upgradeCost: 700, row: 7, col: 1 },
    { id: 15, type: 'station', group: 'ST', name: '浦东机场', icon: '✈️', price: 1800, routeLabel: '浦东国内航线', lineCities: [1, 14, 18, 24, 34, 39], ticketFee: 500, sub: '航线6城', row: 6, col: 1 },
    { id: 16, type: 'city', group: 'D', name: '长沙', price: 1550, baseRent: 260, upgradeCost: 750, row: 5, col: 1 },
    { id: 17, type: 'fate', name: '命运', icon: '🎴', sub: '命运卡', row: 4, col: 1 },
    { id: 18, type: 'city', group: 'D', name: '青岛', price: 1650, baseRent: 280, upgradeCost: 750, row: 3, col: 1 },
    { id: 19, type: 'city', group: 'D', name: '天津', price: 1800, baseRent: 310, upgradeCost: 800, row: 2, col: 1 },

    { id: 20, type: 'park', name: '免费停车', icon: '🌳', sub: '津贴+¥500', row: 1, col: 1 },
    { id: 21, type: 'city', group: 'E', name: '武汉', price: 1900, baseRent: 330, upgradeCost: 900, row: 1, col: 2 },
    { id: 22, type: 'chance', name: '机会', icon: '❓', sub: '机会卡', row: 1, col: 3 },
    { id: 23, type: 'city', group: 'E', name: '重庆', price: 2000, baseRent: 350, upgradeCost: 900, row: 1, col: 4 },
    { id: 24, type: 'city', group: 'E', name: '成都', price: 2150, baseRent: 380, upgradeCost: 950, row: 1, col: 5 },
    { id: 25, type: 'station', group: 'ST', name: '京广高铁', icon: '🚄', price: 1800, routeLabel: '京广高铁专线', lineCities: [39, 3, 21, 16, 32, 34], ticketFee: 300, sub: '沿线6城', row: 1, col: 6 },
    { id: 26, type: 'city', group: 'F', name: '苏州', price: 2300, baseRent: 410, upgradeCost: 1050, row: 1, col: 7 },
    { id: 27, type: 'city', group: 'F', name: '南京', price: 2400, baseRent: 440, upgradeCost: 1050, row: 1, col: 8 },
    { id: 28, type: 'utility', group: 'UT', name: '城市水务', icon: '💧', price: 1500, sub: '点数×60', row: 1, col: 9 },
    { id: 29, type: 'city', group: 'F', name: '西安', price: 2550, baseRent: 470, upgradeCost: 1100, row: 1, col: 10 },
    { id: 30, type: 'goto_jail', name: '前往休息', icon: '🚧', sub: '直达休息站', row: 1, col: 11 },

    { id: 31, type: 'city', group: 'G', name: '杭州', price: 2700, baseRent: 510, upgradeCost: 1200, row: 2, col: 11 },
    { id: 32, type: 'city', group: 'G', name: '广州', price: 2850, baseRent: 550, upgradeCost: 1200, row: 3, col: 11 },
    { id: 33, type: 'fate', name: '命运', icon: '🎴', sub: '命运卡', row: 4, col: 11 },
    { id: 34, type: 'city', group: 'G', name: '深圳', price: 3000, baseRent: 600, upgradeCost: 1250, row: 5, col: 11 },
    { id: 35, type: 'station', group: 'ST', name: '大兴机场', icon: '🛫', price: 1800, routeLabel: '大兴国内航线', lineCities: [6, 9, 11, 23, 31, 37], ticketFee: 500, sub: '航线6城', row: 6, col: 11 },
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

  const ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  function defaultRandomInt(min, max) {
    const range = max - min;
    if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
      const buf = new Uint32Array(1);
      globalThis.crypto.getRandomValues(buf);
      return min + (buf[0] % range);
    }
    return min + Math.floor(Math.random() * range);
  }

  function randomHex(byteLen, randomIntFn) {
    let out = '';
    for (let i = 0; i < byteLen; i++) {
      out += randomIntFn(0, 256).toString(16).padStart(2, '0');
    }
    return out;
  }

  function sanitizeNickname(raw, fallback) {
    const fb = fallback || '旅人';
    const s = String(raw || '').trim().replace(/[<>]/g, '').slice(0, 12);
    return s || fb;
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

  function fmtMoney(n) {
    return '¥' + Math.round(n).toLocaleString('zh-CN');
  }

  function groupTileIds(g) {
    return TILES.filter((t) => t.group === g).map((t) => t.id);
  }

  /**
   * Create a transport-agnostic, zero-dependency Monopoly game engine.
   * Works identically inside Node.js, Electron, Android WebView, and HarmonyOS ArkWeb.
   */
  function createGameEngine(options) {
    const opts = options || {};
    const randomInt = typeof opts.randomInt === 'function' ? opts.randomInt : defaultRandomInt;
    const getRemoteJoinUrl = typeof opts.getRemoteJoinUrl === 'function'
      ? opts.getRemoteJoinUrl
      : () => '';
    const findExternalUser = typeof opts.findExternalUser === 'function'
      ? opts.findExternalUser
      : () => null;
    const verifyExternalToken = typeof opts.verifyExternalToken === 'function'
      ? opts.verifyExternalToken
      : () => null;
    const remotePort = Number(opts.remotePort || 3001);

    const rooms = new Map();
    const guestUsers = new Map();
    const guestTokens = new Map(); // token -> guestId (used in pure-JS local gateway mode)

    function shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = randomInt(0, i + 1);
        const tmp = a[i];
        a[i] = a[j];
        a[j] = tmp;
      }
      return a;
    }

    function generateRoomCode() {
      for (let i = 0; i < 24; i++) {
        let code = '';
        for (let j = 0; j < 6; j++) code += ROOM_CHARS[randomInt(0, ROOM_CHARS.length)];
        if (!rooms.has(code)) return code;
      }
      return randomHex(3, randomInt).toUpperCase();
    }

    function findUserById(uid) {
      if (!uid) return null;
      if (guestUsers.has(uid)) return guestUsers.get(uid);
      return findExternalUser(uid) || null;
    }

    function createGuest(body) {
      const b = body || {};
      const fallbackName = '玩家' + randomInt(100, 1000);
      const idx = guestUsers.size;
      const guest = {
        id: 'g_' + randomHex(6, randomInt),
        username: 'guest',
        nickname: sanitizeNickname(b.nickname, fallbackName),
        avatar: ALLOWED_AVATARS.includes(b.avatar) ? b.avatar : ALLOWED_AVATARS[idx % ALLOWED_AVATARS.length],
        color: ALLOWED_COLORS.includes(b.color) ? b.color : ALLOWED_COLORS[idx % ALLOWED_COLORS.length],
        isGuest: true,
        createdAt: new Date().toISOString()
      };
      guestUsers.set(guest.id, guest);
      const localToken = 'gt_' + randomHex(12, randomInt);
      guestTokens.set(localToken, guest.id);
      return { guest, localToken, profile: publicProfile(guest) };
    }

    function resolveGuestToken(token) {
      if (!token) return null;
      const uid = guestTokens.get(token);
      if (uid && guestUsers.has(uid)) return guestUsers.get(uid);
      return verifyExternalToken(token) || null;
    }

    function updateGuest(userId, body) {
      const guest = guestUsers.get(userId);
      if (!guest) return null;
      const b = body || {};
      if (b.nickname !== undefined) guest.nickname = sanitizeNickname(b.nickname, guest.nickname);
      if (b.avatar !== undefined && ALLOWED_AVATARS.includes(b.avatar)) guest.avatar = b.avatar;
      if (b.color !== undefined && ALLOWED_COLORS.includes(b.color)) guest.color = b.color;
      syncUserProfileToRooms(guest);
      return guest;
    }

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

    function createRoom(mode) {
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
        visitCounts: {},
        landingSeq: 0,
        lastLanding: null,
        eventSeq: 0,
        lastEvent: null,
        updatedAt: Date.now()
      };
      rooms.set(code, room);
      return room;
    }

    function addLog(room, text, player) {
      room.logs.unshift({ ts: Date.now(), color: player ? player.color : '#8b7d6b', text });
      if (room.logs.length > 45) room.logs.pop();
    }

    function isClientOpen(client) {
      if (!client) return false;
      if (typeof client.isOpen === 'function') return Boolean(client.isOpen());
      return client.readyState === 1;
    }

    function sendMsg(client, payload) {
      if (!isClientOpen(client)) return;
      const text = typeof payload === 'string' ? payload : JSON.stringify(payload);
      client.send(text);
    }

    function buildSnapshot(room) {
      return {
        type: 'state_snapshot',
        roomCode: room.code,
        remoteJoinUrl: getRemoteJoinUrl(room.code),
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
          connected: isClientOpen(p.client),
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
        lastLanding: room.lastLanding,
        lastEvent: room.lastEvent,
        winnerIds: room.winnerIds,
        logs: room.logs
      };
    }

    function broadcastRoom(room) {
      room.updatedAt = Date.now();
      const snap = JSON.stringify(buildSnapshot(room));
      for (const p of room.players) {
        if (isClientOpen(p.client)) p.client.send(snap);
      }
      for (const sw of room.screenWatchers) {
        if (isClientOpen(sw)) sw.send(snap);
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

    function activePlayers(room) {
      return room.players.filter((p) => !p.bankrupt);
    }

    function pushEvent(room, type, tileId, playerName) {
      room.eventSeq += 1;
      room.lastEvent = { seq: room.eventSeq, type, tileId: tileId === undefined ? null : tileId, playerName: playerName || '' };
    }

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
        pushEvent(room, 'bankrupt', player.pos, player.name);
        addLog(room, `${player.name} 破产淘汰${released ? `，${released} 处房产收归公有` : ''}！`, player);
      }
    }

    function checkGameOver(room) {
      const alive = activePlayers(room);
      if (alive.length <= 1) {
        room.phase = 'finished';
        room.pendingAction = null;
        room.winnerIds = alive.map((p) => p.id);
        pushEvent(room, 'victory', null, alive[0] ? alive[0].name : '');
        addLog(room, alive.length === 1 ? `🏆 ${alive[0].name} 获得最终胜利！` : '对局结束！', alive[0] || null);
        return true;
      }
      if (room.mode === 'rounds15' && room.round > MAX_ROUNDS_MODE) {
        room.phase = 'finished';
        room.pendingAction = null;
        const ranked = alive.slice().sort((a, b) => calcNetWorth(room, b) - calcNetWorth(room, a));
        const topWorth = calcNetWorth(room, ranked[0]);
        room.winnerIds = ranked.filter((p) => calcNetWorth(room, p) === topWorth).map((p) => p.id);
        pushEvent(room, 'victory', null, ranked[0] ? ranked[0].name : '');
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

    function buildTransitOptions(tile, player) {
      if (!tile || tile.type !== 'station' || !Array.isArray(tile.lineCities) || !tile.lineCities.length || player.bankrupt) {
        return null;
      }
      const fee = Number(tile.ticketFee || 300);
      return {
        stationId: tile.id,
        stationName: tile.name,
        routeLabel: tile.routeLabel || tile.name,
        ticketFee: fee,
        canAfford: player.cash >= fee,
        destinations: tile.lineCities
          .map((id) => TILES[id])
          .filter(Boolean)
          .map((t) => ({ id: t.id, name: t.name, group: t.group }))
      };
    }

    function resolveLanding(room, player, passedGoThisMove, viaTransitName) {
      const tile = TILES[player.pos];
      if (!tile || player.bankrupt) return;

      const count = (room.visitCounts[tile.id] || 0) + 1;
      room.visitCounts[tile.id] = count;
      room.landingSeq += 1;
      const landing = {
        seq: room.landingSeq,
        tileId: tile.id,
        tileName: tile.name,
        tileType: tile.type,
        playerId: player.id,
        playerName: player.name,
        playerAvatar: player.avatar,
        playerColor: player.color,
        visitIndex: count - 1,
        passedGo: Boolean(passedGoThisMove),
        viaTransit: viaTransitName || '',
        outcome: 'visit'
      };
      room.lastLanding = landing;

      if (tile.type === 'go') {
        landing.outcome = 'go';
        if (!passedGoThisMove) {
          player.cash += GO_BONUS;
          addLog(room, `${player.name} 停在起点，领取 +${fmtMoney(GO_BONUS)}。`, player);
        }
        return;
      }
      if (tile.type === 'park') {
        landing.outcome = 'park';
        player.cash += PARK_BONUS;
        addLog(room, `${player.name} 停在免费停车，领取 +${fmtMoney(PARK_BONUS)}。`, player);
        return;
      }
      if (tile.type === 'tax') {
        landing.outcome = 'tax';
        player.cash -= tile.amount;
        addLog(room, `${player.name} 缴纳 ${tile.name} -${fmtMoney(tile.amount)}。`, player);
        checkBankruptcy(room, player);
        return;
      }
      if (tile.type === 'jail') {
        landing.outcome = 'jail';
        player.skipTurns = 1;
        addLog(room, `${player.name} 进入休息站，下回合跳过。`, player);
        return;
      }
      if (tile.type === 'goto_jail') {
        landing.outcome = 'jail';
        player.pos = 10;
        player.skipTurns = 1;
        addLog(room, `${player.name} 前往休息站，下回合跳过。`, player);
        return;
      }
      if (tile.type === 'chance' || tile.type === 'fate') {
        landing.outcome = tile.type;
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
          landing.outcome = 'can_buy';
          room.pendingAction = {
            type: 'buy',
            playerId: player.id,
            tileId: tile.id,
            cost: tile.price,
            canAfford: player.cash >= tile.price
          };
          const transitOptions = buildTransitOptions(tile, player);
          if (transitOptions) room.pendingAction.transitOptions = transitOptions;
          return;
        }
        if (own.ownerId === player.id) {
          if (tile.type === 'city' && own.level < 3) {
            landing.outcome = 'can_upgrade';
            const nextLevel = own.level + 1;
            room.pendingAction = {
              type: 'upgrade',
              playerId: player.id,
              tileId: tile.id,
              cost: tile.upgradeCost,
              nextLevel,
              oldRent: calcTileRent(room, tile.id, own.level),
              newRent: calcTileRent(room, tile.id, nextLevel),
              canAfford: player.cash >= tile.upgradeCost
            };
          } else if (tile.type === 'station') {
            const transitOptions = buildTransitOptions(tile, player);
            if (transitOptions && transitOptions.canAfford) {
              landing.outcome = 'can_transit';
              room.pendingAction = {
                type: 'transit',
                playerId: player.id,
                tileId: tile.id,
                transitOptions
              };
            }
          }
          return;
        }
        const owner = room.players.find((p) => p.id === own.ownerId);
        if (owner && !owner.bankrupt) {
          landing.outcome = 'paid_rent';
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
        if (tile.type === 'station' && !player.bankrupt) {
          const transitOptions = buildTransitOptions(tile, player);
          if (transitOptions && transitOptions.canAfford) {
            room.pendingAction = {
              type: 'transit',
              playerId: player.id,
              tileId: tile.id,
              transitOptions
            };
          }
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
          passed = true;
          player.cash += GO_BONUS;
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
            passed = true;
            player.cash += GO_BONUS;
            addLog(room, `${player.name} 经过起点，领取 +${fmtMoney(GO_BONUS)}。`, player);
          }
        }
        resolveLanding(room, player, passed);
      } else if (card.effect === 'jail') {
        player.pos = 10;
        player.skipTurns = 1;
        addLog(room, `${player.name} 进入休息站，下回合跳过。`, player);
      } else if (card.effect === 'repair') {
        let totalLv = 0;
        for (const own of Object.values(room.ownership)) {
          if (own.ownerId === player.id) totalLv += own.level;
        }
        const fee = totalLv * card.perLevel;
        if (fee > 0) {
          player.cash -= fee;
          addLog(room, `${player.name} 支付建筑维护费 -${fmtMoney(fee)}。`, player);
          checkBankruptcy(room, player);
        }
      } else if (card.effect === 'collectAll') {
        let sum = 0;
        for (const other of activePlayers(room)) {
          if (other.id === player.id) continue;
          other.cash -= card.amount;
          sum += card.amount;
          checkBankruptcy(room, other);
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

    /* ==================== SCREEN HANDLERS ==================== */
    function handleScreenConnect(client, extraMeta) {
      client.watchedRoom = null;
      sendMsg(client, Object.assign({
        type: 'meta',
        tiles: TILES,
        groups: GROUP_META,
        remotePort,
        remoteJoinBaseUrl: getRemoteJoinUrl('')
      }, extraMeta || {}));
    }

    function handleScreenMessage(client, rawMsg) {
      const msg = typeof rawMsg === 'string' ? (() => { try { return JSON.parse(rawMsg); } catch { return null; } })() : rawMsg;
      if (!msg) return;

      if (msg.type === 'create_screen_room') {
        const room = createRoom(msg.mode);
        if (client.watchedRoom && rooms.has(client.watchedRoom)) {
          rooms.get(client.watchedRoom).screenWatchers.delete(client);
        }
        client.watchedRoom = room.code;
        room.screenWatchers.add(client);
        addLog(room, `大屏已创建房间 ${room.code}，等待手机扫码加入。`);
        sendMsg(client, buildSnapshot(room));
        return;
      }

      if (msg.type === 'watch_room') {
        const code = String(msg.roomCode || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (client.watchedRoom && rooms.has(client.watchedRoom)) {
          rooms.get(client.watchedRoom).screenWatchers.delete(client);
        }
        if (!room) {
          sendMsg(client, { type: 'error', message: `未找到房间 ${code}` });
          return;
        }
        client.watchedRoom = code;
        room.screenWatchers.add(client);
        sendMsg(client, buildSnapshot(room));
      }
    }

    function handleScreenDisconnect(client) {
      if (client && client.watchedRoom && rooms.has(client.watchedRoom)) {
        rooms.get(client.watchedRoom).screenWatchers.delete(client);
      }
    }

    /* ==================== REMOTE HANDLERS ==================== */
    function handleRemoteConnect(client, user) {
      client.user = publicProfile(user);
      client.roomCode = null;
      client.playerId = null;

      sendMsg(client, { type: 'meta', user: client.user, tiles: TILES, groups: GROUP_META });

      for (const room of rooms.values()) {
        const existing = room.players.find((p) => p.userId === client.user.id);
        if (existing) {
          existing.client = client;
          client.roomCode = room.code;
          client.playerId = existing.id;
          sendMsg(client, { type: 'joined', roomCode: room.code, playerId: existing.id, reconnected: true });
          broadcastRoom(room);
          break;
        }
      }
    }

    function handleRemoteMessage(client, rawMsg) {
      let msg;
      try {
        msg = typeof rawMsg === 'string' ? JSON.parse(rawMsg) : rawMsg;
      } catch {
        sendMsg(client, { type: 'error', message: '消息格式错误' });
        return;
      }
      if (!msg || typeof msg !== 'object') {
        sendMsg(client, { type: 'error', message: '消息格式错误' });
        return;
      }

      const freshUser = findUserById(client.user && client.user.id);
      if (!freshUser) {
        sendMsg(client, { type: 'error', message: '账号已失效，请重新进入' });
        if (typeof client.close === 'function') client.close();
        return;
      }
      client.user = publicProfile(freshUser);

      const action = msg.type;

      if (action === 'create_room') {
        const room = createRoom(msg.mode);
        const player = {
          id: 0,
          userId: client.user.id,
          name: client.user.nickname,
          avatar: client.user.avatar,
          color: client.user.color,
          ready: true,
          client,
          cash: STARTING_CASH,
          pos: 0,
          skipTurns: 0,
          bankrupt: false
        };
        room.hostUserId = client.user.id;
        room.players.push(player);
        client.roomCode = room.code;
        client.playerId = player.id;
        addLog(room, `${player.name} 创建了房间 ${room.code}。`, player);
        sendMsg(client, { type: 'joined', roomCode: room.code, playerId: player.id });
        broadcastRoom(room);
        return;
      }

      if (action === 'join_room') {
        const code = String(msg.roomCode || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          sendMsg(client, { type: 'error', message: `未找到房间 ${code}` });
          return;
        }

        const existing = room.players.find((p) => p.userId === client.user.id);
        if (existing) {
          existing.client = client;
          existing.name = client.user.nickname;
          existing.avatar = client.user.avatar;
          existing.color = client.user.color;
          client.roomCode = room.code;
          client.playerId = existing.id;
          sendMsg(client, { type: 'joined', roomCode: room.code, playerId: existing.id, reconnected: true });
          broadcastRoom(room);
          return;
        }

        if (room.phase !== 'lobby') {
          sendMsg(client, { type: 'error', message: '该房间已开始游戏' });
          return;
        }
        if (room.players.length >= MAX_PLAYERS) {
          sendMsg(client, { type: 'error', message: '房间已满（最多 4 人）' });
          return;
        }

        const id = room.players.length;
        const isFirstHost = room.players.length === 0 || !room.hostUserId;
        if (isFirstHost) room.hostUserId = client.user.id;
        const player = {
          id,
          userId: client.user.id,
          name: client.user.nickname,
          avatar: client.user.avatar,
          color: client.user.color,
          ready: isFirstHost,
          client,
          cash: STARTING_CASH,
          pos: 0,
          skipTurns: 0,
          bankrupt: false
        };
        room.players.push(player);
        client.roomCode = room.code;
        client.playerId = player.id;
        addLog(room, isFirstHost ? `${player.name} 扫码加入了房间并成为房主。` : `${player.name} 加入了房间。`, player);
        sendMsg(client, { type: 'joined', roomCode: room.code, playerId: player.id });
        broadcastRoom(room);
        return;
      }

      const room = rooms.get(client.roomCode);
      if (!room) {
        sendMsg(client, { type: 'error', message: '尚未加入房间' });
        return;
      }
      const player = room.players.find((p) => p.userId === client.user.id);
      if (!player) {
        sendMsg(client, { type: 'error', message: '席位鉴权失败' });
        return;
      }

      if (action === 'toggle_ready') {
        if (room.phase !== 'lobby') return;
        player.ready = !player.ready;
        broadcastRoom(room);
        return;
      }

      if (action === 'start_game') {
        if (room.phase !== 'lobby') return;
        if (client.user.id !== room.hostUserId) {
          sendMsg(client, { type: 'error', message: '仅房主可以开始游戏' });
          return;
        }
        if (room.players.length < 2) {
          sendMsg(client, { type: 'error', message: '至少需要 2 位玩家' });
          return;
        }
        const unready = room.players.find((p) => p.userId !== room.hostUserId && !p.ready);
        if (unready) {
          sendMsg(client, { type: 'error', message: `等待 ${unready.name} 点击准备` });
          return;
        }

        room.phase = 'playing';
        room.round = 1;
        room.currentIdx = 0;
        room.ownership = {};
        room.pendingAction = null;
        room.winnerIds = [];
        room.lastCard = null;
        room.visitCounts = {};
        room.landingSeq = 0;
        room.lastLanding = null;
        room.eventSeq = 0;
        room.lastEvent = null;
        room.chanceDeck = shuffle(CHANCE_CARDS);
        room.fateDeck = shuffle(FATE_CARDS);
        room.players.forEach((p) => {
          p.cash = STARTING_CASH;
          p.pos = 0;
          p.skipTurns = 0;
          p.bankrupt = false;
        });
        addLog(room, `游戏开始！40 格大地图，模式：${room.mode === 'rounds15' ? '15 回合总资产结算' : '破产淘汰制'}。`);
        broadcastRoom(room);
        return;
      }

      if (action === 'restart_game') {
        if (client.user.id !== room.hostUserId) return;
        room.phase = 'lobby';
        room.ownership = {};
        room.pendingAction = null;
        room.winnerIds = [];
        room.round = 1;
        room.currentIdx = 0;
        room.visitCounts = {};
        room.landingSeq = 0;
        room.lastLanding = null;
        room.eventSeq = 0;
        room.lastEvent = null;
        room.players.forEach((p) => {
          p.ready = p.userId === room.hostUserId;
          p.cash = STARTING_CASH;
          p.pos = 0;
          p.skipTurns = 0;
          p.bankrupt = false;
        });
        addLog(room, '房主已重开房间，请重新准备。');
        broadcastRoom(room);
        return;
      }

      if (room.phase !== 'playing') return;

      if (action === 'roll_dice') {
        const current = room.players[room.currentIdx];
        if (!current || current.userId !== client.user.id) {
          sendMsg(client, { type: 'error', message: '还没轮到你' });
          return;
        }
        if (room.pendingAction) {
          sendMsg(client, { type: 'error', message: '请先完成当前地块决策' });
          return;
        }
        if (player.skipTurns > 0) {
          player.skipTurns -= 1;
          addLog(room, `${player.name} 正在休整，跳过本回合。`, player);
          advanceTurn(room);
          broadcastRoom(room);
          return;
        }
        const d1 = randomInt(1, 7);
        const d2 = randomInt(1, 7);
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
          pushEvent(room, 'buy', pa.tileId, player.name);
          addLog(room, `${player.name} 以 ${fmtMoney(tile.price)} 购入 ${tile.name}。`, player);
        }
        const transitOptions = buildTransitOptions(tile, player);
        if (transitOptions && transitOptions.canAfford) {
          room.pendingAction = {
            type: 'transit',
            playerId: player.id,
            tileId: tile.id,
            transitOptions
          };
          broadcastRoom(room);
          return;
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

      if (action === 'ride_transit') {
        const pa = room.pendingAction;
        if (!pa || pa.playerId !== player.id) return;
        if (pa.type !== 'transit' && !(pa.type === 'buy' && pa.transitOptions)) return;
        const stationTile = TILES[pa.tileId];
        if (!stationTile || stationTile.type !== 'station' || !Array.isArray(stationTile.lineCities)) return;
        const targetTileId = Number(msg.targetTileId);
        const allowedNames = stationTile.lineCities.map((id) => (TILES[id] ? TILES[id].name : '')).filter(Boolean).join('、');
        if (!Number.isInteger(targetTileId) || !stationTile.lineCities.includes(targetTileId)) {
          const targetName = TILES[targetTileId] ? TILES[targetTileId].name : '该地点';
          sendMsg(client, {
            type: 'error',
            message: `${stationTile.name}只能直达沿线城市：${allowedNames}，不能直达${targetName}哦！`
          });
          return;
        }
        const fee = Number(stationTile.ticketFee || 300);
        if (player.cash < fee) {
          sendMsg(client, { type: 'error', message: `现金不足以支付票价 ${fmtMoney(fee)}` });
          return;
        }
        player.cash -= fee;
        const destTile = TILES[targetTileId];
        room.pendingAction = null;
        player.pos = targetTileId;
        pushEvent(room, 'station', stationTile.id, player.name);
        addLog(room, `${player.name} 乘坐${stationTile.name}直达 ${destTile.name}（票价 ${fmtMoney(fee)}）！`, player);
        resolveLanding(room, player, false, stationTile.name);
        if (!room.pendingAction && !checkGameOver(room)) advanceTurn(room);
        broadcastRoom(room);
        return;
      }

      if (action === 'skip_transit') {
        const pa = room.pendingAction;
        if (!pa || pa.type !== 'transit' || pa.playerId !== player.id) return;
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
          pushEvent(room, 'upgrade', pa.tileId, player.name);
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
    }

    function handleRemoteDisconnect(client) {
      if (!client) return;
      const room = rooms.get(client.roomCode);
      if (!room) return;
      const p = room.players.find((pl) => pl.userId === (client.user && client.user.id));
      if (p && p.client === client) {
        p.client = null;
        broadcastRoom(room);
      }
    }

    /* ==================== LOCAL GATEWAY HTTP HANDLER ==================== */
    // Used by Android TV / HarmonyOS embedded LAN relay (zero Node.js required)
    function handleLocalHttp(method, urlPath, body, authHeader) {
      const m = String(method || 'GET').toUpperCase();
      const p = String(urlPath || '/').split('?')[0];
      const bearer = String(authHeader || '').startsWith('Bearer ')
        ? String(authHeader).slice(7).trim()
        : '';

      if (m === 'GET' && p === '/health') {
        return { status: 200, body: { ok: true, role: 'embedded-tv', rooms: rooms.size, guestOnly: true } };
      }

      if (m === 'POST' && p === '/api/auth/guest') {
        const { localToken, profile } = createGuest(body || {});
        return { status: 201, body: { token: localToken, user: profile } };
      }

      if (m === 'GET' && p === '/api/me') {
        const user = resolveGuestToken(bearer);
        if (!user) return { status: 401, body: { error: '未登录或会话已过期' } };
        return { status: 200, body: { user: publicProfile(user), registerOpen: false } };
      }

      if (m === 'PUT' && p === '/api/me') {
        const user = resolveGuestToken(bearer);
        if (!user) return { status: 401, body: { error: '未登录或会话已过期' } };
        const updated = updateGuest(user.id, body || {});
        if (!updated) return { status: 404, body: { error: '玩家不存在' } };
        return { status: 200, body: { user: publicProfile(updated) } };
      }

      if (m === 'POST' && (p === '/api/auth/login' || p === '/api/auth/register')) {
        return { status: 403, body: { error: '电视内置本地服务仅启用免注册快速加入，请直接选择昵称和棋子进入' } };
      }

      return { status: 404, body: { error: 'Not Found' } };
    }

    function cleanupIdleRooms(ttlMs) {
      const ttl = Number(ttlMs || 2 * 60 * 60 * 1000);
      const now = Date.now();
      for (const [code, room] of rooms.entries()) {
        const active = room.players.some((p) => isClientOpen(p.client)) || room.screenWatchers.size > 0;
        if (!active && now - room.updatedAt > ttl) rooms.delete(code);
      }
    }

    return {
      rooms,
      guestUsers,
      findUserById,
      createGuest,
      updateGuest,
      resolveGuestToken,
      syncUserProfileToRooms,
      createRoom,
      buildSnapshot,
      broadcastRoom,
      handleScreenConnect,
      handleScreenMessage,
      handleScreenDisconnect,
      handleRemoteConnect,
      handleRemoteMessage,
      handleRemoteDisconnect,
      handleLocalHttp,
      cleanupIdleRooms
    };
  }

  return {
    STARTING_CASH,
    GO_BONUS,
    PARK_BONUS,
    MAX_ROUNDS_MODE,
    MAX_PLAYERS,
    ALLOWED_AVATARS,
    ALLOWED_COLORS,
    GROUP_META,
    STATION_RENTS,
    TILES,
    CHANCE_CARDS,
    FATE_CARDS,
    sanitizeNickname,
    publicProfile,
    createGameEngine
  };
});
