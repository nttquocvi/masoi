  /* ---------- black mist around the map ---------- */
  S.background.set(0x07040d);
  S.fog.color.set(0x1d1432);
  const mist = [];
  {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const c = cv.getContext('2d'),
      g = c.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(9,5,16,1)');
    g.addColorStop(0.55, 'rgba(10,6,19,.85)');
    g.addColorStop(1, 'rgba(16,9,30,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
    const tex = new V.CanvasTexture(cv),
      mat = new V.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false });
    [
      [1.0, 22, 2, 90],
      [1.09, 32, 5, 80],
      [1.22, 46, 6, 60],
    ].forEach((r, j) => {
      for (let i = 0; i < r[3]; i++) {
        const a = ((i + j * 0.5) / r[3]) * 6.283,
          m = new V.Sprite(mat);
        m.scale.set(r[1], r[1] * 0.75, 1);
        const x = Math.cos(a) * 94 * r[0],
          z = Math.sin(a) * 80 * r[0];
        m.position.set(x, r[2], z);
        S.add(m);
        mist.push({ m, x, z, y: r[2], o: i * 1.7 + j });
      }
    });
    const ring = new V.Mesh(
      new V.RingGeometry(1.08, 5, 96),
      new V.MeshBasicMaterial({ color: 0x07040d, fog: false }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.scale.set(94, 80, 1);
    ring.position.y = -1;
    S.add(ring);
  }
  function drift(t) {
    mist.forEach((q) =>
      q.m.position.set(
        q.x + Math.sin(t * 0.25 + q.o) * 2.5,
        q.y + Math.sin(t * 0.4 + q.o) * 0.8,
        q.z + Math.cos(t * 0.2 + q.o) * 2.5,
      ),
    );
  }
  /* ---------- interiors & tasks ---------- */
  let inside = null,
    busy = false,
    timer = 0,
    won = 0;
  DOORS.forEach((d, i) => {
    const x = 600 + i * 40,
      z = 0;
    d.rx = x;
    d.rz = z;
    model([box(d.floor, 14, 0.4, 12, 0, -0.22, 0.5)], x, z);
    model(
      [
        box(d.wall, 14, 5, 0.5, 0, 2.5, -5.6),
        box(d.wall, 0.5, 2.4, 12, -7, 1.2, 0.5),
        box(d.wall, 0.5, 2.4, 12, 7, 1.2, 0.5),
        box(0x5a3a35, 14.2, 0.4, 0.7, 0, 5.1, -5.6),
      ],
      x,
      z,
    );
    lights(
      [
        box(0xffd98a, 1.8, 1.8, 0.1, -3.5, 3, -5.3),
        box(0xffd98a, 1.8, 1.8, 0.1, 3.5, 3, -5.3),
        box(0x7a4fd0, 3, 0.06, 1.4, 0, 0.02, 5.3),
      ],
      x,
      z,
    );
    const f = {
      fire: [
        box(0x8579a6, 3.4, 2.6, 1.2, 0, 1.3, -4.6),
        box(0x241a30, 2, 1.4, 0.3, 0, 0.8, -3.95),
        box(0xc8445c, 2.6, 0.6, 4, -5, 0.4, -1),
        box(0xf6eaff, 2.4, 0.3, 1, -5, 0.85, -2.4),
        box(0x8a5c42, 2.6, 1, 1.6, 3.5, 0.5, 0),
      ],
      crate: [
        box(0xb98560, 2, 2, 2, -5, 1, -3.8),
        box(0xa9714c, 1.6, 1.6, 1.6, -3, 0.8, -4.2),
        box(0xb98560, 1.8, 1.8, 1.8, 5, 0.9, -3.8),
        cyl(0x8a5c42, 0.8, 0.8, 1.8, 5, 0.9, -0.5),
        cyl(0x8a5c42, 0.8, 0.8, 1.8, 5, 0.9, 1.6),
        box(0xa9714c, 2.2, 1.2, 1.6, 0, 0.6, -4),
      ],
      beacon: [
        cyl(0x4a3440, 1.3, 1.6, 1.2, 0, 0.6, -3.6),
        cyl(0x8a5c42, 0.9, 0.9, 1.6, -5, 0.8, -3.8),
        box(0x6b4636, 0.4, 5, 0.4, 5, 2.5, -4),
        box(0x6b4636, 1.6, 0.2, 0.2, 5, 1.5, -3.8),
        box(0x6b4636, 1.6, 0.2, 0.2, 5, 3, -3.8),
      ],
      rune: [
        box(0x8f83ad, 4, 1.4, 2, 0, 0.7, -3.8),
        box(0xa99cc0, 1.2, 4, 1.2, -5, 2, -3),
        box(0xa99cc0, 1.2, 4, 1.2, 5, 2, -3),
        box(0xa99cc0, 1.2, 4, 1.2, -5, 2, 2),
        box(0xa99cc0, 1.2, 4, 1.2, 5, 2, 2),
      ],
    }[d.task];
    model(f, x, z);
    const glowP = {
      fire: cone(0xff8a3d, 0.6, 1.1, 0, 0.8, -3.6),
      crate: ball(0xffd34d, 0.4, 0, 1.7, -4),
      beacon: cone(0xffc861, 0.9, 1.6, 0, 2, -3.6),
      rune: ball(0xc58bff, 0.7, 0, 2.1, -3.8),
    }[d.task];
    lights([glowP], x, z);
    solid(x, z - 4, 1.9);
    solid(x - 5, z - 3.4, 1.5);
    solid(x + 5, z - 3.4, 1.5);
    d.mark = new V.Mesh(new V.ConeGeometry(0.7, 1.2, 4), new V.MeshBasicMaterial({ color: 0xffd34d }));
    d.mark.rotation.x = Math.PI;
    S.add(d.mark);
    d.star = d.mark.clone();
    d.star.position.set(x, 4.4, z - 3.6);
    S.add(d.star);
  });
  function warp(d, enter) {
    const p = hero.position;
    inside = enter ? d : null;
    p.set(enter ? d.rx : d.x, 0, enter ? d.rz + 4 : d.z);
    look.copy(p);
    cam.position.set(p.x, enter ? 28 : 36, p.z + 22);
    $('mini').style.visibility = enter ? 'hidden' : '';
    $('zoom').hidden = enter;
  }
  function closeTask() {
    clearInterval(timer);
    busy = false;
    timer = 0;
    $('task').hidden = true;
    $('tg').innerHTML = '';
  }
  $('tx').onclick = closeTask;
  function finish(d) {
    d.done = true;
    won++;
    closeTask();
    d.star.visible = false;
    d.mark.visible = false;
    $('quest').textContent = won === 4 ? '🏆 Xong cả 4 nhiệm vụ' : '📜 Nhiệm vụ ' + won + '/4';
    if (AC && !muted) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 0.09, 'sine', i * 0.1));
  }
  const btn = (text, fn) => {
    const b = document.createElement('button');
    b.className = 'tb';
    b.textContent = text;
    b.onclick = () => fn(b);
    $('tg').appendChild(b);
    return b;
  };
  function openTask(d) {
    if (hunting || dying) return;
    closeTask();
    busy = true;
    $('task').hidden = false;
    $('tt').textContent = d.label;
    const hint = (s) => ($('th').textContent = s);
    if (d.task === 'fire') {
      let v = 20;
      hint('Chạm liên tục để thổi lửa đầy 100%.');
      const b = btn('🔥 20%', () => {
        v += 9;
        if (v >= 100) finish(d);
      });
      b.style.gridColumn = '1/4';
      timer = setInterval(() => {
        v = Math.max(0, v - 3);
        b.textContent = '🔥 ' + Math.round(v) + '%';
      }, 150);
    }
    if (d.task === 'crate') {
      let n = 1;
      hint('Chạm các thùng theo thứ tự từ 1 đến 9.');
      [1, 2, 3, 4, 5, 6, 7, 8, 9]
        .sort(() => Math.random() - 0.5)
        .forEach((i) =>
          btn(i, (b) => {
            if (i === n) {
              b.style.opacity = 0.25;
              if (++n > 9) finish(d);
            } else {
              n = 1;
              [...$('tg').children].forEach((c) => (c.style.opacity = 1));
              hint('Sai thứ tự, đếm lại từ 1.');
            }
          }),
        );
    }
    if (d.task === 'beacon') {
      const icons = ['🔴', '🟢', '🔵'],
        seq = [0, 0, 0, 0].map(() => (Math.random() * 3) | 0);
      let k = 0,
        show = 0;
      const bs = icons.map((c, i) =>
        btn(c, () => {
          if (show < 9) return;
          if (i === seq[k]) {
            if (++k === 4) finish(d);
          } else replay('Sai rồi, xem lại nhé.');
        }),
      );
      const replay = (msg) => {
        clearInterval(timer);
        k = 0;
        show = 0;
        let tick = 0;
        hint(msg);
        timer = setInterval(() => {
          bs.forEach((b) => (b.style.background = ''));
          if (tick % 2 && show < 4) bs[seq[show++]].style.background = '#ffd34d';
          else if (show >= 4 && !(tick % 2)) {
            show = 9;
            hint('Bấm lại đúng 4 đèn.');
            clearInterval(timer);
          }
          tick++;
        }, 450);
      };
      replay('Ghi nhớ thứ tự đèn sáng...');
    }
    if (d.task === 'rune') {
      hint('Làm sáng cả 9 ô. Chạm một ô sẽ đổi nó và các ô kề bên.');
      const on = Array(9).fill(true);
      let bs;
      const flip = (i) =>
        [i, i - 3, i + 3, i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1].forEach((j) => {
          if (j >= 0 && j < 9) on[j] = !on[j];
        });
      const draw = () => bs.forEach((b, i) => (b.textContent = on[i] ? '✦' : '·'));
      bs = on.map((_, i) =>
        btn('', () => {
          flip(i);
          draw();
          if (on.every(Boolean)) finish(d);
        }),
      );
      [0, 4, 8].forEach(flip);
      draw();
    }
  }
  let action = null;
  /* ---------- tạm tắt nhiệm vụ ---------- */
  $('quest').style.display = 'none';
  DOORS.forEach((d) => {
    d.done = true;
    d.mark.visible = d.star.visible = false;
  });
  /* ---------- chỗ trốn & sói săn đêm ---------- */
  let hiding = null,
    hunter = null,
    noteT = 0,
    spirit = false;
    window.msIsSoul = false;
    document.body.classList.remove('ghost');
  /* ---------- sự kiện thời tiết ---------- */
  const CALM = { spd: 1, life: 3, hear: 28, see: 10, wolf: 4, reach: 1.8, toss: 14, scent: 1 };
  const EVENTS = [
    CALM,
    {
      ...CALM,
      name: '🌧️ Mưa rào',
      good: 'Dấu chân trôi ngay, sói không nghe tiếng chạy',
      bad: 'Đường trơn, đi chậm hơn',
      spd: 0.8,
      life: 0.8,
      hear: 0,
      n: 700,
      col: 0xaac8ff,
      v: [-4, -34, 0],
      len: 0.04,
      tint: 'rgba(40,70,130,.18)',
    },
    {
      ...CALM,
      name: '🌫️ Sương mù',
      good: 'Sói khó thấy dấu chân, khó vồ trúng',
      bad: 'Tầm nhìn của bạn bị thu hẹp',
      see: 4,
      reach: 1.3,
      fog: [36, 66],
      tint: 'rgba(200,205,220,.14)',
    },
    {
      ...CALM,
      name: '🩸 Trăng máu',
      good: 'Máu nóng: bạn chạy nhanh hơn',
      bad: 'Sói nhanh hơn, vồ xa hơn',
      spd: 1.2,
      wolf: 6.5,
      reach: 2.4,
      tint: 'rgba(170,10,30,.24)',
    },
    {
      ...CALM,
      name: '🍃 Gió lớn',
      good: 'Gió cuốn mùi, sói không đánh hơi được',
      bad: 'Đá ném đi rất gần',
      toss: 6,
      scent: 0,
      n: 160,
      col: 0xb7e07a,
      v: [22, -3, 6],
      len: 0.05,
      tint: 'rgba(120,160,80,.08)',
    },
    {
      ...CALM,
      name: '🌠 Mưa sao băng',
      good: 'Được ban phước: chạy rất nhanh',
      bad: 'Trời sáng rõ, dấu chân lâu mờ, sói nghe xa hơn',
      spd: 1.35,
      life: 6,
      hear: 40,
      n: 45,
      col: 0xfff0a0,
      v: [-18, -22, 0],
      len: 0.14,
      tint: 'rgba(255,220,120,.07)',
    },
  ];
  let ev = CALM,
    evI = 0,
    evT = 30;
  const HIDES = [...woodSpots, ...houseSpots];
  {
    const want = [
      [-18, 10],
      [18, -8],
      [-12, -18],
      [22, 14],
      [4, 24],
      [-28, -4],
      [32, -18],
      [-6, -32],
      [14, 32],
      [-34, 20],
      [40, 6],
      [-22, 30],
    ];
    want.forEach(([wx, wz]) => {
      for (let r = 0; r < 12; r += 1.5)
        for (let a = 0; a < 6.28; a += 0.8) {
          const x = PLAZA[0] + wx + Math.cos(a) * r,
            z = PLAZA[1] + wz + Math.sin(a) * r;
          if (!clearOf(x, z, 1.6) || edge(x, z) > 0.9) continue;
          model(
            [
              ball(0x2f7a4f, 1.25, 0, 0.9, 0),
              ball(0x3f9a5e, 1, 0.95, 0.7, 0.3),
              ball(0x3f9a5e, 1, -0.95, 0.7, 0.2),
              ball(0x57b06c, 0.85, 0.1, 1.75, -0.1),
              ball(0xff6f91, 0.17, 0.7, 1.55, 0.8),
              ball(0xff6f91, 0.17, -0.8, 1.35, 0.85),
              ball(0xff6f91, 0.17, 0, 2.3, 0.55),
            ],
            x,
            z,
          );
          solid(x, z, 1);
          HIDES.push({ x, z, r: 3, name: 'bụi cây' });
          return;
        }
    });
  }
  const WOLVES = [];
