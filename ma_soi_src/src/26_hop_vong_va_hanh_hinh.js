    /* ===== họp vòng tròn ở quảng trường ===== */
    const RING = [PLAZA[0], PLAZA[1]];
    function gather(list, withMe) {
      window.msLeave();
      /* thứ tự ghế chung cho mọi máy để không ai đứng trùng chỗ */
      const G = (i) => (!window.msSeats ? i : i === ME ? window.msMap.at : window.msMap.g[i]);
      const all = [...list, ...(withMe && !window.msIsSoul ? [ME] : [])].sort((a, b) => G(a) - G(b));
      all.forEach((i, k) => {
        const a = (k / all.length) * 6.283 + 1.5708,
          x = RING[0] + Math.cos(a) * 7,
          z = RING[1] + Math.sin(a) * 7,
          face = Math.atan2(RING[0] - x, RING[1] - z);
        if (i === ME) {
          hero.position.set(x, 0, z);
          hero.rotation.y = face;
        } else {
          const n = folk[i];
          release(n);
          form(n, false);
          n.held = true;
          n.meet = true;
          n.busy = 0;
          n.mate = null;
          n.o.visible = true;
          n.o.act = '';
          n.o.position.set(x, hill(x, z), z);
          n.o.rotation.y = face;
          emote(n.o, '❗', 1.5);
        }
      });
      window.msFocus = new V.Vector3(RING[0], 0, RING[1] + 7);
      look.copy(window.msFocus);
      if (!snd('hop_lang', 0.8) && AC && !muted) bell();
    }
    function disperse() {
      clearStage();
      window.msFocus = null;
      folk.forEach((n) => {
        if (n.held) {
          n.held = false;
          n.meet = false;
          /* ai có chỗ làm sát quảng trường thì đi chỗ khác, để làng tản hẳn ra */
          const far = (q) => q && Math.hypot(q.x - RING[0], q.z - RING[1]) > 16;
          let to = n.post;
          for (let k = 0; k < 20 && !far(to); k++) to = workAt();
          n.to = to;
          n.plan = 'work';
          n.night = null;
          n.busy = 0;
          n.stuck = 0;
          n.o.act = '';
        }
      });
    }
    /* ===== cây hành hình và các kiểu chết hoạt hình ===== */
    const SITE = [PLAZA[0], PLAZA[1]],
      EX = SITE[0],
      EZ = SITE[1],
      EY = hill(EX, EZ);
    const stage = (parts) => {
      const n = S.children.length;
      model(parts, EX, EZ);
      const g = S.children.slice(n);
      g.forEach((m) => (m.visible = false));
      return g;
    };
    const floor = stage([cyl(0x8579a6, 3.4, 3.7, 0.3, 0, 0.15, 0, 12)]),
      gallows = stage([
        box(0x6e4654, 0.7, 7.4, 0.7, 0, 3.7, -3.6),
        box(0x6e4654, 0.6, 0.6, 4.4, 0, 7.2, -1.6),
        box(0x8a5c42, 0.4, 0.4, 2.4, 0, 6.2, -2.8),
      ]);
    let left = [];
    function clearStage() {
      floor.concat(gallows).forEach((m) => (m.visible = false));
      left.forEach((m) => S.remove(m));
      left = [];
    }
    const METHODS = {
      hang: ['🪢', 'Treo cổ'],
      burn: ['🔥', 'Thiêu'],
      bolt: ['⚡', 'Sét đánh'],
      ice: ['🧊', 'Đóng băng'],
    };
    let E = null;
    const flash = document.createElement('div');
    flash.style.cssText = 'position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:6';
    document.body.append(flash);
    const black = new V.MeshBasicMaterial({ color: 0x1c1420 });
    function paint(o, m) {
      o.traverse((q) => {
        if (q.isMesh && q.material !== line && q.material !== ghost) {
          q.userData.keep = q.userData.keep || q.material;
          q.material = m || q.userData.keep;
        }
      });
    }
    function prop(geo, color, x, y, z, opacity) {
      const m = new V.Mesh(
        geo,
        new V.MeshBasicMaterial({
          color,
          transparent: opacity < 1,
          opacity: opacity ?? 1,
          depthWrite: !(opacity < 1),
        }),
      );
      m.position.set(x, y, z);
      S.add(m);
      E.props.push(m);
      return m;
    }
    const bitsX = Array.from({ length: 60 }, () => {
      const m = new V.Mesh(new V.BoxGeometry(0.22, 0.22, 0.22), new V.MeshBasicMaterial());
      m.visible = false;
      S.add(m);
      return { m, v: new V.Vector3(), g: 0, t: 0 };
    });
    let bx = 0;
    function puff(color, x, y, z, vx, vy, vz, g, life) {
      const b = bitsX[bx++ % 60];
      b.m.material.color.setHex(color);
      b.m.position.set(x, y, z);
      b.v.set(vx, vy, vz);
      b.g = g;
      b.t = life;
      b.m.visible = true;
    }
    const rr = (k) => (Math.random() - 0.5) * k;
    function execute(o, kind, done, watchers) {
      ({
        hang: () => {
          snd('treo_giat', 0.9);
          snd('treo_sap', 0.9, { wait: 1.7 });
        },
        burn: () => snd('lua_chay', 1, { dur: 5 }),
        bolt: () => snd('set_danh', 1, { wait: 0.6 }),
        ice: () => {
          snd('bang_dong', 0.9);
          snd('bang_vo', 1, { wait: 2.4 });
        },
      })[kind]?.();
      window.msLeave();
      busy = true;
      window.msPause = true;
      jx = jy = 0;
      pnl.style.display = 'none';
      clearStage();
      floor.forEach((m) => (m.visible = true));
      gallows.forEach((m) => (m.visible = kind === 'hang'));
      E = { o, kind, done, t: 0, next: 0, props: [], hit: 0 };
      o.position.set(EX, EY + 0.3, EZ);
      o.rotation.set(0, 0, 0);
      o.scale.set(1, 1, 1);
      o.visible = true;
      (watchers || []).forEach((i, k, a) => {
        const g = 0.5 + (a.length > 1 ? k / (a.length - 1) : 0.5) * 2.14,
          x = EX + Math.cos(g) * 7,
          z = EZ + Math.sin(g) * 7,
          f = Math.atan2(EX - x, EZ - z);
        if (i === ME) {
          hero.position.set(x, 0, z);
          hero.rotation.y = f;
        } else {
          const n = folk[i];
          n.held = true;
          n.o.visible = true;
          n.o.act = '';
          n.o.position.set(x, hill(x, z), z);
          n.o.rotation.y = f;
        }
      });
      window.msFocus = new V.Vector3(EX, EY, EZ + 1);
      look.copy(window.msFocus);
      if (kind === 'hang') {
        E.rope = prop(new V.CylinderGeometry(0.09, 0.09, 1, 6), 0xd9b48c, EX, EY + 5.5, EZ);
        E.trap = [-1, 1].map((n) =>
          prop(new V.BoxGeometry(1.5, 0.3, 2.6), 0x6b4636, EX + n * 0.75, EY + 1.9, EZ),
        );
        o.position.y = EY + 2.1;
        o.hung = true;
      }
      if (kind === 'burn') {
        prop(new V.CylinderGeometry(0.22, 0.25, 4.6, 7), 0x5a3a35, EX, EY + 2.4, EZ - 0.8);
        for (let i = 0; i < 8; i++) {
          const l = prop(
            new V.CylinderGeometry(0.25, 0.25, 2.6, 6),
            0x6b4636,
            EX + Math.cos(i * 0.785) * 1.1,
            EY + 0.5,
            EZ + Math.sin(i * 0.785) * 1.1,
          );
          l.rotation.z = 1.5708;
          l.rotation.y = -i * 0.785;
        }
        E.fire = [0xff5a2a, 0xff9a2a, 0xffe27a].map((c, i) =>
          prop(new V.ConeGeometry(1.6 - i * 0.4, 3.2 - i * 0.6, 7), c, EX, EY + 1.4, EZ + i * 0.45, 0.8),
        );
      }
      if (kind === 'bolt') {
        E.bolt = [0, 1, 2, 3, 4, 5, 6].map((i) => {
          const s = prop(
            new V.BoxGeometry(0.35, 2.4, 0.35),
            0xfff6a0,
            EX + (i % 2 ? 0.55 : -0.55),
            EY + 3.6 + i * 1.9,
            EZ,
          );
          s.rotation.z = i % 2 ? 0.55 : -0.55;
          s.visible = false;
          return s;
        });
      }
      if (kind === 'ice') {
        E.ice = prop(new V.BoxGeometry(2.4, 4.2, 2.4), 0x9fe8ff, EX, EY + 2.1, EZ, 0.5);
        E.ice.scale.set(1, 0.01, 1);
      }
      say(METHODS[kind][0] + ' ' + METHODS[kind][1] + '!', 2);
    }
    function soul() {
      const s = prop(new V.SphereGeometry(0.6, 12, 10), 0x9fe8ff, EX, EY + 2, EZ, 0.7);
      const tail = new V.Mesh(new V.ConeGeometry(0.5, 1.2, 8), s.material);
      tail.rotation.x = Math.PI;
      tail.position.y = -0.8;
      s.add(tail);
      E.soul = s;
      sfx('pop');
    }
    function exStep(dt) {
      bitsX.forEach((b) => {
        if (b.t <= 0) return;
        b.t -= dt;
        b.v.y -= b.g * dt;
        b.m.position.addScaledVector(b.v, dt);
        b.m.visible = b.t > 0;
      });
      flash.style.opacity = Math.max(0, (+flash.style.opacity || 0) - dt * 4);
      if (!E) return;
      const e = E,
        o = e.o,
        t = (e.t += dt),
        tick = (e.next -= dt) <= 0;
      if (tick) e.next = 0.08;
      if (e.kind === 'hang') {
        const T = 1.3,
          u = t - T,
          low = EY + 0.6;
        let y = EY + 2.1,
          x = EX,
          rz = 0,
          rx = 0,
          sy = 1;
        if (u < 0) {
          if (u > -0.35) x += rr(0.08);
        } else {
          const fall = Math.min(1, u / 0.16);
          y = EY + 2.1 - (EY + 2.1 - low) * fall * fall;
          e.trap.forEach((m, i) => {
            const n = i ? 1 : -1;
            m.rotation.z = -n * 1.5 * fall;
            m.position.set(EX + n * (1.5 - 0.2 * fall), EY + 1.9 - 0.7 * fall, EZ);
          });
          if (fall >= 1) {
            const k = u - 0.16,
              d = Math.exp(-k * 3.2);
            if (!e.hit) {
              e.hit = 1;
              e.shake = 1;
              flash.style.opacity = 0.9;
              sfx('bite');
              if (AC && !muted) {
                tone(55, 0.5, 0.35, 'square');
                tone(95, 0.25, 0.25, 'sawtooth');
              }
              for (let i = 0; i < 30; i++)
                puff(
                  i % 3 ? 0x8a5c42 : 0xd8d0c0,
                  EX + rr(2.4),
                  EY + 0.5 + Math.random() * 1.6,
                  EZ + rr(1.5),
                  rr(12),
                  Math.random() * 7,
                  rr(8),
                  20,
                  0.9,
                );
            }
            y = low + Math.abs(Math.sin(k * 13)) * 0.75 * d;
            x = EX + Math.sin(k * 7) * 0.55 * d;
            rz = Math.sin(k * 7) * 0.4 * d;
            rx = 0.35 * Math.min(1, k * 5);
            sy = 1 + 0.22 * Math.cos(k * 13) * d;
          }
        }
        o.position.set(x, y, EZ);
        o.rotation.set(rx, 0, rz);
        o.scale.set(1, sy, 1);
        if (e.shake > 0.02) {
          cam.position.x += rr(2.2) * e.shake;
          cam.position.y += rr(2.2) * e.shake;
          e.shake *= Math.pow(0.004, dt);
        }
        const head = y + 3.2 * sy,
          top = EY + 6.8;
        e.rope.position.set((EX + x) / 2, (head + top) / 2, EZ);
        e.rope.scale.y = Math.max(0.1, top - head);
      } else if (e.kind === 'burn') {
        const k = Math.min(1, t / 1.2);
        o.position.set(EX, EY + 0.8, EZ);
        e.fire.forEach((f, i) => {
          f.scale.set(k * (1 + Math.sin(t * 13 + i) * 0.15), k * (1 + Math.sin(t * 17 + i * 2) * 0.3), k);
          f.visible = t < 4;
        });
        if (tick && t > 0.5 && t < 4) {
          puff(
            Math.random() < 0.5 ? 0xffb03a : 0x4a4458,
            EX + rr(2),
            EY + 2 + rr(1),
            EZ + rr(1),
            rr(1),
            2 + Math.random() * 3,
            rr(1),
            0,
            1.2,
          );
          if (Math.random() < 0.2) sfx('chew');
        }
        if (t > 1.8 && !e.hit) {
          e.hit = 1;
          paint(o, black);
        }
        if (t > 3.2) {
          const k2 = Math.max(0.01, 1 - (t - 3.2));
          o.scale.set(k2, k2, k2);
        }
      } else if (e.kind === 'bolt') {
        const on = t > 0.8 && t < 2 && Math.floor(t * 9) % 2 === 0;
        e.bolt.forEach((s) => (s.visible = on));
        if (on && !e.was) {
          flash.style.opacity = 0.8;
          sfx('bite');
          for (let i = 0; i < 8; i++)
            puff(0xfff6a0, EX, EY + 2, EZ, rr(10), Math.random() * 6, rr(10), 14, 0.6);
        }
        e.was = on;
        if (t > 0.8 && t < 2) {
          o.position.x = EX + rr(0.3);
          if (!e.hit) {
            e.hit = 1;
            paint(o, black);
          }
        }
        if (t > 2.2) {
          const f = Math.min(1, (t - 2.2) * 2.5);
          o.position.set(EX, EY + 0.3 + f * 0.4, EZ);
          o.rotation.z = 1.5 * f;
          if (tick && t < 4) puff(0x8a849a, EX + rr(2), EY + 1, EZ + rr(1), 0, 1.5, 0, 0, 1);
        }
      } else if (e.kind === 'ice') {
        const k = Math.min(1, t / 1.6);
        e.ice.scale.set(1, Math.max(0.01, k), 1);
        e.ice.position.y = EY + 2.1 * k;
        o.position.set(EX + (t < 1.6 ? rr(0.15) : 0), EY + 0.3, EZ);
        if (tick && t < 1.6)
          puff(0xe8fbff, EX + rr(3), EY + Math.random() * 4, EZ + rr(2), 0, -0.5, 0, 0, 0.8);
        if (t > 3 && !e.hit) {
          e.hit = 1;
          e.ice.visible = false;
          o.scale.set(0, 0, 0);
          sfx('bite');
          for (let i = 0; i < 40; i++)
            puff(
              i % 3 ? 0x9fe8ff : 0xffffff,
              EX + rr(1.5),
              EY + 1 + Math.random() * 3,
              EZ + rr(1.5),
              rr(9),
              Math.random() * 7,
              rr(9),
              18,
              1.6,
            );
        }
      }
      if (t > (e.kind === 'hang' ? 2.9 : 4) && !e.soul) soul();
      if (e.soul) {
        e.soul.position.y += dt * 2.2;
        e.soul.position.x = EX + Math.sin(t * 3) * 0.6;
      }
      if (t > (e.kind === 'hang' ? 5 : 6.2)) finishExec();
    }
    function finishExec() {
      if (!E) return;
      const e = E;
      E = null;
      e.o.hung = false; /* dụng cụ xử ở lại tới khi giải tán */
      e.props.forEach((m) => {
        if (m === e.soul || m === e.rope || (e.bolt && e.bolt.includes(m)) || (e.fire && e.fire.includes(m)))
          S.remove(m);
        else left.push(m);
      });
      paint(e.o, null);
      e.o.rotation.set(0, 0, 0);
      e.o.scale.set(1, 1, 1);
      busy = false;
      window.msPause = false;
      e.done();
    }
