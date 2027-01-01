/* Ma Soi Nhap Vai — realtime animation event bridge.
 * Movement remains on the existing player-state channel. This bridge synchronizes
 * discrete actions (attack, skill, vote, emote, phase, etc.) with Firebase timestamps.
 */
(() => {
  'use strict';
  const VERSION = '1.0.0';
  const EVENT_ROOT = 'animEvents';
  const MAX_AGE_MS = 30000;
  const seen = new Set();
  let net = null, roomRef = null, roomCode = null, localUid = null;
  let serverOffset = 0, ready = false, lastActionAt = 0;
  const status = { connected: false, version: VERSION, received: 0, sent: 0 };

  const labels = {
    attack: '⚔️ Hành động tấn công',
    bite: '🐺 Sói tấn công',
    kill: '💀 Hạ gục',
    skill: '✨ Sử dụng kỹ năng',
    protect: '🛡️ Bảo vệ',
    vote: '🗳️ Bỏ phiếu',
    emote: '💬 Biểu cảm',
    phase: '🌗 Chuyển giai đoạn',
    ready: '✅ Sẵn sàng',
    start: '🎮 Bắt đầu trận',
    generic: '✨ Hành động'
  };

  function serverNow() { return Date.now() + serverOffset; }
  function cleanText(s) { return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 48); }
  function classify(el) {
    const id = (el.id || '').toLowerCase();
    const t = cleanText(el.getAttribute('aria-label') || el.textContent).toLowerCase();
    if (/bite|wolf|soi|cắn/.test(id + ' ' + t)) return 'bite';
    if (/kill|attack|giết|tấn công|bắn/.test(id + ' ' + t)) return 'attack';
    if (/protect|shield|bảo vệ|che chở/.test(id + ' ' + t)) return 'protect';
    if (/vote|bỏ phiếu|biểu quyết/.test(id + ' ' + t)) return 'vote';
    if (/skill|kỹ năng|dùng|sử dụng/.test(id + ' ' + t)) return 'skill';
    if (/ready|sẵn sàng/.test(id + ' ' + t)) return 'ready';
    if (/start|bắt đầu/.test(id + ' ' + t)) return 'start';
    if (/emoji|emote|biểu cảm/.test(id + ' ' + t)) return 'emote';
    return null;
  }

  function showBanner(text) {
    let el = document.getElementById('ms-animation-sync-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ms-animation-sync-toast';
      el.style.cssText = 'position:fixed;z-index:99990;left:50%;top:calc(env(safe-area-inset-top,0px) + 58px);transform:translate(-50%,-8px);max-width:88vw;padding:9px 14px;border:1px solid #d9b56a;border-radius:14px;background:#171323eF;color:#fff1cb;font:700 13px system-ui;text-align:center;opacity:0;pointer-events:none;transition:opacity .16s,transform .16s';
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.style.opacity = '1'; el.style.transform = 'translate(-50%,0)';
    clearTimeout(el._hide);
    el._hide = setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translate(-50%,-8px)'; }, 1250);
  }

  function pulsePlayer(uid, kind) {
    const seats = window.msSeats, folk = window.msFolk;
    if (!Array.isArray(seats) || !Array.isArray(folk)) return;
    const index = seats.indexOf(uid);
    if (index < 0 || !folk[index] || !folk[index].o) return;
    const obj = folk[index].o;
    if (obj.userData && obj.userData.msAnimBusy) return;
    obj.userData = obj.userData || {};
    obj.userData.msAnimBusy = true;
    const original = obj.scale.clone();
    const start = performance.now();
    const duration = kind === 'attack' || kind === 'bite' ? 520 : 420;
    const frame = now => {
      const p = Math.min(1, (now - start) / duration);
      const wave = Math.sin(Math.PI * p);
      const amp = kind === 'attack' || kind === 'bite' ? .22 : .10;
      const factor = 1 + amp * wave;
      obj.scale.set(original.x * factor, original.y * (1 + amp * wave * .55), original.z * factor);
      if (p < 1) requestAnimationFrame(frame);
      else { obj.scale.copy(original); obj.userData.msAnimBusy = false; }
    };
    requestAnimationFrame(frame);
  }

  function receive(snap) {
    const e = snap.val();
    if (!e || !e.id || seen.has(e.id)) return;
    seen.add(e.id);
    if (seen.size > 500) seen.clear();
    const age = serverNow() - Number(e.at || serverNow());
    if (age > MAX_AGE_MS || age < -5000) return;
    status.received++;
    const kind = labels[e.kind] ? e.kind : 'generic';
    if (e.uid !== localUid) {
      pulsePlayer(e.uid, kind);
      const who = cleanText(e.name || 'Người chơi');
      showBanner(who + ': ' + (labels[kind] || labels.generic));
    }
    window.dispatchEvent(new CustomEvent('ms:animation-event', { detail: e }));
  }

  function attach(code) {
    if (roomCode === (code || null) && roomRef) return;
    if (!window.firebase || !firebase.database || !firebase.auth) return;
    if (roomRef) { roomRef.off('child_added', receive); roomRef = null; }
    roomCode = code || null;
    localUid = firebase.auth().currentUser && firebase.auth().currentUser.uid;
    if (!roomCode || !localUid) { status.connected = false; return; }
    roomRef = firebase.database().ref('rooms/' + roomCode + '/' + EVENT_ROOT);
    roomRef.limitToLast(80).on('child_added', receive, err => {
      status.connected = false;
      console.warn('[MS animation sync] listener:', err.message);
    });
    status.connected = true;
    firebase.database().ref('.info/serverTimeOffset').on('value', s => {
      serverOffset = Number(s.val()) || 0;
    });
    ready = true;
  }

  function emit(kind, detail) {
    if (!roomRef || !localUid || !ready) return;
    const now = Date.now();
    if (now - lastActionAt < 100) return;
    lastActionAt = now;
    const event = {
      id: localUid + '-' + now + '-' + Math.random().toString(36).slice(2, 8),
      uid: localUid,
      name: cleanText(net && net.name || 'Người chơi'),
      kind: labels[kind] ? kind : 'generic',
      action: cleanText(detail),
      at: firebase.database.ServerValue.TIMESTAMP,
      v: VERSION
    };
    roomRef.push(event).then(() => { status.sent++; }).catch(err => {
      console.warn('[MS animation sync] send failed:', err.message);
      status.connected = false;
    });
  }

  function boot() {
    net = window.msNet;
    if (!net || !window.firebase || !firebase.database || !firebase.auth) return false;
    let callback = typeof net.onchange === 'function' ? net.onchange : null;
    Object.defineProperty(net, 'onchange', {
      configurable: true,
      enumerable: true,
      get() { return callback; },
      set(fn) {
        callback = typeof fn === 'function' ? fn : null;
        const original = callback;
        callback = function (s) {
          if (typeof original === 'function') original.call(this, s);
          if (s && s.code) attach(s.code);
          else if (!s) attach(null);
        };
      }
    });
    if (callback) {
      const original = callback;
      callback = function (s) {
        if (typeof original === 'function') original.call(this, s);
        if (s && s.code) attach(s.code);
        else if (!s) attach(null);
      };
    }
    if (net.all && Object.keys(net.all).length) {
      const first = Object.values(net.all)[0];
      if (first) attach(roomCode);
    }
    document.addEventListener('click', ev => {
      const el = ev.target && ev.target.closest && ev.target.closest('button,[role=button]');
      if (!el || el.disabled || el.closest('#ms-animation-sync-toast')) return;
      const kind = classify(el);
      if (kind) emit(kind, cleanText(el.textContent));
    }, true);
    window.msAnimationSync = {
      version: VERSION, status,
      emit,
      play: (kind, detail) => emit(kind, detail),
      getStatus: () => ({ ...status, room: roomCode })
    };
    console.info('[MS animation sync] bridge ready', VERSION);
    return true;
  }

  let attempts = 0;
  const timer = setInterval(() => {
    attempts++;
    if (boot() || attempts > 100) clearInterval(timer);
  }, 100);
})();
