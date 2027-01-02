  /* ---------- thêm biểu cảm & hành động ---------- */
  /* [icon, tư thế của mình, tư thế dân đáp lại, icon dân đáp] */
  const MORE = [
    ['💃', 'dance', 'dance', '🎵'],
    ['🙇', 'bow', 'bow', '🙂'],
    ['🎉', 'cheer', 'clap', '👏'],
    ['👏', 'clap', 'cheer', '😄'],
    ['🪑', 'sit', 'sit', '😌'],
    ['😴', 'sleep', 'look', '🤫'],
    ['😂', 'laugh', 'laugh', '😂'],
    ['😢', 'cry', 'chat', '🫂'],
    ['👉', 'point', 'look', '❓'],
    ['❤️', 'love', 'love', '😳'],
    ['✋', 'five', 'five', '✨'],
    ['🎁', 'give', 'love', '🥰'],
  ];
  const nearFolk = (r) =>
    folk
      .filter(
        (n) => n.o.visible && !n.dead && !n.o.hung && !n.o.haul && n.o.position.distanceTo(hero.position) < r,
      )
      .sort((a, b) => a.o.position.distanceTo(hero.position) - b.o.position.distanceTo(hero.position));
  MORE.forEach(([ch, mine, theirs, reply]) => {
    const b = document.createElement('button');
    b.textContent = ch;
    emoBar.appendChild(b);
    b.onclick = () => {
      emoBar.style.display = 'none';
      if (hunting) return;
      let list = isNight || spirit || inside ? [] : nearFolk(mine === 'give' || mine === 'five' ? 4 : 10);
      if (mine === 'give') {
        if (!list.length) {
          say('🎁 Lại gần một dân làng (ban ngày) rồi tặng hoa.');
          return;
        }
        if (typeof bag === 'undefined' || !(bag.hoa > 0)) {
          say('🌸 Bạn chưa có hoa. Đi hái một bó đã.');
          return;
        }
        bag.hoa--;
        bag.xu += 3;
        say('🎁 Tặng hoa! Được cảm ơn 3 xu.');
      }
      if (mine === 'give' || mine === 'five') list = list.slice(0, 1);
      emote(hero, ch, 3);
      pose = mine;
      poseT = mine === 'sit' || mine === 'sleep' ? 8 : 3.5;
      sfx('pop');
      list.forEach((n, i) =>
        setTimeout(
          () => {
            if (isNight || n.dead || !n.o.visible) return;
            const me = n.o.position,
              p = hero.position;
            n.busy = 3.5;
            n.mate = null;
            n.o.act = theirs;
            n.o.rotation.y = Math.atan2(p.x - me.x, p.z - me.z);
            emote(n.o, reply, 2.5);
          },
          350 + i * 250,
        ),
      );
    };
  });
  /* sticker: thêm các hình còn lại và thay chữ emoji trên nút */
  [2, 9, 11, 20, 21, 22, 23, 24, 25, 31].forEach((i) => {
    const b = document.createElement('button');
    b.textContent = 'st' + i;
    emoBar.appendChild(b);
    b.onclick = () => {
      emoBar.style.display = 'none';
      if (hunting) return;
      emote(hero, 'st' + i, 3);
      sfx('pop');
    };
  });
  emoBar.querySelectorAll('button').forEach((b) => {
    const u = STK[b.textContent];
    if (u) b.innerHTML = `<img src="${u}" alt="" style="width:100%;height:100%;display:block">`;
  });
  {
    const c = document.createElement('style');
    c.textContent =
      '#emobar{width:min(360px,94vw)!important;flex-wrap:wrap;justify-content:center;max-height:40vh;overflow-y:auto!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}#emobar,#emobar *,#cgbox,#cgbox *{touch-action:pan-y!important}#emobar button{width:52px!important;height:52px!important;padding:2px}';
    document.head.appendChild(c);
  }
  function emoteFx(t) {
    if (run || jx || jy) {
      if (poseT > 0) {
        poseT = 0;
        pose = '';
        hero.act = '';
      }
    }
    crowd.forEach((o) => {
      if (!o.arms || o.hung || o.spd > 0.3 || Math.abs(o.rotation.z) > 0.5) return;
      const a = o.act,
        L = o.arms[0],
        R = o.arms[1],
        q = o.tilt,
        w = Math.sin(t * 8 + o.phase),
        turn = (y) => {
          o.rotation.y = o.set = y;
        };
      if (a === 'dance') {
        turn(o.yaw + Math.sin(t * 4) * 1.2);
        L.rotation.z = q[0] - 1.6 - w * 0.6;
        R.rotation.z = q[1] + 1.6 - w * 0.6;
        o.scale.y = 1 - Math.abs(w) * 0.1;
        o.legs[0].rotation.x = Math.max(0, w) * -0.7;
        o.legs[1].rotation.x = Math.max(0, -w) * -0.7;
      } else if (a === 'bow') {
        o.rotation.x = 0.75;
        L.rotation.x = R.rotation.x = -0.3;
      } else if (a === 'cheer') {
        L.rotation.z = q[0] - 2.3;
        R.rotation.z = q[1] + 2.3;
        o.scale.y = 1 + Math.abs(w) * 0.1;
      } else if (a === 'clap') {
        L.rotation.x = R.rotation.x = -1.4;
        const c = Math.abs(Math.sin(t * 12)) * 0.5;
        L.rotation.z = q[0] + c;
        R.rotation.z = q[1] - c;
      } else if (a === 'sit' || a === 'sleep') {
        o.scale.y = a === 'sit' ? 0.72 : 0.66;
        o.legs[0].rotation.x = o.legs[1].rotation.x = -1.45;
        L.rotation.x = R.rotation.x = -0.4;
        if (a === 'sleep') o.rotation.x = 0.3 + Math.sin(t * 1.5) * 0.05;
      } else if (a === 'laugh') {
        o.rotation.x = -0.2 + Math.sin(t * 18) * 0.08;
        L.rotation.x = R.rotation.x = -0.9;
      } else if (a === 'cry') {
        o.rotation.x = 0.3 + Math.sin(t * 14) * 0.03;
        L.rotation.x = R.rotation.x = -2.3;
      } else if (a === 'point') {
        R.rotation.x = -1.6;
      } else if (a === 'love') {
        L.rotation.x = R.rotation.x = -1.1;
        L.rotation.z = q[0] + 0.55;
        R.rotation.z = q[1] - 0.55;
        turn(o.yaw + Math.sin(t * 3) * 0.25);
      } else if (a === 'five') {
        R.rotation.x = -2.5 + Math.max(0, Math.sin(t * 9)) * 0.7;
      }
    });
  }
  /* ---------- âm thanh thật ---------- */
  const BUF = {},
    LOOPS = {},
    LAST = {};
  let loading = false,
    walkPh = 0;
  function loadSounds() {
    if (loading || !AC || !window.SND_DATA) return;
    loading = true;
    for (const k in window.SND_DATA) {
      const b = atob(window.SND_DATA[k]),
        a = new Uint8Array(b.length);
      for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
      AC.decodeAudioData(
        a.buffer,
        (x) => (BUF[k] = x),
        () => console.warn('Không đọc được âm thanh', k),
      );
    }
  }
  function snd(k, vol = 0.8, o = {}) {
    if (!BUF[k] || !AC || muted || AC.state !== 'running') return false;
    const t = AC.currentTime + (o.wait || 0);
    if (o.cd && t - (LAST[k] ?? -99) < o.cd) return true;
    LAST[k] = t;
    const s = AC.createBufferSource(),
      g = AC.createGain();
    s.buffer = BUF[k];
    g.gain.value = vol;
    s.connect(g);
    g.connect(sfxBus);
    s.start(t);
    if (o.dur) {
      g.gain.setValueAtTime(vol, t + o.dur - 0.4);
      g.gain.linearRampToValueAtTime(0, t + o.dur);
      s.stop(t + o.dur);
    }
    return true;
  }
  function loopSnd(k, vol, rate) {
    if (!BUF[k]) return;
    let l = LOOPS[k];
    if (!l) {
      if (!vol) return;
      const s = AC.createBufferSource(),
        g = AC.createGain();
      s.buffer = BUF[k];
      s.loop = true;
      g.gain.value = 0;
      s.connect(g);
      g.connect(k.startsWith('nen_') ? musBus : sfxBus);
      s.start();
      l = LOOPS[k] = { s, g };
    }
    l.g.gain.setTargetAtTime(vol, AC.currentTime, 0.15);
    if (rate) l.s.playbackRate.value = rate;
  }
  const SFX_MAP = {
    howl: ['soi_hu', 0.8, { cd: 4 }],
    bite: ['soi_can', 0.9],
    chew: ['soi_nhai', 0.9, { cd: 3, dur: 2.6 }],
    scream: ['la_het', 0.7, { cd: 2 }],
    pop: ['bieu_cam', 0.5, { dur: 0.8 }],
    door: ['cua', 0.6, { dur: 2 }],
    beat: ['tim_dap', 0.8, { cd: 4.8 }],
  };
  function soundFiles(dt) {
    if (!AC) return;
    loadSounds();
    if (AC.state !== 'running') return;
    const p = hero.position,
      rain = ev.name && ev.name.includes('Mưa rào'),
      f = USES.find((u) => u.label === '🔥 Sưởi lửa');
    loopSnd('nen_ngay', (1 - night) * (inside ? 0.12 : 0.35));
    loopSnd('nen_dem', night * (inside ? 0.15 : 0.5));
    loopSnd('mua', rain ? (inside ? 0.2 : 0.55) : 0);
    loopSnd('lua_chay', f && !inside ? Math.max(0, 1 - Math.hypot(p.x - f.x, p.z - f.z) / 16) * 0.8 : 0);
    if (step !== walkPh) {
      walkPh = step;
    }
    loopSnd('buoc_chan', 0);
  }
  /* ưu tiên hành động: gặp mồi thì dừng lại; ngón thứ hai vẫn bấm được nút */
  let halt = 0,
    hadPrey = false,
    pace = 9;
  var casting = 0;
  function actionFirst() {}
  $('dock').addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) e.target.closest('button')?.click();
  });
  const clock = new V.Clock(),
    look = new V.Vector3().copy(hero.position);
  let step = 0;
  (function loop() {
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05),
      t = clock.elapsedTime;
    let x = jx + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0),
      z = jy + (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
    if (window.msStun > performance.now()) {
      x = 0;
      z = 0;
    }
    const d = Math.hypot(x, z),
      p = hero.position;
    /* thể lực: chạy tụt 25/giây, nghỉ hồi 18/giây; cạn thì phải hồi tới 30 mới chạy tiếp */
    sprint = (run || keys.Space) && !tired;
    const moving = d > 0.12 && !busy && !hiding && !eat && !casting && !dying && !spirit;
    stam = Math.max(0, Math.min(100, stam + dt * (sprint && moving ? -25 : 18)));
    if (stam <= 0) tired = true;
    else if (stam >= 30) tired = false;
    {
      const c = tired ? '#8a3a4a' : '#3f7d52',
        v = Math.round(stam);
      rb.style.background = v >= 100 ? '' : `linear-gradient(to top,${c} ${v}%,#1b1633cc ${v}%)`;
      const tx = tired ? 'Mệt' : 'Chạy';
      if (rb.textContent !== tx) rb.textContent = tx;
    }
    if (d > 0.12 && (!busy || spirit) && !hiding && !eat && !casting && !dying) {
      const k = Math.min(d, 1) / d,
        v =
          (pace +=
            ((spirit ? (run || keys.Space ? 17 : 11) : sprint ? 17 : 9) - pace) * Math.min(1, dt * 6)) *
          (spirit ? 1 : ev.spd) *
          (hunting ? 1.15 : 1) *
          dt;
      x *= k;
      z *= k;
      if (spirit) {
        if (edge(p.x + x * v, p.z) < 0.97) p.x += x * v;
        if (edge(p.x, p.z + z * v) < 0.97) p.z += z * v;
      } else glide(p, x * v, z * v);
      hero.rotation.y = Math.atan2(x, z);
      step += dt * (6 + pace * 0.6);
    } else {
      step = 0;
      pace = 9;
    }
    if (spirit) step = 0;
    p.y = spirit ? hill(p.x, p.z) + 5 + Math.sin(t * 2.5) * 0.4 : onBridge(p.x, p.z) ? 0.05 : hill(p.x, p.z);
    legs[0].rotation.x = Math.sin(step) * 0.8;
    legs[1].rotation.x = -legs[0].rotation.x;
    arms[0].rotation.x = -legs[0].rotation.x * 0.8;
    arms[1].rotation.x = legs[0].rotation.x * 0.3;
    look.lerp((!spirit && window.msFocus) || (far && !inside ? new V.Vector3() : p), 1 - Math.exp(-dt * 5));
    const a = Math.max(1, 0.9 / cam.aspect),
      h = inside ? 14 * a : far ? 150 * a : 26,
      back = inside ? 10 * a : far ? 95 * a : 17;
    cam.position.lerp(new V.Vector3(look.x, look.y + h, look.z + back), 1 - Math.exp(-dt * 5));
    cam.lookAt(look.x, look.y + 1, look.z);
    if (window.msShot) {
      cam.position.copy(msShot.p);
      cam.lookAt(msShot.t);
    }
    S.fog.near = far ? 600 : 80;
    S.fog.far = far ? 900 : 180;
    sun.position.set(p.x + 30, 50, p.z + 20);
    sun.target.position.copy(p);
    waterTime.value = t;
    foam.forEach((f) => (f.d.position.y = f.top - ((t * 0.8 + f.o) % 1) * (f.top - f.bot)));
    const near = PLACES.find((q) => Math.hypot(p.x - q[1], p.z - q[2]) < 17);
    $('place').textContent = near ? near[0] : 'Đường làng';
    mini.clearRect(0, 0, 264, 216);
    mini.drawImage(base, 0, 0);
    mini.fillStyle = '#ffd34d';
    PLACES.forEach((q) => {
      const m = mp(q[1], q[2]);
      mini.fillRect(m[0] - 3, m[1] - 3, 6, 6);
    });
    const m = mp(p.x, p.z);
    mini.fillStyle = '#ff4d6d';
    mini.beginPath();
    mini.arc(m[0], m[1], 7, 0, 7);
    mini.fill();
    rooms(t);
    arrows();
    dayNight(dt);
    weather(dt);
    hunt(t, dt);
    eco(t, dt, night, p);
    sound(dt, t, p);
    drift(t);
    cloudShadows(dt);
    shadeCrowd();
    animate(dt, clock.elapsedTime);
    play(clock.elapsedTime, dt);
    emoteFx(clock.elapsedTime);
    window.msPoint && msPoint();
    jobStep();
    wolfStep(dt);
    noiseStep(dt);
    gallopStep(dt);
    useStep(clock.elapsedTime, dt);
    soundFiles(dt);
    actionFirst(dt);
    core.step(dt);
    autoQuality(dt);
    {
      const h = new V.Vector3(p.x, p.y + 1.5, p.z).project(cam),
        b = R.getDrawingBufferSize(new V.Vector2());
      cut.uC.value.set(((h.x + 1) / 2) * b.x, ((h.y + 1) / 2) * b.y);
      cut.uR.value = inside || far ? 0 : b.y * 0.07;
      cut.uZ.value = (h.z + 1) / 2;
    }
    if (window.msMenu) {
      const q = t * 0.06;
      hero.visible = false;
      cut.uR.value = 0;
      cam.position.set(PLAZA[0] + Math.sin(q) * 34, 23, PLAZA[1] + Math.cos(q) * 34);
      cam.lookAt(PLAZA[0], 2, PLAZA[1]);
    }
    if (!(window.msMenu && window.msStill)) {
      R.render(S, cam);
      window.msFX && window.msFX(R);
    }
  })();
  /* ===== âm thanh giao diện & chuyển cảnh ===== */
  {
    const ok = () => {
      startAudio();
      return AC && master && !muted;
    };
    const T = (f, d, v, type, w, end) => tone(f, d, v, type, w, end),
      N = (type, f, q, v, d, w) => grain(type, f, q, v, d, w);
    const seq = (list, gap, d, v, type, w = 0) => list.forEach((f, i) => T(f, d, v, type, w + i * gap));
    const whoosh = (up, d = 0.45, v = 0.22, w = 0) => {
      const t = AC.currentTime + w,
        s = AC.createBufferSource(),
        f = AC.createBiquadFilter(),
        g = AC.createGain();
      s.buffer = noise;
      f.type = 'bandpass';
      f.Q.value = 1.4;
      f.frequency.setValueAtTime(up ? 250 : 2800, t);
      f.frequency.exponentialRampToValueAtTime(up ? 2800 : 250, t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + d * 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(f);
      f.connect(g);
      g.connect(sfxBus);
      s.start(t, 0, d + 0.05);
    };
    const FX = {
      tap: () => {
        T(620 + Math.random() * 80, 0.07, 0.16, 'triangle', 0, 420);
        N('highpass', 3200, 1, 0.06, 0.03);
      },
      go: () => {
        seq([392, 523, 659, 784], 0.07, 0.22, 0.14, 'triangle');
        T(110, 0.3, 0.22, 'sine', 0, 55);
        whoosh(true, 0.5, 0.14);
      },
      gate: () => {
        whoosh(true, 1.6, 0.3);
        T(90, 1.4, 0.12, 'sawtooth', 0, 60);
        N('lowpass', 500, 1, 0.3, 0.3);
        seq([523, 659, 784, 1047, 1319], 0.14, 0.7, 0.09, 'sine', 0.7);
      },
      back: () => {
        T(700, 0.09, 0.13, 'triangle', 0, 500);
        T(460, 0.13, 0.13, 'triangle', 0.08, 300);
      },
      plus: () => T(560, 0.1, 0.17, 'square', 0, 1120),
      minus: () => T(720, 0.11, 0.15, 'square', 0, 300),
      tab: () => {
        N('bandpass', 2600, 2, 0.18, 0.09);
        N('bandpass', 1500, 2, 0.13, 0.1, 0.06);
      },
      pick: () => {
        T(880, 0.12, 0.13, 'sine');
        T(1320, 0.2, 0.11, 'sine', 0.07);
      },
      soon: () => {
        T(180, 0.14, 0.15, 'square');
        T(150, 0.22, 0.15, 'square', 0.13);
      },
      toggle: () => {
        T(440, 0.08, 0.15, 'square');
        T(880, 0.1, 0.13, 'square', 0.07);
      },
      open: () => {
        whoosh(true, 0.28, 0.14);
        T(330, 0.2, 0.09, 'sine', 0.02, 660);
      },
      close: () => {
        whoosh(false, 0.25, 0.13);
        T(600, 0.18, 0.08, 'sine', 0, 280);
      },
      bag: () => {
        for (let i = 0; i < 5; i++) N('bandpass', 900 + Math.random() * 2200, 3, 0.16, 0.05, i * 0.035);
        T(1200, 0.15, 0.07, 'sine', 0.16);
      },
      zoom: () => {
        whoosh(true, 0.3, 0.18);
        T(300, 0.3, 0.1, 'sine', 0, 900);
      },
      run: () => {
        whoosh(true, 0.35, 0.24);
        N('lowpass', 420, 1, 0.25, 0.08, 0.1);
        N('lowpass', 420, 1, 0.25, 0.08, 0.22);
      },
      wolf: () => {
        T(95, 0.5, 0.3, 'sawtooth', 0, 55);
        N('lowpass', 700, 1, 0.4, 0.4);
        T(280, 0.55, 0.1, 'sawtooth', 0.2, 520);
      },
      bite: () => {
        N('bandpass', 1800, 2, 0.4, 0.07);
        N('lowpass', 500, 1, 0.45, 0.16, 0.06);
      },
      magic: () => {
        seq([659, 831, 988, 1319, 1661], 0.06, 0.45, 0.08, 'sine');
        whoosh(true, 0.6, 0.08);
      },
      shield: () => {
        T(220, 0.8, 0.18, 'triangle', 0, 440);
        seq([440, 554, 659], 0.04, 0.9, 0.09, 'sine');
      },
      gun: () => {
        N('lowpass', 1800, 0.7, 0.9, 0.22);
        T(150, 0.3, 0.35, 'sine', 0, 40);
        N('highpass', 2000, 1, 0.12, 0.5, 0.08);
      },
      trap: () => {
        N('highpass', 2500, 4, 0.35, 0.05);
        T(1500, 0.25, 0.14, 'square', 0.06, 1100);
      },
      crown: () => {
        seq([523, 523, 784], 0.13, 0.22, 0.12, 'square');
        T(1047, 0.6, 0.1, 'triangle', 0.4);
      },
      vote: () => {
        T(160, 0.18, 0.35, 'triangle', 0, 70);
        N('bandpass', 800, 2, 0.35, 0.08);
        T(150, 0.18, 0.28, 'triangle', 0.17, 70);
      },
      card: () => {
        N('highpass', 2000, 1, 0.22, 0.1);
        N('bandpass', 1200, 1, 0.18, 0.14, 0.05);
        T(990, 0.3, 0.08, 'sine', 0.1);
      },
      wave: () => seq([660, 880, 660], 0.09, 0.12, 0.13, 'sine'),
      laugh: () =>
        [0, 1, 2, 3, 4].forEach((i) => T(620 - i * 40, 0.09, 0.13, 'square', i * 0.11, 760 - i * 40)),
      cry: () => {
        T(700, 0.45, 0.13, 'sine', 0, 420);
        T(620, 0.6, 0.13, 'sine', 0.45, 330);
      },
      love: () => seq([523, 659, 784, 1047], 0.11, 0.5, 0.11, 'sine'),
      clap: () => {
        for (let i = 0; i < 5; i++) N('bandpass', 1500, 1, 0.45, 0.05, i * 0.13);
      },
      cheer: () => {
        seq([523, 659, 784, 1047], 0.08, 0.25, 0.12, 'square');
        whoosh(true, 0.6, 0.16);
      },
      sleep: () => {
        T(200, 0.6, 0.12, 'sine', 0, 120);
        T(420, 0.7, 0.07, 'sine', 0.65, 300);
      },
      angry: () => {
        T(130, 0.35, 0.2, 'sawtooth', 0, 90);
        T(137, 0.35, 0.2, 'sawtooth', 0, 95);
      },
      boing: () => {
        T(220, 0.16, 0.18, 'triangle', 0, 660);
        T(660, 0.2, 0.12, 'triangle', 0.15, 330);
      },
      ready: () => seq([784, 988, 1175, 1568], 0.08, 0.35, 0.12, 'triangle'),
      step: (p) => T(280 + p * 7, 0.06, 0.08, 'triangle'),
      dawn: () => {
        [
          [700, 900, 0.16, 0],
          [900, 1150, 0.14, 0.2],
          [1250, 1250, 0.3, 0.38],
          [1150, 650, 0.55, 0.72],
        ].forEach(([a, b, d, w]) => T(a, d, 0.09, 'sawtooth', w, b));
        seq([1568, 2093], 0.1, 0.2, 0.05, 'sine', 1.4);
      },
      dusk: () => {
        whoosh(false, 1.8, 0.2);
        T(196, 2.2, 0.12, 'triangle');
        T(233, 2.2, 0.09, 'triangle', 0.3);
        T(73, 2, 0.2, 'sine', 0, 55);
      },
    };
    const fx = (k, a) => {
      if (ok()) FX[k](a);
    };
    /* điện thoại chỉ cho phát tiếng sau khi nhấc tay */
    ['pointerup', 'touchend', 'click'].forEach((e) =>
      addEventListener(
        e,
        () => {
          if (AC && AC.state === 'suspended' && !document.hidden) AC.resume();
        },
        true,
      ),
    );
    const BY_EMOJI = {
      '👋': 'wave',
      '💬': 'wave',
      '😂': 'laugh',
      '🤣': 'laugh',
      '😭': 'cry',
      '😢': 'cry',
      '❤️': 'love',
      '🥰': 'love',
      '😍': 'love',
      '👏': 'clap',
      '🎉': 'cheer',
      '🥳': 'cheer',
      '💃': 'cheer',
      '😴': 'sleep',
      '💤': 'sleep',
      '😡': 'angry',
      '👊': 'angry',
    };
    function kind(b) {
      const d = b.dataset,
        t = b.textContent.trim(),
        m = d.m2,
        id = b.id;
      if (id === 'go') return 'gate';
      if (id === 'snd' || d.g === 'snd' || m === 'snd') return 'toggle';
      if (id === 'run') return 'run';
      if (id === 'zoom' || d.g === 'zoom') return 'zoom';
      if (id === 'wolf') return 'wolf';
      if (id === 'bite') return 'bite';
      if (id === 'bagb') return 'bag';
      if (id === 'emo' || id === 'gear' || id === 'help' || id === 'labb') return 'open';
      if (id === 'skill')
        return /Soi/.test(t)
          ? 'magic'
          : /Bảo|Che|🛡/.test(t)
            ? 'shield'
            : /Bắn|🔫/.test(t)
              ? 'gun'
              : /bẫy|🪤/i.test(t)
                ? 'trap'
                : /👑/.test(t)
                  ? 'crown'
                  : 'magic';
      if (b.closest('#emobar')) return BY_EMOJI[t] || 'boing';
      if (
        b.classList.contains('back') ||
        id === 'tx' ||
        m === 'x' ||
        d.c === 'home' ||
        b.hasAttribute('data-x') ||
        /^(Đóng|↩|Thôi)/.test(t)
      )
        return 'back';
      if (m === 'join' || m === 'soon') return 'soon';
      if (m === 'play' || m === 'free' || d.c === 'play' || d.c === 'again') return 'go';
      if (t === '+') return 'plus';
      if (t === '−' || t === '-') return 'minus';
      if (m === 'tab') return 'tab';
      if (d.v !== undefined && b.closest('.cg')) return 'vote';
      if (d.pick !== undefined || d.k !== undefined || d.i !== undefined || d.s !== undefined) return 'card';
      const r = (d.r || '').split(':')[0];
      if (r) {
        if (/see|shard/.test(r)) return 'magic';
        if (/guard|save/.test(r)) return 'shield';
        if (/shoot|shot/.test(r)) return 'gun';
        if (/trap/.test(r)) return 'trap';
        if (/crown/.test(r)) return 'crown';
        return 'pick';
      }
      if (d.n !== undefined || d.m !== undefined || b.hasAttribute('data-r')) return 'pick';
      return 'tap';
    }
    addEventListener(
      'click',
      (e) => {
        const t = e.target;
        if (!t.closest) return;
        const b = t.closest('button');
        if (b) return void (b.disabled || fx(kind(b)));
        if (t.closest('.tc')) fx('card');
      },
      true,
    );
    addEventListener(
      'input',
      (e) => {
        if (e.target.type === 'range') fx('step', +e.target.value / 4);
      },
      true,
    );
    /* màn loading: tiếng dâng dần theo phần trăm, xong thì kêu ting */
    let loadEl = null,
      last = -1;
    new MutationObserver(() => {
      const l = document.getElementById('load');
      if (l && l !== loadEl) {
        loadEl = l;
        last = -1;
        fx('open');
      }
      if (!l) {
        if (loadEl) {
          loadEl = null;
          fx('close');
        }
        return;
      }
      const n = parseInt(l.querySelector('b')?.textContent);
      if (n >= 0 && n !== last) {
        last = n;
        if (n >= 100) fx('ready');
        else if (n % 8 === 0) {
          fx('step', n);
          if (ok()) N('lowpass', 700, 1, 0.12, 0.05);
        }
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    /* chuyển cảnh: bảng hiện/ẩn, màn menu đổi, ngày đêm */
    const shown = (el) => !!el && el.isConnected && !el.hidden && el.style.display !== 'none';
    const was = new Map();
    let scr = '',
      night = null,
      soundAt = 0;
    addEventListener('click', () => (soundAt = performance.now()), true);
    setInterval(() => {
      const quiet = performance.now() - soundAt < 250;
      [['#task'], ['#ig'], ['#cgrole'], ['#cgbox'], ['.cg'], ['#mm .box']].forEach(([q]) => {
        const on = shown(document.querySelector(q));
        if (was.has(q) && was.get(q) !== on && !quiet) fx(on ? 'open' : 'close');
        was.set(q, on);
      });
      const h =
        document.querySelector('#mm h2')?.textContent || (document.querySelector('#mm .logo') ? 'home' : '');
      if (h !== scr) {
        if (scr && h) fx('tab');
        scr = h;
      }
      const p = document.getElementById('phase')?.textContent || '',
        n = p.includes('Đêm') || p.includes('đêm') ? 1 : p.includes('gày') ? 0 : null;
      if (n !== null && n !== night) {
        if (night !== null && !window.msMenu) fx(n ? 'dusk' : 'dawn');
        night = n;
      }
    }, 120);
  }
  window.msGame = { V, S, hero, PLAZA, hill };
  window.msInside = () => !!inside || !!hiding;
  window.msLeave = () => {
    closeTask();
    if (hiding) unhide();
    if (inside) warp(inside, false);
  };
})();
