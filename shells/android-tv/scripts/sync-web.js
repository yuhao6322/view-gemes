'use strict';

const fs = require('fs');
const path = require('path');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');
const BIG_SCREEN_DIR = path.join(REPO_ROOT, 'packages', 'big-screen');
const GAME_CORE_DIR = path.join(REPO_ROOT, 'packages', 'game-core');
const MOBILE_H5_DIR = path.join(REPO_ROOT, 'packages', 'mobile-h5');
const SHELL_ROOT = path.resolve(__dirname, '..');
const WWW_DIR = path.join(SHELL_ROOT, 'www');
const ANDROID_ASSETS_MOBILE = path.join(SHELL_ROOT, 'android', 'app', 'src', 'main', 'assets', 'mobile-h5');
const ANDROID_RES_DRAWABLE = path.join(SHELL_ROOT, 'android', 'app', 'src', 'main', 'res', 'drawable');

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
  fs.rmSync(WWW_DIR, { recursive: true, force: true });
  fs.mkdirSync(path.join(WWW_DIR, 'game-core'), { recursive: true });
  fs.mkdirSync(path.join(WWW_DIR, 'vendor'), { recursive: true });
  fs.mkdirSync(path.join(WWW_DIR, 'assets'), { recursive: true });

  fs.copyFileSync(path.join(BIG_SCREEN_DIR, 'index.html'), path.join(WWW_DIR, 'index.html'));
  fs.copyFileSync(path.join(BIG_SCREEN_DIR, 'tv-shell-bridge.js'), path.join(WWW_DIR, 'tv-shell-bridge.js'));
  fs.copyFileSync(path.join(BIG_SCREEN_DIR, 'city-scenes.js'), path.join(WWW_DIR, 'city-scenes.js'));
  fs.copyFileSync(path.join(BIG_SCREEN_DIR, 'sound-engine.js'), path.join(WWW_DIR, 'sound-engine.js'));
  fs.copyFileSync(path.join(BIG_SCREEN_DIR, 'vendor', 'qrcode.js'), path.join(WWW_DIR, 'vendor', 'qrcode.js'));
  copyDir(path.join(BIG_SCREEN_DIR, 'assets'), path.join(WWW_DIR, 'assets'));
  fs.copyFileSync(path.join(GAME_CORE_DIR, 'engine.js'), path.join(WWW_DIR, 'game-core', 'engine.js'));

  // Sync mobile H5 served by embedded LocalLanServer.java
  fs.mkdirSync(ANDROID_ASSETS_MOBILE, { recursive: true });
  fs.copyFileSync(path.join(MOBILE_H5_DIR, 'index.html'), path.join(ANDROID_ASSETS_MOBILE, 'index.html'));

  // Sync TV Banner if Android project exists
  const androidMain = path.join(SHELL_ROOT, 'android', 'app', 'src', 'main');
  if (fs.existsSync(androidMain)) {
    fs.mkdirSync(ANDROID_RES_DRAWABLE, { recursive: true });
    fs.copyFileSync(
      path.join(BIG_SCREEN_DIR, 'assets', 'tv-banner.png'),
      path.join(ANDROID_RES_DRAWABLE, 'tv_banner.png')
    );
  }

  console.log('[android-tv] 同步完成 -> www/ 与 assets/mobile-h5/');
}

main();
