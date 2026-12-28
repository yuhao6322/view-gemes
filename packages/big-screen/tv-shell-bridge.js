(function () {
  'use strict';

  const SERVER_OVERRIDE_KEY = 'richman_custom_screen_server_v1';

  function getNativeHost() {
    if (window.AndroidTvHost) return { name: 'android-tv', api: window.AndroidTvHost };
    if (window.HarmonyTvHost) return { name: 'harmonyos', api: window.HarmonyTvHost };
    return null;
  }

  function isDesktopElectron() {
    return Boolean(window.DesktopHost);
  }

  function getSavedServerUrl() {
    try { return (localStorage.getItem(SERVER_OVERRIDE_KEY) || '').trim(); } catch { return ''; }
  }

  function saveServerUrl(url) {
    try {
      if (url && url.trim()) localStorage.setItem(SERVER_OVERRIDE_KEY, url.trim());
      else localStorage.removeItem(SERVER_OVERRIDE_KEY);
    } catch {}
  }

  function renderOfflineQrDataUrl(text) {
    if (typeof window.qrcode !== 'function' || !text) return '';
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      return qr.createDataURL(8, 2);
    } catch {
      return '';
    }
  }

  /**
   * Embedded pure-JS local engine bridge for Android TV / HarmonyOS NEXT.
   * Native shell listens on LAN port 3001 and forwards mobile HTTP/WS traffic here.
   */
  function createEmbeddedTransport(nativeHost, onMessage, onStatusChange) {
    const api = nativeHost.api;
    const getLanIp = () => {
      try { return String(api.getLanIp() || '127.0.0.1'); } catch { return '127.0.0.1'; }
    };
    const getRemotePort = () => {
      try { return Number(api.getRemotePort() || 3001); } catch { return 3001; }
    };
    const buildJoinUrl = (code) => {
      const base = `http://${getLanIp()}:${getRemotePort()}/remote`;
      return code ? `${base}?room=${encodeURIComponent(code)}` : base;
    };

    const engine = window.RichmanCore.createGameEngine({
      remotePort: getRemotePort(),
      getRemoteJoinUrl: buildJoinUrl
    });

    const remoteClients = new Map(); // connId -> client

    window.__richmanLocalBridge = {
      onHttpRequest: function (reqId, method, path, bodyJson, authHeader) {
        let body = {};
        if (bodyJson) {
          try { body = typeof bodyJson === 'string' ? JSON.parse(bodyJson) : bodyJson; } catch { body = {}; }
        }
        const resp = engine.handleLocalHttp(method, path, body, authHeader || '');
        try {
          api.respondHttp(String(reqId), resp.status, 'application/json; charset=utf-8', JSON.stringify(resp.body));
        } catch (err) {
          console.error('respondHttp failed', err);
        }
      },
      onWsOpen: function (connId, token) {
        const id = String(connId);
        const user = engine.resolveGuestToken(token || '');
        if (!user) {
          try { api.closeRemote(id); } catch {}
          return;
        }
        const client = {
          id,
          _open: true,
          isOpen: function () { return this._open; },
          send: function (text) {
            if (!this._open) return;
            try { api.sendToRemote(id, typeof text === 'string' ? text : JSON.stringify(text)); } catch {}
          },
          close: function () {
            this._open = false;
            remoteClients.delete(id);
            try { api.closeRemote(id); } catch {}
          }
        };
        remoteClients.set(id, client);
        engine.handleRemoteConnect(client, user);
      },
      onWsMessage: function (connId, text) {
        const client = remoteClients.get(String(connId));
        if (!client) return;
        engine.handleRemoteMessage(client, text);
      },
      onWsClose: function (connId) {
        const id = String(connId);
        const client = remoteClients.get(id);
        if (!client) return;
        client._open = false;
        remoteClients.delete(id);
        engine.handleRemoteDisconnect(client);
      },
      onKey: function (keyName) {
        handleRemoteKey(keyName);
      }
    };

    const screenClient = {
      _open: true,
      isOpen: function () { return this._open; },
      send: function (raw) {
        try {
          onMessage(typeof raw === 'string' ? JSON.parse(raw) : raw);
        } catch {}
      },
      close: function () {
        this._open = false;
      }
    };

    setTimeout(() => {
      onStatusChange(`内置本地服务（${getLanIp()}:${getRemotePort()}）`);
      engine.handleScreenConnect(screenClient);
      const urlCode = (new URLSearchParams(location.search).get('room') || '').trim().toUpperCase();
      if (urlCode) engine.handleScreenMessage(screenClient, { type: 'watch_room', roomCode: urlCode });
      else engine.handleScreenMessage(screenClient, { type: 'create_screen_room' });
    }, 30);

    return {
      mode: 'embedded',
      isOpen: () => true,
      send: (obj) => engine.handleScreenMessage(screenClient, obj),
      getQrSrc: (_roomCode, joinUrl) => renderOfflineQrDataUrl(joinUrl),
      buildFallbackUrl: (code) => buildJoinUrl(code)
    };
  }

  /**
   * Standard WebSocket transport (Web browser / Electron / Remote VPS).
   */
  function createWsTransport(customBaseUrl, onMessage, onStatusChange) {
    let ws = null;
    let closedByUser = false;

    const resolveWsUrl = () => {
      if (customBaseUrl) {
        const clean = customBaseUrl.replace(/\/+$/, '');
        if (/^wss?:\/\//i.test(clean)) return clean.endsWith('/ws-screen') ? clean : clean + '/ws-screen';
        const u = new URL(clean);
        const proto = u.protocol === 'https:' ? 'wss:' : 'ws:';
        return `${proto}//${u.host}/ws-screen`;
      }
      const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${proto}//${location.host}/ws-screen`;
    };

    const resolveHttpBase = () => {
      if (customBaseUrl) return customBaseUrl.replace(/\/+$/, '').replace(/^ws/i, 'http');
      return location.origin;
    };

    function open() {
      const wsUrl = resolveWsUrl();
      ws = new WebSocket(wsUrl);
      ws.addEventListener('open', () => {
        onStatusChange(customBaseUrl ? '已连远程服务' : (isDesktopElectron() ? '桌面内置服务' : '已连接大屏服务'));
        const urlCode = (new URLSearchParams(location.search).get('room') || '').trim().toUpperCase();
        if (urlCode) ws.send(JSON.stringify({ type: 'watch_room', roomCode: urlCode }));
        else ws.send(JSON.stringify({ type: 'create_screen_room' }));
      });
      ws.addEventListener('close', () => {
        onStatusChange('已断开，重连中…');
        if (!closedByUser) setTimeout(open, 2000);
      });
      ws.addEventListener('message', (ev) => {
        try { onMessage(JSON.parse(ev.data)); } catch {}
      });
    }
    open();

    return {
      mode: customBaseUrl ? 'remote' : 'ws',
      isOpen: () => Boolean(ws && ws.readyState === 1),
      send: (obj) => {
        if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj));
      },
      getQrSrc: (roomCode, joinUrl) => {
        const offline = renderOfflineQrDataUrl(joinUrl);
        if (offline) return offline;
        return `${resolveHttpBase()}/api/qr?room=${encodeURIComponent(roomCode)}`;
      },
      buildFallbackUrl: () => ''
    };
  }

  /* ==================== TV REMOTE DPAD / OK / BACK HANDLING ==================== */
  let lastBackTs = 0;
  let exitToastTimer = null;

  function showExitToast(msg) {
    let el = document.getElementById('tvExitToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'tvExitToast';
      el.style.cssText = 'position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:rgba(43,36,28,0.92);color:#fff;padding:12px 24px;border-radius:999px;font-size:16px;font-weight:800;z-index:9999;box-shadow:0 6px 20px rgba(0,0,0,0.3);transition:opacity 0.2s;';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    el.style.display = 'block';
    clearTimeout(exitToastTimer);
    exitToastTimer = setTimeout(() => { el.style.display = 'none'; }, 2400);
  }

  function getFocusable() {
    return Array.from(document.querySelectorAll('button:not(:disabled), input:not(:disabled), .tv-focusable'))
      .filter((el) => el.offsetParent !== null);
  }

  function moveFocus(delta) {
    const list = getFocusable();
    if (!list.length) return;
    const idx = list.indexOf(document.activeElement);
    const next = idx === -1 ? 0 : (idx + delta + list.length) % list.length;
    list[next].focus();
  }

  function handleBackPress() {
    const modal = document.getElementById('serverSettingsModal');
    if (modal && !modal.classList.contains('hidden')) {
      modal.classList.add('hidden');
      return true;
    }
    const native = getNativeHost();
    if (!native) return false;
    const now = Date.now();
    if (now - lastBackTs < 2500) {
      try { native.api.exitApp(); } catch {}
      return true;
    }
    lastBackTs = now;
    showExitToast('再按一次返回键退出大富翁');
    return true;
  }

  function handleRemoteKey(keyName) {
    if (keyName === 'up' || keyName === 'left') moveFocus(-1);
    else if (keyName === 'down' || keyName === 'right') moveFocus(1);
    else if (keyName === 'ok') {
      const el = document.activeElement;
      if (el && el !== document.body && typeof el.click === 'function') el.click();
    } else if (keyName === 'back') {
      handleBackPress();
    }
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'F11' && isDesktopElectron()) {
      e.preventDefault();
      try { window.DesktopHost.toggleFullscreen(); } catch {}
      return;
    }
    if (e.key === 'Escape') {
      const modal = document.getElementById('serverSettingsModal');
      if (modal && !modal.classList.contains('hidden')) {
        e.preventDefault();
        modal.classList.add('hidden');
        return;
      }
      if (isDesktopElectron()) {
        try { window.DesktopHost.exitFullscreen(); } catch {}
        return;
      }
      if (getNativeHost()) {
        e.preventDefault();
        handleBackPress();
      }
      return;
    }
    const activeTag = (document.activeElement && document.activeElement.tagName) || '';
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault(); moveFocus(1);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault(); moveFocus(-1);
    }
  });

  // Always expose handleKey for native bridges when running in remote-server mode too
  window.__richmanHandleBack = handleBackPress;
  window.__richmanHandleKey = handleRemoteKey;

  window.RichmanBridge = {
    getNativeHost,
    isDesktopElectron,
    getSavedServerUrl,
    saveServerUrl,
    renderOfflineQrDataUrl,
    connect: function (onMessage, onStatusChange) {
      const saved = getSavedServerUrl();
      const native = getNativeHost();
      if (native && !saved) {
        return createEmbeddedTransport(native, onMessage, onStatusChange);
      }
      return createWsTransport(saved, onMessage, onStatusChange);
    },
    getPlatformLabel: function () {
      const native = getNativeHost();
      if (native) return native.name === 'android-tv' ? 'Android TV' : 'HarmonyOS NEXT';
      if (isDesktopElectron()) return '桌面客户端';
      return '浏览器';
    }
  };
})();
