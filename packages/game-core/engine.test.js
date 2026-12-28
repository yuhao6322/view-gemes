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
