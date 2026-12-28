'use strict';

const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');
const BIG_SCREEN_DIR = path.join(REPO_ROOT, 'packages', 'big-screen');
const GAME_CORE_DIR = path.join(REPO_ROOT, 'packages', 'game-core');
const MOBILE_H5_DIR = path.join(REPO_ROOT, 'packages', 'mobile-h5');
const SHELL_ROOT = path.resolve(__dirname, '..');
const RAWFILE_DIR = path.join(SHELL_ROOT, 'entry', 'src', 'main', 'resources', 'rawfile');
const APP_MEDIA_DIR = path.join(SHELL_ROOT, 'AppScope', 'resources', 'base', 'media');
const ENTRY_MEDIA_DIR = path.join(SHELL_ROOT, 'entry', 'src', 'main', 'resources', 'base', 'media');

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

function main() {
  fs.rmSync(RAWFILE_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(RAWFILE_DIR, 'game-core'), { recursive: true });
  fs.mkdirSync(path.join(RAWFILE_DIR, 'vendor'), { recursive: true });
  fs.mkdirSync(path.join(RAWFILE_DIR, 'assets'), { recursive: true });
  fs.mkdirSync(path.join(RAWFILE_DIR, 'mobile-h5'), { recursive: true });

  fs.copyFileSync(path.join(BIG_SCREEN_DIR, 'index.html'), path.join(RAWFILE_DIR, 'index.html'));
  fs.copyFileSync(path.join(BIG_SCREEN_DIR, 'tv-shell-bridge.js'), path.join(RAWFILE_DIR, 'tv-shell-bridge.js'));
  fs.copyFileSync(path.join(BIG_SCREEN_DIR, 'city-scenes.js'), path.join(RAWFILE_DIR, 'city-scenes.js'));
  fs.copyFileSync(path.join(BIG_SCREEN_DIR, 'sound-engine.js'), path.join(RAWFILE_DIR, 'sound-engine.js'));
  fs.copyFileSync(path.join(BIG_SCREEN_DIR, 'vendor', 'qrcode.js'), path.join(RAWFILE_DIR, 'vendor', 'qrcode.js'));
  copyDir(path.join(BIG_SCREEN_DIR, 'assets'), path.join(RAWFILE_DIR, 'assets'));
  fs.copyFileSync(path.join(GAME_CORE_DIR, 'engine.js'), path.join(RAWFILE_DIR, 'game-core', 'engine.js'));
  fs.copyFileSync(path.join(MOBILE_H5_DIR, 'index.html'), path.join(RAWFILE_DIR, 'mobile-h5', 'index.html'));

  // Sync app icon
  fs.mkdirSync(APP_MEDIA_DIR, { recursive: true });
  fs.mkdirSync(ENTRY_MEDIA_DIR, { recursive: true });
  fs.copyFileSync(path.join(BIG_SCREEN_DIR, 'assets', 'icon.png'), path.join(APP_MEDIA_DIR, 'app_icon.png'));
  fs.copyFileSync(path.join(BIG_SCREEN_DIR, 'assets', 'icon.png'), path.join(ENTRY_MEDIA_DIR, 'app_icon.png'));

  console.log('[harmonyos] 同步完成 -> entry/src/main/resources/rawfile/ 与 media/app_icon.png');
}

main();
