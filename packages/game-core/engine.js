(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.RichmanCore = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ==================== ZHENGZHOU 40-TILE MONOPOLY GO! DATA ==================== */
  const STARTING_CASH = 15000;
  const GO_BONUS = 2000;
  const PARK_BONUS = 500;
  const MAX_ROUNDS_MODE = 15;
  const MAX_PLAYERS = 4;
  const MAX_LANDMARK_LEVEL = 5;
  const MAX_SHIELDS = 3;
  const INITIAL_SHIELDS = 1;
  const SHIELD_BOARD_COUNT = 3;
  const SHIELD_OVERFLOW_BONUS = 300;
  const ALLOWED_MULTIPLIERS = [1, 2, 5, 10];
  const GO_MULT_CAP = 5;

  const ALLOWED_AVATARS = ['🚗', '🚀', '⛵', '✈️', '🐼', '🦊', '🐱', '🐶', '🦄', '👑', '🎯', '💎'];
  const ALLOWED_COLORS = ['#18B46B', '#1E5BF0', '#EE3A3A', '#F7B500', '#E84B93', '#3CC5F0', '#F7941D', '#8B4F2B'];

  const GROUP_META = {
    old_town: { name: '老城烟火', color: '#8B4F2B', accent: '#B97343' },
    trendy_street: { name: '潮玩街区', color: '#3CC5F0', accent: '#89E1FB' },
    shang_culture: { name: '商都文博', color: '#E84B93', accent: '#F58CBD' },
    yellow_river: { name: '黄河风光', color: '#F7941D', accent: '#FFBE5C' },
    zhongmu_tourism: { name: '中牟文旅', color: '#EE3A3A', accent: '#FF7A7A' },
    songshan_temples: { name: '嵩山古刹', color: '#F7D21E', accent: '#FFE866' },
    core_landmarks: { name: '核心地标', color: '#18B46B', accent: '#4FE09B' },
    east_crown: { name: '东区皇冠', color: '#1E5BF0', accent: '#5C8CFF' },
    hub: { name: '交通枢纽', color: '#2F3640', accent: '#52606D' },
    utility: { name: '市政公用', color: '#7D8B99', accent: '#9AA8B6' }
  };

  const HUB_RENTS = [250, 500, 1000, 2000];

  const TILES = [
    { id: 0, type: 'go', subtype: 'start', name: '起点·二七广场', shortName: '二七起点', icon: '🚩', sub: '+¥2,000', hex: '#18B46B', assetPath: 'assets/corners/00_start_erqi_square.png', row: 11, col: 11 },
    { id: 1, type: 'city', group: 'old_town', name: '德化街', hex: '#8B4F2B', price: 600, baseRent: 20, landmarkRents: [20, 100, 300, 900, 1600, 2500], upgradeCost: 500, houseCost: 500, assetPath: 'assets/properties/p01_dehua_street.jpg', row: 11, col: 10 },
    { id: 2, type: 'fate', subtype: 'fate', name: '命运宝箱', icon: '🎁', sub: '命运卡', hex: '#F7B500', assetPath: 'assets/events/event_fate_chest.jpg', row: 11, col: 9 },
    { id: 3, type: 'city', group: 'old_town', name: '平等街', hex: '#8B4F2B', price: 600, baseRent: 40, landmarkRents: [40, 200, 600, 1800, 3200, 4500], upgradeCost: 500, houseCost: 500, assetPath: 'assets/properties/p02_pingdeng_street.jpg', row: 11, col: 8 },
    { id: 4, type: 'tax', subtype: 'tax', name: '城市建设税', shortName: '城建税', icon: '🧾', amount: 2000, sub: '-¥2,000', hex: '#E04F4F', assetPath: 'assets/events/event_city_tax.jpg', row: 11, col: 7 },
    { id: 5, type: 'station', group: 'hub', name: '郑州站', icon: '🚆', price: 2000, baseRent: 250, hubRents: [250, 500, 1000, 2000], hubEvent: 'shutdown_or_heist', sub: '枢纽事件', hex: '#2F3640', assetPath: 'assets/hubs/hub_zhengzhou_station.jpg', row: 11, col: 6 },
    { id: 6, type: 'city', group: 'trendy_street', name: '油化厂创意园', shortName: '油化厂', hex: '#3CC5F0', price: 1000, baseRent: 60, landmarkRents: [60, 300, 900, 2700, 4000, 5500], upgradeCost: 500, houseCost: 500, assetPath: 'assets/properties/p03_youhuachang_park.jpg', row: 11, col: 5 },
    { id: 7, type: 'chance', subtype: 'chance', name: '机会时刻', icon: '❓', sub: '机会卡', hex: '#FF6B4A', assetPath: 'assets/events/event_chance.jpg', row: 11, col: 4 },
    { id: 8, type: 'city', group: 'trendy_street', name: '健康路夜市', shortName: '健康路', hex: '#3CC5F0', price: 1000, baseRent: 60, landmarkRents: [60, 300, 900, 2700, 4000, 5500], upgradeCost: 500, houseCost: 500, assetPath: 'assets/properties/p04_jiankang_night_market.jpg', row: 11, col: 3 },
    { id: 9, type: 'city', group: 'trendy_street', name: '花园路商圈', shortName: '花园路', hex: '#3CC5F0', price: 1200, baseRent: 80, landmarkRents: [80, 400, 1000, 3000, 4500, 6000], upgradeCost: 500, houseCost: 500, assetPath: 'assets/properties/p05_huayuan_shopping.jpg', row: 11, col: 2 },
    { id: 10, type: 'jail', subtype: 'rest', name: '喝碗胡辣汤', shortName: '休整', icon: '🥣', sub: '休息1回合', hex: '#F7941D', assetPath: 'assets/corners/10_rest_hulatang.jpg', row: 11, col: 1 },

    { id: 11, type: 'city', group: 'shang_culture', name: '管城古城墙', shortName: '古城墙', hex: '#E84B93', price: 1400, baseRent: 100, landmarkRents: [100, 500, 1500, 4500, 6250, 7500], upgradeCost: 1000, houseCost: 1000, assetPath: 'assets/properties/p06_guancheng_wall.jpg', row: 10, col: 1 },
    { id: 12, type: 'utility', group: 'utility', name: '郑州热力', icon: '🔥', price: 1500, baseRent: 0, utilityMultiplier: [40, 100], sub: '点数×40', hex: '#7D8B99', assetPath: 'assets/utilities/util_zhengzhou_heating.jpg', row: 9, col: 1 },
    { id: 13, type: 'city', group: 'shang_culture', name: '商都遗址博物院', shortName: '商都遗址', hex: '#E84B93', price: 1400, baseRent: 100, landmarkRents: [100, 500, 1500, 4500, 6250, 7500], upgradeCost: 1000, houseCost: 1000, assetPath: 'assets/properties/p07_shangdu_museum.jpg', row: 8, col: 1 },
    { id: 14, type: 'city', group: 'shang_culture', name: '郑州博物馆新馆', shortName: '郑博新馆', hex: '#E84B93', price: 1600, baseRent: 120, landmarkRents: [120, 600, 1800, 5000, 7000, 9000], upgradeCost: 1000, houseCost: 1000, assetPath: 'assets/properties/p08_zhengzhou_museum_new.jpg', row: 7, col: 1 },
    { id: 15, type: 'station', group: 'hub', name: '二七广场地铁站', shortName: '二七地铁', icon: '🚇', price: 2000, baseRent: 250, hubRents: [250, 500, 1000, 2000], hubEvent: 'shutdown_or_heist', sub: '枢纽事件', hex: '#2F3640', assetPath: 'assets/hubs/hub_erqi_metro.jpg', row: 6, col: 1 },
    { id: 16, type: 'city', group: 'yellow_river', name: '紫荆山公园', shortName: '紫荆山', hex: '#F7941D', price: 1800, baseRent: 140, landmarkRents: [140, 700, 2000, 5500, 7500, 9500], upgradeCost: 1000, houseCost: 1000, assetPath: 'assets/properties/p09_zijingshan_park.jpg', row: 5, col: 1 },
    { id: 17, type: 'fate', subtype: 'fate', name: '命运宝箱', icon: '🎁', sub: '命运卡', hex: '#F7B500', assetPath: 'assets/events/event_fate_chest.jpg', row: 4, col: 1 },
    { id: 18, type: 'city', group: 'yellow_river', name: '黄河文化公园', shortName: '黄河公园', hex: '#F7941D', price: 1800, baseRent: 140, landmarkRents: [140, 700, 2000, 5500, 7500, 9500], upgradeCost: 1000, houseCost: 1000, assetPath: 'assets/properties/p10_yellow_river_park.jpg', row: 3, col: 1 },
    { id: 19, type: 'city', group: 'yellow_river', name: '炎黄二帝巨塑', shortName: '炎黄二帝', hex: '#F7941D', price: 2000, baseRent: 160, landmarkRents: [160, 800, 2200, 6000, 8000, 10000], upgradeCost: 1000, houseCost: 1000, assetPath: 'assets/properties/p11_yanhuang_statues.jpg', row: 2, col: 1 },

    { id: 20, type: 'park', subtype: 'free_parking', name: 'CBD中心公园', shortName: '自由停', icon: '🌳', sub: '津贴+¥500', hex: '#18B46B', assetPath: 'assets/corners/20_cbd_central_park.jpg', row: 1, col: 1 },
    { id: 21, type: 'city', group: 'zhongmu_tourism', name: '郑州绿博园', shortName: '绿博园', hex: '#EE3A3A', price: 2200, baseRent: 180, landmarkRents: [180, 900, 2500, 7000, 8750, 10500], upgradeCost: 1500, houseCost: 1500, assetPath: 'assets/properties/p12_green_expo_park.jpg', row: 1, col: 2 },
    { id: 22, type: 'chance', subtype: 'chance', name: '机会时刻', icon: '❓', sub: '机会卡', hex: '#FF6B4A', assetPath: 'assets/events/event_chance.jpg', row: 1, col: 3 },
    { id: 23, type: 'city', group: 'zhongmu_tourism', name: '建业电影小镇', shortName: '电影小镇', hex: '#EE3A3A', price: 2200, baseRent: 180, landmarkRents: [180, 900, 2500, 7000, 8750, 10500], upgradeCost: 1500, houseCost: 1500, assetPath: 'assets/properties/p13_jianye_film_town.jpg', row: 1, col: 4 },
    { id: 24, type: 'city', group: 'zhongmu_tourism', name: '只有河南·戏剧幻城', shortName: '只有河南', hex: '#EE3A3A', price: 2400, baseRent: 200, landmarkRents: [200, 1000, 3000, 7500, 9250, 11000], upgradeCost: 1500, houseCost: 1500, assetPath: 'assets/properties/p14_only_henan.jpg', row: 1, col: 5 },
    { id: 25, type: 'station', group: 'hub', name: '郑州东站', icon: '🚄', price: 2000, baseRent: 250, hubRents: [250, 500, 1000, 2000], hubEvent: 'shutdown_or_heist', sub: '枢纽事件', hex: '#2F3640', assetPath: 'assets/hubs/hub_zhengzhou_east.jpg', row: 1, col: 6 },
    { id: 26, type: 'city', group: 'songshan_temples', name: '嵩阳书院', hex: '#F7D21E', price: 2600, baseRent: 220, landmarkRents: [220, 1100, 3300, 8000, 9750, 11500], upgradeCost: 1500, houseCost: 1500, assetPath: 'assets/properties/p15_songyang_academy.jpg', row: 1, col: 7 },
    { id: 27, type: 'city', group: 'songshan_temples', name: '中岳庙', hex: '#F7D21E', price: 2600, baseRent: 220, landmarkRents: [220, 1100, 3300, 8000, 9750, 11500], upgradeCost: 1500, houseCost: 1500, assetPath: 'assets/properties/p16_zhongyue_temple.jpg', row: 1, col: 8 },
    { id: 28, type: 'utility', group: 'utility', name: '郑州水务', icon: '💧', price: 1500, baseRent: 0, utilityMultiplier: [40, 100], sub: '点数×40', hex: '#7D8B99', assetPath: 'assets/utilities/util_zhengzhou_water.jpg', row: 1, col: 9 },
    { id: 29, type: 'city', group: 'songshan_temples', name: '少林寺', hex: '#F7D21E', price: 2800, baseRent: 240, landmarkRents: [240, 1200, 3600, 8500, 10250, 12000], upgradeCost: 1500, houseCost: 1500, assetPath: 'assets/properties/p17_shaolin_temple.jpg', row: 1, col: 10 },
    { id: 30, type: 'goto_jail', subtype: 'go_to_rest', name: '金水路早高峰', shortName: '堵车休整', icon: '🚦', sub: '直达休整', hex: '#EE3A3A', redirectTo: 10, assetPath: 'assets/corners/30_jinshui_rush_hour.png', row: 1, col: 11 },

    { id: 31, type: 'city', group: 'core_landmarks', name: '二七纪念塔', shortName: '二七塔', hex: '#18B46B', price: 3000, baseRent: 260, landmarkRents: [260, 1300, 3900, 9000, 11000, 12750], upgradeCost: 2000, houseCost: 2000, assetPath: 'assets/properties/p18_erqi_tower.jpg', row: 2, col: 11 },
    { id: 32, type: 'city', group: 'core_landmarks', name: '河南博物院', shortName: '博物院', hex: '#18B46B', price: 3000, baseRent: 260, landmarkRents: [260, 1300, 3900, 9000, 11000, 12750], upgradeCost: 2000, houseCost: 2000, assetPath: 'assets/properties/p19_henan_museum.jpg', row: 3, col: 11 },
    { id: 33, type: 'fate', subtype: 'fate', name: '命运宝箱', icon: '🎁', sub: '命运卡', hex: '#F7B500', assetPath: 'assets/events/event_fate_chest.jpg', row: 4, col: 11 },
    { id: 34, type: 'city', group: 'core_landmarks', name: '如意湖', hex: '#18B46B', price: 3200, baseRent: 280, landmarkRents: [280, 1500, 4500, 10000, 12000, 14000], upgradeCost: 2000, houseCost: 2000, assetPath: 'assets/properties/p20_ruyi_lake.jpg', row: 5, col: 11 },
    { id: 35, type: 'station', group: 'hub', name: '新郑国际机场', shortName: '新郑机场', icon: '✈️', price: 2000, baseRent: 250, hubRents: [250, 500, 1000, 2000], hubEvent: 'shutdown_or_heist', sub: '枢纽事件', hex: '#2F3640', assetPath: 'assets/hubs/hub_xinzheng_airport.jpg', row: 6, col: 11 },
    { id: 36, type: 'chance', subtype: 'chance', name: '机会时刻', icon: '❓', sub: '机会卡', hex: '#FF6B4A', assetPath: 'assets/events/event_chance.jpg', row: 7, col: 11 },
    { id: 37, type: 'city', group: 'east_crown', name: '龙湖金融岛', shortName: '金融岛', hex: '#1E5BF0', price: 3500, baseRent: 350, landmarkRents: [350, 1750, 5000, 11000, 13000, 15000], upgradeCost: 2000, houseCost: 2000, assetPath: 'assets/properties/p21_finance_island.jpg', row: 8, col: 11 },
    { id: 38, type: 'tax', subtype: 'tax', name: '都市附加税', shortName: '附加税', icon: '💎', amount: 1000, sub: '-¥1,000', hex: '#E04F4F', assetPath: 'assets/events/event_city_tax.jpg', row: 9, col: 11 },
    { id: 39, type: 'city', group: 'east_crown', name: '大玉米·千玺广场', shortName: '大玉米', hex: '#1E5BF0', price: 4000, baseRent: 500, landmarkRents: [500, 2000, 6000, 14000, 17000, 20000], upgradeCost: 2000, houseCost: 2000, assetPath: 'assets/properties/p22_big_corn_plaza.jpg', row: 10, col: 11 }
  ];

  const CHANCE_CARDS = [
    { title: '少林武术节分红', text: '郑州文旅人气爆棚，获得分红 ¥1,600（按倍率放大）！', effect: 'cash', amount: 1600 },
    { title: '直达二七起点', text: '搭乘特快直达【起点·二七广场】，领取奖励！', effect: 'goto', target: 0, bonus: true },
    { title: '打卡大玉米千玺广场', text: '前往【大玉米·千玺广场】（39号格），经过起点可领补贴！', effect: 'goto', target: 39, bonus: true },
    { title: '直奔CBD中心公园', text: '前往【CBD中心公园】（20号格）野餐歇脚！', effect: 'goto', target: 20, bonus: true },
    { title: '米字高铁顺风行', text: '顺风加速，向前移动 3 格！', effect: 'move', steps: 3 },
    { title: '二七商圈临时违停', text: '不小心压线停车，缴纳罚款 ¥600。', effect: 'cash', amount: -600 },
    { title: '免费补满护盾', text: '获得中原守卫祝福，护盾 +1 面（满盾变现金）！', effect: 'shield', amount: 1 },
    { title: '朋友请喝胡辣汤', text: '每位在场对手请你喝胡辣汤并付礼金 ¥350。', effect: 'collectAll', amount: 350 },
    { title: '遇上金水路早高峰', text: '直接前往【喝碗胡辣汤】休整 1 回合。', effect: 'jail' },
    { title: '只有河南演出津贴', text: '文旅票房大卖，获得补贴 ¥1,300！', effect: 'cash', amount: 1300 }
  ];

  const FATE_CARDS = [
    { title: '河南博物院文创奖', text: '考古盲盒大卖，收获奖金 ¥1,800！', effect: 'cash', amount: 1800 },
    { title: '地标日常维护费', text: '为旗下每级地标缴纳维护费 ¥250。', effect: 'repair', perLevel: 250 },
    { title: '派发新年大红包', text: '向每位在场对手派发礼金 ¥300。', effect: 'payAll', amount: 300 },
    { title: '前往郑州东站', text: '直达【郑州东站】（25号格）触发枢纽奇遇！', effect: 'goto', target: 25, bonus: true },
    { title: '烩面加肉宵夜局', text: '请大家吃健康路夜市，支出 ¥550。', effect: 'cash', amount: -550 },
    { title: '幸运大金砖', text: '好运爆棚！收获幸运奖金 ¥2,200。', effect: 'cash', amount: 2200 },
    { title: '逛过头后退 3 步', text: '回头再看看刚才的小吃摊！', effect: 'move', steps: -3 },
    { title: '公益修缮古城墙', text: '捐助管城古城墙修缮，支出 ¥700。', effect: 'cash', amount: -700 },
    { title: '金盾护体', text: '获得金色能量护盾 +1 面！', effect: 'shield', amount: 1 },
    { title: '喝碗胡辣汤歇一歇', text: '前往【喝碗胡辣汤】休息 1 回合。', effect: 'jail' }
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

  function sanitizeAvatarUrl(raw) {
    if (typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (trimmed.length > 85000) return '';
    if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
      return trimmed;
    }
    return '';
  }

  function sanitizeMultiplier(raw) {
    const n = Number(raw);
    return ALLOWED_MULTIPLIERS.includes(n) ? n : 1;
  }

  function publicProfile(user) {
    return {
      id: user.id,
      username: user.username,
      nickname: user.nickname || user.username,
      avatar: user.avatar || '🚗',
      avatarUrl: sanitizeAvatarUrl(user.avatarUrl || ''),
      color: user.color || '#18B46B'
    };
  }

  function fmtMoney(n) {
    return '¥' + Math.round(n).toLocaleString('zh-CN');
  }

  function groupTileIds(g) {
    return TILES.filter((t) => t.group === g).map((t) => t.id);
  }

  /**
   * Create a transport-agnostic Monopoly GO! Zhengzhou game engine.
   */
  function createGameEngine(options) {
    const opts = options || {};
    const randomInt = typeof opts.randomInt === 'function' ? opts.randomInt : defaultRandomInt;
    const getRemoteJoinUrl = typeof opts.getRemoteJoinUrl === 'function' ? opts.getRemoteJoinUrl : () => '';
    const findExternalUser = typeof opts.findExternalUser === 'function' ? opts.findExternalUser : () => null;
    const verifyExternalToken = typeof opts.verifyExternalToken === 'function' ? opts.verifyExternalToken : () => null;
    const remotePort = Number(opts.remotePort || 3001);

    const rooms = new Map();
    const guestUsers = new Map();
    const guestTokens = new Map();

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
        avatarUrl: sanitizeAvatarUrl(b.avatarUrl),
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
      if (b.avatarUrl !== undefined) guest.avatarUrl = sanitizeAvatarUrl(b.avatarUrl);
      if (b.color !== undefined && ALLOWED_COLORS.includes(b.color)) guest.color = b.color;
      syncUserProfileToRooms(guest);
      return guest;
    }

    function hasFullGroup(room, playerId, group) {
      if (!group || group === 'hub' || group === 'utility') return false;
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
        const cnt = Math.min(countByType(room, own.ownerId, 'station'), 4);
        const list = tile.hubRents || HUB_RENTS;
        return list[Math.max(0, cnt - 1)] || 250;
      }
      if (tile.type === 'utility') {
        const pair = tile.utilityMultiplier || [40, 100];
        const mult = countByType(room, own.ownerId, 'utility') >= 2 ? pair[1] : pair[0];
        return (room.lastDice.sum || 7) * mult;
      }
      const lv = Math.max(0, Math.min(MAX_LANDMARK_LEVEL, levelOverride !== undefined ? levelOverride : own.level));
      let rent = Array.isArray(tile.landmarkRents)
        ? (tile.landmarkRents[lv] || tile.baseRent)
        : Math.round(tile.baseRent * ([1, 2, 3.5, 6, 9, 13][lv] || 1));
      if (hasFullGroup(room, own.ownerId, tile.group)) rent *= 2;
      return rent;
    }

    function calcNetWorth(room, player) {
      let total = player.cash;
      for (const [idStr, own] of Object.entries(room.ownership)) {
        if (own.ownerId === player.id) {
          const tile = TILES[Number(idStr)];
          total += tile.price;
          if (tile.type === 'city' && own.level > 0) total += own.level * (tile.houseCost || tile.upgradeCost || 0);
        }
      }
      return total;
    }

    function spawnShieldTiles(room, count) {
      const target = count || SHIELD_BOARD_COUNT;
      if (!Array.isArray(room.shieldTiles)) room.shieldTiles = [];
      const blockedTypes = new Set(['go', 'jail', 'goto_jail', 'park', 'tax', 'station']);
      let safety = 0;
      while (room.shieldTiles.length < target && safety < 120) {
        safety++;
        const pool = TILES.filter((t) => !blockedTypes.has(t.type) && !room.shieldTiles.includes(t.id));
        if (!pool.length) break;
        const pick = pool[randomInt(0, pool.length)];
        room.shieldTiles.push(pick.id);
      }
    }

    function grantShield(room, player, count, mult) {
      const factor = Math.max(1, Number(mult) || 1);
      let added = 0;
      let bonus = 0;
      for (let i = 0; i < (count || 1); i++) {
        if ((player.shields || 0) < MAX_SHIELDS) {
          player.shields = (player.shields || 0) + 1;
          added++;
        } else {
          const amt = SHIELD_OVERFLOW_BONUS * Math.min(factor, 5);
          player.cash += amt;
          bonus += amt;
        }
      }
      if (added > 0) {
        pushEvent(room, 'shield', player.pos, player.name);
        addLog(room, `🛡️ ${player.name} 拾取护盾 +${added}（当前 ${player.shields}/${MAX_SHIELDS} 面）！`, player);
      }
      if (bonus > 0) {
        addLog(room, `🛡️ ${player.name} 护盾已满，转化为现金补贴 +${fmtMoney(bonus)}！`, player);
      }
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
        shieldTiles: [],
        pendingAction: null,
        heistSecret: null,
        lastDice: { d1: 1, d2: 6, sum: 7, multiplier: 1, chargeRatio: 0, rollerId: null, seq: 0 },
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
      spawnShieldTiles(room, SHIELD_BOARD_COUNT);
      rooms.set(code, room);
      return room;
    }

    function addLog(room, text, player) {
      room.logs.unshift({ ts: Date.now(), color: player ? player.color : '#18B46B', text });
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

    function sanitizePendingForBroadcast(pa) {
      if (!pa) return null;
      if (pa.type === 'bank_heist') {
        return {
          type: 'bank_heist',
          playerId: pa.playerId,
          tileId: pa.tileId,
          victimId: pa.victimId,
          victimName: pa.victimName,
          multiplier: pa.multiplier,
          revealed: pa.revealed, // [{ index, symbol }]
          matched: pa.matched || null,
          reward: pa.reward || 0
        };
      }
      return pa;
    }

    function buildSnapshot(room) {
      return {
        type: 'state_snapshot',
        mapId: 'zhengzhou',
        title: '《大富翁：郑州环游》',
        roomCode: room.code,
        remoteJoinUrl: getRemoteJoinUrl(room.code),
        phase: room.phase,
        mode: room.mode,
        hostUserId: room.hostUserId,
        round: room.round,
        maxRounds: MAX_ROUNDS_MODE,
        maxLandmarkLevel: MAX_LANDMARK_LEVEL,
        maxShields: MAX_SHIELDS,
        currentIdx: room.currentIdx,
        players: room.players.map((p) => ({
          id: p.id,
          userId: p.userId,
          name: p.name,
          avatar: p.avatar,
          avatarUrl: p.avatarUrl || '',
          color: p.color,
          ready: p.ready,
          connected: isClientOpen(p.client),
          cash: p.cash,
          netWorth: calcNetWorth(room, p),
          pos: p.pos,
          shields: p.shields || 0,
          skipTurns: p.skipTurns,
          bankrupt: p.bankrupt
        })),
        ownership: room.ownership,
        shieldTiles: room.shieldTiles || [],
        pendingAction: sanitizePendingForBroadcast(room.pendingAction),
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
            p.avatarUrl = sanitizeAvatarUrl(user.avatarUrl || '');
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

    function pushEvent(room, type, tileId, playerName, extra) {
      room.eventSeq += 1;
      room.lastEvent = Object.assign({
        seq: room.eventSeq,
        type,
        tileId: tileId === undefined ? null : tileId,
        playerName: playerName || ''
      }, extra || {});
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
        addLog(room, `${player.name} 破产淘汰${released ? `，${released} 处地标收归公有` : ''}！`, player);
      }
    }

    function checkGameOver(room) {
      const alive = activePlayers(room);
      if (alive.length <= 1) {
        room.phase = 'finished';
        room.pendingAction = null;
        room.heistSecret = null;
        room.winnerIds = alive.map((p) => p.id);
        pushEvent(room, 'victory', null, alive[0] ? alive[0].name : '');
        addLog(room, alive.length === 1 ? `🏆 ${alive[0].name} 获得郑州环游最终胜利！` : '对局结束！', alive[0] || null);
        return true;
      }
      if (room.mode === 'rounds15' && room.round > MAX_ROUNDS_MODE) {
        room.phase = 'finished';
        room.pendingAction = null;
        room.heistSecret = null;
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
        spawnShieldTiles(room, SHIELD_BOARD_COUNT);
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

    function findShutdownTargets(room, actorId) {
      const targets = [];
      for (const [idStr, own] of Object.entries(room.ownership)) {
        if (own.ownerId === actorId || own.level <= 0) continue;
        const tile = TILES[Number(idStr)];
        const owner = room.players.find((p) => p.id === own.ownerId);
        if (!tile || tile.type !== 'city' || !owner || owner.bankrupt) continue;
        targets.push({
          tileId: tile.id,
          tileName: tile.name,
          level: own.level,
          ownerId: owner.id,
          ownerName: owner.name,
          ownerHasShield: (owner.shields || 0) > 0
        });
      }
      return targets;
    }

    function triggerHubEvent(room, player, stationTile) {
      const opponents = activePlayers(room).filter((p) => p.id !== player.id);
      if (!opponents.length) return false;
      const mult = sanitizeMultiplier(room.lastDice.multiplier);
      const shutdownTargets = findShutdownTargets(room, player.id);
      // Alternate between Bank Heist & Shutdown (prefer Bank Heist if no upgraded opponent landmark)
      const preferHeist = !shutdownTargets.length || ((room.eventSeq + stationTile.id) % 2 === 0);

      if (!preferHeist && shutdownTargets.length) {
        room.pendingAction = {
          type: 'shutdown',
          playerId: player.id,
          tileId: stationTile.id,
          multiplier: mult,
          targets: shutdownTargets
        };
        pushEvent(room, 'station', stationTile.id, player.name, { subEvent: 'shutdown' });
        addLog(room, `🏗️ ${player.name} 触发【城市改造突袭】！请选择对手已升级地标。`, player);
        return true;
      }

      // Bank Heist: 3x4 = 12 cards (4 gold, 4 silver, 4 piggy)
      const victim = opponents.slice().sort((a, b) => b.cash - a.cash)[0];
      const deck = shuffle([
        'gold', 'gold', 'gold', 'gold',
        'silver', 'silver', 'silver', 'silver',
        'piggy', 'piggy', 'piggy', 'piggy'
      ]);
      room.heistSecret = deck;
      room.pendingAction = {
        type: 'bank_heist',
        playerId: player.id,
        tileId: stationTile.id,
        victimId: victim.id,
        victimName: victim.name,
        multiplier: mult,
        revealed: [],
        matched: null,
        reward: 0
      };
      pushEvent(room, 'heist_start', stationTile.id, player.name, { victimName: victim.name });
      addLog(room, `🏦 ${player.name} 触发【中原金库大劫案】！锁定 ${victim.name} 的金库（3×4 翻牌）。`, player);
      return true;
    }

    function resolveLanding(room, player, passedGoThisMove) {
      const tile = TILES[player.pos];
      if (!tile || player.bankrupt) return;
      const mult = sanitizeMultiplier(room.lastDice.multiplier);

      // Check shield pickup on this tile
      let gotShield = false;
      if (Array.isArray(room.shieldTiles) && room.shieldTiles.includes(tile.id)) {
        room.shieldTiles = room.shieldTiles.filter((id) => id !== tile.id);
        grantShield(room, player, 1, mult);
        spawnShieldTiles(room, SHIELD_BOARD_COUNT);
        gotShield = true;
      }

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
        playerAvatarUrl: player.avatarUrl || '',
        playerColor: player.color,
        visitIndex: count - 1,
        passedGo: Boolean(passedGoThisMove),
        gotShield,
        multiplier: mult,
        outcome: 'visit'
      };
      room.lastLanding = landing;

      if (tile.type === 'go') {
        landing.outcome = 'go';
        if (!passedGoThisMove) {
          const bonus = GO_BONUS * Math.min(mult, GO_MULT_CAP);
          player.cash += bonus;
          addLog(room, `${player.name} 停在起点·二七广场，领取 +${fmtMoney(bonus)}。`, player);
        }
        return;
      }
      if (tile.type === 'park') {
        landing.outcome = 'park';
        const bonus = PARK_BONUS * Math.min(mult, GO_MULT_CAP);
        player.cash += bonus;
        addLog(room, `${player.name} 停在CBD中心公园，领取野餐津贴 +${fmtMoney(bonus)}。`, player);
        return;
      }
      if (tile.type === 'tax') {
        landing.outcome = 'tax';
        const fee = tile.amount * Math.min(mult, GO_MULT_CAP);
        player.cash -= fee;
        addLog(room, `${player.name} 缴纳 ${tile.name} -${fmtMoney(fee)}。`, player);
        checkBankruptcy(room, player);
        return;
      }
      if (tile.type === 'jail') {
        landing.outcome = 'jail';
        player.skipTurns = 1;
        addLog(room, `${player.name} 进入【喝碗胡辣汤】，需要休息一回合。`, player);
        return;
      }
      if (tile.type === 'goto_jail') {
        landing.outcome = 'jail';
        player.pos = tile.redirectTo !== undefined ? tile.redirectTo : 10;
        player.skipTurns = 1;
        addLog(room, `${player.name} 堵在金水路早高峰，前往【喝碗胡辣汤】休息一回合。`, player);
        return;
      }
      if (tile.type === 'chance' || tile.type === 'fate') {
        landing.outcome = tile.type;
        const card = drawCard(room, tile.type);
        room.cardSeq += 1;
        room.lastCard = { seq: room.cardSeq, type: tile.type, title: card.title, text: card.text, playerName: player.name };
        addLog(room, `${player.name} 抽到${tile.type === 'chance' ? '机会时刻' : '命运宝箱'}：【${card.title}】`, player);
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
            canAfford: player.cash >= tile.price,
            triggersHubEvent: tile.type === 'station'
          };
          return;
        }
        if (own.ownerId === player.id) {
          if (tile.type === 'city' && own.level < MAX_LANDMARK_LEVEL) {
            landing.outcome = 'can_upgrade';
            const nextLevel = own.level + 1;
            const cost = tile.houseCost || tile.upgradeCost;
            room.pendingAction = {
              type: 'upgrade',
              playerId: player.id,
              tileId: tile.id,
              cost,
              nextLevel,
              maxLevel: MAX_LANDMARK_LEVEL,
              oldRent: calcTileRent(room, tile.id, own.level),
              newRent: calcTileRent(room, tile.id, nextLevel),
              canAfford: player.cash >= cost
            };
          } else if (tile.type === 'station') {
            triggerHubEvent(room, player, tile);
          }
          return;
        }
        const owner = room.players.find((p) => p.id === own.ownerId);
        if (owner && !owner.bankrupt) {
          landing.outcome = 'paid_rent';
          const rent = calcTileRent(room, tile.id) * Math.min(mult, GO_MULT_CAP);
          player.cash -= rent;
          owner.cash += rent;
          let note = '';
          if (tile.type === 'city' && hasFullGroup(room, owner.id, tile.group)) note = '（同色×2）';
          else if (tile.type === 'station') note = `（${countByType(room, owner.id, 'station')}座枢纽）`;
          else if (tile.type === 'utility') note = `（点数${room.lastDice.sum || 7}）`;
          if (mult > 1) note += ` ×${Math.min(mult, GO_MULT_CAP)}`;
          addLog(room, `${player.name} 向 ${owner.name} 支付 ${tile.name} 租金 -${fmtMoney(rent)}${note}。`, player);
          checkBankruptcy(room, player);
        }
        if (tile.type === 'station' && !player.bankrupt) {
          triggerHubEvent(room, player, tile);
        }
      }
    }

    function executeCard(room, player, card) {
      const mult = Math.min(sanitizeMultiplier(room.lastDice.multiplier), GO_MULT_CAP);
      if (card.effect === 'cash') {
        const amt = card.amount * mult;
        player.cash += amt;
        addLog(room, `${player.name} ${amt >= 0 ? '获得' : '支出'} ${fmtMoney(Math.abs(amt))}。`, player);
        checkBankruptcy(room, player);
      } else if (card.effect === 'shield') {
        grantShield(room, player, card.amount || 1, mult);
      } else if (card.effect === 'goto') {
        let passed = false;
        if (card.bonus && card.target <= player.pos) {
          passed = true;
          const bonus = GO_BONUS * mult;
          player.cash += bonus;
          addLog(room, `${player.name} 经过起点·二七广场，领取 +${fmtMoney(bonus)}。`, player);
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
            const bonus = GO_BONUS * mult;
            player.cash += bonus;
            addLog(room, `${player.name} 经过起点·二七广场，领取 +${fmtMoney(bonus)}。`, player);
          }
        }
        resolveLanding(room, player, passed);
      } else if (card.effect === 'jail') {
        player.pos = 10;
        player.skipTurns = 1;
        addLog(room, `${player.name} 进入【喝碗胡辣汤】，需要休息一回合。`, player);
      } else if (card.effect === 'repair') {
        let totalLv = 0;
        for (const own of Object.values(room.ownership)) {
          if (own.ownerId === player.id) totalLv += own.level;
        }
        const fee = totalLv * card.perLevel;
        if (fee > 0) {
          player.cash -= fee;
          addLog(room, `${player.name} 支付地标维护费 -${fmtMoney(fee)}。`, player);
          checkBankruptcy(room, player);
        }
      } else if (card.effect === 'collectAll') {
        let sum = 0;
        const amt = card.amount * mult;
        for (const other of activePlayers(room)) {
          if (other.id === player.id) continue;
          other.cash -= amt;
          sum += amt;
          checkBankruptcy(room, other);
        }
        player.cash += sum;
        if (sum > 0) addLog(room, `${player.name} 收到对手礼金共 +${fmtMoney(sum)}。`, player);
      } else if (card.effect === 'payAll') {
        const others = activePlayers(room).filter((o) => o.id !== player.id);
        const amt = card.amount * mult;
        const total = others.length * amt;
        if (total > 0) {
          player.cash -= total;
          others.forEach((o) => { o.cash += amt; });
          addLog(room, `${player.name} 向对手各发红包 ${fmtMoney(amt)}。`, player);
          checkBankruptcy(room, player);
        }
      }
    }

    /* ==================== SCREEN HANDLERS ==================== */
    function handleScreenConnect(client, extraMeta) {
      client.watchedRoom = null;
      sendMsg(client, Object.assign({
        type: 'meta',
        mapId: 'zhengzhou',
        title: '《大富翁：郑州环游》',
        tiles: TILES,
        groups: GROUP_META,
        multipliers: ALLOWED_MULTIPLIERS,
        maxLandmarkLevel: MAX_LANDMARK_LEVEL,
        maxShields: MAX_SHIELDS,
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
        addLog(room, `大屏已创建郑州环游房间 ${room.code}，等待手机扫码加入。`);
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

      sendMsg(client, {
        type: 'meta',
        mapId: 'zhengzhou',
        user: client.user,
        tiles: TILES,
        groups: GROUP_META,
        multipliers: ALLOWED_MULTIPLIERS,
        maxLandmarkLevel: MAX_LANDMARK_LEVEL,
        maxShields: MAX_SHIELDS
      });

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
          avatarUrl: client.user.avatarUrl || '',
          color: client.user.color,
          ready: true,
          client,
          cash: STARTING_CASH,
          pos: 0,
          shields: INITIAL_SHIELDS,
          skipTurns: 0,
          bankrupt: false
        };
        room.hostUserId = client.user.id;
        room.players.push(player);
        client.roomCode = room.code;
        client.playerId = player.id;
        addLog(room, `${player.name} 创建了郑州环游房间 ${room.code}。`, player);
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
          existing.avatarUrl = client.user.avatarUrl || '';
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
          avatarUrl: client.user.avatarUrl || '',
          color: client.user.color,
          ready: isFirstHost,
          client,
          cash: STARTING_CASH,
          pos: 0,
          shields: INITIAL_SHIELDS,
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
        room.shieldTiles = [];
        spawnShieldTiles(room, SHIELD_BOARD_COUNT);
        room.pendingAction = null;
        room.heistSecret = null;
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
          p.shields = INITIAL_SHIELDS;
          p.skipTurns = 0;
          p.bankrupt = false;
        });
        addLog(room, `游戏开始！《大富翁：郑州环游》40 格专版，每人初始 1 面护盾！`);
        broadcastRoom(room);
        return;
      }

      if (action === 'restart_game') {
        if (client.user.id !== room.hostUserId) return;
        room.phase = 'lobby';
        room.ownership = {};
        room.shieldTiles = [];
        spawnShieldTiles(room, SHIELD_BOARD_COUNT);
        room.pendingAction = null;
        room.heistSecret = null;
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
          p.shields = INITIAL_SHIELDS;
          p.skipTurns = 0;
          p.bankrupt = false;
        });
        addLog(room, '房主已重开郑州环游房间，请重新准备。');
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
          addLog(room, `${player.name} 正在【喝碗胡辣汤】休整，跳过本回合。`, player);
          advanceTurn(room);
          broadcastRoom(room);
          return;
        }
        const mult = sanitizeMultiplier(msg.multiplier);
        const chargeRatio = Math.max(0, Math.min(1, Number(msg.chargeRatio) || 0));
        const d1 = randomInt(1, 7);
        const d2 = randomInt(1, 7);
        const sum = d1 + d2;
        room.lastDice = { d1, d2, sum, multiplier: mult, chargeRatio, rollerId: player.id, seq: (room.lastDice.seq || 0) + 1 };
        addLog(room, `${player.name} ${mult > 1 ? `[x${mult}] ` : ''}掷出 ${d1} + ${d2} = ${sum} 点。`, player);
        let passedGo = false;
        for (let i = 0; i < sum; i++) {
          player.pos = (player.pos + 1) % TILES.length;
          if (player.pos === 0) {
            passedGo = true;
            const bonus = GO_BONUS * Math.min(mult, GO_MULT_CAP);
            player.cash += bonus;
            addLog(room, `${player.name} 经过起点·二七广场，领取 +${fmtMoney(bonus)}。`, player);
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
          addLog(room, `${player.name} 以 ${fmtMoney(tile.price)} 买下【${tile.name}】。`, player);
        }
        room.pendingAction = null;
        if (tile.type === 'station' && triggerHubEvent(room, player, tile)) {
          broadcastRoom(room);
          return;
        }
        if (!checkGameOver(room)) advanceTurn(room);
        broadcastRoom(room);
        return;
      }

      if (action === 'skip_buy') {
        const pa = room.pendingAction;
        if (!pa || pa.type !== 'buy' || pa.playerId !== player.id) return;
        const tile = TILES[pa.tileId];
        room.pendingAction = null;
        if (tile && tile.type === 'station' && triggerHubEvent(room, player, tile)) {
          broadcastRoom(room);
          return;
        }
        if (!checkGameOver(room)) advanceTurn(room);
        broadcastRoom(room);
        return;
      }

      if (action === 'upgrade_property') {
        const pa = room.pendingAction;
        if (!pa || pa.type !== 'upgrade' || pa.playerId !== player.id) return;
        const own = room.ownership[pa.tileId];
        const tile = TILES[pa.tileId];
        const cost = tile.houseCost || tile.upgradeCost;
        if (own && own.ownerId === player.id && own.level < MAX_LANDMARK_LEVEL && player.cash >= cost) {
          player.cash -= cost;
          own.level += 1;
          pushEvent(room, 'upgrade', pa.tileId, player.name, { level: own.level });
          addLog(room, `${player.name} 将【${tile.name}】升级至 Lv.${own.level}${own.level === MAX_LANDMARK_LEVEL ? ' 👑满级金地标！' : '。'}`, player);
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
        return;
      }

      if (action === 'choose_shutdown') {
        const pa = room.pendingAction;
        if (!pa || pa.type !== 'shutdown' || pa.playerId !== player.id) return;
        const targetTileId = Number(msg.targetTileId);
        const own = room.ownership[targetTileId];
        const tile = TILES[targetTileId];
        if (!own || !tile || own.ownerId === player.id || own.level <= 0) {
          sendMsg(client, { type: 'error', message: '请选择对手已升级的郑州地标' });
          return;
        }
        const defender = room.players.find((p) => p.id === own.ownerId);
        if (!defender || defender.bankrupt) return;
        const mult = Math.min(sanitizeMultiplier(pa.multiplier), GO_MULT_CAP);
        if ((defender.shields || 0) > 0) {
          defender.shields -= 1;
          const attGain = 300 * mult;
          const defGain = 150 * mult;
          player.cash += attGain;
          defender.cash += defGain;
          pushEvent(room, 'shield_block', targetTileId, defender.name, { attackerName: player.name });
          addLog(room, `🛡️ ${defender.name} 的护盾挡住了 ${player.name} 对【${tile.name}】的突袭！双方各获派对金币 +${fmtMoney(attGain)}/+${fmtMoney(defGain)}。`, defender);
        } else {
          own.level = Math.max(0, own.level - 1);
          const reward = 900 * mult;
          player.cash += reward;
          pushEvent(room, 'shutdown', targetTileId, player.name, { defenderName: defender.name, level: own.level });
          addLog(room, `🏗️ ${player.name} 成功突袭 ${defender.name} 的【${tile.name}】（降至 Lv.${own.level}），获得奖金 +${fmtMoney(reward)}！`, player);
        }
        room.pendingAction = null;
        if (!checkGameOver(room)) advanceTurn(room);
        broadcastRoom(room);
        return;
      }

      if (action === 'heist_pick') {
        const pa = room.pendingAction;
        if (!pa || pa.type !== 'bank_heist' || pa.playerId !== player.id || pa.matched) return;
        const idx = Number(msg.cellIndex);
        if (!Number.isInteger(idx) || idx < 0 || idx >= 12 || !Array.isArray(room.heistSecret)) return;
        if (pa.revealed.some((r) => r.index === idx)) return;
        const symbol = room.heistSecret[idx];
        pa.revealed.push({ index: idx, symbol });

        const counts = { gold: 0, silver: 0, piggy: 0 };
        pa.revealed.forEach((r) => { counts[r.symbol] = (counts[r.symbol] || 0) + 1; });
        const matched = Object.keys(counts).find((k) => counts[k] >= 3) || null;
        if (!matched) {
          broadcastRoom(room);
          return;
        }
        pa.matched = matched;
        const victim = room.players.find((p) => p.id === pa.victimId);
        const mult = Math.min(sanitizeMultiplier(pa.multiplier), GO_MULT_CAP);
        let reward = 500 * mult;
        let label = '小劫（小猪存钱罐）';
        if (matched === 'silver') {
          reward = 1000 * mult;
          label = '大劫（银元宝）';
        } else if (matched === 'gold') {
          const pct = victim ? Math.round(victim.cash * 0.25) : 0;
          reward = Math.max(1400 * mult, Math.min(2600 * mult, pct));
          label = '暴击大劫（中原金砖）';
        }
        if (victim && !victim.bankrupt) {
          const take = Math.min(reward, Math.max(0, Math.round(victim.cash * 0.45)));
          victim.cash -= take;
        }
        player.cash += reward;
        pa.reward = reward;
        pushEvent(room, 'heist_win', pa.tileId, player.name, { matched, reward, label });
        addLog(room, `🏦 ${player.name} 达成【${label}】，从 ${pa.victimName} 金库赢走 +${fmtMoney(reward)}！`, player);
        room.pendingAction = null;
        room.heistSecret = null;
        if (!checkGameOver(room)) advanceTurn(room);
        broadcastRoom(room);
        return;
      }

      if (action === 'skip_event') {
        const pa = room.pendingAction;
        if (!pa || pa.playerId !== player.id) return;
        if (pa.type !== 'shutdown' && pa.type !== 'bank_heist') return;
        room.pendingAction = null;
        room.heistSecret = null;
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
    function handleLocalHttp(method, urlPath, body, authHeader) {
      const m = String(method || 'GET').toUpperCase();
      const p = String(urlPath || '/').split('?')[0];
      const bearer = String(authHeader || '').startsWith('Bearer ')
        ? String(authHeader).slice(7).trim()
        : '';

      if (m === 'GET' && p === '/health') {
        return { status: 200, body: { ok: true, role: 'embedded-tv', mapId: 'zhengzhou', rooms: rooms.size, guestOnly: true } };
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
        return { status: 403, body: { error: '电视内置本地服务仅启用免注册快速加入' } };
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
    MAX_LANDMARK_LEVEL,
    MAX_SHIELDS,
    ALLOWED_MULTIPLIERS,
    ALLOWED_AVATARS,
    ALLOWED_COLORS,
    GROUP_META,
    HUB_RENTS,
    TILES,
    CHANCE_CARDS,
    FATE_CARDS,
    sanitizeNickname,
    sanitizeAvatarUrl,
    publicProfile,
    createGameEngine
  };
});
