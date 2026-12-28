(function () {
  'use strict';

  const STORAGE_KEY = 'richman_sound_enabled_v1';
  let ctx = null;
  let enabled = true;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === '0') enabled = false;
  } catch {}

  function ensureContext() {
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      try { ctx = new AC(); } catch { return null; }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function unlock() {
    ensureContext();
  }
  ['pointerdown', 'keydown', 'touchstart', 'click'].forEach((ev) => {
    window.addEventListener(ev, unlock, { passive: true, once: false });
  });

  function playTone(freq, startOffset, duration, type, peakGain, endFreq) {
    const c = ensureContext();
    if (!c || !enabled) return;
    const t0 = c.currentTime + (startOffset || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain || 0.12), t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  function playNoise(startOffset, duration, filterFreq, qVal, peakGain) {
    const c = ensureContext();
    if (!c || !enabled) return;
    const len = Math.max(1, Math.floor(c.sampleRate * duration));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.0;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq || 600, c.currentTime + (startOffset || 0));
    filter.Q.setValueAtTime(qVal || 1.2, c.currentTime + (startOffset || 0));
    const gain = c.createGain();
    const t0 = c.currentTime + (startOffset || 0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peakGain || 0.09), t0 + duration * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(t0);
    src.stop(t0 + duration + 0.04);
  }

  /* ==================== 6 CITY CULTURAL AMBIENT THEMES ==================== */
  function playCityTheme(theme) {
    if (!enabled) return;
    ensureContext();
    switch (theme) {
      case 'jiangnan':
        // 江南丝竹 / 秦淮水乡：清脆五声古筝琶音 + 柔和泛音
        [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((f, i) => {
          playTone(f, i * 0.11, 0.72, 'triangle', 0.09);
        });
        playTone(392.0, 0.2, 1.1, 'sine', 0.05);
        playNoise(0.05, 1.0, 950, 0.7, 0.045);
        break;
      case 'imperial':
        // 古都钟鼓：沉稳鼓声 + 编钟/洪钟泛音
        playTone(98.0, 0, 0.42, 'sine', 0.18, 56.0);
        playTone(220.0, 0.12, 1.35, 'triangle', 0.11);
        playTone(440.0, 0.12, 1.15, 'sine', 0.06);
        playTone(329.63, 0.42, 1.1, 'triangle', 0.08);
        playTone(261.63, 0.72, 1.25, 'triangle', 0.07);
        break;
      case 'snow':
        // 北国冰雪：晶莹风铃 + 教堂钟声
        [1046.5, 1318.5, 1567.98, 2093.0, 1567.98].forEach((f, i) => {
          playTone(f, i * 0.12, 0.85, 'sine', 0.065);
        });
        playTone(523.25, 0.0, 1.4, 'triangle', 0.07);
        break;
      case 'coastal':
        // 海滨浪声 + 悠扬海港汽笛/琴音
        playNoise(0.0, 1.45, 420, 0.65, 0.11);
        playNoise(0.55, 1.2, 560, 0.8, 0.08);
        playTone(392.0, 0.15, 0.9, 'sine', 0.06);
        playTone(493.88, 0.36, 0.95, 'sine', 0.06);
        playTone(587.33, 0.58, 1.0, 'sine', 0.055);
        break;
      case 'cyber':
        // 现代摩登都市：明亮电子和弦琶音
        [523.25, 659.25, 783.99, 987.77, 1318.51].forEach((f, i) => {
          playTone(f, i * 0.075, 0.42, 'sine', 0.075);
          playTone(f * 0.5, i * 0.075, 0.32, 'triangle', 0.03);
        });
        break;
      case 'folk':
        // 山城烟火 / 巴蜀潇湘：轻快竹笛五声短乐句
        [587.33, 659.25, 783.99, 880.0, 783.99, 1046.5].forEach((f, i) => {
          playTone(f, i * 0.095, 0.32, 'triangle', 0.085);
        });
        playTone(293.66, 0.0, 0.12, 'square', 0.03, 180);
        break;
      default:
        [523.25, 659.25, 783.99].forEach((f, i) => playTone(f, i * 0.09, 0.45, 'sine', 0.08));
        break;
    }
  }

  /* ==================== ARRIVAL & GAME EVENT SOUNDS ==================== */
  function playDiceRoll() {
    if (!enabled) return;
    ensureContext();
    // ~0.95s 递减节奏木骰滚动碰撞声 + 落地定音
    const schedule = [0.0, 0.075, 0.145, 0.22, 0.305, 0.40, 0.515, 0.66, 0.84];
    schedule.forEach((t, idx) => {
      const isLast = idx === schedule.length - 1;
      const baseFreq = isLast ? 210 : 280 + Math.random() * 220;
      playTone(baseFreq, t, isLast ? 0.12 : 0.048, 'triangle', isLast ? 0.13 : 0.075, baseFreq * 0.55);
      playNoise(t, isLast ? 0.09 : 0.038, isLast ? 750 : 1200 + idx * 90, 2.2, isLast ? 0.065 : 0.045);
    });
  }

  function playStep(stepIndex) {
    if (!enabled) return;
    ensureContext();
    const pitch = 390 + Math.min(stepIndex || 0, 10) * 28;
    playTone(pitch, 0, 0.075, 'triangle', 0.085, pitch * 0.72);
    playNoise(0, 0.035, 1100, 2.6, 0.03);
  }

  function playEventSound(eventName) {
    if (!enabled) return;
    ensureContext();
    switch (eventName) {
      case 'dice':
        playDiceRoll();
        break;
      case 'go':
        // 经过/停在起点领取 ¥2,000：欢快上行金币三连音
        playTone(784.0, 0.0, 0.16, 'sine', 0.11);
        playTone(1046.5, 0.09, 0.22, 'sine', 0.12);
        playTone(1318.5, 0.19, 0.45, 'triangle', 0.1);
        break;
      case 'station':
        // 高铁/机场枢纽：经典三音站台广播提示铃
        playTone(587.33, 0.0, 0.28, 'sine', 0.11);
        playTone(739.99, 0.22, 0.28, 'sine', 0.11);
        playTone(880.0, 0.44, 0.52, 'sine', 0.11);
        break;
      case 'utility':
        // 电网 / 水务：清脆水滴 / 电子脉动音
        playTone(620, 0.0, 0.16, 'sine', 0.09, 1280);
        playTone(900, 0.14, 0.22, 'triangle', 0.07, 480);
        break;
      case 'park':
        // 免费停车：柔和舒缓和弦
        playTone(392.0, 0.0, 0.85, 'sine', 0.07);
        playTone(493.88, 0.08, 0.8, 'sine', 0.065);
        playTone(587.33, 0.16, 0.85, 'sine', 0.065);
        break;
      case 'tax':
        // 缴税：清晰下行双音
        playTone(420, 0.0, 0.22, 'sawtooth', 0.055, 310);
        playTone(290, 0.18, 0.36, 'sawtooth', 0.055, 190);
        break;
      case 'jail':
        // 休息站/前往休息：低沉滑音提醒
        playTone(340, 0.0, 0.3, 'triangle', 0.09, 210);
        playTone(220, 0.24, 0.55, 'triangle', 0.09, 140);
        break;
      case 'chance':
        // 机会卡：明亮神奇上行琶音
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          playTone(f, i * 0.065, 0.34, 'sine', 0.085);
        });
        break;
      case 'fate':
        // 命运卡：神秘双音弦乐
        playTone(392.0, 0.0, 0.45, 'triangle', 0.08);
        playTone(466.16, 0.18, 0.52, 'triangle', 0.08);
        playTone(311.13, 0.42, 0.65, 'sine', 0.07);
        break;
      case 'buy':
        // 购地成交：清脆金币双响
        playTone(987.77, 0.0, 0.14, 'sine', 0.11);
        playTone(1318.51, 0.08, 0.38, 'sine', 0.12);
        break;
      case 'upgrade':
        // 建筑升级：明亮上升和弦
        playTone(523.25, 0.0, 0.18, 'triangle', 0.09);
        playTone(659.25, 0.08, 0.2, 'triangle', 0.09);
        playTone(783.99, 0.16, 0.22, 'triangle', 0.1);
        playTone(1046.5, 0.25, 0.48, 'sine', 0.11);
        break;
      case 'rent':
        // 支付过路费：轻快转账双音
        playTone(660, 0.0, 0.14, 'triangle', 0.08, 440);
        playTone(494, 0.11, 0.22, 'triangle', 0.08, 330);
        break;
      case 'bankrupt':
        // 破产淘汰
        playTone(293.66, 0.0, 0.35, 'sawtooth', 0.06, 220);
        playTone(220.0, 0.28, 0.45, 'sawtooth', 0.06, 150);
        playTone(146.83, 0.58, 0.85, 'triangle', 0.08, 98);
        break;
      case 'victory':
        // 冠军庆典
        [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((f, i) => {
          playTone(f, i * 0.12, i === 6 ? 1.1 : 0.28, 'triangle', 0.11);
        });
        break;
      default:
        break;
    }
  }

  window.RichmanSound = {
    isEnabled: () => enabled,
    toggle: function () {
      enabled = !enabled;
      try { localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0'); } catch {}
      if (enabled) playEventSound('buy');
      return enabled;
    },
    unlock,
    playCityTheme,
    playDiceRoll,
    playStep,
    playEventSound
  };
})();
