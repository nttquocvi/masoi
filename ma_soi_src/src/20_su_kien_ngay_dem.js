  function setEvent(i) {
    window.msEvNow = i;
    evI = i;
    ev = EVENTS[i];
    evT = i ? 30 : 40;
    rain.visible = false;
    tint.style.background = ev.tint || '';
    info.style.display = i ? '' : 'none';
    if (i) {
      info.textContent = ev.name + '\n✅ ' + ev.good + '\n❌ ' + ev.bad;
      say(ev.name, 3);
    }
  }
  setEvent(0);
  evBtn.onclick = () => setEvent((evI + 1) % EVENTS.length);
  window.msWeather = setEvent;
  document.head.insertAdjacentHTML('beforeend', '<style>#evbtn{display:none!important}</style>');
  function weather(dt) {
    if (ev.fog && !far && !inside) {
      S.fog.near = ev.fog[0];
      S.fog.far = ev.fog[1];
      S.fog.color.set(0x9ca3bb);
      S.background.copy(S.fog.color);
    } else S.background.set(0x4b3a78);
    rain.visible = !!ev.n && !inside;
    if (!rain.visible) return;
    const p = hero.position,
      [vx, vy, vz] = ev.v;
    rain.material.color.set(ev.col);
    dropGeo.setDrawRange(0, ev.n * 2);
    for (let i = 0; i < ev.n; i++) {
      const d = drops[i];
      d[0] += vx * dt;
      d[1] += vy * dt;
      d[2] += vz * dt;
      if (d[1] < 0) d[1] += 24;
      if (d[0] < -30) d[0] += 60;
      if (d[0] > 30) d[0] -= 60;
      if (d[2] > 25) d[2] -= 50;
      const x = p.x + d[0],
        y = d[1],
        z = p.z + d[2];
      dropPos.set([x, y, z, x - vx * ev.len, y - vy * ev.len, z - vz * ev.len], i * 6);
    }
    dropGeo.attributes.position.needsUpdate = true;
  }
  function rooms(t) {
    const p = hero.position,
      near = (x, z, r) => Math.hypot(p.x - x, p.z - z) < r;
    let text = '';
    action = null;
    DOORS.forEach((d) => {
      d.mark.position.set(d.x, 4 + Math.sin(t * 3) * 0.3, d.z);
      d.star.rotation.y = t * 2;
    });
    if (!busy && !window.msWolf) {
      if (inside) {
        const d = inside;
        if (!d.done && near(d.rx, d.rz - 2, 3)) {
          text = '🛠️ ' + d.label;
          action = () => openTask(d);
        } else if (near(d.rx, d.rz + 5.5, 2.3)) {
          text = '🚪 Ra ngoài';
          action = () => {
            if (isNight) d.cd = now + 20;
            warp(d, false);
          };
        }
      } else {
        const d = DOORS.find((o) => near(o.x, o.z, 3.5));
        if (d) {
          const c = isNight ? Math.ceil((d.cd || 0) - now) : 0;
          if (c > 0) {
            text = '⏳ Chưa trốn được (' + c + 's)';
            action = () => say('🚫 ' + d.name + ' chưa trốn được, chờ ' + c + ' giây.');
          } else {
            text = '🚪 Vào ' + d.name;
            action = () => warp(d, true);
          }
        }
      }
    }
    if (hiding) {
      text = '👀 Ra khỏi chỗ trốn' + (isNight ? ' (' + Math.ceil(30 - hideT) + 's)' : '');
      action = unhide;
    } else if (!inside && !busy && !action && !window.msWolf) {
      const h =
        HIDES.find((q) => near(q.x, q.z, q.r) && !(q.cd > now) && !q.who) ||
        HIDES.find((q) => near(q.x, q.z, q.r));
      if (h && h.who) {
        text = '🚫 Có người đang trốn';
        action = () => say('🚫 Chỗ này có người trốn rồi, tìm chỗ khác.');
      } else if (h && h.cd > now) {
        const c = Math.ceil(h.cd - now);
        text = '⏳ Chưa trốn được (' + c + 's)';
        action = () => say('🚫 Chỗ này chưa trốn được, chờ ' + c + ' giây.');
      } else if (h) {
        text = '🫣 Trốn trong ' + h.name;
        action = () => {
          hiding = h;
          hideT = 0;
          hero.visible = false;
          say('🤫 Đang trốn, sói không thấy bạn.');
        };
      }
    }
    if (spirit) text = '';
    $('act').hidden = !text;
    if (text) {
      $('act').textContent = text;
    }
    if (inside)
      $('place').textContent =
        'Trong ' + inside.name + (isNight ? ' · còn ' + Math.ceil(30 - hideT) + 's' : '');
  }
  /* ---------- task arrows ---------- */
  const ways = DOORS.map((d) => {
    const e = document.createElement('div');
    e.className = 'way';
    e.innerHTML = '<i></i><span></span>';
    document.body.appendChild(e);
    return { d, e };
  });
  const v3 = new V.Vector3();
  function arrows() {
    const p = hero.position,
      W = innerWidth,
      H = innerHeight;
    const used = [...document.querySelectorAll('button,#title,#phase,#quest,#joy,#mini')]
      .map((e) => e.getBoundingClientRect())
      .filter((r) => r.width);
    const free = (b) =>
      b.top > 0 &&
      b.bottom < H &&
      !used.some(
        (r) => b.left < r.right + 4 && b.right > r.left - 4 && b.top < r.bottom + 4 && b.bottom > r.top - 4,
      );
    ways.forEach((w) => {
      const d = w.d;
      v3.set(d.x, 2, d.z).project(cam);
      const seen = v3.z < 1 && Math.abs(v3.x) < 0.85 && Math.abs(v3.y) < 0.6,
        show = !d.done && !inside && !busy && !seen && !hunting;
      w.e.style.display = show ? '' : 'none';
      if (!show) return;
      const dx = d.x - p.x,
        dz = d.z - p.z,
        a = Math.atan2(dz, dx);
      w.e.firstChild.style.transform = `rotate(${a}rad)`;
      w.e.lastChild.textContent = d.name + ' ' + Math.round(Math.hypot(dx, dz)) + 'm';
      const half = Math.max(w.e.lastChild.offsetWidth / 2, 18),
        x0 = Math.max(half + 6, Math.min(W - half - 6, W / 2 + Math.cos(a) * (W / 2 - 48))),
        y0 = H * 0.48 + Math.sin(a) * H * 0.27;
      let x = x0,
        y = y0,
        box;
      search: for (let n = 0; n < 25; n++)
        for (const mx of [0, -0.5, 0.5, -1, 1]) {
          const tx = Math.max(half + 6, Math.min(W - half - 6, x0 + mx * half * 2)),
            ty = y0 + (n % 2 ? 1 : -1) * Math.ceil(n / 2) * 24,
            b = { left: tx - half, right: tx + half, top: ty - 18, bottom: ty + 42 };
          if (free(b)) {
            x = tx;
            y = ty;
            box = b;
            break search;
          }
        }
      used.push(box || { left: x - half, right: x + half, top: y - 18, bottom: y + 42 });
      w.e.style.transform = `translate(${x}px,${y}px)`;
    });
  }
  /* ---------- day & night ---------- */
  let night = 0,
    dayT = 0,
    isNight = false;
  const pointLights = [];
  S.traverse((o) => {
    if (o.isPointLight) pointLights.push([o, o.intensity]);
  });
  const col = (h) => new V.Color(h),
    LOOK = {
      hemi: [col(0xffffff), col(0x8f9cff)],
      ground: [col(0x6d8a5a), col(0x1c2140)],
      sun: [col(0xfff1d0), col(0x7f9dff)],
      fog: [col(0x9fc4e8), col(0x151033)],
    };
  $('dn').onclick = () => {
    dayT += 60 - (dayT % 60);
  };
  window.msClock = (v) => {
    if (v !== undefined && (v !== window.msT || window.msCap === undefined)) {
      window.msT = v;
      window.msCap = v + 1.4;
      if (Math.abs(dayT - v) > 1.5) dayT = v;
    }
    return Math.round(dayT * 10) / 10;
  };
  function dayNight(dt) {
    if (window.msSeats && !window.msHost) {
      if (!window.msWait) dayT = Math.max(dayT, Math.min(dayT + dt, window.msCap ?? 1e9));
    } else if (!window.msPause && !window.msWait) dayT += dt;
    const now = window.msNight ?? dayT % 210 >= 60;
    window.msIsNight = now;
    if (now !== isNight) {
      isNight = now;
      $('phase').textContent = now ? '🌙 Ban đêm' : '☀️ Ban ngày';
      $('dn').textContent = now ? 'Sang ngày' : 'Sang đêm';
      if (AC && !muted) bell();
    }
    night += Math.max(-dt / 4, Math.min(dt / 4, (now ? 1 : 0) - night));
    const mix = (t, k) => t.copy(LOOK[k][0]).lerp(LOOK[k][1], night);
    mix(hemi.color, 'hemi');
    mix(hemi.groundColor, 'ground');
    mix(sun.color, 'sun');
    mix(S.fog.color, 'fog');
    water.color.set(0x56a0e0).lerp(col(0x1c3566), night);
    halo.opacity = 0.12 + 0.7 * night;
    hemi.intensity = 0.8 - (LOW ? 0.05 : 0.2) * night;
    sun.intensity = 0.65 - (LOW ? 0.2 : 0.3) * night;
    pointLights.forEach((q) => (q[0].intensity = q[1] * (0.15 + 1.25 * night)));
  }
  /* ---------- cartoon clouds, their shadows, and light beams ---------- */
  const clouds = (() => {
    const lumps = [
      [0, 0.4, 0, 3.6],
      [-3.8, -0.3, 0.3, 2.7],
      [3.9, -0.4, -0.2, 2.9],
      [-1.7, 1.5, -0.6, 2.5],
      [2, 1.3, 0.5, 2.3],
      [-6, -0.9, 0, 1.7],
      [6.3, -1, 0.2, 1.8],
    ];
    const parts = lumps.map((q) => ({
      g: new V.IcosahedronGeometry(q[3], 1).scale(1, 0.78, 1).translate(q[0], q[1], q[2]),
      c: q[1] < 0 ? 0xe3ebff : 0xffffff,
    }));
    const geo = merge(parts),
      rim = merge(parts, 0.14);
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 128;
    const c = cv.getContext('2d');
    c.fillStyle = '#fff';
    c.beginPath();
    lumps.forEach((q) => {
      const x = 128 + q[0] * 15,
        y = 64 + q[2] * 15,
        r = q[3] * 14;
      c.moveTo(x + r, y);
      c.arc(x, y, r, 0, 7);
    });
    c.fill();
    const tex = new V.CanvasTexture(cv),
      flat = new V.PlaneGeometry(17, 8.5).rotateX(-Math.PI / 2);
    let k = 73;
    const r = () => (k = (k * 16807) % 2147483647) / 2147483647;
    return Array.from({ length: 12 }, (_, n) => {
      const mat = new V.MeshToonMaterial({
        vertexColors: true,
        gradientMap: grad,
        transparent: true,
        fog: false,
        emissive: 0x555a70,
      });
      const body = new V.Mesh(geo, mat),
        out = new V.Mesh(rim, line),
        shade = new V.MeshBasicMaterial({
          map: tex,
          color: 0x1a2250,
          transparent: true,
          depthWrite: false,
          fog: false,
        });
      body.add(out);
      const shadow = new V.Mesh(flat, shade),
        size = 0.7 + r() * 0.45;
      body.scale.setScalar(size);
      shadow.scale.setScalar(size);
      S.add(body, shadow);
      return {
        body,
        out,
        shadow,
        mat,
        shade,
        x: (n % 4) * 50 - 90 + r() * 30,
        z: Math.floor(n / 4) * 55 - 70 + r() * 25,
        y: 18 + r() * 4,
      };
    });
  })();
  const beams = (() => {
    const cv = document.createElement('canvas');
    cv.width = 8;
    cv.height = 128;
    const c = cv.getContext('2d'),
      g = c.createLinearGradient(0, 0, 0, 128);
    [
      [0, 0],
      [0.25, 0.25],
      [0.6, 0.55],
      [0.88, 0.9],
      [1, 0],
    ].forEach((a) => g.addColorStop(a[0], `rgba(255,255,255,${a[1]})`));
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 128);
    const tex = new V.CanvasTexture(cv);
    const spot = (px, py, w, str) => {
      const q = P(px, py),
        grp = new V.Group(),
        mats = [];
      [
        [1, 0],
        [0.45, 0.5],
      ].forEach((a) => {
        const m = new V.MeshBasicMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
          blending: V.AdditiveBlending,
          side: V.DoubleSide,
          fog: false,
        });
        const b = new V.Mesh(
          new V.CylinderGeometry(w * 0.35 * a[0], w * a[0], 30, 14, 1, true).translate(a[1], 15, 0),
          m,
        );
        b.renderOrder = 23;
        grp.add(b);
        mats.push(m);
      });
      grp.position.set(q[0], 0, q[1]);
      grp.rotation.z = -0.32;
      S.add(grp);
      return { grp, mats, str };
    };
    return [
      spot(780, 215, 7, 1),
      spot(780, 500, 5, 0.9),
      spot(1215, 215, 4.5, 1),
      spot(1150, 440, 6, 0.7),
      spot(320, 420, 4, 0.6),
      spot(330, 700, 3.5, 0.8),
      spot(640, 640, 3, 0.6),
      spot(960, 330, 3.5, 0.6),
    ];
  })();
  function cloudShadows(dt) {
    const p = hero.position,
      t = clock.elapsedTime;
    clouds.forEach((q) => {
      q.x += dt * 2.6;
      q.z += dt * 0.6;
      if (q.x > 105) q.x = -105;
      if (q.z > 85) q.z = -85;
      q.body.visible = q.shadow.visible = !inside;
      q.body.position.set(q.x, q.y + Math.sin(t * 0.7 + q.z * 0.1) * 0.5, q.z);
      q.shadow.position.set(q.x + 6, 7, q.z + 4);
      const near = Math.min(1, Math.max(0, (Math.hypot(q.x - p.x, q.z - p.z) - 12) / 14));
      q.mat.opacity = 0.2 + 0.8 * near;
      q.mat.depthWrite = near > 0.9;
      q.out.visible = near > 0.9;
      q.mat.color.setRGB(1 - 0.55 * night, 1 - 0.5 * night, 1 - 0.3 * night);
      q.mat.emissive.setHex(night > 0.5 ? 0x151a3a : 0x555a70);
      q.shade.opacity = 0.2 * (1 - 0.6 * night);
    });
    beams.forEach((b, i) => {
      b.grp.visible = !inside;
      const o = (0.3 + Math.sin(t * 0.9 + i * 1.7) * 0.07) * b.str;
      b.mats.forEach((m) => {
        m.opacity = o;
        m.color.setHex(0xffe29a).lerp(new V.Color(0x7fa8ff), night);
      });
      b.grp.rotation.y = Math.sin(t * 0.15 + i) * 0.12;
    });
  }
