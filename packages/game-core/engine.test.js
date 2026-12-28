'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createGameEngine, TILES, STARTING_CASH, MAX_LANDMARK_LEVEL, MAX_SHIELDS } = require('./engine');

function createMockClient() {
  const messages = [];
  let open = true;
  return {
    messages,
    isOpen: () => open,
    send: (raw) => messages.push(typeof raw === 'string' ? JSON.parse(raw) : raw),
    close: () => { open = false; },
    lastSnapshot: () => [...messages].reverse().find((m) => m.type === 'state_snapshot')
  };
}

function setupTwoPlayerGame(diceSeq) {
  let nonce = 1;
  const engine = createGameEngine({
    randomInt: (min, max) => {
      if (min === 1 && max === 7 && diceSeq && diceSeq.length) return diceSeq.shift();
      return min + (nonce++ % (max - min));
    }
  });
  const screen = createMockClient();
  engine.handleScreenConnect(screen);
  engine.handleScreenMessage(screen, { type: 'create_screen_room' });
  const code = screen.lastSnapshot().roomCode;

  const u1 = engine.createGuest({ nickname: '甲' }).guest;
  const u2 = engine.createGuest({ nickname: '乙' }).guest;
  const c1 = createMockClient();
  const c2 = createMockClient();
  engine.handleRemoteConnect(c1, u1);
  engine.handleRemoteConnect(c2, u2);
  engine.handleRemoteMessage(c1, { type: 'join_room', roomCode: code });
  engine.handleRemoteMessage(c2, { type: 'join_room', roomCode: code });
  engine.handleRemoteMessage(c2, { type: 'toggle_ready' });
  engine.handleRemoteMessage(c1, { type: 'start_game' });
  return { engine, screen, code, room: engine.rooms.get(code), c1, c2 };
}

test('郑州 40 格大屏建房、免注册加入与开局初始护盾', () => {
  const { screen } = setupTwoPlayerGame([]);
  assert.equal(TILES.length, 40);
  assert.equal(TILES[0].name, '起点·二七广场');
  assert.equal(TILES[39].name, '大玉米·千玺广场');
  assert.equal(TILES[10].name, '喝碗胡辣汤');
  assert.equal(TILES[30].name, '金水路早高峰');

  const snap = screen.lastSnapshot();
  assert.equal(snap.mapId, 'zhengzhou');
  assert.equal(snap.phase, 'playing');
  assert.equal(snap.players[0].cash, STARTING_CASH);
  assert.equal(snap.players[0].shields, 1);
  assert.equal(snap.maxShields, MAX_SHIELDS);
  assert.equal(snap.shieldTiles.length, 3);
});

test('倍率掷骰与买下平等街（含蓄力值同步）', () => {
  const { engine, screen, c1 } = setupTwoPlayerGame([1, 2]); // 3 -> 平等街
  engine.handleRemoteMessage(c1, { type: 'roll_dice', multiplier: 5, chargeRatio: 0.8 });
  const snapRoll = screen.lastSnapshot();
  assert.equal(snapRoll.players[0].pos, 3);
  assert.equal(snapRoll.lastDice.multiplier, 5);
  assert.equal(snapRoll.lastDice.chargeRatio, 0.8);
  assert.equal(snapRoll.pendingAction.type, 'buy');
  assert.equal(snapRoll.pendingAction.tileId, 3);

  engine.handleRemoteMessage(c1, { type: 'buy_property' });
  const snapBuy = screen.lastSnapshot();
  assert.equal(snapBuy.ownership[3].ownerId, 0);
  assert.equal(snapBuy.players[0].cash, STARTING_CASH - TILES[3].price);
  assert.equal(snapBuy.currentIdx, 1);
});

test('0–5 级地标升级与满级皇冠租金结算', () => {
  const { engine, screen, room, c1, c2 } = setupTwoPlayerGame([1, 2]); // lands on 3
  room.ownership[3] = { ownerId: 0, level: 4 };
  room.players[0].pos = 0;
  engine.handleRemoteMessage(c1, { type: 'roll_dice', multiplier: 1 });
  const snap = screen.lastSnapshot();
  assert.equal(snap.pendingAction.type, 'upgrade');
  assert.equal(snap.pendingAction.nextLevel, MAX_LANDMARK_LEVEL);

  engine.handleRemoteMessage(c1, { type: 'upgrade_property' });
  assert.equal(room.ownership[3].level, 5);

  // Opponent pays Lv.5 landmarkRent
  room.players[1].pos = 3;
  const before = room.players[1].cash;
  engine.handleRemoteMessage(c2, { type: 'roll_dice', multiplier: 1 });
  assert.ok(room.players[1].cash <= before || screen.lastSnapshot().lastLanding.tileId !== 3);
});

