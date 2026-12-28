'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createGameEngine, TILES, STARTING_CASH } = require('./engine');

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

test('大屏自动建房 + 两名免注册游客进房自动成为房主 + 准备开局', () => {
  const engine = createGameEngine({
    getRemoteJoinUrl: (code) => `http://192.168.1.12:3001/remote?room=${code}`
  });

  const screen = createMockClient();
  engine.handleScreenConnect(screen);
  assert.equal(screen.messages[0].type, 'meta');
  assert.equal(screen.messages[0].tiles.length, 40);

  engine.handleScreenMessage(screen, { type: 'create_screen_room' });
  const lobbySnap = screen.lastSnapshot();
  assert.equal(lobbySnap.phase, 'lobby');
  assert.equal(lobbySnap.players.length, 0);
  assert.match(lobbySnap.roomCode, /^[A-Z0-9]{6}$/);
  assert.equal(lobbySnap.remoteJoinUrl, `http://192.168.1.12:3001/remote?room=${lobbySnap.roomCode}`);

  // Guest 1 via local HTTP gateway
  const r1 = engine.handleLocalHttp('POST', '/api/auth/guest', { nickname: '小明', avatar: '🚗', color: '#e15241' });
  assert.equal(r1.status, 201);
  const g1 = engine.resolveGuestToken(r1.body.token);
  assert.equal(g1.nickname, '小明');

  // Guest 2 via local HTTP gateway
  const r2 = engine.handleLocalHttp('POST', '/api/auth/guest', { nickname: '小红', avatar: '🚀', color: '#2f6fed' });
  assert.equal(r2.status, 201);
  const g2 = engine.resolveGuestToken(r2.body.token);

  const c1 = createMockClient();
  engine.handleRemoteConnect(c1, g1);
  engine.handleRemoteMessage(c1, { type: 'join_room', roomCode: lobbySnap.roomCode });

  const afterJoin1 = screen.lastSnapshot();
  assert.equal(afterJoin1.players.length, 1);
  assert.equal(afterJoin1.hostUserId, g1.id);
  assert.equal(afterJoin1.players[0].ready, true);

  const c2 = createMockClient();
  engine.handleRemoteConnect(c2, g2);
  engine.handleRemoteMessage(c2, { type: 'join_room', roomCode: lobbySnap.roomCode });
  engine.handleRemoteMessage(c2, { type: 'toggle_ready' });

  // Non-host cannot start
  engine.handleRemoteMessage(c2, { type: 'start_game' });
  assert.equal(screen.lastSnapshot().phase, 'lobby');

  // Host starts game
  engine.handleRemoteMessage(c1, { type: 'start_game' });
  const playingSnap = screen.lastSnapshot();
  assert.equal(playingSnap.phase, 'playing');
  assert.equal(playingSnap.players[0].cash, STARTING_CASH);
  assert.equal(playingSnap.players[1].cash, STARTING_CASH);
});

