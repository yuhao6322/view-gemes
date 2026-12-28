#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const USERS_FILE = path.resolve(process.env.USERS_FILE || path.join(__dirname, '..', '..', '..', 'data', 'users.json'));

function ensureStore() {
  const dir = path.dirname(USERS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, JSON.stringify({ users: [] }, null, 2), 'utf8');
  }
  const raw = fs.readFileSync(USERS_FILE, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed.users)) parsed.users = [];
  return parsed;
}

function saveStore(store) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(store, null, 2), 'utf8');
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function printUsage() {
  console.log(`用法:
  node scripts/manage-users.js add <username> <password> [nickname] [avatar] [color]
  node scripts/manage-users.js passwd <username> <newPassword>
  node scripts/manage-users.js list
  node scripts/manage-users.js disable <username>
  node scripts/manage-users.js enable <username>

当前用户文件: ${USERS_FILE}`);
}

const [, , cmd, ...args] = process.argv;

if (!cmd || cmd === 'help' || cmd === '--help') {
  printUsage();
  process.exit(0);
}

const store = ensureStore();

if (cmd === 'list') {
  if (!store.users.length) {
    console.log('暂无用户。');
    process.exit(0);
  }
  for (const u of store.users) {
    console.log(`${u.disabled ? '[禁用]' : '[正常]'} ${u.username} | ${u.avatar || '🎲'} ${u.nickname} (${u.color || '#2f6fed'}) | id=${u.id}`);
  }
  process.exit(0);
}

if (cmd === 'add') {
  const [usernameRaw, password, nicknameRaw, avatarRaw, colorRaw] = args;
  const username = String(usernameRaw || '').trim().toLowerCase();
  if (!username || !password || password.length < 6) {
    console.error('错误: 请提供 username 且 password 至少 6 位。');
    process.exit(1);
  }
  if (store.users.some((u) => u.username === username)) {
    console.error(`错误: 用户 "${username}" 已存在。`);
    process.exit(1);
  }
  const { salt, hash } = hashPassword(password);
  const palette = ['#e15241', '#2f6fed', '#169a68', '#7c4dff', '#d99b26', '#c85c8e'];
  const user = {
    id: 'u_' + crypto.randomBytes(6).toString('hex'),
    username,
    passwordSalt: salt,
    passwordHash: hash,
    nickname: String(nicknameRaw || username).trim().slice(0, 12),
    avatar: String(avatarRaw || '🚗').slice(0, 4),
    color: /^#[0-9a-fA-F]{6}$/.test(colorRaw || '') ? colorRaw : palette[store.users.length % palette.length],
    disabled: false,
    createdAt: new Date().toISOString()
  };
  store.users.push(user);
  saveStore(store);
  console.log(`已创建用户: ${user.username} (${user.nickname}, id=${user.id})`);
  process.exit(0);
}

if (cmd === 'passwd') {
  const [usernameRaw, newPassword] = args;
  const username = String(usernameRaw || '').trim().toLowerCase();
  const user = store.users.find((u) => u.username === username);
  if (!user) {
    console.error(`错误: 未找到用户 "${username}"。`);
    process.exit(1);
  }
  if (!newPassword || newPassword.length < 6) {
    console.error('错误: 新密码至少 6 位。');
    process.exit(1);
  }
  const { salt, hash } = hashPassword(newPassword);
  user.passwordSalt = salt;
  user.passwordHash = hash;
  saveStore(store);
  console.log(`已更新用户密码: ${user.username}`);
  process.exit(0);
}

if (cmd === 'disable' || cmd === 'enable') {
  const username = String(args[0] || '').trim().toLowerCase();
  const user = store.users.find((u) => u.username === username);
  if (!user) {
    console.error(`错误: 未找到用户 "${username}"。`);
    process.exit(1);
  }
  user.disabled = cmd === 'disable';
  saveStore(store);
  console.log(`已${user.disabled ? '禁用' : '启用'}用户: ${user.username}`);
  process.exit(0);
}

printUsage();
process.exit(1);
