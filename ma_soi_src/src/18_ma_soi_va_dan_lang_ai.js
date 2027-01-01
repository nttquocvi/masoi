  function werewolf() {
    const g = new V.Group(),
      fur = 0x4b5080,
      dark = 0x211f3b,
      pale = 0xdcd6f2,
      claw = 0xf6efdc,
      mats = {};
    const mat = (c, glowing) =>
        mats[c] ||
        (mats[c] = glowing
          ? new V.MeshBasicMaterial({ color: c })
          : new V.MeshLambertMaterial({ color: c, flatShading: true })),
      line = new V.MeshBasicMaterial({ color: 0x14111f, side: V.BackSide });
    /* mk: một khối; o = độ dày viền đen */
    const mk = (to, geo, c, x, y, z, { r = [0, 0, 0], s = [1, 1, 1], o = 0, lit = false } = {}) => {
      const m = new V.Mesh(geo, mat(c, lit));
      m.position.set(x, y, z);
      m.rotation.set(...r);
      m.scale.set(...s);
      m.castShadow = true;
      if (o) {
        const e = new V.Mesh(geo, line);
        e.scale.setScalar(1 + o);
        m.add(e);
      }
      to.add(m);
      return m;
    };
    const rock = (r) => new V.IcosahedronGeometry(r, 0),
      ball = (r) => new V.IcosahedronGeometry(r, 1),
      box = (w, h, d) => new V.BoxGeometry(w, h, d),
      cone = (r, h, n) => new V.ConeGeometry(r, h, n || 5),
      tube = (a, b, h) => new V.CylinderGeometry(a, b, h, 6);
    /* thân: ngực nở, eo thon, bờm gai */
    mk(g, ball(0.95), fur, 0, 2.4, 0.12, { s: [1.08, 0.85, 0.78], o: 0.07 });
    mk(g, ball(0.62), fur, 0, 1.68, -0.05, { s: [0.9, 1.05, 0.8], o: 0.08 });
    mk(g, ball(0.55), pale, 0, 2.32, 0.62, { s: [1, 1.05, 0.5] });
    [-0.28, 0, 0.28].forEach((x) =>
      mk(g, cone(0.19, 0.55, 4), pale, x, 1.9 - Math.abs(x) * -0.3, 0.72, { r: [Math.PI - 0.25, 0, 0] }),
    );
    for (let i = 0; i < 9; i++) {
      const q = (i / 8 - 0.5) * 3.6;
      mk(
        g,
        cone(0.24, 0.85, 4),
        i % 2 ? dark : fur,
        Math.sin(q) * 0.78,
        2.72 - Math.abs(q) * 0.1,
        -0.18 - Math.cos(q) * 0.28,
        { r: [-1, 0, -q * 0.55], o: 0.1 },
      );
    }
    [0, 1, 2, 3].forEach((i) =>
      mk(g, cone(0.17, 0.55, 4), dark, 0, 2.55 - i * 0.34, -0.72 + i * 0.1, { r: [-1.7, 0, 0] }),
    );
    /* đầu */
    mk(g, ball(0.52), fur, 0, 3.3, 0.56, { s: [1, 0.92, 0.95], o: 0.09 });
    mk(g, box(0.46, 0.3, 0.72), fur, 0, 3.18, 1.18, { o: 0.12 });
    mk(g, box(0.36, 0.12, 0.62), pale, 0, 3.02, 1.16);
    mk(g, rock(0.14), 0x14111f, 0, 3.28, 1.58);
    mk(g, box(0.34, 0.11, 0.6), dark, 0, 2.86, 1.08, { r: [0.3, 0, 0], o: 0.14 });
    [-1, 1].forEach((n) => {
      mk(g, cone(0.25, 0.82, 4), fur, n * 0.34, 3.92, 0.42, { r: [-0.15, 0, -n * 0.3], o: 0.13 });
      mk(g, cone(0.12, 0.5, 4), 0xd9798f, n * 0.34, 3.86, 0.55, { r: [-0.15, 0, -n * 0.3] });
      mk(g, box(0.22, 0.1, 0.06), 0xffc93d, n * 0.22, 3.4, 1.04, { r: [0, n * 0.25, n * 0.28], lit: true });
      mk(g, box(0.34, 0.09, 0.14), dark, n * 0.22, 3.52, 1.02, { r: [0, n * 0.2, n * 0.4] });
      mk(g, cone(0.22, 0.62, 4), fur, n * 0.52, 3.12, 0.48, { r: [0, 0, -n * 2.1], o: 0.1 });
      [0.95, 1.35].forEach((z) =>
        mk(g, cone(0.045, 0.2, 4), claw, n * 0.15, 2.96, z, { r: [Math.PI, 0, 0] }),
      );
    });
    g.userData.limbs = [];
    [-1, 1].forEach((n) => {
      const arm = new V.Group();
      arm.position.set(n * 1, 2.8, 0.12);
      mk(arm, ball(0.4), fur, 0, -0.1, 0, { o: 0.09 });
      mk(arm, tube(0.27, 0.2, 0.95), fur, n * 0.1, -0.65, 0, { o: 0.11 });
      mk(arm, cone(0.16, 0.5, 4), dark, n * 0.18, -1.05, -0.24, { r: [-2.4, 0, 0] });
      mk(arm, tube(0.26, 0.18, 0.95), dark, n * 0.14, -1.52, 0.16, { r: [-0.35, 0, 0], o: 0.11 });
      mk(arm, ball(0.26), dark, n * 0.15, -1.98, 0.34, { s: [1, 0.75, 1.15], o: 0.1 });
      [-0.15, 0, 0.15].forEach((o) =>
        mk(arm, cone(0.06, 0.38, 4), claw, n * 0.15 + o, -2.16, 0.56, { r: [Math.PI - 0.55, 0, 0] }),
      );
      const leg = new V.Group();
      leg.position.set(n * 0.4, 1.45, 0);
      mk(leg, tube(0.34, 0.2, 0.85), fur, 0, -0.28, 0.14, { r: [-0.5, 0, 0], o: 0.1 });
      mk(leg, tube(0.19, 0.13, 0.78), dark, 0, -0.9, -0.02, { r: [0.42, 0, 0], o: 0.12 });
      mk(leg, box(0.4, 0.2, 0.66), dark, 0, -1.34, 0.22, { o: 0.12 });
      [-0.12, 0.12].forEach((o) => mk(leg, cone(0.06, 0.26, 4), claw, o, -1.38, 0.6, { r: [1.6, 0, 0] }));
      g.add(arm, leg);
      g.userData.limbs.push([arm, n], [leg, -n]);
    });
    /* đuôi xù, chóp trắng */
    const tail = new V.Group();
    tail.position.set(0, 1.65, -0.5);
    [
      [0.26, 0, 0],
      [0.38, -0.12, -0.42],
      [0.4, -0.16, -0.86],
      [0.3, -0.08, -1.27],
    ].forEach(([r, y, z]) => mk(tail, ball(r), fur, 0, y, z, { s: [1, 1, 1.25], o: 0.1 }));
    mk(tail, cone(0.22, 0.6, 5), pale, 0, 0.02, -1.72, { r: [-1.4, 0, 0], o: 0.1 });
    g.add(tail);
    g.userData.tail = tail;
    /* rig: cả thân để đổ xuống khi chạy 4 chân; head: ngẩng đầu nhìn thẳng */
    /* bờm cổ, lông má, sống lưng bạc, nanh, mắt sáng, lông vai và khuỷu */
    for (let i = 0; i < 11; i++) {
      const q = (i / 10 - 0.5) * 4.2;
      mk(
        g,
        cone(0.16, 0.62, 4),
        i % 2 ? pale : fur,
        Math.sin(q) * 0.66,
        2.86 - Math.cos(q) * 0.22,
        0.2 + Math.cos(q) * 0.42,
        { r: [Math.PI - 0.5, 0, q * 0.35], o: 0.08 },
      );
    }
    [-1, 1].forEach((n) => {
      [0, 1, 2].forEach((k) =>
        mk(g, cone(0.13, 0.5, 4), k ? fur : pale, n * (0.5 + k * 0.04), 3.3 - k * 0.17, 0.72 - k * 0.1, {
          r: [0, 0, -n * (1.7 + k * 0.3)],
          o: 0.08,
        }),
      );
      mk(g, cone(0.05, 0.24, 4), claw, n * 0.19, 2.95, 1.45, { r: [Math.PI, 0, 0] });
      mk(g, ball(0.07), 0xfff3a0, n * 0.22, 3.4, 1.08, { lit: true });
    });
    [0, 1, 2, 3].forEach((i) =>
      mk(g, cone(0.1, 0.5, 4), 0x9fa8e0, 0, 3 - i * 0.33, -0.66 + i * 0.05, { r: [-1.4, 0, 0] }),
    );
    g.userData.limbs.forEach(([l, n]) => {
      if (l.position.y > 2)
        [0, 1, 2].forEach((k) =>
          mk(
            l,
            cone(0.14, 0.55, 4),
            k == 1 ? pale : dark,
            l.position.x * (0.22 + k * 0.05),
            0.18 - k * 0.2,
            -0.18,
            { r: [-0.6, 0, -l.position.x * (0.9 + k * 0.35)], o: 0.08 },
          ),
        );
    });
    const rig = new V.Group(),
      head = new V.Group();
    head.position.set(0, 3, 0.5);
    g.children.slice().forEach((c) => {
      if (c.type !== 'Group' && c.position.y > 2.8) {
        c.position.y -= 3;
        c.position.z -= 0.5;
        head.add(c);
      } else rig.add(c);
    });
    rig.add(head);
    g.add(rig);
    g.userData.rig = rig;
    g.userData.head = head;
    WOLVES.push(g);
    return g;
  }
  window.msWerewolf = werewolf;
  hunter = werewolf();
  hunter.visible = false;
  S.add(hunter);
  const note = document.createElement('div');
  note.style.cssText =
    'position:fixed;left:50%;top:30%;transform:translateX(-50%);width:max-content;max-width:80vw;text-align:center;background:#1b1633ee;color:#f3eaff;border:2px solid #c9a96b;border-radius:12px;padding:10px 14px;font:700 14px system-ui;z-index:25;pointer-events:none;display:none';
  document.body.appendChild(note);
  const say = (t, s = 3) => {
    note.textContent = t;
    note.style.display = '';
    noteT = s;
  };
  const placeWolf = () => {
    const p = hero.position;
    for (let i = 0; i < 60; i++) {
      const a = Math.random() * 6.283,
        x = p.x + Math.cos(a) * 30,
        z = p.z + Math.sin(a) * 30;
      if (edge(x, z) < 0.9 && waterD(x, z) > 1) {
        hunter.position.set(x, hill(x, z), z);
        return;
      }
    }
    hunter.position.set(PLAZA[0], 0, PLAZA[1] - 30);
  };
  /* ---------- đá vỡ, sói đi tuần (không bắt người), dân làng ---------- */
  const shards = Array.from({ length: 12 }, () => {
    const m = new V.Mesh(new V.DodecahedronGeometry(0.18), new V.MeshLambertMaterial({ color: 0x9a94a8 }));
    m.visible = false;
    S.add(m);
    return { m, v: new V.Vector3(), t: 0 };
  });
  function smash(x, y, z) {
    rock.visible = false;
    shards.forEach((q) => {
      const a = Math.random() * 6.283,
        r = 2 + Math.random() * 4;
      q.m.position.set(x, y, z);
      q.v.set(Math.cos(a) * r, 3 + Math.random() * 5, Math.sin(a) * r);
      q.t = 0.9;
      q.m.visible = true;
    });
  }
  /* đi tới đích, né vật cản; trả về khoảng cách còn lại */
  function go(o, tx, tz, v, dt) {
    const c = o.position,
      dx = tx - c.x,
      dz = tz - c.z,
      l = Math.hypot(dx, dz);
    if (l < 0.05) return l;
    const st = Math.min(l, v * dt);
    let x = c.x + (dx / l) * st,
      z = c.z + (dz / l) * st;
    solids.forEach((q) => {
      const ex = x - q[0],
        ez = z - q[1],
        d = Math.hypot(ex, ez),
        m = q[2] + 0.4;
      if (d < m && d > 0.01) {
        x = q[0] + (ex / d) * m - (ez / d) * st * 0.7;
        z = q[1] + (ez / d) * m + (ex / d) * st * 0.7;
      }
    });
    const wet = (a, b) => waterD(a, b) < 0.3 && !onBridge(a, b);
    if (wet(x, z) && !wet(c.x, c.z)) {
      let ok = false;
      for (const t of [0.8, -0.8, 1.6, -1.6]) {
        const co = Math.cos(t),
          si = Math.sin(t),
          u = c.x + ((dx * co - dz * si) / l) * st,
          w = c.z + ((dx * si + dz * co) / l) * st;
        if (!wet(u, w)) {
          x = u;
          z = w;
          ok = true;
          break;
        }
      }
      if (!ok) {
        x = c.x;
        z = c.z;
      }
    }
    c.set(x, hill(x, z), z);
    o.rotation.y = Math.atan2(dx, dz);
    if (o.legs) {
      const w = Math.sin(performance.now() * 0.012) * 0.7;
      o.legs[0].rotation.x = w;
      o.legs[1].rotation.x = -w;
    }
    return l;
  }
  let prowl = null,
    sniff = 0,
    wasNight = false;
  const printGeo = new V.CircleGeometry(0.28, 8),
    prints = Array.from({ length: 40 }, () => {
      const m = new V.Mesh(
        printGeo,
        new V.MeshBasicMaterial({ color: 0xc9d4ff, transparent: true, depthWrite: false }),
      );
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      S.add(m);
      return { m, life: 0, id: 0 };
    });
  const ring = new V.Mesh(
    new V.RingGeometry(0.85, 1, 24),
    new V.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, side: V.DoubleSide, depthWrite: false }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.visible = false;
  S.add(ring);
  let printId = 0,
    read = 0,
    side = 1,
    lastAt = null,
    prevSpot = null,
    heard = null,
    ringT = 1,
    traceNight = false;
  function traces(t, dt) {
    const p = hero.position,
      spot = hiding || inside;
    /* trời vừa tối hoặc vừa sáng: xoá sạch dấu vết cũ */
    if (isNight !== traceNight) {
      traceNight = isNight;
      prints.forEach((q) => {
        q.life = 0;
        q.m.visible = false;
      });
      HIDES.concat(DOORS).forEach((q) => (q.scent = 0));
      heard = null;
      prevSpot = null;
      lastAt = null;
      ringT = 1;
    }
    prints.forEach((q) => {
      if (q.life <= 0) return;
      q.life -= dt;
      q.m.material.opacity = Math.min(0.7, q.life / 1.5);
      if (q.life <= 0) q.m.visible = false;
    });
    if ((ringT += dt) < 1) {
      ring.scale.setScalar(1 + ringT * 5);
      ring.material.opacity = 1 - ringT;
    } else ring.visible = false;
    /* mùi còn lại ở chỗ vừa trốn */
    if (isNight && prevSpot && !spot) prevSpot.scent = t + 20;
    prevSpot = spot;
    if (!isNight || spirit || spot || window.msNight !== undefined) {
      lastAt = null;
      return;
    }
    if (!lastAt) {
      lastAt = { x: p.x, z: p.z };
      return;
    }
    const dx = p.x - lastAt.x,
      dz = p.z - lastAt.z,
      l = Math.hypot(dx, dz);
    if (l < 1.4) return;
    lastAt = { x: p.x, z: p.z };
    if (l > 4) return;
    side = -side;
    const x = p.x - (dz / l) * 0.3 * side,
      z = p.z + (dx / l) * 0.3 * side,
      q = prints[printId % 40];
    q.id = ++printId;
    q.life = ev.life;
    q.x = x;
    q.z = z;
    q.m.position.set(x, hill(x, z) + 0.08, z);
    q.m.scale.set(1, 1.5, 1);
    q.m.rotation.z = Math.atan2(dx, dz);
    q.m.visible = true;
    if (run && ev.hear && ringT >= 1) {
      ringT = 0;
      ring.position.set(p.x, hill(p.x, p.z) + 0.12, p.z);
      ring.visible = true;
      heard = { x: p.x, z: p.z, until: t + 6 };
    }
  }
  function clue(t) {
    const w = hunter.position,
      d = (q) => Math.hypot(q.x - w.x, q.z - w.z);
    if (heard) {
      const h = heard;
      heard = null;
      if (t < h.until && d(h) < ev.hear)
        return { x: h.x, z: h.z, r: 1.5, msg: '👂 Ma sói nghe tiếng bạn chạy!' };
    }
    const sm = ev.scent && HIDES.concat(DOORS).find((q) => q.scent > t && d(q) < 14);
    if (sm) {
      sm.scent = 0;
      return { x: sm.x, z: sm.z, r: sm.r || 3.5, msg: '👃 Ma sói đánh hơi thấy mùi của bạn!' };
    }
    const f = prints.filter((q) => q.life > 0 && q.id > read && d(q) < ev.see).sort((a, b) => a.id - b.id)[0];
    if (f) {
      const first = !prowl || prowl.kind !== 'print';
      read = f.id;
      return { x: f.x, z: f.z, r: 1, kind: 'print', msg: first ? '👣 Ma sói phát hiện dấu chân!' : '' };
    }
  }
  function patrol(t, dt) {
    if (!isNight) window.msWolfFull = false;
    const on = !(window.msWolfFull && !window.msStunUntil) && isNight && window.msNight === undefined && !hunting && !window.msMatch && !window.msNoWolf,
      w = hunter.position,
      p = hero.position;
    if (!on) {
      hunter.visible = false;
      prowl = null;
      return;
    }
    if (!hunter.visible) {
      hunter.visible = true;
      placeWolf();
      say('🐺 Ma sói bắt đầu đi quanh làng...', 4);
    }
    if (window.msStunUntil) {
      if (Date.now() < window.msStunUntil) return;
      window.msStunUntil = 0;
      prowl = null;
      placeWolf();
    }
    if (!spirit && !hiding && !inside && Math.hypot(p.x - w.x, p.z - w.z) < ev.reach) {
      if (window.msShield && window.msShield(hunter)) return;
      setSpirit(true);
      say('💀 Bạn bị sói giết và hoá thành linh hồn.', 4);
    }
    const h = !spirit && !inside && window.noiseAt('me');
    if (h) {
      prowl = { x: h.x, z: h.z, r: 2, until: t + 8, clue: true };
      if (hiding && Math.hypot(p.x - w.x, p.z - w.z) < 3.2) {
        if (window.msShield && window.msShield(hunter)) return;
        window.msLeave();
        window.msDie(() => {
          setSpirit(true);
          say('💀 Sói nghe thấy tim bạn đập.', 4);
        });
        return;
      }
    }
    const dp = Math.hypot(p.x - w.x, p.z - w.z),
      off = Math.atan2(p.x - w.x, p.z - w.z) - hunter.rotation.y;
    /* thấy người chơi (trước mặt hoặc sát bên): bỏ việc đang làm, rượt đón đầu */
    if (!spirit && !hiding && !inside && (dp < ev.see * 0.5 || (dp < ev.see + 4 && Math.cos(off) > 0.4))) {
      const L = patrol.last,
        k = L && dt > 0 ? Math.min(0.7, dp / 12) / dt : 0;
      let x = p.x,
        z = p.z;
      if (k && dp > 4) {
        const u = p.x + Math.max(-5, Math.min(5, (p.x - L[0]) * k)),
          v = p.z + Math.max(-5, Math.min(5, (p.z - L[1]) * k));
        if (open2(p.x, p.z, u, v)) {
          x = u;
          z = v;
        }
      }
      if (!patrol.chasing) {
        snd('soi_rinh', 0.9, { cd: 5 });
        say('👁️ Ma sói thấy bạn! Chạy hoặc trốn đi!', 2);
        sniff = 0;
      }
      patrol.chasing = true;
      prowl = { x, z, r: 0.5, clue: true, until: t + 4, kind: 'seen' };
    } else patrol.chasing = false;
    patrol.last = [p.x, p.z];
    if (sniff > 0) {
      sniff -= dt;
      hunter.rotation.y += Math.sin(t * 4) * dt * 2;
      return;
    }
    if (!prowl || !prowl.clue) {
      const c = clue(t);
      if (c) {
        prowl = { ...c, clue: true, until: t + 8 };
        if (c.msg) say(c.msg, 2);
      }
    }
    if (!prowl) {
      const r = Math.random(),
        pool = HIDES.filter((h) => !(t - h.checked < 40) && Math.hypot(h.x - w.x, h.z - w.z) < 45),
        q = (pool.length ? pool : HIDES)[(Math.random() * (pool.length || HIDES.length)) | 0];
      q.checked = t;
      prowl =
        r < 0.35
          ? { x: (inside || p).x, z: (inside || p).z, r: 5, until: t + 12 }
          : { x: q.x, z: q.z, r: q.r, until: t + 12 };
    }
    const l = walkTo(hunter, prowl.x, prowl.z, patrol.chasing ? ev.wolf * 1.3 : ev.wolf, dt);
    w.y += Math.abs(Math.sin(t * 8)) * 0.12;
    (hunter.userData.limbs || []).forEach(([m, n]) => (m.rotation.x = Math.sin(t * 7) * 0.5 * n));
    if (l < prowl.r || t > prowl.until) {
      const trail = prowl.kind === 'print' || prowl.kind === 'seen';
      prowl = null;
      sniff = trail ? 0 : 2.5;
      if (!spirit && Math.hypot(p.x - w.x, p.z - w.z) < 10) say('👃 Ma sói đang đánh hơi gần bạn...', 2);
    }
  }
  const WORK = [P(300, 440), P(1130, 640), P(1040, 850), P(620, 430)],
    SHIRT = [0x4a7fc0, 0x5b9c6a, 0xc0884a, 0x8a62b8, 0xc8556a, 0x3f9aa0];
  /* dân làng dùng đúng mô hình của người chơi, chỉ đổi màu áo */
  const template = hero.clone(true),
    nightMat = new V.MeshToonMaterial({ color: 0x6b6880, gradientMap: grad }),
    crowd = [];
  {
    const drop = [];
    template.traverse((m) => {
      if (m.isLight || m.material === ghost) drop.push(m);
    });
    drop.forEach((m) => m.parent.remove(m));
    template.position.set(0, 0, 0);
    template.rotation.set(0, 0, 0);
  }
  function villager(hex) {
    const o = template.clone(true),
      main = new V.Color(hex),
      deep = main.clone().multiplyScalar(0.6),
      from = [new V.Color(RED), new V.Color(DARKRED)],
      to = [main, deep];
    o.traverse((m) => {
      if (!m.isMesh || (m.material !== toon && m.material !== glow)) return;
      m.userData = { skin: m.material === toon ? 1 : 2 };
      const g = m.geometry.clone(),
        a = g.attributes.color;
      for (let i = 0; i < a.count; i++)
        from.forEach((c, n) => {
          if (Math.abs(a.getX(i) - c.r) + Math.abs(a.getY(i) - c.g) + Math.abs(a.getZ(i) - c.b) < 0.02)
            a.setXYZ(i, to[n].r, to[n].g, to[n].b);
        });
      m.geometry = g;
    });
    o.legs = o.children.filter((c) => c.type === 'Group').slice(0, 2);
    crowd.push(o);
    return o;
  }
  window.msVillager = villager;
  function shadeCrowd() {
    for (let i = crowd.length; i--; ) if (!crowd[i].parent) crowd.splice(i, 1);
    crowd.forEach((o) => {
      if (o.dark === isNight) return;
      o.dark = isNight;
      o.traverse((m) => {
        const k = m.userData.skin;
        if (k) m.material = isNight ? nightMat : k === 1 ? toon : glow;
      });
    });
  }
  /* vị trí ngẫu nhiên an toàn: tránh sông hồ, đá, gốc cây, nhà và túi kẹt */
  let navOK = false,
    reach = null;
  const roomy = (x, z) =>
    edge(x, z) < 0.88 && waterD(x, z) > 2 && !solids.some((s) => Math.hypot(x - s[0], z - s[1]) < s[2] + 1.6);
  /* loang từ quảng trường: chỉ những ô đi bộ tới được */
  const flood = () => {
    if (!grid) buildGrid();
    reach = new Uint8Array(GW * GH);
    const q = [openCell(cellOf(PLAZA[0], PLAZA[1] + 6), PLAZA[0], PLAZA[1] + 6)];
    reach[q[0]] = 1;
    for (let h = 0; h < q.length; h++) {
      const k = q[h],
        i = k % GW;
      for (const n of [i > 0 ? k - 1 : -1, i < GW - 1 ? k + 1 : -1, k - GW, k + GW])
        if (n >= 0 && n < GW * GH && !grid[n] && !reach[n]) {
          reach[n] = 1;
          q.push(n);
        }
    }
  };
  const workAt = () => {
    if (navOK && !reach) flood();
    for (let t = 0; t < 80; t++) {
      const a = WORK[(Math.random() * WORK.length) | 0],
        x = a[0] + Math.random() * 14 - 7,
        z = a[1] + Math.random() * 14 - 7;
      if (roomy(x, z) && (!reach || reach[cellOf(x, z)])) return { x, z };
    }
    return { x: PLAZA[0] + Math.random() * 8 - 4, z: PLAZA[1] + 6 + Math.random() * 4 };
  };
  const folk = SHIRT.concat([
    0x2fa3a3, 0xd97b29, 0x7a9a2f, 0xb0457f, 0x3d6fd1, 0x8c5a3c, 0x6d6d86, 0xc9a227, 0x934bd0,
  ])
    .slice(0, 15)
    .map((c) => {
      const o = villager(c),
        a = workAt();
      o.position.set(a.x, hill(a.x, a.z), a.z);
      S.add(o);
      return { o, c, to: a, busy: 0, spot: null, inHide: false, stuck: 0 };
    });
  /* ---------- AI: đi theo đường làng và qua cầu ---------- */
  window.msFolk = folk;
  const nodes = [];
  PATHS.forEach((l) => {
    let prev = null;
    l.forEach((q) => {
      let n = nodes.find((m) => Math.hypot(m.x - q[0], m.z - q[1]) < 3);
      if (!n) {
        n = { x: q[0], z: q[1], link: new Set() };
        nodes.push(n);
      }
      if (prev && prev !== n) {
        n.link.add(prev);
        prev.link.add(n);
      }
      prev = n;
    });
  });
  const dry = (ax, az, bx, bz) => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.5);
    for (let i = 1; i < n; i++) {
      const x = ax + ((bx - ax) * i) / n,
        z = az + ((bz - az) * i) / n;
      if (waterD(x, z) < 0.3 && !onBridge(x, z)) return false;
    }
    return true;
  };
  function route(a, tx, tz) {
    if (dry(a.x, a.z, tx, tz)) return [[tx, tz]];
    const near = (x, z) => {
      const l = nodes.slice().sort((m, n) => Math.hypot(m.x - x, m.z - z) - Math.hypot(n.x - x, n.z - z));
      return l.find((n) => dry(x, z, n.x, n.z)) || l[0];
    };
    const from = near(a.x, a.z),
      end = near(tx, tz),
      cost = new Map([[from, 0]]),
      back = new Map(),
      open = [from];
    while (open.length) {
      open.sort((m, n) => cost.get(m) - cost.get(n));
      const c = open.shift();
      if (c === end) break;
      c.link.forEach((n) => {
        const d = cost.get(c) + Math.hypot(n.x - c.x, n.z - c.z);
        if (!(cost.get(n) <= d)) {
          cost.set(n, d);
          back.set(n, c);
          open.push(n);
        }
      });
    }
    const out = [[tx, tz]];
    for (let n = end; n; n = back.get(n)) out.unshift([n.x, n.z]);
    return out;
  }
  /* tìm đường A* trên lưới: vòng qua nhà, cây, đá, sông; qua được cầu */
  const CELL = 1,
    GW = 192,
    GH = 164,
    X0 = -96,
    Z0 = -82;
  let grid = null;
  function buildGrid() {
    grid = new Uint8Array(GW * GH);
    for (let j = 0; j < GH; j++)
      for (let i = 0; i < GW; i++) {
        const x = X0 + i * CELL,
          z = Z0 + j * CELL;
        if (edge(x, z) > 0.93 || (waterD(x, z) < 0.3 && !onBridge(x, z))) grid[j * GW + i] = 1;
      }
    solids.forEach(([x, z, r]) => {
      const m = r + 0.45;
      for (let j = Math.ceil((z - m - Z0) / CELL); j <= (z + m - Z0) / CELL; j++)
        for (let i = Math.ceil((x - m - X0) / CELL); i <= (x + m - X0) / CELL; i++)
          if (i >= 0 && j >= 0 && i < GW && j < GH && Math.hypot(X0 + i * CELL - x, Z0 + j * CELL - z) < m)
            grid[j * GW + i] = 1;
    });
  }
  const cellOf = (x, z) =>
    Math.max(0, Math.min(GH - 1, Math.round((z - Z0) / CELL))) * GW +
    Math.max(0, Math.min(GW - 1, Math.round((x - X0) / CELL)));
  const at = (k) => [X0 + (k % GW) * CELL, Z0 + ((k / GW) | 0) * CELL];
  navOK = true;
  /* ô trống GẦN điểm cần tới nhất (không lấy đại ô đầu tiên, dễ rơi sang bên kia vật cản) */
  function openCell(k, px, pz) {
    if (!grid[k]) return k;
    for (let r = 1; r < 14; r++) {
      let best = -1,
        bd = 1e9;
      for (let a = 0; a < 6.28; a += 0.3) {
        const [x, z] = at(k),
          n = cellOf(x + Math.cos(a) * r, z + Math.sin(a) * r);
        if (grid[n]) continue;
        const [u, w] = at(n),
          d = Math.hypot(u - px, w - pz);
        if (d < bd) {
          bd = d;
          best = n;
        }
      }
      if (best >= 0) return best;
    }
    return k;
  }
  /* đoạn thẳng có đi được thật không (theo đúng bán kính vật cản và sông) */
  function open2(ax, az, bx, bz) {
    const L = Math.hypot(bx - ax, bz - az),
      n = Math.ceil(L / 0.5) || 1,
      mx = (ax + bx) / 2,
      mz = (az + bz) / 2,
      near = solids.filter((q) => Math.hypot(q[0] - mx, q[1] - mz) < L / 2 + q[2] + 0.5);
    for (let i = 1; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n,
        z = az + ((bz - az) * i) / n;
      if (
        edge(x, z) > 0.93 ||
        (waterD(x, z) < 0.3 && !onBridge(x, z)) ||
        near.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2] + 0.35)
      )
        return false;
    }
    return true;
  }
  const clear = (ax, az, bx, bz) => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.4);
    for (let i = 1; i <= n; i++)
      if (grid[cellOf(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n)]) return false;
    return true;
  };
  function findPath(ax, az, bx, bz) {
    if (!grid) buildGrid();
    const s0 = openCell(cellOf(ax, az), ax, az),
      e = openCell(cellOf(bx, bz), bx, bz);
    const cost = new Float32Array(GW * GH).fill(1e9),
      from = new Int32Array(GW * GH).fill(-1),
      heap = [[0, s0]];
    cost[s0] = 0;
    const ex = e % GW,
      ey = (e / GW) | 0;
    let best = s0,
      bh = 1e9;
    const push = (q) => {
      let i = heap.push(q) - 1;
      while (i) {
        const p = (i - 1) >> 1;
        if (heap[p][0] <= q[0]) break;
        heap[i] = heap[p];
        i = p;
      }
      heap[i] = q;
    };
    const pop = () => {
      const top = heap[0],
        q = heap.pop();
      if (heap.length) {
        let i = 0;
        for (;;) {
          let c = 2 * i + 1;
          if (c >= heap.length) break;
          if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
          if (heap[c][0] >= q[0]) break;
          heap[i] = heap[c];
          i = c;
        }
        heap[i] = q;
      }
      return top;
    };
    while (heap.length) {
      const c = pop()[1];
      if (c === e) {
        best = e;
        break;
      }
      const cx = c % GW,
        cy = (c / GW) | 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const x = cx + dx,
            y = cy + dy;
          if (x < 0 || y < 0 || x >= GW || y >= GH) continue;
          const n = y * GW + x;
          if (grid[n] || (dx && dy && (grid[cy * GW + x] || grid[y * GW + cx])))
            continue; /* phạt nhẹ ô sát vật cản để khỏi đi cà vào tường, gốc cây */
          const d =
            cost[c] +
            (dx && dy ? 1.414 : 1) +
            (grid[n - 1] || grid[n + 1] || grid[n - GW] || grid[n + GW] ? 0.6 : 0);
          if (d >= cost[n]) continue;
          cost[n] = d;
          from[n] = c;
          const h = Math.hypot(x - ex, y - ey);
          if (h < bh) {
            bh = h;
            best = n;
          }
          push([d + h, n]);
        }
    }
    const cells = [];
    for (let c = best; c >= 0 && c !== s0; c = from[c]) cells.push(c);
    const pts = cells.reverse().map(at),
      out = [];
    let x = ax,
      z = az;
    for (let i = 0; i < pts.length; ) {
      let j = Math.min(pts.length - 1, i + 30);
      while (j > i && !clear(x, z, pts[j][0], pts[j][1])) j--;
      out.push(pts[j]);
      [x, z] = pts[j];
      i = j + 1;
    }
    if (open2(x, z, bx, bz)) out.push([bx, bz]);
    return out;
  }
  function walkTo(o, tx, tz, v, dt) {
    const c = o.position;
    o.repath = (o.repath || 0) - dt;
    /* thấy đường thẳng thì đi thẳng, bám mục tiêu mượt, không khựng chờ tính lại */
    if (Math.hypot(tx - c.x, tz - c.z) < 22 && open2(c.x, c.z, tx, tz)) {
      o.way = [[tx, tz]];
      o.goal = [tx, tz];
      o.end = [tx, tz];
    } else if (
      !o.way ||
      (!o.way.length && o.repath <= 0) ||
      (Math.hypot(o.goal[0] - tx, o.goal[1] - tz) > 2 && o.repath <= 0)
    ) {
      o.goal = [tx, tz];
      o.way = findPath(c.x, c.z, tx, tz);
      o.end = o.way.length ? o.way[o.way.length - 1] : [c.x, c.z];
      o.repath = 0.6;
    }
    let step = v * dt;
    const w = o.way;
    while (w.length && step > 0) {
      const dx = w[0][0] - c.x,
        dz = w[0][1] - c.z,
        l = Math.hypot(dx, dz);
      if (l <= step) {
        c.x = w[0][0];
        c.z = w[0][1];
        step -= l;
        w.shift();
      } else {
        c.x += (dx / l) * step;
        c.z += (dz / l) * step;
        step = 0;
        o.rotation.y = Math.atan2(dx, dz);
      }
    }
    c.y = onBridge(c.x, c.z) ? 0.05 : hill(c.x, c.z);
    if (w.length > 1) return 99;
    /* đích nằm trong vật cản: đã tới sát nhất có thể thì coi như tới nơi, không đứng ì */
    if (
      !w.length &&
      Math.hypot(c.x - o.end[0], c.z - o.end[1]) < 0.3 &&
      Math.hypot(tx - o.end[0], tz - o.end[1]) < 3
    )
      return 0;
    return Math.hypot(tx - c.x, tz - c.z);
  }
  window.msOpen = open2;
  window.msWalk = walkTo;
  /* ---------- biểu cảm và hoạt ảnh ---------- */
  const T = [
      '@@A:a001.webp@@',
      '@@A:a002.webp@@',
      '@@A:a003.webp@@',
      '@@A:a004.webp@@',
      '@@A:a005.webp@@',
      '@@A:a006.webp@@',
      '@@A:a007.webp@@',
      '@@A:a008.webp@@',
      '@@A:a009.webp@@',
      '@@A:a010.webp@@',
      '@@A:a011.webp@@',
      '@@A:a012.webp@@',
      '@@A:a013.webp@@',
      '@@A:a014.webp@@',
      '@@A:a015.webp@@',
      '@@A:a016.webp@@',
      '@@A:a017.webp@@',
      '@@A:a018.webp@@',
      '@@A:a019.webp@@',
      '@@A:a020.webp@@',
      '@@A:a021.webp@@',
      '@@A:a022.webp@@',
      '@@A:a023.webp@@',
      '@@A:a024.webp@@',
      '@@A:a025.webp@@',
      '@@A:a026.webp@@',
      '@@A:a027.webp@@',
      '@@A:a028.webp@@',
      '@@A:a029.webp@@',
      '@@A:a030.webp@@',
      '@@A:a031.webp@@',
      '@@A:a032.webp@@',
    ],
    STK = {};
  Object.entries({
    '👋': 26,
    '💬': 18,
    '👀': 8,
    '😱': 16,
    '❗': 6,
    '❓': 7,
    '💃': 4,
    '🎵': 4,
    '🎉': 30,
    '👏': 29,
    '😄': 0,
    '🙂': 1,
    '😌': 13,
    '😴': 14,
    '😂': 5,
    '😢': 12,
    '❤️': 3,
    '✋': 28,
    '🎁': 27,
    '🫂': 19,
    '😳': 15,
    '✨': 1,
    '🥰': 3,
    '💢': 10,
    '💀': 17,
  }).forEach(([c, i]) => (STK[c] = T[i]));
  [2, 9, 11, 20, 21, 22, 23, 24, 25, 31].forEach((i) => (STK['st' + i] = T[i]));
  Object.assign(STK, { '🔨': '@@A:a033.webp@@', '🪑': '@@A:a034.webp@@', '🙇': '@@A:a035.webp@@', '👉': '@@A:a036.webp@@' });
  const emoTex = {};
  function emote(o, ch, sec) {
    if (!emoTex[ch] && STK[ch]) emoTex[ch] = new V.TextureLoader().load(STK[ch]);
    if (!emoTex[ch]) {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const x = c.getContext('2d');
      x.font = '46px sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(ch, 32, 36);
      emoTex[ch] = new V.CanvasTexture(c);
    }
    if (!o.emo) {
      o.emo = new V.Sprite(new V.SpriteMaterial({ depthTest: false, transparent: true }));
      o.emo.scale.set(1.4, 1.4, 1);
      o.emo.position.y = 5.3;
      o.add(o.emo);
    }
    o.emo.material.map = emoTex[ch];
    o.emo.scale.setScalar(STK[ch] ? 2.1 : 1.4);
    o.emo.scale.z = 1;
    o.emo.visible = true;
    o.emoT = sec;
    if (o === hero) myEmo = { c: ch, s: sec, n: Date.now() };
  }
  let myEmo = null,
    myToss = null;
  window.msLook = () => {
    const o = {};
    if (myEmo) o.e = myEmo;
    if (myToss) o.t = myToss;
    if (pose) o.p = pose;
    if (hunting) o.w = 1;
    if (spirit) o.s = 1;
    return o;
  };
  window.msShow = (o, l, w) => {
    const u = o.userData,
      en = l.e ? l.e.n : 0,
      tn = l.t ? l.t.n : 0;
    if (u.en === undefined) {
      u.en = en;
      u.tn = tn;
    }
    if (en !== u.en) {
      u.en = en;
      if (l.e) emote(o, l.e.c, l.e.s);
    }
    if (tn !== u.tn) {
      u.tn = tn;
      if (l.t) {
        const t = l.t,
          r = rock.clone(),
          b = performance.now();
        r.visible = true;
        S.add(r);
        snd('nem_da', 0.4, { wait: 0.6 });
        const step = () => {
          const k = Math.min(1, (performance.now() - b) / 700);
          r.position.set(
            t.x0 + (t.x - t.x0) * k,
            t.y0 + (t.y - t.y0) * k + Math.sin(k * Math.PI) * 4,
            t.z0 + (t.z - t.z0) * k,
          );
          k < 1 ? requestAnimationFrame(step) : S.remove(r);
        };
        step();
      }
    }
    o.act = l.p || '';
    if (!!l.w !== !!u.beast) {
      if (l.w) {
        u.hid = o.children.filter((c) => !c.isSprite && c.visible);
        u.hid.forEach((c) => (c.visible = false));
        u.beast = werewolf();
        o.add(u.beast);
      } else {
        o.remove(u.beast);
        u.beast = null;
        u.hid.forEach((c) => (c.visible = true));
      }
    }
    if (u.beast && u.beast.userData.limbs)
      u.beast.userData.limbs.forEach((q) => (q[0].rotation.x = w * q[1]));
    if (l.s)
      o.traverse((m) => {
        if (!m.isMesh || m.material === soulMat) return;
        if (m.material.side === V.BackSide) {
          if (m.visible) {
            m.userData.out = 1;
            m.visible = false;
          }
        } else {
          m.userData.solid = m.material;
          m.material = soulMat;
        }
      });
    else if (u.soul)
      o.traverse((m) => {
        if (m.userData.solid) {
          m.material = m.userData.solid;
          delete m.userData.solid;
        }
        if (m.userData.out) {
          m.visible = true;
          delete m.userData.out;
        }
      });
    u.soul = !!l.s;
  };
  function animate(dt, t) {
    crowd.forEach((o) => {
      const p = o.position;
      if (!o.arms) {
        o.arms = o.children.filter((c) => c.type === 'Group').slice(2, 4);
        o.tilt = o.arms.map((a) => a.rotation.z);
        o.rotation.order = 'YXZ';
        o.last = p.clone();
        o.yaw = o.aim = o.rotation.y;
        o.phase = Math.random() * 6;
        o.spd = 0;
      }
      if (o.emo && o.emo.visible && (o.emoT -= dt) <= 0) o.emo.visible = false;
      const moved = Math.hypot(p.x - o.last.x, p.z - o.last.z);
      o.last.copy(p);
      o.spd += ((moved < 2 ? moved / Math.max(dt, 0.001) : 0) - o.spd) * Math.min(1, dt * 10);
      if (o.hung || Math.abs(o.rotation.z) > 0.5) return;
      if (o.rotation.y !== o.set) o.aim = o.rotation.y;
      let d = o.aim - o.yaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      o.yaw += d * Math.min(1, dt * 9);
      const v = o.spd,
        amp = Math.min(1, v / 4);
      o.phase += dt * (v > 0.3 ? 4 + v * 1.3 : 0);
      const sw = Math.sin(o.phase) * amp;
      let off = 0,
        ax = [-sw * 0.8, sw * 0.8],
        az = [0, 0];
      if (v < 0.3) {
        if (o.act === 'look') off = Math.sin(t * 1.8 + o.phase) * 0.9;
        if (o.act === 'work')
          ax = [-1.3 + Math.sin(t * 9 + o.phase) * 0.6, -1.3 - Math.sin(t * 9 + o.phase) * 0.6];
        if (o.act === 'chat')
          ax = [
            Math.min(0, Math.sin(t * 3 + o.phase)) * 0.9,
            Math.min(0, Math.sin(t * 2.3 + o.phase * 2)) * 0.9,
          ];
        if (o.act === 'wave') az = [0, 2 + Math.sin(t * 11) * 0.4];
      }
      const lean =
        v < 0.3 || o.haul ? actAnim(o, t, ax, az) : actAnim({ act: '', userData: o.userData }, t, ax, az);
      o.rotation.y = o.set = o.yaw + off;
      o.rotation.x = (v > 5 ? 0.2 : v * 0.015) + lean;
      o.scale.y =
        1 + (v > 0.3 ? Math.abs(Math.cos(o.phase)) * 0.05 * amp : Math.sin(t * 2.2 + o.phase) * 0.012);
      o.legs[0].rotation.x = sw * 0.9;
      o.legs[1].rotation.x = -sw * 0.9;
      o.arms.forEach((a, i) => {
        a.rotation.x = ax[i];
        a.rotation.z = o.tilt[i] + az[i];
      });
      const w = o.userData.w;
      if (w && w.userData.limbs) w.userData.limbs.forEach((q) => (q[0].rotation.x = sw * 0.6 * q[1]));
    });
  }
  function release(n) {
    if (n.spot && n.inHide) n.spot.who = 0;
    n.spot = null;
    n.inHide = false;
  }
  function villagers(t, dt) {
    if (window.msWait) {
      folk.forEach((n) => (n.o.visible = false));
      return;
    }
    if (window.msNight !== undefined) {
      folk.forEach((n) => {
        release(n);
        n.o.visible = false;
      });
      wasNight = false;
      return;
    }
    if (isNight !== wasNight) {
      wasNight = isNight;
      folk.forEach((n) => {
        release(n);
        n.o.visible = true;
        n.busy = 0;
        n.stuck = 0;
        /* ban đêm ai cũng giống nhau */
        if (isNight) {
          const free = HIDES.filter(
            (q) => q !== hiding && !q.who && !folk.some((m) => m.spot === q && q.name !== 'căn nhà'),
          ).sort(
            (a, b) =>
              Math.hypot(a.x - n.o.position.x, a.z - n.o.position.z) -
              Math.hypot(b.x - n.o.position.x, b.z - n.o.position.z),
          );
          n.spot = free[(Math.random() * Math.min(4, free.length)) | 0] || null;
        } else n.to = workAt();
      });
    }
    folk.forEach((n, i) => {
      const q = window.msSeats && !window.msHost && !n.human && !n.held && window.msBots && window.msBots[i];
      if (q) {
        if (n.dead) return;
        const o = n.o,
          p = o.position,
          far = Math.hypot(q[0] - p.x, q[1] - p.z),
          sw = far > 0.08 ? Math.sin(performance.now() / 90) * 0.6 : 0;
        p.x += (q[0] - p.x) * (far > 8 ? 1 : 0.2);
        p.z += (q[1] - p.z) * (far > 8 ? 1 : 0.2);
        p.y = hill(p.x, p.z);
        o.rotation.y = q[2];
        o.visible = !!q[3];
        if (!!o.userData.w !== !!q[4] && window.msForm) window.msForm(n, !!q[4]);
        o.act = q[5] || '';
        o.legs.forEach((l, j) => (l.rotation.x = j ? -sw : sw));
        return;
      }
      if (n.wolfAI || n.held || n.human) return;
      const o = n.o,
        me = o.position,
        pl = spirit ? { x: 1e9, z: 1e9 } : hero.position;
      if (!o.visible) {
        if (!isNight) o.visible = true;
        return;
      }
      if (n.dead > 0) {
        n.dead -= dt;
        if (n.dead <= 0) {
          n.dead = 0;
          o.rotation.z = 0;
          o.scale.set(1, 1, 1);
          const a = workAt();
          me.set(a.x, hill(a.x, a.z), a.z);
          n.to = workAt();
          n.busy = 1;
          n.night = null;
          if (isNight) n.spot = HIDES[(Math.random() * HIDES.length) | 0];
        }
        return;
      }
      if (hunting && !inside) {
        const dx = me.x - pl.x,
          dz = me.z - pl.z,
          d = Math.hypot(dx, dz) || 1;
        if (d < 14 || n.scare > 0) {
          n.scare = d < 14 ? 2 : n.scare - dt;
          n.busy = 0;
          n.mate = null;
          o.act = '';
          if (!(o.emoT > 0)) {
            emote(o, '😱', 1.5);
            if (d < 9 && Math.random() < 0.3) sfx('scream');
          }
          let x = me.x + (dx / d) * 10,
            z = me.z + (dz / d) * 10;
          if (edge(x, z) > 0.88 || waterD(x, z) < 1) {
            x = me.x - (dz / d) * 10;
            z = me.z + (dx / d) * 10;
          }
          walkTo(o, x, z, 8, dt);
          return;
        }
      }
      if (n.pace === undefined) {
        n.pace = 3 + Math.random() * 1.5;
        n.busy = Math.random() * 2;
      }
      if (isNight) {
        const q = n.spot;
        o.act = '';
        if (!q) return;
        if (n.night !== q) {
          n.night = q;
          n.delay = Math.random() * 2.5;
          emote(o, '❗', 1.5);
        }
        if ((n.delay -= dt) > 0) {
          o.act = 'look';
          return;
        }
        const scared = hunter.visible && Math.hypot(hunter.position.x - me.x, hunter.position.z - me.z) < 16;
        if (scared && !(o.emoT > 0)) emote(o, '😱', 1);
        const l = walkTo(o, q.x, q.z, scared ? 9 : 6, dt);
        n.stuck += dt;
        if (l < q.r - 0.8 || n.stuck > 20) {
          if (q === hiding) {
            n.spot = HIDES.find((h) => h.name === 'căn nhà' && h !== hiding);
            n.stuck = 0;
            return;
          }
          o.visible = false;
          n.inHide = true;
          if (q.name !== 'căn nhà') q.who = 1;
        }
        return;
      }
      n.night = null;
      const dp = Math.hypot(pl.x - me.x, pl.z - me.z);
      if (n.busy > 0) {
        n.busy -= dt;
        const m = n.mate;
        if (m) o.rotation.y = Math.atan2(m.o.position.x - me.x, m.o.position.z - me.z);
        else if (o.act === 'wave') o.rotation.y = Math.atan2(pl.x - me.x, pl.z - me.z);
        if (n.busy <= 0) {
          n.mate = null;
          o.act = '';
          n.run = Math.random() < 0.2;
          const r = Math.random(),
            friend = folk.find(
              (f, j) =>
                j !== i && f.o.visible && Math.hypot(f.o.position.x - me.x, f.o.position.z - me.z) < 30,
            );
          n.plan = r < 0.6 ? 'work' : r < 0.78 && friend ? 'chat' : r < 0.85 ? 'follow' : 'look';
          n.pal = friend;
          if (n.haul) n.plan = 'work';
          const s = n.haul
            ? DROP
            : Math.random() < 0.25
              ? n.post
              : ACTS.filter((a) => a.kind !== 'drop')[(Math.random() * (ACTS.length - 1)) | 0];
          n.to = n.plan === 'work' && s ? s : workAt();
          n.stuck = 0;
        }
        return;
      }
      if (dp < 4 && !(n.greet > t)) {
        n.greet = t + 25;
        n.busy = 1.8;
        o.act = 'wave';
        emote(o, '👋', 1.8);
        return;
      }
      let to = n.to;
      if (n.plan === 'chat' && n.pal && n.pal.o.visible)
        to = { x: n.pal.o.position.x + 2, z: n.pal.o.position.z };
      if (n.plan === 'follow' && !inside && !spirit) to = pl;
      n.stuck += dt;
      const l = walkTo(o, to.x, to.z, n.run ? 7.5 : n.pace, dt);
      if (l < (n.plan === 'follow' ? 5 : 1.8) || n.stuck > (n.plan === 'follow' ? 9 : 45)) {
        if (n.plan === 'work') arrive(n);
        o.act = n.plan === 'work' ? 'work' : n.plan === 'chat' ? 'chat' : 'look';
        n.busy = o.act === 'work' ? 6 + Math.random() * 6 : 2 + Math.random() * 4;
        if (o.act === 'work' && n.job) o.rotation.y = Math.PI;
        if (o.act === 'chat' && n.pal) {
          n.mate = n.pal;
          n.pal.mate = n;
          n.pal.busy = n.busy;
          n.pal.o.act = 'chat';
          emote(o, '💬', n.busy);
          emote(n.pal.o, '❓', n.busy);
        } else
          emote(o, o.act === 'work' ? n.to.icon || (n.job ? n.job.icon : '🔨') : '👀', 2),
            o.act === 'work' && n.to.act && ((o.act = n.to.act), (o.rotation.y = n.to.face ?? Math.PI));
      }
    });
  }
  function life(t, dt) {
    shards.forEach((q) => {
      if (q.t <= 0) return;
      q.t -= dt;
      q.v.y -= 20 * dt;
      q.m.position.addScaledVector(q.v, dt);
      q.m.rotation.x += dt * 9;
      if (q.t <= 0) q.m.visible = false;
    });
    villagers(t, dt);
    traces(t, dt);
  }
