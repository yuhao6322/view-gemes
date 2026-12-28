'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('DesktopHost', {
  toggleFullscreen: () => ipcRenderer.invoke('desktop:toggle-fullscreen'),
  exitFullscreen: () => ipcRenderer.invoke('desktop:exit-fullscreen'),
  isElectron: true
});