test('掷骰前进、买地与轮换回合', () => {
  // Deterministic dice: 1 + 2 = 3 (lands on 郑州, city tile)
  const seq = [1, 2];
  let nonce = 1;
  const engine = createGameEngine({
    randomInt: (min, max) => {
      if (min === 1 && max === 7 && seq.length) return seq.shift();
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

  engine.handleRemoteMessage(c1, { type: 'roll_dice' });
  const snapAfterRoll = screen.lastSnapshot();
  assert.equal(snapAfterRoll.players[0].pos, 3);
  assert.equal(snapAfterRoll.pendingAction.type, 'buy');
  assert.equal(snapAfterRoll.pendingAction.tileId, 3);

  engine.handleRemoteMessage(c1, { type: 'buy_property' });
  const snapAfterBuy = screen.lastSnapshot();
  assert.equal(snapAfterBuy.ownership[3].ownerId, 0);
  assert.equal(snapAfterBuy.players[0].cash, STARTING_CASH - TILES[3].price);
  assert.equal(snapAfterBuy.currentIdx, 1);
});

test('游客资料修改与本地网关鉴权', () => {
  const engine = createGameEngine();
  assert.equal(engine.handleLocalHttp('GET', '/health').status, 200);
  assert.equal(engine.handleLocalHttp('GET', '/api/me', null, '').status, 401);

  const created = engine.handleLocalHttp('POST', '/api/auth/guest', { nickname: '旧名字' });
  const token = created.body.token;
  const updated = engine.handleLocalHttp('PUT', '/api/me', { nickname: '新名字', avatar: '🐼' }, `Bearer ${token}`);
  assert.equal(updated.status, 200);
  assert.equal(updated.body.user.nickname, '新名字');
  assert.equal(updated.body.user.avatar, '🐼');
});

test('连续到达同一城市（南京）时 visitIndex 递增，且记录 lastLanding 与 lastEvent', () => {
  // First roll: land directly on 南京 (tile 27) via controlled room start
  const engine = createGameEngine();
  const screen = createMockClient();
  engine.handleScreenConnect(screen);
  engine.handleScreenMessage(screen, { type: 'create_screen_room' });
  const code = screen.lastSnapshot().roomCode;

  const u1 = engine.createGuest({ nickname: '旅人A' }).guest;
  const u2 = engine.createGuest({ nickname: '旅人B' }).guest;
  const c1 = createMockClient();
  const c2 = createMockClient();
  engine.handleRemoteConnect(c1, u1);
  engine.handleRemoteConnect(c2, u2);
  engine.handleRemoteMessage(c1, { type: 'join_room', roomCode: code });
  engine.handleRemoteMessage(c2, { type: 'join_room', roomCode: code });
  engine.handleRemoteMessage(c2, { type: 'toggle_ready' });
  engine.handleRemoteMessage(c1, { type: 'start_game' });

  const room = engine.rooms.get(code);
  // Simulate landing on 南京 (tile 27) twice via dice math by placing player before 27
  room.players[0].pos = 20;
  room.players[1].pos = 20;

  // Use deterministic dice 3+4=7 -> pos 27
  const origRandomInt = null;
  const eng2 = createGameEngine({
    randomInt: (() => {
      let n = 1;
      return (min, max) => {
        if (min === 1 && max === 7) return n % 2 === 1 ? (n++, 3) : (n++, 4);
        return min + (n++ % (max - min));
      };
    })()
  });
  const scr2 = createMockClient();
  eng2.handleScreenConnect(scr2);
  eng2.handleScreenMessage(scr2, { type: 'create_screen_room' });
  const code2 = scr2.lastSnapshot().roomCode;
  const a = eng2.createGuest({ nickname: '甲' }).guest;
  const b = eng2.createGuest({ nickname: '乙' }).guest;
  const ca = createMockClient();
  const cb = createMockClient();
  eng2.handleRemoteConnect(ca, a);
  eng2.handleRemoteConnect(cb, b);
  eng2.handleRemoteMessage(ca, { type: 'join_room', roomCode: code2 });
  eng2.handleRemoteMessage(cb, { type: 'join_room', roomCode: code2 });
  eng2.handleRemoteMessage(cb, { type: 'toggle_ready' });
  eng2.handleRemoteMessage(ca, { type: 'start_game' });

  const r2 = eng2.rooms.get(code2);
  r2.players[0].pos = 20;
  r2.players[1].pos = 20;

  eng2.handleRemoteMessage(ca, { type: 'roll_dice' });
  const s1 = scr2.lastSnapshot();
  assert.equal(s1.lastLanding.tileId, 27);
  assert.equal(s1.lastLanding.tileName, '南京');
  assert.equal(s1.lastLanding.visitIndex, 0);
  assert.equal(s1.lastLanding.outcome, 'can_buy');

  eng2.handleRemoteMessage(ca, { type: 'buy_property' });
  const sBuy = scr2.lastSnapshot();
  assert.equal(sBuy.lastEvent.type, 'buy');
  assert.equal(sBuy.lastEvent.tileId, 27);

  eng2.handleRemoteMessage(cb, { type: 'roll_dice' });
  const s2 = scr2.lastSnapshot();
  assert.equal(s2.lastLanding.tileId, 27);
  assert.equal(s2.lastLanding.visitIndex, 1);
  assert.equal(s2.lastLanding.outcome, 'paid_rent');
});

test('京沪高铁只能直达沿线 5 座城市，非沿线城市会被拦截', () => {
  const diceSeq = [2, 3]; // 2 + 3 = 5 -> 京沪高铁
  let nonce = 1;
  const engine = createGameEngine({
    randomInt: (min, max) => {
      if (min === 1 && max === 7 && diceSeq.length) return diceSeq.shift();
      return min + (nonce++ % (max - min));
    }
  });
  const screen = createMockClient();
  engine.handleScreenConnect(screen);
  engine.handleScreenMessage(screen, { type: 'create_screen_room' });
  const code = screen.lastSnapshot().roomCode;

  const u1 = engine.createGuest({ nickname: '乐乐' }).guest;
  const u2 = engine.createGuest({ nickname: '朵朵' }).guest;
  const c1 = createMockClient();
  const c2 = createMockClient();
  engine.handleRemoteConnect(c1, u1);
  engine.handleRemoteConnect(c2, u2);
  engine.handleRemoteMessage(c1, { type: 'join_room', roomCode: code });
  engine.handleRemoteMessage(c2, { type: 'join_room', roomCode: code });
  engine.handleRemoteMessage(c2, { type: 'toggle_ready' });
  engine.handleRemoteMessage(c1, { type: 'start_game' });

  engine.handleRemoteMessage(c1, { type: 'roll_dice' });
  const atStation = screen.lastSnapshot();
  assert.equal(atStation.players[0].pos, 5);
  assert.equal(atStation.pendingAction.type, 'buy');
  assert.deepEqual(
    atStation.pendingAction.transitOptions.destinations.map((d) => d.id),
    [39, 19, 27, 26, 37]
  );

  // Attempt invalid destination: 成都 (24) is NOT on 京沪高铁
  engine.handleRemoteMessage(c1, { type: 'ride_transit', targetTileId: 24 });
  const lastErr = [...c1.messages].reverse().find((m) => m.type === 'error');
  assert.ok(lastErr && lastErr.message.includes('京沪高铁只能直达沿线城市'));
  assert.equal(screen.lastSnapshot().players[0].pos, 5);

  // Valid destination: 南京 (27)
  engine.handleRemoteMessage(c1, { type: 'ride_transit', targetTileId: 27 });
  const afterRide = screen.lastSnapshot();
  assert.equal(afterRide.players[0].pos, 27);
  assert.equal(afterRide.players[0].cash, STARTING_CASH - 300);
  assert.equal(afterRide.lastLanding.tileId, 27);
  assert.equal(afterRide.lastLanding.viaTransit, '京沪高铁');
  assert.equal(afterRide.pendingAction.type, 'buy');
  assert.equal(afterRide.pendingAction.tileId, 27);

  // Skip buying 南京 advances turn to player 2; test owning station + skip_transit
  engine.handleRemoteMessage(c1, { type: 'skip_buy' });
  assert.equal(screen.lastSnapshot().currentIdx, 1);
  const room = engine.rooms.get(code);
  room.ownership[5] = { ownerId: 1, level: 0 };
  room.players[1].pos = 2;
  diceSeq.push(1, 2); // lands on 5 (owned by self)
  engine.handleRemoteMessage(c2, { type: 'roll_dice' });
  assert.equal(screen.lastSnapshot().pendingAction.type, 'transit');
  engine.handleRemoteMessage(c2, { type: 'skip_transit' });
  assert.equal(screen.lastSnapshot().currentIdx, 0);
});
