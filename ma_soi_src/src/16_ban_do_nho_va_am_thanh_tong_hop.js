  /* ---------- places & minimap ---------- */
  const PLACES = [
    ['Tháp Canh', 260, 260],
    ['Cây Ký Ức', 780, 240],
    ['Đền Dưới Rễ', 1215, 220],
    ['Khu Nhà Dân', 310, 450],
    ['Quảng Trường Chuông', 780, 520],
    ['Hồ Linh Hồn', 1180, 450],
    ['Rừng Sâu', 300, 730],
    ['Nhà Kho', 1140, 640],
  ].map((p) => [p[0], ...P(p[1], p[2])]);
  const mini = $('mini').getContext('2d'),
    base = document.createElement('canvas');
  base.width = 264;
  base.height = 216;
  {
    const b = base.getContext('2d');
    for (let i = 0; i < 132; i++)
      for (let j = 0; j < 108; j++) {
        const x = (i - 66) * 1.5,
          z = (j - 54) * 1.55;
        if (edge(x, z) > 1) continue;
        b.fillStyle = pathD(x, z) < 2 ? '#d8b48c' : waterD(x, z) < 0 ? '#4fa8e8' : '#487552';
        b.fillRect(i * 2, j * 2, 2, 2);
      }
  }
  const mp = (x, z) => [132 + (x / 1.5) * 2, 108 + (z / 1.55) * 2];

  /* ---------- sound (synthesised, no files) ---------- */
  let AC = null,
    master,
    noise,
    waterGain,
    windGain,
    muted = false,
    musBus,
    sfxBus,
    lastStep = 0,
    lastPlace = '',
    chirp = 1,
    pad = 2,
    owl = 8;
  window.msBus = {
    get v() {
      return muted ? null : master;
    },
    get m() {
      return musBus;
    },
    get s() {
      return sfxBus;
    },
  };
  function loopNoise(type, freq, vol) {
    const s = AC.createBufferSource(),
      f = AC.createBiquadFilter(),
      g = AC.createGain();
    s.buffer = noise;
    s.loop = true;
    f.type = type;
    f.frequency.value = freq;
    g.gain.value = vol;
    s.connect(f);
    f.connect(g);
    g.connect(sfxBus);
    s.start();
    return g;
  }
  function tone(freq, dur, vol, type, delay, end) {
    const t = AC.currentTime + (delay || 0),
      o = AC.createOscillator(),
      g = AC.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (end) o.frequency.exponentialRampToValueAtTime(end, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.04, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(sfxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function burst(freq, vol, dur) {
    const t = AC.currentTime,
      s = AC.createBufferSource(),
      f = AC.createBiquadFilter(),
      g = AC.createGain();
    s.buffer = noise;
    f.type = 'bandpass';
    f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    g.connect(sfxBus);
    s.start(t, Math.random());
    s.stop(t + dur);
  }
  const bell = () =>
    [
      [220, 0.22],
      [440, 0.12],
      [587, 0.07],
      [880, 0.04],
    ].forEach((n) => tone(n[0], 3.5, n[1]));
  function startAudio() {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    if (AC) {
      if (AC.state === 'suspended') AC.resume();
      return;
    }
    AC = new C();
    master = AC.createGain();
    master.gain.value = muted ? 0 : msA.v / 100;
    master.connect(AC.destination);
    musBus = AC.createGain();
    musBus.gain.value = msA.m / 100;
    musBus.connect(master);
    sfxBus = AC.createGain();
    sfxBus.gain.value = msA.s / 100;
    sfxBus.connect(master);
    noise = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    windGain = loopNoise('lowpass', 320, 0.08);
    waterGain = loopNoise('bandpass', 900, 0);
  }
  addEventListener('pointerdown', startAudio);
  addEventListener('keydown', startAudio);
  $('snd').onclick = () => {
    muted = !muted;
    startAudio();
    if (master) master.gain.value = muted ? 0 : msA.v / 100;
    $('snd').textContent = muted ? 'Bật tiếng' : 'Tắt tiếng';
  };
  document.addEventListener('visibilitychange', () => {
    if (AC) document.hidden ? AC.suspend() : AC.resume();
  });
  /* ---------- bước chân: mỗi mặt đất một tiếng, gót rồi mũi ---------- */
  function grain(type, freq, q, vol, dur, delay) {
    const t = AC.currentTime + (delay || 0),
      src = AC.createBufferSource(),
      f = AC.createBiquadFilter(),
      g = AC.createGain();
    src.buffer = noise;
    f.type = type;
    f.frequency.value = freq * (0.85 + Math.random() * 0.3);
    f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(sfxBus);
    src.start(t, Math.random() * 0.5, dur + 0.05);
  }
  const surface = (x, z) =>
    inside || onBridge(x, z)
      ? 'wood'
      : waterD(x, z) < 2
        ? 'wet'
        : pathD(x, z) < 2.2
          ? 'dirt'
          : Math.hypot(x - PLAZA[0], z - PLAZA[1]) < 13.6
            ? 'stone'
            : 'grass';
  function footstep(kind, power, left, wolf) {
    const v = power * (0.85 + Math.random() * 0.3) * (left ? 1 : 0.88);
    if (kind === 'wood') {
      tone(left ? 135 : 120, 0.1, 0.13 * v, 'triangle', 0, 70);
      grain('bandpass', 650, 3, 0.12 * v, 0.07);
      grain('bandpass', 1800, 4, 0.04 * v, 0.04, 0.055);
    } else if (kind === 'stone') {
      grain('highpass', 2400, 1, 0.07 * v, 0.035);
      grain('bandpass', 900, 2, 0.12 * v, 0.07);
      grain('bandpass', 1500, 3, 0.05 * v, 0.05, 0.06);
    } else if (kind === 'dirt') {
      grain('lowpass', 520, 1, 0.22 * v, 0.11);
      grain('bandpass', 1600, 1, 0.06 * v, 0.09, 0.02);
      grain('bandpass', 2600, 2, 0.03 * v, 0.04, 0.07);
    } else if (kind === 'wet') {
      grain('bandpass', 1100, 2, 0.13 * v, 0.14);
      tone(320, 0.09, 0.04 * v, 'sine', 0.02, 620);
      grain('highpass', 3500, 1, 0.05 * v, 0.1, 0.05);
    } else {
      grain('lowpass', 380, 1, 0.14 * v, 0.09);
      for (let i = 0; i < 3; i++)
        grain('highpass', 3000 + i * 900, 0.7, 0.035 * v, 0.05, i * 0.022 + Math.random() * 0.012);
    }
    if (wolf) tone(75, 0.14, 0.18 * v, 'sine', 0, 40);
  }
  /* nghe được bước chân người khác ở gần: càng xa càng nhỏ */
  function otherSteps(p) {
    const hear = (o, key, wolf) => {
      if (!o.visible) return;
      const q = o.position,
        d = Math.hypot(q.x - p.x, q.z - p.z),
        last = o.userData.foot || (o.userData.foot = [q.x, q.z]);
      if (Math.hypot(q.x - last[0], q.z - last[1]) < (wolf ? 2.8 : 2.2)) return;
      o.userData.foot = [q.x, q.z];
      o.userData.side ^= 1;
      if (d < 18 && !inside)
        footstep(surface(q.x, q.z), (1 - d / 18) * (wolf ? 1 : 0.55), o.userData.side, wolf);
    };
    folk.forEach((n) => {
      if (!n.dead) hear(n.o, 'n', !!n.o.userData.w);
    });
    hear(hunter, 'h', true);
  }
  function sound(dt, t, p) {
    if (!AC || AC.state !== 'running' || muted) return;
    const falls = Math.min(
      ...[P(490, 290), P(1305, 300), P(900, 975)].map((f) => Math.hypot(p.x - f[0], p.z - f[1])),
    );
    const near = Math.max(0, 1 - waterD(p.x, p.z) / 14),
      big = Math.max(0, 1 - falls / 30);
    waterGain.gain.setTargetAtTime(Math.min(0.3, near * 0.07 + big * 0.25), AC.currentTime, 0.2);
    windGain.gain.setTargetAtTime(0.06 + Math.sin(t * 0.3) * 0.03, AC.currentTime, 0.5);
    const n = Math.floor(step / Math.PI);
    if (step && n !== lastStep && !spirit && !hiding)
      footstep(surface(p.x, p.z), sprint ? 1.35 : 1, n & 1, hunting);
    otherSteps(p);
    lastStep = n;
    const q = PLACES.find((o) => Math.hypot(p.x - o[1], p.z - o[2]) < 17),
      name = q ? q[0] : '';
    if (name && name !== lastPlace) {
      if (name === 'Quảng Trường Chuông') bell();
      else [523, 659, 784].forEach((f, i) => tone(f, 0.8, 0.06, 'sine', i * 0.12));
    }
    lastPlace = name;
    if (!BUF.nen_ngay && (chirp -= dt) < 0) {
      chirp = 0.7 + Math.random() * 1.8;
      if (night > 0.5)
        for (let i = 0; i < 3; i++) tone(4200 + Math.random() * 200, 0.05, 0.018, 'sine', i * 0.08);
      else {
        const f = 2200 + Math.random() * 900;
        tone(f, 0.12, 0.025, 'sine', 0, f * 1.35);
        tone(f * 1.2, 0.1, 0.02, 'sine', 0.16, f);
      }
    }
    if (!BUF.nen_ngay && (pad -= dt) < 0) {
      pad = 4 + Math.random() * 3;
      const f = [220, 261.6, 293.7, 329.6, 392][(Math.random() * 5) | 0];
      tone(f, 4, 0.035, 'triangle');
      tone(f * 1.5, 4, 0.02, 'sine', 0.4);
    }
    if (!BUF.nen_ngay && (owl -= dt) < 0 && night > 0.5) {
      owl = 14 + Math.random() * 16;
      tone(420, 0.35, 0.07, 'sine', 0, 370);
      tone(400, 0.7, 0.08, 'sine', 0.55, 330);
    }
  }
