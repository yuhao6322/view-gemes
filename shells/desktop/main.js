'use strict';

const path = require('path');
const { app, BrowserWindow, Menu, ipcMain, powerSaveBlocker } = require('electron');

let mainWindow = null;
let serverHandle = null;
let powerSaveId = null;
let allowedOrigin = '';

function resolveServerModule() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, 'packages', 'server', 'index.js');
  }
  return path.resolve(__dirname, '..', '..', 'packages', 'server', 'index.js');
}

async function createWindow() {
  const { startServer } = require(resolveServerModule());
  serverHandle = await startServer({
    host: '0.0.0.0',
    screenPort: Number(process.env.SCREEN_PORT || 3000),
    remotePort: Number(process.env.REMOTE_PORT || 3001),
    allowPortFallback: true,
    usersFile: path.join(app.getPath('userData'), 'users.json'),
    silent: false
  });

  const screenUrl = `http://127.0.0.1:${serverHandle.screenPort}/screen`;
  allowedOrigin = `http://127.0.0.1:${serverHandle.screenPort}`;

  Menu.setApplicationMenu(null);

  mainWindow = new BrowserWindow({
    title: '大富翁大屏端 · 城市环游',
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    fullscreen: true,
    autoHideMenuBar: true,
    backgroundColor: '#efe5d4',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      devTools: !app.isPackaged
    }
  });

  // Prevent screen sleep while playing on big screen
  powerSaveId = powerSaveBlocker.start('prevent-display-sleep');

  // Lock zoom level
  mainWindow.webContents.on('did-finish-load', () => {
    try {
      mainWindow.webContents.setZoomFactor(1);
      mainWindow.webContents.setVisualZoomLevelLimits(1, 1);
    } catch {}
  });

  // Disable right-click menu in production
  mainWindow.webContents.on('context-menu', (e) => {
    if (app.isPackaged) e.preventDefault();
  });

  // Block unexpected drag-and-drop file navigation or external redirects
  mainWindow.webContents.on('will-navigate', (e, targetUrl) => {
    if (!String(targetUrl).startsWith(allowedOrigin)) {
      e.preventDefault();
    }
  });
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  // Intercept zoom / DevTools shortcuts in production & support F11 fullscreen
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') {
      event.preventDefault();
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
      return;
    }
    if ((input.control || input.meta) && (input.key === '+' || input.key === '-' || input.key === '=' || input.key === '0')) {
      event.preventDefault();
      return;
    }
    if (app.isPackaged) {
      const isDevToolsKey = input.key === 'F12'
        || ((input.control || input.meta) && input.shift && input.key.toLowerCase() === 'i')
        || (input.meta && input.alt && input.key.toLowerCase() === 'i');
      if (isDevToolsKey) event.preventDefault();
    }
  });

  await mainWindow.loadURL(screenUrl);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('desktop:toggle-fullscreen', () => {
  if (!mainWindow) return false;
  const next = !mainWindow.isFullScreen();
  mainWindow.setFullScreen(next);
  return next;
});

ipcMain.handle('desktop:exit-fullscreen', () => {
  if (!mainWindow) return false;
  if (mainWindow.isFullScreen()) mainWindow.setFullScreen(false);
  return false;
});

app.whenReady().then(createWindow).catch((err) => {
  console.error('[DESKTOP] 启动失败:', err);
  app.quit();
});

app.on('window-all-closed', () => {
  app.quit();
});

app.on('before-quit', async () => {
  if (powerSaveId !== null && powerSaveBlocker.isStarted(powerSaveId)) {
    powerSaveBlocker.stop(powerSaveId);
    powerSaveId = null;
  }
  if (serverHandle && typeof serverHandle.stop === 'function') {
    const stop = serverHandle.stop;
    serverHandle = null;
    try { await stop(); } catch {}
  }
});
