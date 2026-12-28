(function () {
  'use strict';

  const STORAGE_KEY = 'richman_sound_enabled_v1';
  const VOICE_STORAGE_KEY = 'richman_voice_enabled_v1';
  let ctx = null;
  let masterGain = null;
  let compressor = null;
  let stateListeners = [];
  let enabled = true;
  let voiceEnabled = true;
  let duckTimer = null;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === '0') enabled = false;
    const savedVoice = localStorage.getItem(VOICE_STORAGE_KEY);
    if (savedVoice === '0') voiceEnabled = false;
  } catch {}

  function notifyState() {
    const st = getState();
    stateListeners.forEach((cb) => {
      try { cb(st); } catch {}
    });
  }

  function ensureContext() {
    if (typeof window === 'undefined') return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      try {
        ctx = new AC();
        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-14, ctx.currentTime);
        compressor.knee.setValueAtTime(24, ctx.currentTime);
        compressor.ratio.setValueAtTime(6, ctx.currentTime);
        compressor.attack.setValueAtTime(0.004, ctx.currentTime);
        compressor.release.setValueAtTime(0.22, ctx.currentTime);

        masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.88, ctx.currentTime);
        compressor.connect(masterGain);
        masterGain.connect(ctx.destination);

        ctx.addEventListener('statechange', notifyState);
      } catch {
        return null;
      }
    }
    return ctx;
  }

  /**
   * Ensure AudioContext is genuinely resumed/running BEFORE scheduling oscillators.
   * Eliminates silent first-click playback in Chromium / Safari / WebView.
   */
  function withReadyContext(fn) {
    if (!enabled) return;
    const c = ensureContext();
    if (!c) return;
    if (c.state === 'running') {
      fn(c);
      return;
    }
    c.resume().then(() => {
      notifyState();
      if (enabled && c.state === 'running') fn(c);
    }).catch(() => {
      notifyState();
    });
  }

  function unlock() {
    const c = ensureContext();
    if (!c) return Promise.resolve('unavailable');
    if (c.state === 'running') {
      notifyState();
      return Promise.resolve('running');
    }
    return c.resume().then(() => {
      notifyState();
      return c.state;
    }).catch(() => {
      notifyState();
      return c.state;
    });
  }

  ['pointerdown', 'keydown', 'touchstart', 'click'].forEach((ev) => {
    window.addEventListener(ev, () => {
      if (enabled && (!ctx || ctx.state !== 'running')) unlock();
    }, { passive: true });
  });

  function getState() {
    if (!enabled) return 'muted';
    if (!ctx) return 'suspended';
    return ctx.state === 'running' ? 'running' : 'suspended';
  }

  function playToneOn(c, freq, startOffset, duration, type, peakGain, endFreq) {
    const dest = compressor || c.destination;
    const t0 = c.currentTime + (startOffset || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(Math.max(40, freq), t0);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(Math.max(0.002, peakGain || 0.26), t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(t0);
    osc.stop(t0 + duration + 0.04);
  }

  function playNoiseOn(c, startOffset, duration, filterFreq, qVal, peakGain) {
    const dest = compressor || c.destination;
    const len = Math.max(1, Math.floor(c.sampleRate * duration));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.03 * white) / 1.03;
      data[i] = last * 3.4;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    const t0 = c.currentTime + (startOffset || 0);
    filter.frequency.setValueAtTime(filterFreq || 700, t0);
    filter.Q.setValueAtTime(qVal || 1.1, t0);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(Math.max(0.002, peakGain || 0.22), t0 + Math.min(0.05, duration * 0.3));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(t0);
    src.stop(t0 + duration + 0.05);
  }

  /* ==================== 6 CITY CULTURAL AMBIENT THEMES ==================== */
  function playCityTheme(theme) {
    withReadyContext((c) => {
      switch (theme) {
        case 'jiangnan':
          // 江南丝竹 / 秦淮水乡：清晰古筝五声琶音 + 柔和水韵泛音
          [523.25, 587.33, 659.25, 783.99, 1046.5, 880.0].forEach((f, i) => {
            playToneOn(c, f, i * 0.11, 0.85, 'triangle', 0.28);
            playToneOn(c, f * 2, i * 0.11, 0.42, 'sine', 0.09);
          });
          playToneOn(c, 261.63, 0.0, 1.3, 'sine', 0.16);
          playNoiseOn(c, 0.05, 1.1, 1050, 0.7, 0.13);
          break;
        case 'imperial':
          // 古都钟鼓：厚重堂鼓 + 洪亮编钟和声
          playToneOn(c, 110.0, 0, 0.55, 'sine', 0.42, 52.0);
          playToneOn(c, 220.0, 0.14, 1.5, 'triangle', 0.30);
          playToneOn(c, 440.0, 0.14, 1.25, 'sine', 0.18);
          playToneOn(c, 329.63, 0.48, 1.2, 'triangle', 0.25);
          playToneOn(c, 261.63, 0.82, 1.35, 'triangle', 0.24);
          break;
        case 'snow':
          // 北国冰雪：晶莹风铃 + 教堂钟声
          [1046.5, 1318.5, 1567.98, 2093.0, 1567.98].forEach((f, i) => {
            playToneOn(c, f, i * 0.12, 0.95, 'sine', 0.22);
          });
          playToneOn(c, 523.25, 0.0, 1.5, 'triangle', 0.22);
          playNoiseOn(c, 0.0, 0.9, 2600, 1.8, 0.08);
          break;
        case 'coastal':
          // 海滨浪声 + 悠扬琴音
          playNoiseOn(c, 0.0, 1.55, 420, 0.6, 0.28);
          playNoiseOn(c, 0.6, 1.3, 620, 0.8, 0.20);
          playToneOn(c, 392.0, 0.15, 1.0, 'sine', 0.22);
          playToneOn(c, 493.88, 0.38, 1.05, 'sine', 0.22);
          playToneOn(c, 587.33, 0.62, 1.1, 'sine', 0.20);
          break;
        case 'cyber':
          // 现代摩登都市：明亮电子和弦琶音
          [523.25, 659.25, 783.99, 987.77, 1318.51].forEach((f, i) => {
            playToneOn(c, f, i * 0.075, 0.52, 'sine', 0.24);
            playToneOn(c, f * 0.5, i * 0.075, 0.38, 'triangle', 0.14);
          });
          break;
        case 'folk':
          // 山城烟火 / 巴蜀潇湘：轻快民乐竹笛五声短乐句
          [587.33, 659.25, 783.99, 880.0, 783.99, 1046.5].forEach((f, i) => {
            playToneOn(c, f, i * 0.095, 0.38, 'triangle', 0.27);
          });
          playToneOn(c, 293.66, 0.0, 0.16, 'square', 0.10, 160);
          break;
        default:
          [523.25, 659.25, 783.99].forEach((f, i) => playToneOn(c, f, i * 0.09, 0.55, 'sine', 0.24));
          break;
      }
    });
  }

  /* ==================== ARRIVAL & GAME EVENT SOUNDS ==================== */
  function playDiceRoll() {
    withReadyContext((c) => {
      // ~1.15s 仿真木骰在桌面抛起、翻滚、首次弹跳与二次轻敲定音
      const hits = [
        [0.06, 0.22], [0.16, 0.20], [0.27, 0.19], [0.39, 0.21],
        [0.52, 0.18], [0.68, 0.28], // 首次落地主响
        [0.86, 0.20],               // 二次弹跳
        [1.04, 0.14]                // 静止轻敲
      ];
      hits.forEach(([t, g], idx) => {
        const isBounce = idx === 5;
        const baseFreq = isBounce ? 260 : 320 + Math.random() * 260;
        playToneOn(c, baseFreq, t, isBounce ? 0.11 : 0.055, 'triangle', g, baseFreq * 0.48);
        playNoiseOn(c, t, isBounce ? 0.09 : 0.04, isBounce ? 820 : 1450 + idx * 70, 2.0, g * 0.72);
      });
    });
  }

  function playStep(stepIndex) {
    withReadyContext((c) => {
      const pitch = 420 + Math.min(stepIndex || 0, 10) * 32;
      playToneOn(c, pitch, 0, 0.09, 'triangle', 0.26, pitch * 0.68);
      playNoiseOn(c, 0, 0.04, 1200, 2.4, 0.10);
    });
  }

  function playEventSound(eventName) {
    withReadyContext((c) => {
      switch (eventName) {
        case 'dice':
          playDiceRoll();
          break;
        case 'go':
          playToneOn(c, 784.0, 0.0, 0.18, 'sine', 0.30);
          playToneOn(c, 1046.5, 0.1, 0.24, 'sine', 0.32);
          playToneOn(c, 1318.5, 0.21, 0.52, 'triangle', 0.28);
          break;
        case 'station':
          playToneOn(c, 587.33, 0.0, 0.30, 'sine', 0.30);
          playToneOn(c, 739.99, 0.22, 0.30, 'sine', 0.30);
          playToneOn(c, 880.0, 0.44, 0.58, 'sine', 0.30);
          break;
        case 'utility':
          playToneOn(c, 620, 0.0, 0.18, 'sine', 0.26, 1280);
          playToneOn(c, 920, 0.15, 0.24, 'triangle', 0.22, 480);
          break;
        case 'park':
          playToneOn(c, 392.0, 0.0, 0.9, 'sine', 0.22);
          playToneOn(c, 493.88, 0.09, 0.85, 'sine', 0.20);
          playToneOn(c, 587.33, 0.18, 0.9, 'sine', 0.20);
          break;
        case 'tax':
          playToneOn(c, 420, 0.0, 0.24, 'sawtooth', 0.16, 300);
          playToneOn(c, 280, 0.2, 0.38, 'sawtooth', 0.16, 175);
          break;
        case 'jail':
          playToneOn(c, 340, 0.0, 0.32, 'triangle', 0.26, 200);
          playToneOn(c, 210, 0.25, 0.58, 'triangle', 0.26, 130);
          break;
        case 'chance':
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
            playToneOn(c, f, i * 0.07, 0.38, 'sine', 0.24);
          });
          break;
        case 'fate':
          playToneOn(c, 392.0, 0.0, 0.48, 'triangle', 0.24);
          playToneOn(c, 466.16, 0.18, 0.55, 'triangle', 0.24);
          playToneOn(c, 311.13, 0.42, 0.7, 'sine', 0.22);
          break;
        case 'buy':
          playToneOn(c, 987.77, 0.0, 0.16, 'sine', 0.30);
          playToneOn(c, 1318.51, 0.09, 0.42, 'sine', 0.32);
          break;
        case 'upgrade':
          playToneOn(c, 523.25, 0.0, 0.18, 'triangle', 0.24);
          playToneOn(c, 659.25, 0.08, 0.20, 'triangle', 0.24);
          playToneOn(c, 783.99, 0.16, 0.24, 'triangle', 0.26);
          playToneOn(c, 1046.5, 0.25, 0.52, 'sine', 0.30);
          break;
        case 'rent':
          playToneOn(c, 660, 0.0, 0.16, 'triangle', 0.24, 440);
          playToneOn(c, 494, 0.12, 0.24, 'triangle', 0.24, 330);
          break;
        case 'bankrupt':
          playToneOn(c, 293.66, 0.0, 0.38, 'sawtooth', 0.18, 220);
          playToneOn(c, 220.0, 0.3, 0.48, 'sawtooth', 0.18, 150);
          playToneOn(c, 146.83, 0.6, 0.85, 'triangle', 0.24, 98);
          break;
        case 'victory':
          [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((f, i) => {
            playToneOn(c, f, i * 0.12, i === 6 ? 1.1 : 0.28, 'triangle', 0.30);
          });
          break;
        case 'shield':
          playToneOn(c, 587.33, 0.0, 0.16, 'sine', 0.28);
          playToneOn(c, 880.0, 0.08, 0.36, 'triangle', 0.30);
          playToneOn(c, 1174.66, 0.18, 0.45, 'sine', 0.26);
          break;
        case 'shield_block':
          playToneOn(c, 987.77, 0.0, 0.22, 'triangle', 0.34, 1320);
          playToneOn(c, 493.88, 0.06, 0.38, 'sine', 0.28);
          break;
        case 'shutdown':
          playToneOn(c, 320, 0.0, 0.16, 'sawtooth', 0.22, 120);
          playNoiseOn(c, 0.02, 0.28, 600, 1.0, 0.26);
          break;
        case 'heist_start':
          [440, 523.25, 659.25, 880].forEach((f, i) => playToneOn(c, f, i * 0.09, 0.28, 'triangle', 0.26));
          break;
        case 'heist_win':
          [659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => playToneOn(c, f, i * 0.09, 0.5, 'sine', 0.32));
          break;
        case 'chime':
          playToneOn(c, 659.25, 0.0, 0.22, 'sine', 0.26);
          playToneOn(c, 987.77, 0.1, 0.35, 'sine', 0.26);
          break;
        default:
          break;
      }
    });
  }

  function setMasterDuck(ducked) {
    if (!ctx || !masterGain) return;
    try {
      const target = ducked ? 0.34 : 0.88;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.12);
    } catch {}
  }

  function pickZhVoice() {
    if (typeof window === 'undefined' || !window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const preferred = [/Tingting/i, /Meijia/i, /Xiaoxiao/i, /Yating/i, /Google\s*普通话/i, /Microsoft.*Chinese/i, /zh-CN/i];
    for (const pat of preferred) {
      const found = voices.find((v) => pat.test(v.name) || (pat.source === 'zh-CN' && /^zh[-_]?cn/i.test(v.lang)));
      if (found) return found;
    }
    return voices.find((v) => /^zh/i.test(v.lang)) || null;
  }

  function stopSpeaking() {
    if (duckTimer) { clearTimeout(duckTimer); duckTimer = null; }
    setMasterDuck(false);
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch {}
  }

  function speak(text, options) {
    const opts = options || {};
    const content = String(text || '').trim();
    if (!content) return false;
    if (!enabled || (!voiceEnabled && !opts.force)) return false;
    if (typeof window === 'undefined' || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
      return false;
    }
    try {
      stopSpeaking();
      const utter = new window.SpeechSynthesisUtterance(content);
      utter.lang = 'zh-CN';
      utter.rate = opts.rate || 1.0;
      utter.pitch = opts.pitch || 1.1;
      utter.volume = 1.0;
      const v = pickZhVoice();
      if (v) utter.voice = v;

      utter.onstart = () => setMasterDuck(true);
      const restore = () => {
        if (duckTimer) { clearTimeout(duckTimer); duckTimer = null; }
        setMasterDuck(false);
      };
      utter.onend = restore;
      utter.onerror = restore;
      // Fallback in case WebView / browser misses onend event
      duckTimer = setTimeout(restore, Math.max(4500, content.length * 360));

      window.speechSynthesis.speak(utter);
      return true;
    } catch {
      setMasterDuck(false);
      return false;
    }
  }

  function toggleVoice() {
    voiceEnabled = !voiceEnabled;
    try { localStorage.setItem(VOICE_STORAGE_KEY, voiceEnabled ? '1' : '0'); } catch {}
    if (!voiceEnabled) stopSpeaking();
    else speak('语音播报已开启！');
    notifyState();
    return voiceEnabled;
  }

  window.RichmanSound = {
    isEnabled: () => enabled,
    isVoiceEnabled: () => voiceEnabled,
    getState,
    onStateChange: (cb) => { if (typeof cb === 'function') stateListeners.push(cb); },
    toggle: function () {
      enabled = !enabled;
      try { localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0'); } catch {}
      if (!enabled) stopSpeaking();
      notifyState();
      if (enabled) {
        unlock().then(() => playEventSound('chime'));
      }
      return enabled;
    },
    toggleVoice,
    speak,
    stopSpeaking,
    unlock,
    playCityTheme,
    playDiceRoll,
    playStep,
    playEventSound
  };
})();
