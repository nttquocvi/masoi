  /* ---------- player ---------- */
  const hero = new V.Group();
  const ghost = new V.MeshBasicMaterial({ color: 0xd9b8ff, depthFunc: V.GreaterDepth, depthWrite: false });
  const part = (p, parent) => {
    const m = new V.Mesh(merge(p), toon);
    m.add(new V.Mesh(merge(p, 0.1), line));
    m.castShadow = true;
    (parent || hero).add(m);
    m.renderOrder = 2;
    m.children[0].renderOrder = 2;
    const g = new V.Mesh(m.geometry, ghost);
    g.renderOrder = 1;
    m.add(g);
    return m;
  };
  const orb = (c, r, x, y, z, sx, sy, sz) => ({
    g: new V.SphereGeometry(r, 14, 10).scale(sx || 1, sy || 1, sz || 1).translate(x, y, z),
    c,
  });
  const RED = 0xc8445c,
    DARKRED = 0x8f2f4a,
    GOLD = 0xf0c46a,
    SKIN = 0xffd9b8,
    HAIR = 0x6b3f35,
    LEATHER = 0x3d2c4a;
  /* thân, áo choàng, khăn, thắt lưng */
  part([
    cyl(RED, 0.4, 0.7, 1.2, 0, 1.35, 0, 12),
    cyl(GOLD, 0.7, 0.73, 0.12, 0, 0.8, 0, 12),
    cyl(LEATHER, 0.59, 0.61, 0.14, 0, 1.24, 0, 12),
    box(GOLD, 0.22, 0.18, 0.08, 0, 1.24, 0.6),
    cyl(GOLD, 0.43, 0.52, 0.22, 0, 1.98, 0, 12),
    box(GOLD, 0.18, 0.5, 0.08, 0.22, 1.7, 0.48),
  ]);
  part([
    {
      g: new V.CylinderGeometry(0.52, 0.95, 1.4, 12, 1, true, Math.PI / 2, Math.PI).translate(0, 1.35, -0.04),
      c: DARKRED,
    },
  ]);
  /* đầu, tóc, mũ trùm */
  part([
    orb(SKIN, 0.62, 0, 2.6, 0),
    orb(HAIR, 0.27, -0.2, 3.02, 0.4, 1.2, 0.6, 1),
    orb(HAIR, 0.23, 0.22, 3.04, 0.4, 1.2, 0.6, 1),
  ]);
  part([
    {
      g: new V.SphereGeometry(0.73, 16, 12, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9).translate(0, 2.66, -0.04),
      c: RED,
    },
    { g: new V.SphereGeometry(0.74, 16, 6, 0, Math.PI * 2, 0, 0.7).translate(0, 2.66, -0.04), c: RED },
    { g: new V.ConeGeometry(0.32, 0.8, 10).rotateX(-1).translate(0, 3.2, -0.55), c: DARKRED },
    orb(GOLD, 0.11, 0, 3.43, -0.9),
  ]);
  /* mặt: không viền để nét mềm hơn */
  {
    const face = [box(0x8a3b3b, 0.13, 0.04, 0.04, 0, 2.38, 0.6)];
    [-1, 1].forEach((n) =>
      face.push(
        orb(0x2a1c30, 0.1, n * 0.21, 2.6, 0.57, 1, 1.35, 0.6),
        orb(0xffffff, 0.035, n * 0.18, 2.67, 0.65),
        orb(0xff9a9a, 0.09, n * 0.37, 2.43, 0.49, 1, 0.6, 0.5),
      ),
    );
    const m = new V.Mesh(merge(face), toon);
    m.renderOrder = 2;
    hero.add(m);
  }
  const limb = (x, y) => {
    const g = new V.Group();
    g.position.set(x, y, 0);
    hero.add(g);
    return g;
  };
  /* chân đi bốt */
  const legs = [-0.27, 0.27].map((x) => {
    const g = limb(x, 0.85);
    part(
      [
        cyl(LEATHER, 0.15, 0.14, 0.6, 0, -0.3, 0, 8),
        orb(0x5a3a35, 0.22, 0, -0.68, 0.07, 1, 0.8, 1.35),
        cyl(GOLD, 0.17, 0.17, 0.07, 0, -0.52, 0, 8),
      ],
      g,
    );
    return g;
  });
  /* tay, tay phải xách đèn lồng */
  const arms = [-1, 1].map((n) => {
    const g = limb(n * 0.48, 1.85);
    g.rotation.z = n * 0.38;
    part(
      [
        cyl(RED, 0.14, 0.21, 0.7, 0, -0.35, 0, 8),
        cyl(GOLD, 0.22, 0.22, 0.09, 0, -0.67, 0, 8),
        orb(SKIN, 0.15, 0, -0.82, 0),
      ],
      g,
    );
    return g;
  });
  part([box(LEATHER, 0.3, 0.07, 0.3, 0, -0.96, 0), box(LEATHER, 0.3, 0.07, 0.3, 0, -1.3, 0)], arms[1]);
  arms[1].add(new V.Mesh(merge([box(0xffd98a, 0.2, 0.27, 0.2, 0, -1.13, 0)]), glow));
  S.add(hero);
  hero.position.set(PLAZA[0], 0, PLAZA[1] + 6);
  const lamp = new V.PointLight(0xffd08a, 0.8, 12);
  lamp.position.y = 3;
  hero.add(lamp);

  function walk(x, z) {
    if (inside)
      return (
        Math.abs(x - inside.rx) < 6.4 &&
        z - inside.rz > -4.6 &&
        z - inside.rz < 6.3 &&
        !solids.some((s) => Math.hypot(x - s[0], z - s[1]) < s[2] + 0.5)
      );
    if (edge(x, z) > 0.93) return false;
    if (waterD(x, z) < 0.3 && !onBridge(x, z)) return false;
    return !solids.some((s) => Math.hypot(x - s[0], z - s[1]) < s[2] + 0.5);
  }

  /* ---------- input ---------- */
  let stam = 100,
    tired = false,
    sprint = false,
    jx = 0,
    jy = 0,
    run = false,
    far = false,
    pid = null;
  const keys = {};
  const joy = $('joy'),
    knob = $('knob');
  /* trượt quanh vật cản thay vì dừng khựng */
  function glide(p, dx, dz) {
    const n = Math.ceil(Math.hypot(dx, dz) / 0.3) || 1;
    dx /= n;
    dz /= n;
    const len = Math.hypot(dx, dz);
    for (let s = 0; s < n; s++) {
      for (const a of [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35]) {
        const c = Math.cos(a),
          q = Math.sin(a);
        let x = p.x + (dx * c - dz * q) * Math.max(c, 0.4),
          z = p.z + (dx * q + dz * c) * Math.max(c, 0.4);
        for (let k = 0; k < 2; k++)
          solids.forEach((o) => {
            const ex = x - o[0],
              ez = z - o[1],
              d = Math.hypot(ex, ez),
              m = o[2] + 0.51;
            if (d < m && d > 0.01) {
              x = o[0] + (ex / d) * m;
              z = o[1] + (ez / d) * m;
            }
          });
        if (Math.hypot(x - p.x, z - p.z) > len * 0.2 && (x - p.x) * dx + (z - p.z) * dz > 0 && walk(x, z)) {
          p.x = x;
          p.z = z;
          break;
        }
      }
    }
  }
  function stick(e) {
    const r = joy.getBoundingClientRect();
    let x = (e.clientX - r.left - r.width / 2) / 42,
      y = (e.clientY - r.top - r.height / 2) / 42;
    const d = Math.hypot(x, y);
    if (d > 1) {
      x /= d;
      y /= d;
    }
    jx = x;
    jy = y;
    knob.style.transform = `translate(${x * 36}px,${y * 36}px)`;
  }
  const stop = (e) => {
    if (e && e.pointerId !== pid) return;
    pid = null;
    jx = jy = 0;
    knob.style.transform = '';
  };
  joy.onpointerdown = (e) => {
    pid = e.pointerId;
    joy.setPointerCapture(pid);
    stick(e);
  };
  joy.onpointermove = (e) => {
    if (e.pointerId === pid) stick(e);
  };
  joy.onpointerup = joy.onpointercancel = stop;
  const rb = $('run');
  rb.onpointerdown = (e) => {
    rb.setPointerCapture(e.pointerId);
    run = true;
  };
  rb.onpointerup = rb.onpointercancel = () => (run = false);
  document.head.insertAdjacentHTML(
    'beforeend',
    '<style>body,button{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}button{touch-action:none}</style>',
  );
  addEventListener('contextmenu', (e) => e.preventDefault());
  (() => {
    const CFG = {
      apiKey: 'AIzaSyAUoGAY_vAATd6fdXZtfmkjxaWjFef8TRE',
      authDomain: 'masoinhapvai.firebaseapp.com',
      databaseURL: 'https://masoinhapvai-default-rtdb.asia-southeast1.firebasedatabase.app',
      projectId: 'masoinhapvai',
      appId: '1:830372949997:web:0cbc35f3b32a2fe1dc81e4',
    };
    const peers = {};
    let db,
      uid,
      room,
      me,
      last = '',
      host = null,
      seq = 0,
      busyNet = false;
    const net = (window.msNet = { all: {}, onchange: null, onerror: null });
    const badge = document.createElement('div');
    badge.id = 'msroom';
    badge.style.cssText =
      'position:fixed;top:calc(env(safe-area-inset-top,0px) + 4px);left:50%;transform:translateX(-50%);z-index:50;background:#1b1633cc;color:#ffd36b;font:700 12px system-ui;padding:3px 10px;border-radius:99px;pointer-events:none;display:none';
    document.body.append(badge);
    const load = (src) =>
      new Promise((ok, no) => {
        const s = document.createElement('script');
        s.crossOrigin = 'anonymous';
        s.src = src;
        s.onload = ok;
        s.onerror = () => {
          s.remove();
          no(Error('Không tải được, kiểm tra mạng'));
        };
        document.head.append(s);
      });
    async function connect() {
      if (uid) return;
      for (const n of ['app', 'auth', 'database'])
        await load('https://www.gstatic.com/firebasejs/10.12.2/firebase-' + n + '-compat.js');
      if (!firebase.apps.length) firebase.initializeApp(CFG);
      uid = (await firebase.auth().signInAnonymously()).user.uid;
      db = firebase.database();
    }
    function tag(text, hex) {
      const g = new V.Group(),
        body = window.msVillager(hex);
      g.add(body);
      g.body = body;
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 64;
      const x = c.getContext('2d');
      x.font = 'bold 34px sans-serif';
      x.textAlign = 'center';
      x.lineWidth = 6;
      x.strokeText(text, 128, 44);
      x.fillStyle = '#fff';
      x.fillText(text, 128, 44);
      const sp = new V.Sprite(new V.SpriteMaterial({ map: new V.CanvasTexture(c), depthTest: false }));
      sp.scale.set(4, 1, 1);
      sp.position.y = 3.3;
      g.add(sp);
      return g;
    }
    let lastH = null,
      goneAt = 0,
      goneTimer = 0,
      lastSnap = null;
    const drop = (id) => {
      S.remove(peers[id].g);
      delete peers[id];
    };
    function sync(snap) {
      lastSnap = snap;
      const all = snap.val() || {};
      for (const id in all) {
        if (id === uid) continue;
        const d = all[id];
        let p = peers[id];
        if (!p) {
          p = peers[id] = {
            g: tag(
              d.n,
              [0x2fa3a3, 0xd97b29, 0x7a9a2f, 0xb0457f, 0x3d6fd1, 0x8c5a3c, 0x6d6d86, 0xc9a227, 0x934bd0][
                [...id].reduce((a, c) => a + c.charCodeAt(0), 0) % 9
              ],
            ),
          };
          p.g.position.set(d.x, d.y, d.z);
          S.add(p.g);
        }
        p.d = d;
      }
      for (const id in peers) if (!all[id]) drop(id);
      net.all = all;
      let h = Object.values(all).find((d) => d.host);
      if (h) {
        lastH = { host: 1, max: h.max, rn: h.rn, go: h.go || 0 };
        goneAt = 0;
        clearTimeout(goneTimer);
      } else if (lastH && !goneAt) {
        /* chu phong co the chi rot mang hoac chuyen app: cho 45 giay */
        goneAt = Date.now();
        goneTimer = setTimeout(() => me && lastSnap && sync(lastSnap), 45500);
      }
      if (!h && lastH && Date.now() - goneAt >= 45000 && all[uid] && Object.keys(all).sort()[0] === uid) {
        host = { ...lastH };
        h = host;
        window.msHost = true;
      }
      window.msBots = (!host && h && h.b) || null;
      badge.textContent = '👥 Phòng ' + room + ' · ' + Object.keys(all).length + ' người' + (window.msSeats && window.msClock ? ' · giờ ' + Math.floor(window.msClock()) : '') + ' · v18';
      net.onchange &&
        net.onchange({
          code: room,
          list: Object.entries(all).map(([id, d]) => ({
            n: d.n,
            host: !!d.host,
            id,
            me: id === uid,
            rd: !!d.rd,
            k: d.k || [],
            t: d.t,
            v: d.v,
            r: d.r,
            gd: d.gd,
            am: d.am,
            q: d.q,
            av: d.av || 0,
            mic: d.mic || 0,
            sg: d.sg,
            tr: d.tr,
          })),
          isHost: !!host,
          hasHost: !!h,
          max: h ? h.max : 6,
          roomName: h ? h.rn : '',
          go: (h && h.go) || null,
        });
    }
    const state = () => {
      const p = hero.position,
        r = (v) => Math.round(v * 100) / 100;
      return Object.assign(
        host && host.go ? { t: window.msClock() } : {},
        net.kills && net.kills.length ? { k: net.kills } : {},
        net.vote ? { v: net.vote } : {},
        net.res ? { r: net.res } : {},
        net.shield ? { gd: net.shield } : {},
        host && host.go && window.msSnap && window.msSnap() ? { q: window.msSnap() } : {},
        host && host.go && window.msFolk
          ? {
              b: window.msFolk.map((n) => [
                r(n.o.position.x),
                r(n.o.position.z),
                r(n.o.rotation.y),
                +n.o.visible,
                +!!n.o.userData.w,
                n.o.act || '',
              ]),
            }
          : {},
        {
          tr: window.msTraps ? window.msTraps() : null,
          l: window.msLook ? window.msLook() : {},
          av: +localStorage.getItem('msAv') || 0,
          am: net.am || 0,
          mic: net.mic || 0,
          sg: net.sg && Object.keys(net.sg).length ? net.sg : null,
          rd: net.ready ? 1 : 0,
          n: (net.name || 'Dân làng').slice(0, 14),
          x: r(p.x),
          y: r(p.y),
          z: r(p.z),
          a: r(hero.rotation.y),
        },
        host,
      );
    };
    net.quit = async () => {
      seq++;
      net.back = false;
      badge.style.display = 'none';
      window.msWait = false;
      document.body.classList.remove('msw');
      if (!room) return;
      const r = me,
        q = db.ref('rooms/' + room + '/players');
      clearTimeout(goneTimer);
      goneAt = 0;
      lastSnap = null;
      room = me = host = lastH = null;
      window.msBots = null;
      net.am = 0;
      last = '';
      net.all = {};
      q.off();
      db.ref('.info/connected').off();
      Object.keys(peers).forEach(drop);
      try {
        await r.onDisconnect().cancel();
        await r.remove();
      } catch (e) {}
    };
    async function enter(id, opt) {
      if (busyNet) return;
      busyNet = true;
      try {
        await net.quit();
        const my = seq;
        await connect();
        const q = db.ref('rooms/' + id + '/players'),
          all = (await q.get()).val() || {},
          n = Object.keys(all).length,
          h = Object.values(all).find((d) => d.host);
        if (my !== seq) return;
        if (opt && n) throw Error('Trùng mã phòng, bấm Tạo lại');
        if (!opt && !h) throw Error('Không có phòng này');
        const back = !opt && !!(h.go && h.go.ids && h.go.ids.includes(uid));
        if (!opt && h.go && !back) throw Error('Phòng đã bắt đầu');
        if (!opt && !back && n >= h.max) throw Error('Phòng đã đầy');
        room = id;
        host = opt;
        net.ready = false;
        net.rejoin = back;
        me = q.child(uid);
        await me.onDisconnect().remove();
        await me.set(state());
        if (my !== seq) {
          const r = me || q.child(uid);
          await r.remove();
          return;
        }
        let lost = false;
        db.ref('.info/connected').on('value', async (c) => {
          if (!c.val()) {
            lost = true;
            return;
          }
          if (!lost || !me) return;
          lost = false;
          const a = (await q.get()).val() || {};
          if (!me) return;
          if (Object.keys(a).some((k) => k !== uid && a[k].host)) {
            host = null;
            window.msHost = false;
          }
          await me.onDisconnect().remove();
          last = '';
        });
        badge.style.display = '';
        q.on(
          'value',
          (v) => {
            try {
              sync(v);
            } catch (e) {
              net.onerror && net.onerror(e.message);
            }
          },
          (e) => net.onerror && net.onerror(e.message),
        );
      } catch (e) {
        net.onerror && net.onerror(e.code || e.message);
      } finally {
        busyNet = false;
      }
    }
    let pinging = 0;
    net.pingMs = null;
    net.ping = () => {
      if (!me) {
        net.pingMs = null;
        pinging = 0;
        return;
      }
      const t = performance.now();
      if (pinging) {
        if (t - pinging > 3000) net.pingMs = Math.round(t - pinging);
        return;
      }
      pinging = t;
      me.set(JSON.parse(JSON.stringify(state())))
        .then(() => {
          net.pingMs = Math.round(performance.now() - t);
        })
        .catch(() => {
          net.pingMs = null;
        })
        .finally(() => {
          pinging = 0;
        });
    };
    net.create = (max, name, rn) => {
      net.name = name;
      return enter(String(1000 + Math.floor(Math.random() * 9000)), {
        host: 1,
        max,
        rn: rn.slice(0, 24),
        go: 0,
      });
    };
    net.join = (code, name) => {
      net.name = name;
      return enter(code, null);
    };
    net.start = (deal) => {
      if (host) host.go = deal;
    };
    net.toLobby = () => {
      if (host) host.go = 0;
    };
    setInterval(() => {
      if (!me) return;
      const s = state(),
        j = JSON.stringify(s);
      if (j !== last) {
        last = j;
        me.set(JSON.parse(j)).catch((e) => net.onerror && net.onerror(e.message));
      }
    }, 150);
    /* khoảng cách từ mình tới người chơi khác, dùng cho mic theo tầm */
    net.dist = (id) => {
      const p = peers[id];
      return p ? Math.hypot(p.d.x - hero.position.x, p.d.z - hero.position.z) : Infinity;
    };
    (function draw() {
      requestAnimationFrame(draw);
      for (const id in peers) {
        const { g, d } = peers[id],
          k = window.msSeats ? window.msSeats.indexOf(id) : -1,
          f = k >= 0 && window.msFolk[k];
        const l = d.l || {};
        g.visible = !window.msSeats || (!!l.s && !!window.msIsSoul); /* chỉ linh hồn thấy linh hồn */
        if (f && l.s) f.o.visible = false;
        if (window.msShow) {
          const mv =
            Math.hypot(d.x - g.position.x, d.z - g.position.z) > 0.08
              ? Math.sin(performance.now() / 90) * 0.6
              : 0;
          if (f) {
            window.msShow(f.o, l.s ? {} : l, mv);
            if (l.s) window.msShow(g.body, l, mv);
          } else window.msShow(g.body, l, mv);
        }
        if (f && !f.dead && !l.s) {
          if (!window.msWait && !window.msFocus && window.msNight === undefined) f.o.visible = true;
          const u = new V.Vector3(d.x, d.y, d.z),
            w = f.o.position.distanceTo(u) > 0.08 ? Math.sin(performance.now() / 90) * 0.6 : 0;
          f.o.position.lerp(u, 0.2);
          f.o.rotation.y = d.a;
          f.o.legs.forEach((l, j) => (l.rotation.x = j ? -w : w));
        }
        const to = new V.Vector3(d.x, d.y, d.z),
          w = g.position.distanceTo(to) > 0.08 ? Math.sin(performance.now() / 90) * 0.6 : 0;
        g.position.lerp(to, 0.2);
        g.rotation.y = d.a;
        g.body.legs.forEach((l, i) => (l.rotation.x = i ? -w : w));
      }
    })();
  })();
  $('zoom').onclick = () => {
    far = !far;
    $('zoom').textContent = far ? 'Lại gần' : 'Toàn cảnh';
  };
  onkeydown = (e) => (keys[e.code] = true);
  onkeyup = (e) => (keys[e.code] = false);
  onblur = () => {
    for (const k in keys) keys[k] = false;
    run = false;
    stop();
  };