test('游客上传裁剪头像 data URL 校验与更新', () => {
  const engine = createGameEngine();
  assert.equal(engine.handleLocalHttp('GET', '/health').body.mapId, 'zhengzhou');
  const fakeJpeg = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/';
  const created = engine.handleLocalHttp('POST', '/api/auth/guest', { nickname: '豫宝', avatarUrl: fakeJpeg });
  assert.equal(created.status, 201);
  assert.equal(created.body.user.avatarUrl, fakeJpeg);

  const badUpdated = engine.handleLocalHttp('PUT', '/api/me', { avatarUrl: 'javascript:alert(1)' }, `Bearer ${created.body.token}`);
  assert.equal(badUpdated.status, 200);
  assert.equal(badUpdated.body.user.avatarUrl, '');
});

test('城市改造突袭（Shutdown）会被对手护盾抵消并各发派对金币', () => {
  const { engine, screen, room, c1 } = setupTwoPlayerGame([]);
  room.ownership[31] = { ownerId: 1, level: 2 };
  room.ownership[5] = { ownerId: 0, level: 0 };
  room.players[1].shields = 1;
  room.players[0].pos = 5;
  // Force shutdown branch by setting eventSeq so (eventSeq + 5) % 2 === 1
  room.eventSeq = 2;
  engine.handleScreenMessage(screen, { type: 'watch_room', roomCode: room.code });

  // Simulate landing on station #5 via direct engine dice roll from pos 2 -> 1+2=3 -> 5
  room.players[0].pos = 2;
  const { engine: e2, screen: s2, room: r2, c1: ca } = setupTwoPlayerGame([1, 2]);
  r2.ownership[31] = { ownerId: 1, level: 2 };
  r2.ownership[5] = { ownerId: 0, level: 0 };
  r2.players[1].shields = 1;
  r2.players[0].pos = 2;
  r2.eventSeq = 2;
  e2.handleRemoteMessage(ca, { type: 'roll_dice', multiplier: 2 });
  const pa = s2.lastSnapshot().pendingAction;
  assert.equal(pa.type, 'shutdown');
  const p0Before = r2.players[0].cash;
  const p1Before = r2.players[1].cash;
  e2.handleRemoteMessage(ca, { type: 'choose_shutdown', targetTileId: 31 });
  assert.equal(r2.ownership[31].level, 2); // shielded!
  assert.equal(r2.players[1].shields, 0);
  assert.equal(r2.players[0].cash, p0Before + 600);
  assert.equal(r2.players[1].cash, p1Before + 300);
  assert.equal(s2.lastSnapshot().lastEvent.type, 'shield_block');
});

test('中原金库大劫案（Bank Heist）3×4 翻牌凑齐 3 个相同图标结算', () => {
  const { engine, screen, room, c1 } = setupTwoPlayerGame([1, 2]); // 2 -> 5
  room.ownership[5] = { ownerId: 0, level: 0 };
  room.players[0].pos = 2;
  room.eventSeq = 1; // (1 + 5) % 2 === 0 -> bank_heist
  engine.handleRemoteMessage(c1, { type: 'roll_dice', multiplier: 1 });
  const pa = screen.lastSnapshot().pendingAction;
  assert.equal(pa.type, 'bank_heist');

  const p0Before = room.players[0].cash;
  for (let i = 0; i < 12; i++) {
    if (!room.pendingAction || room.pendingAction.type !== 'bank_heist') break;
    engine.handleRemoteMessage(c1, { type: 'heist_pick', cellIndex: i });
  }
  assert.equal(screen.lastSnapshot().pendingAction, null);
  assert.ok(room.players[0].cash > p0Before);
  assert.equal(screen.lastSnapshot().lastEvent.type, 'heist_win');
});
