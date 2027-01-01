  /* ---------- đồ hoạ tháp canh, đèn, cây ký ức; linh hồn bay ---------- */
  const see = (color, o, add) =>
    new V.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: o,
      depthWrite: false,
      side: V.DoubleSide,
      blending: add ? V.AdditiveBlending : V.NormalBlending,
    });
  const put3 = (geo, mat, x, y, z) => {
    const m = new V.Mesh(geo, mat);
    m.position.set(x, y, z);
    S.add(m);
    return m;
  };
  const [twx, twz] = P(260, 240),
    twy = hill(twx, twz),
    [mx, mz] = P(780, 195),
    my = hill(mx, mz);
  model(
    [
      ...[1.6, 3, 4.4, 6, 7.6].map((y) => box(0x7a5240, 3.95, 0.18, 3.95, 0, y, 0)),
      ...[-1, 0, 1].flatMap((i) => [
        box(0xd9a86c, 0.18, 1.1, 0.18, i * 2.8, 9.8, 2.85),
        box(0xd9a86c, 0.18, 1.1, 0.18, i * 2.8, 9.8, -2.85),
        box(0xd9a86c, 0.18, 1.1, 0.18, 2.85, 9.8, i * 2.8),
        box(0xd9a86c, 0.18, 1.1, 0.18, -2.85, 9.8, i * 2.8),
      ]),
      box(0xb98560, 5.9, 0.18, 0.18, 0, 10.35, 2.85),
      box(0xb98560, 5.9, 0.18, 0.18, 0, 10.35, -2.85),
      box(0xb98560, 0.18, 0.18, 5.9, 2.85, 10.35, 0),
      box(0xb98560, 0.18, 0.18, 5.9, -2.85, 10.35, 0),
      ...[0, 1, 2, 3].map((i) => box(0x8d81a8, 2.2 - i * 0.2, 0.3, 0.6, 0, 0.15 + i * 0.3, 4.3 - i * 0.4)),
      box(0x4a3440, 0.15, 3.2, 0.15, 0, 16.6, 0),
      box(0xffd34d, 0.4, 0.4, 0.4, 0, 18.3, 0),
    ],
    twx,
    twz,
  );
  lights(
    [
      box(0xffd98a, 0.7, 1, 0.1, -0.8, 6, 1.97),
      box(0xffd98a, 0.7, 1, 0.1, 0.8, 6, 1.97),
      box(0xffd98a, 0.7, 0.9, 0.1, 0, 8, 1.97),
    ],
    twx,
    twz,
  );
  const flag = put3(
    new V.PlaneGeometry(2.4, 1.2).translate(1.2, 0, 0),
    see(0xc8445c, 1),
    twx,
    twy + 17.4,
    twz,
  );
  const beam = put3(
    new V.ConeGeometry(2.6, 18, 16, 1, true).translate(0, -9, 0).rotateZ(Math.PI / 2),
    see(0xffe9a8, 0, true),
    twx,
    twy + 11,
    twz,
  );
  [
    [-2.7, 2.7],
    [2.7, 2.7],
  ].forEach(([a, b]) => {
    model([cyl(0x4a3440, 0.45, 0.25, 0.5, 0, 10.6, 0)], twx + a, twz + b, { y: twy });
    flames.push(put3(merge([cone(0xff8a3d, 0.4, 1, 0, 0, 0)]), glow, twx + a, twy + 11.2, twz + b));
  });
  /* cây ký ức: rễ, đèn treo, đom đóm xoay, vòng phép */
  model(
    [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
      ball(0x6e4654, 0.9, Math.cos(i * 0.785) * 3.2, 0.2, Math.sin(i * 0.785) * 3.2),
    ),
    mx,
    mz,
  );
  const lanterns = Array.from({ length: 12 }, (_, i) => {
    const a = i * 0.524,
      r = 6 + (i % 3),
      x = mx + Math.cos(a) * r,
      z = mz + Math.sin(a) * r * 0.5 + 2,
      y = my + 9 + (i % 4);
    const m = put3(
      merge([
        box(0xffffff, 0.05, 2, 0.05, 0, 1.2, 0),
        ball([0xffe27a, 0x9ff0ff, 0xff9ad5][i % 3], 0.42, 0, 0, 0),
      ]),
      glow,
      x,
      y,
      z,
    );
    return { m, y };
  });
  const motes = Array.from({ length: 36 }, (_, i) =>
    put3(new V.OctahedronGeometry(0.16), see(i % 2 ? 0xffe6ff : 0xc58bff, 0.9, true), mx, my, mz),
  );
  const rune = put3(new V.RingGeometry(6.2, 7, 48), see(0xd27bff, 0.5, true), mx, my + 0.3, mz);
  rune.rotation.x = -Math.PI / 2;
  /* đèn đường: kính sáng, chóp vàng, quầng sáng dưới đất */
  const inst = (geo, mat, dy) => {
    const m = new V.InstancedMesh(geo, mat, lampAt.length),
      q = new V.Matrix4();
    lampAt.forEach(([x, y, z], i) => m.setMatrixAt(i, q.makeTranslation(x, y + dy, z)));
    S.add(m);
    return m;
  };
  inst(new V.BoxGeometry(0.56, 0.66, 0.56), new V.MeshBasicMaterial({ color: 0xffdf8a }), 2.7);
  inst(new V.OctahedronGeometry(0.2), new V.MeshBasicMaterial({ color: 0xffd34d }), 3.75);
  const pool = see(0xffc861, 0.1, true);
  inst(new V.CircleGeometry(2.6, 20).rotateX(-Math.PI / 2), pool, 0.22);
  const air = see(0xffd98a, 0.1, true);
  inst(new V.SphereGeometry(0.85, 12, 10), air, 2.7);
  let soulT = 0,
    wasSoul = false;
  function decoStep(now, dt) {
    pool.opacity = 0.05 + 0.35 * night;
    air.opacity = 0.06 + 0.22 * night;
    beam.material.opacity = 0.3 * night;
    beam.rotation.y = now * 0.8;
    flag.rotation.y = Math.sin(now * 3) * 0.35;
    lanterns.forEach((l, i) => {
      l.m.position.y = l.y + Math.sin(now * 1.5 + i) * 0.3;
      l.m.rotation.z = Math.sin(now * 1.2 + i) * 0.15;
    });
    motes.forEach((m, i) => {
      const a = now * (0.25 + (i % 3) * 0.1) + i * 0.7,
        r = 4 + (i % 7);
      m.position.set(mx + Math.cos(a) * r, my + 2 + ((now * 0.8 + i * 1.3) % 16), mz + Math.sin(a) * r);
      m.rotation.y = now * 3;
    });
    rune.rotation.z = now * 0.3;
    rune.material.opacity = 0.3 + Math.sin(now * 2) * 0.15 + 0.25 * night;
    /* linh hồn bay: chân khép lại buông phía sau, tay dang như cánh, để lại đốm sáng */
    if (!spirit) {
      if (wasSoul) {
        wasSoul = false;
        hero.rotation.x = 0;
      }
      return;
    }
    wasSoul = true;
    const p = hero.position,
      flap = Math.sin(now * 3.5);
    legs[0].rotation.x = 0.55 + flap * 0.08;
    legs[1].rotation.x = 0.75 - flap * 0.08;
    arms.forEach((a, i) => {
      const n = i ? 1 : -1;
      a.rotation.x = 0.25;
      a.rotation.z = n * (1.35 + flap * 0.35);
    });
    hero.rotation.order = 'YXZ';
    hero.rotation.x = Math.hypot(jx, jy) > 0.12 || Object.values(keys).some(Boolean) ? 0.6 : 0.1;
    hero.scale.y = 1;
    if ((soulT += dt) > 0.08) {
      soulT = 0;
      const b = bits[bi++ % 48];
      b.m.material.color.setHex(0xa8ecff);
      b.m.position.set(p.x + Math.random() - 0.5, p.y + 0.6 + Math.random(), p.z + Math.random() - 0.5);
      b.v.set(0, -0.8, 0);
      b.g = 0;
      b.t = 0.9;
      b.m.visible = true;
    }
  }
  /* ---------- tiếng động: chạy, làm việc, đứng hay trốn một chỗ quá lâu đều lộ ---------- */
  const noises = [],
    ICON = { run: '👣', heart: '💓', work: '🔨' };
  const waves = Array.from({ length: 10 }, () => {
    const m = new V.Mesh(
      new V.RingGeometry(0.8, 1, 32),
      new V.MeshBasicMaterial({
        color: 0xff5470,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: V.DoubleSide,
      }),
    );
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 9;
    m.visible = false;
    S.add(m);
    return m;
  });
  const tags = Array.from({ length: 4 }, () => {
    const d = document.createElement('div');
    d.style.cssText =
      'position:fixed;left:0;top:0;transform:translate(-50%,-50%);display:none;pointer-events:none;z-index:15;text-align:center;font:700 12px sans-serif;color:#fff;background:#7a1026cc;border:2px solid #ff8a9a;border-radius:12px;padding:3px 8px;white-space:nowrap';
    document.body.append(d);
    return d;
  });
  const me = { x: 0, z: 0, still: 0, next: 0, warn: 0 };
  function makeNoise(who, kind, x, z) {
    const t = performance.now() / 1000,
      i = noises.findIndex((q) => q.who === who);
    if (i >= 0) noises.splice(i, 1);
    noises.push({ who, kind, x, z, t });
    if (kind === 'heart' && AC && !muted && AC.state === 'running') {
      const v = who === 'me' ? 0.22 : 0.08;
      tone(62, 0.12, v, 'sine', 0, 40);
      tone(55, 0.14, v * 0.8, 'sine', 0.18, 36);
    }
  }
  window.noiseAt = (who) => {
    const q = noises.find((q) => q.who === who);
    return q && performance.now() / 1000 - q.t < 6 ? q : null;
  };
  function noiseStep(dt) {
    const t = performance.now() / 1000,
      p = hero.position,
      wolf = hunting || !!window.msWolf,
      live = isNight && !window.msPause;
    const moved = Math.hypot(p.x - me.x, p.z - me.z);
    me.x = p.x;
    me.z = p.z;
    me.still = live && !wolf && !spirit && !dying && moved < 0.02 ? me.still + dt : 0;
    if (live && !wolf && !spirit && !dying && t > me.next) {
      let kind = null,
        gap = 1.2;
      if (me.still > (hiding ? 8 : 10)) {
        kind = 'heart';
        gap = 2.2;
      } else if (sprint && moved > 0.1) kind = 'run';
      else if (using) {
        kind = 'work';
        gap = 1.6;
      }
      if (kind) {
        me.next = t + gap;
        makeNoise('me', kind, p.x, p.z);
        if (t > me.warn) {
          me.warn = t + 9;
          say(
            kind === 'heart'
              ? '💓 Tim đập mạnh... sói nghe thấy!'
              : kind === 'run'
                ? '👣 Tiếng chạy làm sói chú ý!'
                : '🔨 Tiếng làm việc vang trong đêm!',
            2.5,
          );
        }
      }
    }
    /* dân làng trốn lâu hoặc làm việc ban đêm cũng gây tiếng động */
    folk.forEach((n, i) => {
      n.hid = live && n.inHide && !n.dead ? (n.hid || 0) + dt : 0;
      if (!live || n.dead || n.o.userData.w) return;
      const kind = n.hid > 8 ? 'heart' : n.plan === 'work' && n.busy > 0 && n.o.visible ? 'work' : null;
      if (kind && t > (n.loud || 0)) {
        n.loud = t + 3 + Math.random() * 2;
        const q = n.hid > 8 && n.spot ? n.spot : n.o.position;
        makeNoise(i, kind, q.x, q.z);
      }
    });
    while (noises.length && t - noises[0].t > 6) noises.shift();
    /* sói thấy mọi tiếng; người chơi thường chỉ thấy tiếng của chính mình */
    const shown = noises.filter((q) => wolf || q.who === 'me');
    waves.forEach((m, i) => {
      const q = shown[shown.length - 1 - i],
        age = q ? t - q.t : 9;
      m.visible = live && age < 1.4;
      if (m.visible) {
        m.position.set(q.x, hill(q.x, q.z) + 0.35, q.z);
        m.scale.setScalar(0.8 + age * 4);
        m.material.opacity = 1 - age / 1.4;
      }
    });
    const far =
      wolf && live
        ? shown
            .slice()
            .sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))
            .slice(0, 4)
        : [];
    tags.forEach((el, i) => {
      const q = far[i];
      el.style.display = q ? '' : 'none';
      if (!q) return;
      const v = new V.Vector3(q.x, hill(q.x, q.z) + 4, q.z).project(cam),
        back = v.z > 1 ? -1 : 1;
      let x = v.x * back,
        y = v.y * back;
      const m = Math.max(Math.abs(x) / 0.8, Math.abs(y) / 0.7, 1),
        off = m > 1 || back < 0;
      x /= m;
      y /= m;
      el.style.left = ((x + 1) / 2) * innerWidth + 'px';
      el.style.top = ((1 - y) / 2) * innerHeight + 'px';
      const a = Math.atan2(-y * innerHeight, x * innerWidth);
      el.innerHTML =
        ICON[q.kind] +
        (off ? ' <span style="display:inline-block;transform:rotate(' + a + 'rad)">➤</span>' : '') +
        ' ' +
        Math.round(Math.hypot(q.x - p.x, q.z - p.z)) +
        'm';
    });
  }
  /* sói chạy nhanh thì phóng bằng 4 chân */
  function gallopStep(dt) {
    if (dt <= 0) return;
    for (let i = WOLVES.length - 1; i >= 0; i--) {
      const w = WOLVES[i],
        u = w.userData;
      if (!w.parent) {
        if (w !== hunter && u.seen) WOLVES.splice(i, 1);
        continue;
      }
      u.seen = true;
      if (u.tail) {
        const n = performance.now() / 1000;
        u.tail.rotation.y = Math.sin(n * (u.k > 0.3 ? 11 : 2.4)) * 0.3;
        u.tail.rotation.x = (u.k || 0) * -0.5;
      }
      const q = w.getWorldPosition(new V.Vector3()),
        moved = u.last ? Math.hypot(q.x - u.last.x, q.z - u.last.z) : 0;
      u.last = q;
      u.spd = (u.spd || 0) + ((moved < 3 ? moved / dt : 0) - (u.spd || 0)) * Math.min(1, dt * 8);
      const mine = w.parent === hero,
        busyNow = (mine && eat) || (dying && dying.w === w),
        run = !busyNow && (mine ? sprint && u.spd > 11 : u.spd > 4.6);
      u.k = busyNow ? 0 : (u.k || 0) + ((run ? 1 : 0) - (u.k || 0)) * Math.min(1, dt * 9);
      if (u.k < 0.01) {
        u.k = 0;
        u.rig.rotation.x = 0;
        u.rig.position.set(0, 0, 0);
        u.head.rotation.x = 0;
        continue;
      }
      const k = u.k,
        a = 1.15 * k;
      u.ph = (u.ph || 0) + dt * (8 + u.spd * 0.45);
      const sw = Math.sin(u.ph);
      /* xoay quanh hông để chân sau vẫn ở đúng chỗ */
      u.rig.rotation.x = a;
      u.rig.position.set(
        0,
        1.45 * (1 - Math.cos(a)) + (0.3 + Math.abs(Math.cos(u.ph)) * 0.45) * k,
        -1.45 * Math.sin(a),
      );
      u.head.rotation.x = -a * 0.85;
      u.limbs.forEach(([limb, side], j) => {
        const front = j % 2 === 0,
          gal = -a + (front ? -1 : 1) * Math.sin(u.ph + (side > 0 ? 0.35 : 0)) * 0.95;
        limb.rotation.x = limb.rotation.x * (1 - k) + gal * k;
      });
    }
  }
  function jobStep() {
    hudStep();
    fxStep();
    takeMark.sp.visible = takeMark.ring.visible = !carry;
    hero.haul = carry;
    take.x = carry ? 1e9 : tx;
    drop.x = carry ? dx : 1e9;
    heroLog.visible = carry && !hunting && !spirit;
    folk.forEach((n) => {
      const { u, tag, tool } = n.ui,
        o = n.o;
      if (isNight || n.dead) n.haul = false;
      (n.log || (n.log = makeLog(o))).visible = !!n.haul;
      o.haul = !!n.haul;
      o.userData.jobTool = tool;
      tag.visible = !isNight;
      const on = o.visible && !n.dead;
      u.x = on ? o.position.x : 1e9;
      u.z = o.position.z;
    });
  }
