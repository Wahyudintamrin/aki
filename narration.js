/**
 * Narasi Suara (Text-to-Speech) - Web Speech API
 * Dipakai bersama oleh mode 2D (app.js) dan mode 3D (3d.js).
 * Tidak membutuhkan server atau file audio eksternal: menggunakan suara Bahasa Indonesia
 * yang tersedia di browser/OS (dengan fallback ke voice default berbahasa id-ID).
 */
(() => {
  'use strict';

  const synth = ('speechSynthesis' in window) ? window.speechSynthesis : null;
  let enabled = false;
  let rate = 1.0;
  let voices = [];
  let lastText = '';
  let seq = 0; // token untuk mengabaikan callback utterance lama yang dibatalkan
  let speaking = false;
  let keepAliveTimer = null;
  const subtitleCbs = [];
  const changeCbs = [];

  try {
    const savedRate = parseFloat(localStorage.getItem('bateraiNarrRate'));
    if (!isNaN(savedRate) && savedRate >= 0.7 && savedRate <= 1.5) rate = savedRate;
  } catch (_) {}

  function loadVoices() {
    if (!synth) return;
    try { voices = synth.getVoices() || []; } catch (_) { voices = []; }
  }
  if (synth) {
    loadVoices();
    const handleVoicesChanged = () => { loadVoices(); notifyChange(); };
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', handleVoicesChanged);
    } else {
      synth.onvoiceschanged = handleVoicesChanged;
    }
  }

  function pickVoice() {
    if (!voices.length) loadVoices();
    return (
      voices.find((v) => /^id(-|_)?/i.test(v.lang || '')) ||
      voices.find((v) => /indonesia|gadis|ardi|andika/i.test(v.name || '')) ||
      null
    );
  }

  function clean(text) {
    return String(text || '')
      .replace(/<br\s*\/?>/gi, '. ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&bull;/g, ', ')
      .replace(/&amp;/g, ' dan ')
      .replace(/&times;/g, ' kali ')
      .replace(/&rarr;/g, ' ke ')
      .replace(/&#\d+;/g, ' ')
      .replace(/[₀-₉]/g, (m) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(m)))
      .replace(/×/g, ' kali ')
      .replace(/[–—]/g, ', ')
      .replace(/(\d)\.(\d)/g, '$1,$2') // 12.6 -> 12,6 agar dibaca "dua belas koma enam"
      .replace(/\s+/g, ' ')
      .trim();
  }

  function emitSubtitle(text, phase) {
    subtitleCbs.forEach((cb) => {
      try { cb(text, phase); } catch (_) {}
    });
  }

  function currentInfo() {
    const v = pickVoice();
    return {
      enabled,
      rate,
      speaking,
      supported: !!synth,
      idVoice: v ? v.name : null,
      idVoiceAvailable: !!v,
      voicesTotal: voices.length
    };
  }

  function notifyChange() {
    const info = currentInfo();
    changeCbs.forEach((cb) => {
      try { cb(info); } catch (_) {}
    });
  }

  function stopKeepAlive() {
    if (keepAliveTimer) {
      clearInterval(keepAliveTimer);
      keepAliveTimer = null;
    }
  }

  function startKeepAlive() {
    stopKeepAlive();
    // Workaround browser berbasis Chromium yang kadang berhenti pada narasi panjang
    keepAliveTimer = setInterval(() => {
      if (!synth || !speaking) { stopKeepAlive(); return; }
      try {
        if (synth.speaking && !synth.paused) {
          synth.pause();
          synth.resume();
        }
      } catch (_) {}
    }, 12000);
  }

  function stop() {
    seq++;
    speaking = false;
    stopKeepAlive();
    if (synth) {
      try { synth.cancel(); } catch (_) {}
    }
    emitSubtitle('', 'end');
    notifyChange();
  }

  function speak(text, opts = {}) {
    const txt = clean(text);
    if (!synth || !txt) return false;
    const force = !!opts.force;
    if (!enabled && !force) return false;

    stop(); // membatalkan narasi sebelumnya agar tidak dobel
    const mySeq = seq;
    lastText = txt;
    const u = new SpeechSynthesisUtterance(txt);
    u.lang = 'id-ID';
    const v = pickVoice();
    if (v) u.voice = v;
    u.rate = rate;
    u.pitch = 1;
    u.volume = 1;
    // Tampilkan subtitle langsung (tetap berguna walau voice TTS OS tidak tersedia)
    emitSubtitle(txt, 'start');
    u.onstart = () => {
      if (mySeq !== seq) return;
      speaking = true;
      startKeepAlive();
      emitSubtitle(txt, 'start');
      notifyChange();
    };
    const finish = () => {
      if (mySeq !== seq) return;
      speaking = false;
      stopKeepAlive();
      emitSubtitle(txt, 'end');
      notifyChange();
    };
    u.onend = finish;
    u.onerror = finish;
    try {
      synth.speak(u);
      return true;
    } catch (_) {
      speaking = false;
      return false;
    }
  }

  function setEnabled(val) {
    enabled = !!val && !!synth;
    if (!enabled) stop();
    notifyChange();
    return enabled;
  }

  function toggle() {
    if (!synth) return false;
    setEnabled(!enabled);
    return enabled;
  }

  function setRate(r) {
    const num = Number(r);
    if (!isNaN(num)) {
      rate = Math.max(0.7, Math.min(1.5, num));
      try { localStorage.setItem('bateraiNarrRate', String(rate)); } catch (_) {}
    }
    notifyChange();
  }

  function repeat() {
    if (lastText) speak(lastText, { force: true });
  }

  window.addEventListener('pagehide', () => { try { if (synth) synth.cancel(); } catch (_) {} });
  window.addEventListener('beforeunload', () => { try { if (synth) synth.cancel(); } catch (_) {} });

  window.BateraiNarasi = {
    supported: !!synth,
    isEnabled: () => enabled,
    isSpeaking: () => speaking,
    getRate: () => rate,
    getLastText: () => lastText,
    setEnabled,
    toggle,
    setRate,
    speak,
    stop,
    repeat,
    onSubtitle(cb) { if (typeof cb === 'function') subtitleCbs.push(cb); },
    onChange(cb) { if (typeof cb === 'function') { changeCbs.push(cb); cb(currentInfo()); } },
    getVoicesInfo: () => {
      const v = pickVoice();
      return { total: voices.length, idVoice: v ? v.name : null, idVoiceAvailable: !!v };
    }
  };
})();
