  /* ---------- gom nút cho gọn ---------- */
  {
    const dock = ui('div', 'dock', ''),
      gear = ui('button', 'gear', '⚙️'),
      menu = ui('div', 'menu', '');
    dock.className = '';
    dock.append($('act'), biteBtn, toss);
    ['dn', 'snd', 'zoom', 'help', 'soul', 'evbtn'].forEach((id) => {
      const e = $(id);
      if (e) menu.append(e);
    });
    menu.style.display = 'none';
    gear.onclick = () => (menu.style.display = menu.style.display === 'none' ? 'flex' : 'none');
    menu.addEventListener('click', () => (menu.style.display = 'none'));
  }
  /* ---------- tông màu ấm, chỉnh được trong ⚙️ ---------- */
  {
    const tint = document.createElement('div');
    tint.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2;background:#ff8a1f';
    document.body.append(tint);
    const box = document.createElement('div');
    box.style.cssText =
      'position:fixed;left:12px;right:12px;top:35%;z-index:30;display:none;background:#1b1633f2;color:#f3eaff;border:2px solid #c9a96b;border-radius:14px;padding:14px;font:700 14px system-ui;text-align:center';
    box.innerHTML =
      '🌅 Tông ấm: <span></span><input type="range" min="0" max="100" style="width:100%;margin:14px 0;accent-color:#ff9a3d"><button style="background:#4a3570;color:#f3eaff;border:1px solid #c9a96b;border-radius:10px;padding:8px 24px;font:700 13px system-ui">Xong</button>';
    document.body.append(box);
    const sl = box.querySelector('input'),
      set = (v) => {
        tint.style.opacity = v * 0.0022;
        box.querySelector('span').textContent = v + '%';
        try {
          localStorage.setItem('tongAm', v);
        } catch (e) {}
      };
    let v = 35;
    try {
      const k = localStorage.getItem('tongAm');
      if (k !== null) v = +k;
    } catch (e) {}
    sl.value = v;
    set(v);
    sl.oninput = () => set(sl.value);
    box.querySelector('button').onclick = () => (box.style.display = 'none');
    const b = document.createElement('button');
    b.className = 'tb';
    b.textContent = '🌅 Tông ấm';
    b.onclick = () => (box.style.display = '');
    $('menu').append(b);
  }
  /* ---------- thêm chỗ tương tác ---------- */
  const useBtn = ui('button', 'use', '');
  useBtn.hidden = true;
  $('dock').append(useBtn);
  const bag = { xu: 0, nam: 0, ca: 0, hoa: 0, lua: 0, go: 0, da: 0 },
    USES = [];
  let using = null;
  const free = (px, py) => {
    const [x, z] = P(px, py);
    for (let r = 0; r < 20; r += 1)
      for (let a = 0; a < 6.28; a += 0.5) {
        const u = x + Math.cos(a) * r,
          w = z + Math.sin(a) * r;
        if (
          pathD(u, w) > 3.4 &&
          Math.hypot(u - PLAZA[0], w - PLAZA[1]) > 15 &&
          walk(u, w) &&
          walk(u + 1.5, w) &&
          walk(u - 1.5, w)
        )
          return [u, w];
      }
    return [x, z];
  };
  const addUse = (x, z, r, label, time, act, done, cd) =>
    USES.push({ x, z, r, label, time, act, done, cd, ready: 0 });
  const ITEMS = {
    xu: ['🪙', 'Xu'],
    ca: ['🐟', 'Cá'],
    lua: ['🌾', 'Lúa'],
    go: ['🪵', 'Gỗ'],
    da: ['🪨', 'Đá'],
    nam: ['🍄', 'Nấm'],
    hoa: ['🌸', 'Hoa'],
  };
  const found = (key, n, text) => {
    bag[key] += n;
    say(text + '  +' + n + ' ' + ITEMS[key][0], 2.5);
    sfx('pop');
  };
  [
    [360, 345],
    [1000, 345],
    [700, 645],
    [950, 775],
    [480, 800],
  ].forEach((q) => {
    const [x, z] = free(...q),
      m = model([box(0x8a5c42, 1.3, 0.8, 0.9, 0, 0.4, 0), box(0xf0c46a, 1.4, 0.15, 1, 0, 0.6, 0)], x, z),
      lid = model([box(0x9a6444, 1.35, 0.3, 0.95, 0, 0.15, 0)], x, z, { y: hill(x, z) + 0.8 });
    solid(x, z, 0.75);
    addUse(
      x,
      z,
      2.4,
      '🧰 Mở rương',
      1.2,
      'work',
      () => {
        lid.rotation.x = -0.9;
        setTimeout(() => (lid.rotation.x = 0), 59000);
        found('xu', 5 + ((Math.random() * 10) | 0), 'Nhặt được xu!');
      },
      60,
    );
  });
  [
    [250, 690],
    [380, 760],
    [210, 790],
    [350, 830],
  ].forEach((q) => {
    const [x, z] = free(...q);
    model(
      [
        cyl(0xf1e2ff, 0.18, 0.26, 0.8, 0, 0.4, 0),
        cone(0xff6b8a, 0.8, 0.7, 0, 1, 0),
        cyl(0xf1e2ff, 0.1, 0.14, 0.5, 0.7, 0.25, 0.3),
        cone(0xff6b8a, 0.45, 0.4, 0.7, 0.65, 0.3),
      ],
      x,
      z,
    );
    addUse(x, z, 2.2, '🍄 Hái nấm', 1.5, 'pick', () => found('nam', 1, 'Hái được nấm'), 25);
  });
  [
    [560, 300],
    [900, 560],
    [420, 620],
    [1000, 720],
  ].forEach((q) => {
    const [x, z] = free(...q);
    model(
      [0, 1, 2, 3, 4].map((i) =>
        ball(
          [0xffc4ea, 0xffe27a, 0xc9a2ff][i % 3],
          0.22,
          Math.cos(i * 1.26) * 0.6,
          0.35,
          Math.sin(i * 1.26) * 0.6,
        ),
      ),
      x,
      z,
    );
    addUse(x, z, 2, '🌸 Hái hoa', 1, 'pick', () => found('hoa', 1, 'Một bó hoa thơm'), 20);
  });
  {
    const [x, z] = free(300, 725);
    model(
      [
        cyl(0x6b4636, 0.18, 0.18, 1.8, 0, 0.2, 0),
        box(0x6b4636, 1.8, 0.3, 0.3, 0, 0.2, 0),
        box(0x6b4636, 0.3, 0.3, 1.8, 0, 0.2, 0),
      ],
      x,
      z,
    );
    lights([cone(0xff8a3d, 0.55, 1.2, 0, 0.9, 0), cone(0xffe27a, 0.3, 0.8, 0, 0.8, 0)], x, z);
    solid(x, z, 1);
    addUse(x, z, 3, '🔥 Sưởi lửa', 3, 'chat', () => say('Ấm quá! Tinh thần phấn chấn hẳn lên.'), 10);
  }
  {
    const [x, z] = free(500, 420);
    model(
      [
        cyl(0x8d81a8, 1.3, 1.4, 1.1, 0, 0.55, 0, 10),
        cyl(0x2c5c96, 1, 1, 0.1, 0, 1.12, 0, 10),
        box(0x6b4636, 0.2, 2.2, 0.2, -1.1, 1.6, 0),
        box(0x6b4636, 0.2, 2.2, 0.2, 1.1, 1.6, 0),
        cone(0x6a4fa8, 1.8, 1, 0, 3.2, 0, 4),
      ],
      x,
      z,
    );
    solid(x, z, 1.5);
    addUse(
      x,
      z,
      3,
      '🪣 Múc nước',
      2,
      'work',
      () =>
        say(
          ['Nước mát lạnh.', 'Đáy giếng có ánh mắt đỏ… 👀', 'Bạn nghe tiếng hú vọng lên.'][
            (Math.random() * 3) | 0
          ],
        ),
      8,
    );
  }
  {
    const t = P(780, 195);
    addUse(
      t[0],
      t[1] + 7,
      5,
      '✨ Cầu nguyện',
      3,
      'chat',
      () =>
        say(
          [
            'Cây Ký Ức thì thầm: “Đừng tin kẻ đi một mình.”',
            'Cây Ký Ức: “Trăng lên, sói thức.”',
            'Cây Ký Ức: “Hãy nghe tiếng bước chân.”',
          ][(Math.random() * 3) | 0],
          4,
        ),
      15,
    );
  }
  {
    const q = P(1075, 468);
    addUse(
      q[0],
      q[1],
      3.5,
      '🎣 Câu cá',
      4,
      'fish',
      () => {
        Math.random() < 0.7 ? found('ca', 1, 'Câu được một con cá!') : say('Cá sổng mất rồi…');
      },
      5,
    );
  }
  const WOOD = 0x8a5c42,
    IRON = 0x9aa3b8;
  /* ---------- việc làng: ai cũng làm được ---------- */
  const ACTS = [];
  let carry = false;
  const PROPS = [];
  /* việc gắn vào cảnh có sẵn của làng: đứng cạnh vật, quay mặt vào nó */
  function site(at, d, label, icon, time, done, cd, act, kind) {
    if (!at) return;
    const [cx, cz] = at;
    let x = cx,
      z = cz;
    if (d) {
      let ok = false;
      for (let i = 0; i < 16 && !ok; i++) {
        const g = Math.PI / 2 + i * 0.393;
        x = cx + Math.cos(g) * d;
        z = cz + Math.sin(g) * d;
        ok = walk(x, z);
      }
      if (!ok) return;
    }
    addUse(cx, cz, d + 1.6, label, time, act, done, cd);
    ACTS.push({ x, z, icon, kind, act, face: d ? Math.atan2(cx - x, cz - z) : Math.PI });
    return USES[USES.length - 1];
  }
  const near2 = (list, px, py, n) => {
    const q = P(px, py),
      d = (a) => Math.hypot(a[0] - q[0], a[1] - q[1]);
    return [...list]
      .sort((a, b) => d(a) - d(b))
      .filter((a) => walk(a[0], a[1] + 2.6) || walk(a[0] + 2.6, a[1]) || walk(a[0] - 2.6, a[1]))
      .slice(0, n);
  };
  SITES.field.forEach(([x, z]) => {
    site([x - 1.5, z], 0, '🌾 Làm ruộng', '🌾', 4, () => found('lua', 1, 'Gặt được một bó lúa'), 8, 'hoe');
    site(
      [x + 2.5, z],
      0,
      '💧 Tưới ruộng',
      '💧',
      3,
      () => found('xu', 2, 'Ruộng đủ nước, được 2 xu'),
      10,
      'water',
    );
  });
  SITES.hive.forEach((a) =>
    site(a, 1.9, '🍯 Lấy mật', '🍯', 3, () => found('xu', 4, 'Lấy được mật, bán 4 xu!'), 15, 'pick'),
  );
  SITES.stall.forEach((a) =>
    site(
      a,
      2.8,
      '🛒 Bán hàng',
      '🛒',
      2,
      () => {
        const k = ['ca', 'lua', 'nam', 'hoa', 'da'].find((k) => bag[k] > 0);
        if (!k) return say('Chưa có gì để bán.');
        bag[k]--;
        found('xu', 4, 'Bán được 4 xu!');
      },
      3,
      'chat',
    ),
  );
  const MARKS = [],
    flames = [];
  /* biển nổi nhìn xuyên tán cây + vòng sáng dưới chân */
  function marker(x, z, icon, color, h) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#1b1633';
    g.beginPath();
    g.arc(64, 64, 56, 0, 7);
    g.fill();
    g.lineWidth = 10;
    g.strokeStyle = color;
    g.stroke();
    g.font = '64px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(icon, 64, 70);
    const sp = new V.Sprite(
      new V.SpriteMaterial({
        map: new V.CanvasTexture(c),
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
    sp.scale.set(2.4, 2.4, 1);
    sp.renderOrder = 9;
    sp.position.set(x, hill(x, z) + h, z);
    S.add(sp);
    const ring = new V.Mesh(
      new V.RingGeometry(2, 2.5, 32),
      new V.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
        side: V.DoubleSide,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, hill(x, z) + 0.2, z);
    S.add(ring);
    /* tắt chỉ dẫn nhiệm vụ để chơi thử: xoá dòng dưới là hiện lại */
    MARKS.push({ sp, ring, y: sp.position.y });
  }
  {
    const x = USES.find((u) => u.label === '🔥 Sưởi lửa'),
      none = new V.Matrix4().makeScale(0, 0, 0);
    treeMeshes.forEach(([list, a, o]) => {
      list.forEach((q, i) => {
        if (Math.abs(q[0] - x.x) > 6 || q[2] - x.z < -5 || q[2] - x.z > 9) return;
        a.setMatrixAt(i, none);
        o.setMatrixAt(i, none);
        const k = solids.findIndex((c) => c[0] === q[0] && c[1] === q[2]);
        if (k >= 0) solids.splice(k, 1);
      });
      a.instanceMatrix.needsUpdate = o.instanceMatrix.needsUpdate = true;
    });
    model(
      [
        ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) =>
          ball(0xb8b4c8, 0.42, Math.cos(i * 0.628) * 1.7, 0.25, Math.sin(i * 0.628) * 1.7),
        ),
        box(0x6b4636, 2.6, 0.35, 0.4, 0, 0.3, 0),
        box(0x6b4636, 0.4, 0.35, 2.6, 0, 0.45, 0),
      ],
      x.x,
      x.z,
    );
    [
      [0xff5a2a, 1.1, 2.8, 0, 1.6, 0],
      [0xff9a2a, 0.7, 2, 0.45, 1.2, 0.3],
      [0xffe27a, 0.55, 1.5, -0.2, 1, 0.35],
    ].forEach(([c, r, h, dx, y, dz]) => {
      const m = new V.Mesh(merge([cone(c, r, h, 0, 0, 0)]), glow);
      m.position.set(x.x + dx, hill(x.x, x.z) + y, x.z + dz);
      S.add(m);
      flames.push(m);
    });
    marker(x.x, x.z, '🔥', '#ff8a3d', 5.5);
  }
  const trees = treeMeshes
    .flatMap(([list]) => list.map((q) => [q[0], q[2]]))
    .filter(([x, z]) => solids.some((c) => c[0] === x && c[1] === z));
  [...near2(trees, 330, 650, 3), ...near2(trees, 560, 250, 2)].forEach((a) =>
    site(a, 2.4, '🪓 Chặt cây', '🪓', 4, () => found('go', 1, 'Chặt được một khúc gỗ'), 8, 'chop'),
  );
  ACTS.filter((a) => a.icon === '🪓').forEach((a) => {
    const tx = a.x + Math.sin(a.face) * 2.4,
      tz = a.z + Math.cos(a.face) * 2.4;
    marker(tx, tz, '🪓', '#ffd34d', 7);
    model(
      [
        cyl(0x9a6444, 0.7, 0.8, 0.8, 0, 0.4, 0),
        cyl(0xf0d6a0, 0.62, 0.62, 0.08, 0, 0.84, 0),
        box(0x8a5c42, 0.16, 1.5, 0.16, 0.1, 1.5, 0),
        box(0xd5dbe8, 0.8, 0.45, 0.18, 0.3, 1.05, 0),
      ],
      a.x + 1.8,
      a.z,
    );
  });
  near2(SITES.rock, 880, 720, 3).forEach((a) =>
    site(a, 2.8, '⛏️ Đào đá', '⛏️', 4, () => found('da', 1, 'Đào được đá'), 8, 'mine'),
  );
  const fire = USES.find((u) => u.label === '🔥 Sưởi lửa');
  site(
    [fire.x, fire.z],
    2,
    '🍲 Nấu ăn',
    '🍲',
    4,
    () => {
      const k = bag.ca ? 'ca' : bag.lua ? 'lua' : 0;
      if (!k) return say('Cần cá hoặc lúa để nấu.');
      bag[k]--;
      found('xu', 8, 'Nấu xong nồi cháo, được 8 xu!');
    },
    5,
    'cook',
  );
  USES.unshift(USES.pop()); /* nút nấu ăn đứng trước nút sưởi khi có đồ */
  {
    const u = USES[0];
    Object.defineProperty(u, 'x', { get: () => (bag.ca || bag.lua ? fire.x : 1e9) });
  }
  site(
    [PLAZA[0] - 6, PLAZA[1] + 6],
    0,
    '🧹 Quét sân',
    '🧹',
    3,
    () => found('xu', 2, 'Sân sạch bong, được 2 xu!'),
    10,
    'sweep',
  );
  /* những thứ làng chưa có thì dựng thêm, đặt cạnh nhà và rừng */
  function extra(q, parts) {
    const [x, z] = free(...q);
    PROPS.push(model(parts, x, z));
    solid(x, z, 0.8);
    return [x, z];
  }
  site(
    extra(
      [1070, 650],
      [
        box(0x8a5c42, 2, 0.25, 1, 0, 0.9, 0),
        box(0x6b4636, 0.2, 0.9, 0.8, -0.8, 0.45, 0),
        box(0x6b4636, 0.2, 0.9, 0.8, 0.8, 0.45, 0),
      ],
    ),
    1.8,
    '🔨 Đóng bàn ghế',
    '🔨',
    4,
    () => {
      if (!bag.go) return say('Cần 1 khúc gỗ, đi chặt cây đã.');
      bag.go--;
      found('xu', 10, 'Đóng xong ghế, được 10 xu!');
    },
    5,
    'build',
  );
  const logs = [
    [-0.5, 0.3],
    [0.5, 0.3],
    [0, 0.8],
  ].map(([x, y]) => box(0x9a6444, 0.45, 0.45, 2, x, y, 0));
  const take = site(
    extra([330, 620], logs),
    2,
    '🪵 Vác gỗ',
    '🪵',
    1,
    () => {
      carry = true;
      say('Đang vác gỗ, mang về cạnh Nhà Dân nhé!', 3);
    },
    1,
    'work',
    'take',
  );
  const drop = site(
    extra(
      [390, 420],
      [
        box(0x6b4636, 0.2, 1.4, 0.2, -1.2, 0.7, 0),
        box(0x6b4636, 0.2, 1.4, 0.2, 1.2, 0.7, 0),
        box(0x8a5c42, 2.6, 0.15, 1, 0, 0.1, 0),
      ],
    ),
    2,
    '📦 Xếp củi',
    '📦',
    1,
    () => {
      carry = false;
      found('xu', 5, 'Xếp xong củi, được 5 xu!');
    },
    1,
    'work',
    'drop',
  );
  const tx = take.x,
    dx = drop.x,
    DROP = ACTS[ACTS.length - 1];
  marker(take.x, take.z, '🪵', '#7fe06a', 5);
  const takeMark = MARKS[MARKS.length - 1];
  marker(drop.x, drop.z, '📦', '#5fd4ff', 5);
  /* đống củi to ở chỗ lấy, giá xếp đầy dần ở chỗ giao */
  model(
    [
      [-1, 0.35],
      [0, 0.35],
      [1, 0.35],
      [-0.5, 0.85],
      [0.5, 0.85],
      [0, 1.35],
    ].flatMap(([x, y]) => [
      box(0x9a6444, 0.45, 0.45, 2.2, x, y, 0),
      box(0xf0d6a0, 0.36, 0.36, 0.06, x, y, 1.13),
    ]),
    take.x,
    take.z,
  );
  const stack = Array.from({ length: 12 }, (_, i) => {
    const m = new V.Mesh(
      merge([box(0x9a6444, 0.55, 0.4, 1.8, 0, 0, 0), box(0xf0d6a0, 0.45, 0.3, 0.06, 0, 0, 0.93)]),
      toon,
    );
    m.position.set(drop.x - 0.9 + (i % 4) * 0.6, hill(drop.x, drop.z) + 0.4 + ((i / 4) | 0) * 0.42, drop.z);
    m.visible = false;
    S.add(m);
    return m;
  });
  let piled = 0;
  {
    const pay = drop.done;
    drop.done = () => {
      if (piled === stack.length) {
        stack.forEach((m) => (m.visible = false));
        piled = 0;
      }
      stack[piled++].visible = true;
      pay();
    };
  }
  {
    const q = P(1075, 468);
    ACTS.push({ x: q[0], z: q[1], icon: '🎣', act: 'fish' });
  }
  /* biển + đồ trang trí cho từng loại chỗ làm */
  const DECO = {
    '🌾': [
      '#e9c45a',
      [
        ...[-1, 1].flatMap((n) => [
          cone(0xe9c45a, 0.5, 1.3, n * 4.2, 0.65, 2.6),
          cyl(0x8a5c42, 0.3, 0.3, 0.15, n * 4.2, 0.7, 2.6),
        ]),
        box(0x6b4636, 0.15, 2, 0.15, -4, 1, -3),
        box(0xc8445c, 1.2, 0.8, 0.3, -4, 1.6, -3),
        ball(0xf0d6a0, 0.35, -4, 2.35, -3),
        cone(0xe0b94f, 0.6, 0.5, -4, 2.8, -3),
      ],
    ],
    '🍯': [
      '#ffb23d',
      [
        cyl(0xd98a2b, 0.3, 0.35, 0.55, 1.4, 0.3, 0.6),
        cyl(0xf6eaff, 0.33, 0.33, 0.12, 1.4, 0.63, 0.6),
        cyl(0xd98a2b, 0.22, 0.26, 0.4, 1.8, 0.2, 0.1),
      ],
    ],
    '🛒': [
      '#ff6b8a',
      [
        cyl(0x8a5c42, 0.55, 0.4, 0.5, 2.4, 0.25, 1),
        ball(0xff8a3d, 0.25, 2.25, 0.6, 1),
        ball(0x8cc46a, 0.25, 2.6, 0.6, 1.1),
        cyl(0xffd34d, 0.3, 0.3, 0.1, -2.3, 0.06, 1.2),
      ],
    ],
    '⛏️': [
      '#b8b4ff',
      [0, 1, 2, 3, 4].map((i) =>
        cone(i % 2 ? 0x7fe0ff : 0xffd34d, 0.3, 1, Math.cos(i * 1.25) * 1.9, 0.5, Math.sin(i * 1.25) * 1.9),
      ),
    ],
    '🔨': [
      '#d5a46a',
      [
        box(0xd9a86c, 2.4, 0.12, 0.4, 1.6, 0.1, 1),
        box(0xd9a86c, 2.4, 0.12, 0.4, 1.7, 0.24, 0.8),
        box(0xd5dbe8, 0.9, 0.3, 0.05, -0.3, 1.2, 0),
        box(0x6b4636, 0.25, 0.35, 0.1, 0.3, 1.2, 0),
      ],
    ],
    '🧹': [
      '#8fdc6a',
      [0, 1, 2, 3, 4, 5, 6].map((i) =>
        cone(
          i % 2 ? 0xc98a3d : 0xe9c45a,
          0.4,
          0.25,
          Math.cos(i * 0.9) * (1 + (i % 3) * 0.5),
          0.12,
          Math.sin(i * 0.9) * (1 + (i % 3) * 0.5),
        ),
      ),
    ],
    '🎣': [
      '#5fd4ff',
      [
        cyl(0x8a5c42, 0.45, 0.4, 0.6, 1.5, 0.3, 0),
        ball(0xff8a3d, 0.22, 1.5, 0.7, 0),
        box(0x8a5c42, 0.08, 2.4, 0.08, -1.3, 1, 0),
      ],
    ],
    '🍄': ['#c46bff', []],
    '🌸': ['#ffc4ea', []],
    '🧰': ['#f0c46a', []],
    '🪣': ['#7fd0ff', []],
  };
  const bees = [];
  USES.filter((u) => Object.keys(DECO).some((k) => u.label.startsWith(k))).forEach((u) => {
    const k = Object.keys(DECO).find((k) => u.label.startsWith(k)),
      [color, parts] = DECO[k],
      x = u.x,
      z = u.z;
    if (parts.length) model(parts, x, z);
    marker(x, z, k, color, k === '🍄' || k === '🌸' || k === '🧰' ? 3 : 5);
    Object.assign(MARKS[MARKS.length - 1], { u, x, z });
    if (k === '🍯')
      for (let i = 0; i < 4; i++) {
        const m = new V.Mesh(
          merge([ball(0xffd34d, 0.14, 0, 0, 0), box(0xffffff, 0.3, 0.03, 0.1, 0, 0.12, 0)]),
          toon,
        );
        S.add(m);
        bees.push({ m, x, z, o: i * 1.6, y: hill(x, z) + 1.6 + i * 0.2 });
      }
  });
  /* dụng cụ cầm tay và hiệu ứng */
  const TOOLS = {
    chop: [box(WOOD, 0.12, 1.3, 0.12, 0, -1.3, 0), box(IRON, 0.6, 0.4, 0.12, 0.25, -1.85, 0)],
    mine: [box(WOOD, 0.12, 1.3, 0.12, 0, -1.3, 0), box(IRON, 1, 0.18, 0.18, 0, -1.95, 0)],
    hoe: [box(WOOD, 0.1, 1.7, 0.1, 0, -1.5, 0), box(IRON, 0.6, 0.12, 0.35, 0, -2.3, 0.15)],
    fish: [
      box(WOOD, 0.07, 0.07, 2.6, 0, -0.9, 1.3),
      box(0xffffff, 0.02, 1.6, 0.02, 0, -1.7, 2.6),
      ball(0xff5a4a, 0.14, 0, -2.5, 2.6),
    ],
    water: [cyl(0x5f9ed1, 0.25, 0.3, 0.5, 0, -1.2, 0.2), box(0x5f9ed1, 0.1, 0.1, 0.6, 0, -1.1, 0.6)],
    cook: [box(WOOD, 0.08, 1.2, 0.08, 0, -1.4, 0.2)],
    sweep: [box(WOOD, 0.1, 1.8, 0.1, 0, -1.5, 0), cone(0xe9c45a, 0.4, 0.7, 0, -2.4, 0)],
    build: [box(WOOD, 0.1, 0.7, 0.1, 0, -1, 0), box(IRON, 0.5, 0.25, 0.25, 0, -1.4, 0)],
  };
  const bits = Array.from({ length: 48 }, () => {
    const m = new V.Mesh(new V.BoxGeometry(0.18, 0.18, 0.18), new V.MeshBasicMaterial());
    m.visible = false;
    S.add(m);
    return { m, v: new V.Vector3(), t: 0 };
  });
  let bi = 0;
  const FX = {
    chop: 0xc9925a,
    mine: 0xb8b4c8,
    hoe: 0x8a5c42,
    water: 0x7fd0ff,
    cook: 0xffffff,
    sweep: 0xc98a3d,
    build: 0xffd98a,
    fish: 0x7fd0ff,
    pick: 0x8fdc6a,
  };
  function burst3(o, act) {
    const x = o.position.x + Math.sin(o.rotation.y) * 1.6,
      z = o.position.z + Math.cos(o.rotation.y) * 1.6;
    for (let i = 0; i < 6; i++) {
      const b = bits[bi++ % 48];
      b.m.material.color.setHex(FX[act]);
      b.m.position.set(x, o.position.y + (act === 'cook' ? 1.4 : 0.9), z);
      b.v.set(Math.random() * 4 - 2, act === 'cook' ? 2 : 3 + Math.random() * 3, Math.random() * 4 - 2);
      b.g = act === 'cook' ? 0 : 14;
      b.t = 0.7;
      b.m.visible = true;
    }
    PROPS.forEach((m) => {
      if (Math.hypot(m.position.x - x, m.position.z - z) < 2.2) m.userData.shake = 0.35;
    });
  }
  function actAnim(o, t, ax, az) {
    const act = o.act,
      held = o.userData.tools || (o.userData.tools = {});
    for (const k in held) held[k].visible = k === act;
    if (o.userData.jobTool) o.userData.jobTool.visible = !TOOLS[act] && !isNight;
    if (o.haul) {
      ax[0] = ax[1] = -2.9;
      return 0;
    }
    if (!FX[act]) return 0;
    if (TOOLS[act] && !held[act]) {
      const m = new V.Mesh(merge(TOOLS[act]), toon);
      o.children.filter((c) => c.type === 'Group')[3].add(m);
      held[act] = m;
    }
    const speed = { mine: 1.4, build: 2.4, sweep: 1, cook: 1, fish: 0.35, water: 0.8 }[act] || 1.1,
      c = (t * speed + (o.phase || 0)) % 1,
      prev = o.cyc || 0;
    o.cyc = c;
    const swing = c < 0.65 ? c / 0.65 : 1 - (c - 0.65) / 0.15,
      w = Math.sin(c * 6.283);
    let lean = 0;
    if (act === 'chop' || act === 'mine') {
      ax[0] = ax[1] = -0.6 - 2.2 * Math.max(0, swing);
      lean = c > 0.75 ? 0.3 : -0.08;
    } else if (act === 'hoe') {
      ax[0] = ax[1] = -0.3 - 1.5 * Math.max(0, swing);
      lean = c > 0.7 ? 0.45 : 0.1;
    } else if (act === 'build') {
      ax[1] = -0.6 - 1.5 * Math.max(0, swing);
      ax[0] = -1;
      lean = 0.2;
    } else if (act === 'fish') {
      ax[1] = c > 0.8 ? -2.3 : -0.9 + w * 0.08;
      ax[0] = ax[1] * 0.8;
      lean = c > 0.8 ? -0.2 : 0;
    } else if (act === 'water') {
      ax[1] = -1.1 + w * 0.25;
      lean = 0.18;
    } else if (act === 'cook') {
      ax[1] = -1 + w * 0.3;
      az[1] = Math.cos(c * 6.283) * 0.35;
      lean = 0.12;
    } else if (act === 'sweep') {
      ax[0] = ax[1] = -0.7;
      az[0] = az[1] = w * 0.6;
      lean = 0.25;
    } else {
      ax[0] = ax[1] = -0.9 + w * 0.4;
      lean = 0.55;
    }
    if (prev < 0.75 && c >= 0.75) burst3(o, act);
    return lean;
  }
  let fxT = 0,
    smokeT = 0;
  function fxStep() {
    const now = performance.now() / 1000,
      dt = Math.min(0.05, now - fxT);
    fxT = now;
    bees.forEach((b) => {
      const g = now * 2.2 + b.o;
      b.m.position.set(
        b.x + Math.cos(g) * 1.3,
        b.y + Math.sin(now * 5 + b.o) * 0.25,
        b.z + Math.sin(g) * 1.3,
      );
      b.m.rotation.y = -g;
    });
    MARKS.forEach((m, i) => {
      if (m.u) {
        /* chỉ hiện khi ở gần và không vác củi; mờ khi chưa làm lại được */
        const on = !carry && !hunting && Math.hypot(hero.position.x - m.x, hero.position.z - m.z) < 32;
        m.sp.visible = m.ring.visible = on;
        m.sp.material.opacity = m.u.ready > 0 ? 0.3 : 1;
        m.ring.material.opacity = m.u.ready > 0 ? 0.15 : 0.75;
      }
      m.sp.position.y = m.y + Math.sin(now * 3 + i) * 0.3;
      m.ring.scale.setScalar(1 + Math.sin(now * 4 + i) * 0.08);
    });
    flames.forEach((f, i) =>
      f.scale.set(
        1 + Math.sin(now * 11 + i * 2) * 0.12,
        1 + Math.sin(now * 14 + i * 3) * 0.22,
        1 + Math.cos(now * 9 + i) * 0.12,
      ),
    );
    if (flames.length && (smokeT += dt) > 0.15) {
      smokeT = 0;
      const b = bits[bi++ % 48],
        f = flames[0].position;
      b.m.material.color.setHex(Math.random() < 0.5 ? 0xffd34d : 0xd8d2ea);
      b.m.position.set(f.x, f.y + 1, f.z);
      b.v.set(Math.random() - 0.5, 2.5, Math.random() - 0.5);
      b.g = 0;
      b.t = 1.2;
      b.m.visible = true;
    }
    bits.forEach((b) => {
      if (b.t <= 0) return;
      b.t -= dt;
      b.v.y -= b.g * dt;
      b.m.position.addScaledVector(b.v, dt);
      b.m.visible = b.t > 0;
    });
    PROPS.forEach((m) => {
      const k = m.userData.shake || 0;
      if (k > 0) {
        m.userData.shake = Math.max(0, k - dt);
        m.rotation.z = Math.sin(now * 40) * k * 0.2;
      }
    });
  }
  const makeLog = (o) => {
    const m = new V.Mesh(merge([box(0x9a6444, 2.2, 0.45, 0.45, 0, 0, 0)]), toon);
    m.position.y = 3.2;
    m.visible = false;
    o.add(m);
    return m;
  };
  const heroLog = makeLog(hero);
  function arrive(n) {
    if (n.to.kind === 'take') n.haul = true;
    else if (n.to.kind === 'drop') n.haul = false;
  }
  function useStep(t, dt) {
    const p = hero.position,
      off = window.msWait || inside || hunting || hiding || spirit || busy || eat;
    USES.forEach((u) => (u.ready = Math.max(0, u.ready - dt)));
    if (using) {
      if (off || (using.u.day && isNight) || Math.hypot(p.x - using.x, p.z - using.z) > using.r + 1) {
        using = null;
        pose = '';
        poseT = 0;
      } else if ((using.t -= dt) <= 0) {
        const u = using.u;
        using = null;
        u.ready = u.cd;
        u.done();
        core.chore(u);
      }
    }
    const u = off
      ? null
      : USES.find(
          (u) =>
            u.ready <= 0 &&
            (!carry || u === drop || u.label.startsWith('💬')) &&
            !(u.day && isNight) &&
            Math.hypot(p.x - u.x, p.z - u.z) < u.r,
        );
    useBtn.hidden = !u && !using;
    if (using) useBtn.textContent = '⏳ ' + Math.ceil(using.t) + 's';
    else if (u) useBtn.textContent = u.label;
    near = u;
  }
  let near = null;
  useBtn.onclick = () => {
    const u = near,
      p = hero.position;
    if (using || !u) return;
    using = { u, x: u.x, z: u.z, r: u.r, t: u.time };
    pose = u.act;
    poseT = u.time;
    hero.rotation.y = Math.atan2(u.x - p.x, u.z - p.z);
    sfx('pop');
  };
