  /* ---------- smoothness, haptics, help ---------- */
  let fpsT = 0,
    fpsN = 0,
    ratio = gfxRatio();
  /* LOD: chia cây cỏ thành ô; ngoài tầm nhìn thì không vẽ, ở xa thì bỏ viền và thưa cỏ */
  {
    const CELL = 48,
      info = new WeakMap(),
      hid = [],
      sp = new V.Sphere(),
      bx = new V.Box3(),
      chunks = [],
      fr = new V.Frustum(),
      pm = new V.Matrix4(),
      m = new V.Matrix4(),
      draw = R.render;
    let frame = 0;
    const build = () =>
      DETAIL.forEach(([src, full]) => {
        if (!src.parent) return;
        const total = full > 0 ? full : src.instanceMatrix.count;
        if (total < 80) return;
        const cells = {};
        for (let i = 0; i < total; i++) {
          src.getMatrixAt(i, m);
          const e = m.elements;
          if (!e[0] && !e[2]) continue;
          (cells[Math.floor(e[12] / CELL) + ',' + Math.floor(e[14] / CELL)] ||= []).push(m.clone());
        }
        for (const k in cells) {
          const list = cells[k],
            c = new V.InstancedMesh(src.geometry, src.material, list.length),
            box = new V.Box3();
          list.forEach((q, i) => {
            c.setMatrixAt(i, q);
            box.expandByPoint(new V.Vector3().setFromMatrixPosition(q));
          });
          c.castShadow = src.castShadow;
          c.frustumCulled = false;
          const ball = box.getBoundingSphere(new V.Sphere());
          ball.radius += 9;
          S.add(c);
          chunks.push({ c, ball, full, n: list.length });
        }
        S.remove(src);
      });
    const measure = (o) => {
      let c = info.get(o);
      if (c && c.n === o.children.length) return c;
      c = { n: o.children.length, r: 0, off: null };
      if (o.isMesh) {
        const g = o.geometry;
        g.boundingSphere || g.computeBoundingSphere();
        c.off = g.boundingSphere.center;
        c.r = g.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z);
      } else {
        bx.setFromObject(o);
        if (!bx.isEmpty()) {
          bx.getBoundingSphere(sp);
          c.r = sp.radius + sp.center.distanceTo(o.position);
        }
      }
      info.set(o, c);
      return c;
    };
    /* chỉ ẩn trong lúc vẽ rồi trả lại ngay, nên không đụng tới logic game */
    const cull = (cm) => {
      cm.updateMatrixWorld();
      fr.setFromProjectionMatrix(pm.multiplyMatrices(cm.projectionMatrix, cm.matrixWorldInverse));
      const max = S.fog.far > 500 ? 1e9 : [80, 115, 175][CU.far ?? level()];
      for (const o of S.children) {
        if (!o.visible || o.isInstancedMesh || o.isLight || !(o.isMesh || o.isGroup)) continue;
        const c = measure(o);
        if (!c.r || c.r > 18) continue;
        if (c.off) sp.center.copy(c.off).applyMatrix4(o.matrixWorld);
        else sp.center.copy(o.position);
        sp.radius = c.r + 6;
        if (!fr.intersectsSphere(sp) || cm.position.distanceTo(sp.center) - sp.radius > max) {
          o.visible = false;
          hid.push(o);
        }
      }
    };
    R.render = (sc, cm) => {
      if (sc === S) {
        if (CU.fps) {
          const t = performance.now();
          if (t - (R.msLast || 0) < 1000 / CU.fps - 4) return;
          R.msLast = t;
        }
        window.msDraws = (window.msDraws || 0) + 1;
        if (++frame === 5) build();
        if (chunks.length) {
          cm.updateMatrixWorld();
          fr.setFromProjectionMatrix(pm.multiplyMatrices(cm.projectionMatrix, cm.matrixWorldInverse));
          const lv = level();
          for (const { c, ball, full, n } of chunks) {
            const d = cm.position.distanceTo(ball.center) - ball.radius;
            let on = fr.intersectsSphere(ball);
            if (on && full === 0)
              on = CU.line === false ? false : lv === 2 ? d < 110 : (lv === 1 || !!CU.line) && d < 55;
            const vl = CU.veg ?? lv;
            if (full > 0)
              c.count =
                vl === 2 ? n : vl === 1 ? (d < 60 ? n : Math.ceil(n / 3)) : d < 45 ? Math.ceil(n / 4) : 0;
            c.visible = on;
          }
        }
      }
      const main = sc === S;
      if (main) {
        R.shadowMap.autoUpdate = level() === 2;
        if (level() < 2 && frame % 2 === 0) R.shadowMap.needsUpdate = true;
        if (window.msCull !== false && frame > 5) cull(cm);
      }
      if (main && window.msWarm) window.msWarm(sc, hid);
      try {
        draw.call(R, sc, cm);
      } finally {
        if (main) {
          window.msCulled = hid.length;
          for (const o of hid) o.visible = true;
          hid.length = 0;
        }
      }
      window.msStats = [R.info.render.triangles, R.info.render.calls, chunks.length];
    };
  }
  window.msGfx = (v) => {
    if (v === undefined) return GM;
    if (v !== GM) {
      for (const k of ['res', 'sh', 'line', 'veg', 'far']) delete CU[k];
      try {
        localStorage.setItem('msGfxC', JSON.stringify(CU));
      } catch (e) {}
    }
    GM = v;
    try {
      localStorage.setItem('msGfx', v);
    } catch (e) {}
    LOW = level() === 0;
    detail();
    ratio = gfxRatio();
    fpsT = fpsN = 0;
    R.setPixelRatio(ratio);
    R.shadowMap.enabled = CU.sh ?? !LOW;
    sun.castShadow = true;
    const n = 1024;
    sun.shadow.mapSize.set(n, n);
    if (sun.shadow.map) {
      sun.shadow.map.dispose();
      sun.shadow.map = null;
    }
    S.traverse((o) => {
      if (o.material) [].concat(o.material).forEach((m) => (m.needsUpdate = true));
    });
    size();
  };
  function autoQuality(dt) {
    if (document.hidden || GM !== 'auto' || CU.res != null || CU.sh != null || CU.fps) return;
    fpsT += dt;
    fpsN++;
    if (fpsT < 3) return;
    const fps = fpsN / fpsT;
    fpsT = fpsN = 0;
    if (fps < 30 && ratio > 1) {
      ratio = Math.max(1, ratio - 0.25);
      R.setPixelRatio(ratio);
      size();
    } else if (fps < 24 && sun.castShadow) sun.castShadow = false;
  }
  const buzz = (v) => {
    try {
      navigator.vibrate && navigator.vibrate(v);
    } catch (e) {}
  };
  {
    const c0 = caught;
    caught = function (msg) {
      buzz([200, 80, 200]);
      return c0.apply(this, arguments);
    };
    const f0 = finish;
    finish = function (d) {
      buzz(60);
      return f0.apply(this, arguments);
    };
    $('act').addEventListener('pointerdown', () => buzz(20));
    const h = document.createElement('button'),
      box = document.createElement('div');
    h.className = 'p';
    h.id = 'help';
    h.textContent = '?';
    box.className = 'p';
    box.style.cssText =
      'left:50%;top:50%;transform:translate(-50%,-50%);width:min(320px,90vw);padding:18px;z-index:9;display:none;font-size:14px;line-height:1.6;background:#261a3a';
    box.innerHTML =
      '<b>Cách chơi</b><br>🕹️ Kéo joystick để đi, giữ <b>Chạy</b> để đi nhanh.<br>➤ Theo mũi tên vàng tới công trình.<br>🚪 Lại gần cửa hoặc chỗ trốn rồi bấm nút hiện ra.<br>📜 Làm đủ 4 nhiệm vụ.<br>🌙 Ban đêm hãy cẩn thận.<br><i>Chạm vào bảng này để đóng.</i>';
    document.body.append(h, box);
    h.onclick = () => (box.style.display = 'block');
    box.onclick = () => (box.style.display = 'none');
  }
  /* ---------- âm thanh hành động ---------- */
  const sfx = (name) => {
    if (!AC || muted || AC.state !== 'running') return;
    const m = SFX_MAP[name];
    if (m && snd(...m)) return;
    if (name === 'chew') {
      burst(500 + Math.random() * 500, 0.35, 0.1);
      tone(120, 0.15, 0.14, 'square', 0, 70);
    }
    if (name === 'howl') {
      tone(260, 0.7, 0.16, 'sawtooth', 0, 620);
      tone(620, 1.6, 0.14, 'sawtooth', 0.65, 300);
      tone(310, 1.8, 0.08, 'sine', 0.6, 160);
    }
    if (name === 'bite') {
      burst(700, 0.6, 0.18);
      burst(2200, 0.35, 0.09);
      tone(130, 0.4, 0.22, 'sawtooth', 0, 55);
    }
    if (name === 'scream') tone(900, 0.45, 0.09, 'square', 0.08, 1700);
    if (name === 'pop') {
      tone(520, 0.12, 0.12, 'sine', 0, 940);
      tone(940, 0.14, 0.08, 'sine', 0.1, 1200);
    }
    if (name === 'door') {
      tone(110, 0.35, 0.14, 'triangle', 0, 70);
      burst(400, 0.2, 0.15);
    }
    if (name === 'beat') {
      tone(70, 0.14, 0.3);
      tone(60, 0.16, 0.22, 'sine', 0.2);
    }
  };
  /* ---------- biểu cảm của người chơi ---------- */
  const EMOTES = { '👋': 'wave', '💬': 'chat', '🔨': 'work', '👀': 'look', '😱': '', '❗': '' };
  let pose = '',
    poseT = 0,
    hunting = false,
    prey = null,
    bites = 0,
    stunEnd = 0,
    stunAt = null,
    beatT = 0,
    wasDark = false,
    wasInside = false;
  hero.legs = legs;
  crowd.push(hero);
  const ui = (tag, id, text) => {
    const e = document.createElement(tag);
    e.id = id;
    e.className = 'p';
    e.textContent = text;
    document.body.appendChild(e);
    return e;
  };
  const emoBar = ui('div', 'emobar', ''),
    emoBtn = ui('button', 'emo', '😊'),
    wolfBtn = ui('button', 'wolf', 'Hoá sói'),
    biteBtn = ui('button', 'bite', '');
  emoBtn.className = wolfBtn.className = 'p b';
  biteBtn.hidden = true;
  emoBar.style.display = 'none';
  emoBtn.onclick = () => (emoBar.style.display = emoBar.style.display === 'none' ? 'flex' : 'none');
  Object.keys(EMOTES).forEach((ch) => {
    const b = document.createElement('button');
    b.textContent = ch;
    emoBar.appendChild(b);
    b.onclick = () => {
      emoBar.style.display = 'none';
      if (hunting) return;
      emote(hero, ch, 2.5);
      pose = EMOTES[ch];
      poseT = 2.5;
      sfx('pop');
      if (ch === '👋' && !spirit)
        folk.forEach((n) => {
          if (!isNight && n.o.visible && !n.dead && n.o.position.distanceTo(hero.position) < 12) {
            n.busy = 2;
            n.mate = null;
            n.o.act = 'wave';
            emote(n.o, '👋', 2);
          }
        });
    };
  });
  /* ---------- hoá sói ---------- */
  let beast = null,
    hidden = [];
  /* luật sói: mỗi đêm cắn tối đa QUOTA người (role sau này có thể đổi msQuota), đêm thứ 3, 6, 9… là trăng máu */
  let ate = 0,
    nightNo = 0,
    wasN = false;
  const quota = () => window.msQuota || 1;
  function setWolf(on, force) {
    if (on === hunting || eat || dying) return;
    if (!force) {
      if (on && ate >= quota()) {
        say('🍖 Đã ăn no, đêm nay làm người.', 3);
        return;
      }
      if (on && !isNight) {
        say('☀️ Chỉ hoá sói được vào ban đêm.');
        return;
      }
      if (!on && window.msBlood) {
        say('🩸 Đêm trăng máu, không hoá người được.');
        return;
      }
      if (!on && ate < quota()) {
        say('🐺 Sói còn đói, phải ăn no mới hoá người được.', 3);
        return;
      }
    }
    if (on) {
      if ((!force && window.msNight !== undefined) || spirit || hiding || inside || busy) {
        say('🚫 Lúc này chưa hoá sói được.');
        return;
      }
      hidden = hero.children.filter((c) => !c.isLight && c.visible);
      hidden.forEach((c) => (c.visible = false));
      beast = werewolf();
      hero.add(beast);
      bites = 0;
      sfx('howl');
      say('🐺 Đi săn thôi! Lại gần dân làng rồi bấm Cắn.', 4);
    } else {
      hero.remove(beast);
      beast = null;
      hidden.forEach((c) => (c.visible = true));
      if (window.msNight === undefined) say('Đã trở lại hình người. Bạn cắn được ' + bites + '.');
    }
    hunting = on;
    window.msWolf = on;
    wolfBtn.textContent = on ? 'Hoá người' : 'Hoá sói';
  }
  wolfBtn.onclick = () => setWolf(!hunting);
  function findPrey() {
    const p = hero.position;
    for (const n of folk) {
      if (n.dead) continue;
      if (n.o.visible && n.o.position.distanceTo(p) < 3) return { n, label: '🐺 Cắn' };
      if (n.inHide && n.spot && Math.hypot(n.spot.x - p.x, n.spot.z - p.z) < n.spot.r + 0.5)
        return { n, label: '🔍 Lục chỗ trốn', dig: true };
    }
    return null;
  }
  biteBtn.onclick = () => {
    if (!prey || (!prey.dig && ate >= quota())) return;
    const n = prey.n,
      o = n.o;
    if (prey.dig) {
      const q = n.spot;
      release(n);
      o.visible = true;
      o.position.set(hero.position.x + 2, hero.position.y, hero.position.z);
      n.stuck = 0;
      n.spot = q;
      n.scare = 3;
      emote(o, '😱', 2);
      sfx('scream');
      return;
    }
    if (window.msGuarded && window.msGuarded(n)) {
      stunEnd = Date.now() + 4000;
      stunAt = hero.position.clone();
      window.msStunFx(beast || hero, 4);
      window.msClang();
      window.msShieldHit(window.msSeatOf(n));
      ate = quota();
      say('💥 Keng! Cắn trúng khiên: choáng và mất lượt đêm nay.', 4);
      return;
    }
    ate++;
    window.msAlert();
    release(n);
    n.dead = 10;
    core.bite(n);
    o.rotation.z = 1.4;
    o.position.y += 0.4;
    bites++;
    emote(o, '💀', 9);
    startEat(o, beast, true);
    say('🩸 Đã cắn ' + bites + ' dân làng.');
  };
  const gore = Array.from({ length: 30 }, () => {
    const m = new V.Mesh(new V.IcosahedronGeometry(0.16, 0), new V.MeshBasicMaterial({ color: 0xd8324a }));
    m.visible = false;
    S.add(m);
    return { m, v: new V.Vector3(), t: 0 };
  });
  let eat = null,
    goreN = 0;
  function startEat(o, w, shrink) {
    if (!w) return;
    const p = hero.position,
      dx = o.position.x - p.x,
      dz = o.position.z - p.z,
      d = Math.hypot(dx, dz) || 1;
    p.x = o.position.x - (dx / d) * 1.5;
    p.z = o.position.z - (dz / d) * 1.5;
    hero.rotation.y = Math.atan2(dx, dz);
    eat = { o, w, shrink, t: 0, next: 0.35 };
    emote(hero, '🍖', 2.8);
    sfx('bite');
    sfx('scream');
  }
  window.msEat = (o, w) => startEat(o, w, false);
  function eating(dt) {
    gore.forEach((q) => {
      if (q.t <= 0) return;
      q.t -= dt;
      q.v.y -= 14 * dt;
      q.m.position.addScaledVector(q.v, dt);
      if (q.m.position.y < hill(q.m.position.x, q.m.position.z) + 0.1) {
        q.v.set(0, 0, 0);
        q.m.position.y = hill(q.m.position.x, q.m.position.z) + 0.1;
      }
      if (q.t <= 0) q.m.visible = false;
    });
    if (!eat) return;
    const e = eat,
      w = e.w;
    e.t += dt;
    const end = e.t > 2.6 || !w.parent,
      down = Math.min(1, e.t / 0.35),
      chomp = Math.abs(Math.sin(e.t * 11));
    w.position.set(0, -0.35 * down + chomp * 0.18, 0.5 * down + chomp * 0.25);
    w.rotation.x = down * (0.55 + chomp * 0.3);
    (w.userData.limbs || []).forEach(
      (q) => (q[0].rotation.x = -0.8 * down + Math.sin(e.t * 14) * 0.5 * q[1]),
    );
    e.o.rotation.y += Math.sin(e.t * 30) * dt * 2;
    if (e.t > e.next) {
      e.next += 0.4;
      sfx('chew');
      for (let i = 0; i < 6; i++) {
        const q = gore[goreN++ % 30],
          a = Math.random() * 6.283;
        q.m.position.copy(e.o.position);
        q.m.position.y += 0.8;
        q.v.set(Math.cos(a) * 3, 3 + Math.random() * 3, Math.sin(a) * 3);
        q.t = 1.8;
        q.m.visible = true;
      }
    }
    if (e.shrink && e.t > 2) e.o.scale.setScalar(Math.max(0.001, (2.6 - e.t) / 0.6));
    if (end) {
      w.position.set(0, 0, 0);
      w.rotation.x = 0;
      (w.userData.limbs || []).forEach((q) => (q[0].rotation.x = 0));
      eat = null;
    }
  }
  function play(t, dt) {
    const p = hero.position;
    if (hunting && window.msNight !== undefined) {
      setWolf(false, true);
      window.msWolf = false;
    }
    if ((poseT -= dt) <= 0) pose = '';
    hero.act = pose;
    if (beast && beast.userData.limbs)
      beast.userData.limbs.forEach((q) => (q[0].rotation.x = Math.sin(step) * 0.7 * q[1]));
    eating(dt);
    prey = hunting && !inside && !eat ? findPrey() : null;
    const dizzy = Date.now() < stunEnd;
    if (dizzy) p.copy(stunAt);
    {
      const full = hunting && ate >= quota();
      if (full || dizzy) prey = null;
      biteBtn.hidden = !prey && !full;
      biteBtn.disabled = full;
      biteBtn.style.opacity = full ? 0.5 : 1;
      if (prey) biteBtn.textContent = prey.label;
      else if (full) biteBtn.textContent = '🍖 No rồi · đêm sau';
    }
    if (isNight !== wasDark) {
      wasDark = isNight;
      if (isNight) sfx('howl');
    }
    if (!!inside !== wasInside) {
      wasInside = !!inside;
      sfx('door');
    }
    const d = hunter.visible && !spirit ? Math.hypot(hunter.position.x - p.x, hunter.position.z - p.z) : 99;
    if ((beatT -= dt) < 0 && d < 25) {
      beatT = 0.35 + d / 30;
      sfx('beat');
    }
  }
