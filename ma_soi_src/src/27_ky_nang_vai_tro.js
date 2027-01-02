    /* ===== thử vai trò (Dạo chơi) ===== */
    const rbox = el('cgrole');
    rbox.style.cssText =
      'left:8px;right:8px;bottom:calc(200px + env(safe-area-inset-bottom,0px));padding:8px;z-index:21;display:none;max-height:34vh;overflow:auto';
    document.head.insertAdjacentHTML(
      'beforeend',
      '<style>body .cg.pickrole{left:50%!important;right:auto!important;top:50%!important;bottom:auto!important;transform:translate(-50%,-50%);width:min(620px,calc(100vw - 16px))!important;max-width:none!important;max-height:calc(100vh - 20px)!important;overflow-y:auto!important;padding:6px!important;text-align:center;touch-action:none;overscroll-behavior:contain}.pickrole .rs>button{flex:none!important;width:136px!important;max-width:none!important}.pickrole .rs img{width:136px!important;max-width:none!important}.pickrole *{touch-action:none;user-select:none;-webkit-user-select:none}body .cg.pickrole button[data-r^="pick:"]{padding:0!important;margin:3px!important;border:0!important;background:none!important;box-shadow:none!important;border-radius:8px!important;line-height:0;vertical-align:top}.pickrole button[data-r^="pick:"] img{border-radius:8px}.pickrole button:active{transform:scale(.95)}body .cg.pickrole:not([style*="display: none"]){display:flex!important;flex-wrap:wrap;justify-content:center;align-content:flex-start;box-sizing:border-box;width:372px!important;padding:8px!important}.pickrole>b{flex:0 0 100%;margin-bottom:2px}.pickrole>br{display:none}.pickrole img{width:80px!important}body .cg.pickrole button[data-r=exit]{flex:0 0 40%;margin:6px 30% 0!important}</style>',
    );
    /* bảng chọn vai: vuốt ngang bằng ngón tay, chạm vào lá để chọn. Đo theo toạ độ màn hình thật
       vì khi cầm dọc game xoay 90°. */
    {
      let g = null,
        raf = 0,
        movedAt = 0;
      const along = (p) => {
          let rot = false;
          try {
            rot = parent !== window && parent.innerHeight > parent.innerWidth;
          } catch (e) {}
          return rot ? p.screenY : p.screenX;
        },
        begin = (p) => {
          const el = rbox.classList.contains('pickrole') && rbox.querySelector('.rs');
          if (!el) return;
          cancelAnimationFrame(raf);
          g = { el, a: along(p), last: along(p), left: el.scrollLeft, t: performance.now(), v: 0, moved: false };
        },
        move = (p) => {
          if (!g) return;
          const x = along(p),
            t = performance.now();
          if (Math.abs(x - g.a) > 7) g.moved = true;
          if (!g.moved) return;
          g.el.scrollLeft = g.left - (x - g.a);
          g.v = (g.last - x) / Math.max(8, t - g.t);
          g.last = x;
          g.t = t;
        },
        stop = () => {
          if (!g) return;
          const { el, moved, t } = g;
          let v = g.v,
            p = performance.now();
          g = null;
          if (!moved) return;
          movedAt = Date.now();
          if (p - t > 100) return;
          const glide = (n) => {
            const dt = Math.max(0, Math.min(32, n - p));
            p = n;
            el.scrollLeft += v * dt;
            v *= Math.pow(0.95, dt / 16);
            if (Math.abs(v) > 0.05 && el.isConnected) raf = requestAnimationFrame(glide);
          };
          raf = requestAnimationFrame(glide);
        };
      rbox.addEventListener('touchstart', (e) => begin(e.touches[0]), { passive: true });
      rbox.addEventListener(
        'touchmove',
        (e) => {
          if (!g) return;
          e.preventDefault();
          move(e.touches[0]);
        },
        { passive: false },
      );
      rbox.addEventListener('touchend', stop);
      rbox.addEventListener('touchcancel', stop);
      rbox.addEventListener('pointerdown', (e) => e.pointerType === 'mouse' && begin(e));
      addEventListener('pointermove', (e) => e.pointerType === 'mouse' && move(e));
      addEventListener('pointerup', (e) => e.pointerType === 'mouse' && stop());
      rbox.addEventListener(
        'click',
        (e) => {
          if (Date.now() - movedAt < 350) {
            e.stopPropagation();
            e.preventDefault();
          }
        },
        true,
      );
    }
    const RL = {
      tientri: ['🔮 Tiên tri', 'Đêm: soi bài tarot.'],
      baove: ['🛡️ Bảo vệ', 'Đêm: che một người khỏi Sói cắn. Không che một người 2 đêm liền (tự che: tuỳ phòng).'],
      thosan: ['🏹 Thợ săn', 'Ngày hoặc đêm: ghim mục tiêu. Khi bạn chết, mục tiêu chết theo.'],
      soi: ['🐺 Sói thường', 'Đêm: hoá sói rồi lại gần dân làng bấm Cắn. Ngày: giả làm dân.'],
    };
    Object.assign(RL, {
      xathu: ['🔫 Xạ thủ', 'Đêm: lại gần một người rồi bắn. Cả ván 2 viên, mỗi đêm 1 viên.'],
      thobay: ['🪤 Thợ bẫy', 'Đêm: đặt tối đa 2 bẫy xuống đất.'],
      truongla: [
        '👑 Trưởng làng',
        'Lại gần một người để trao vương miện (ban ngày mới thấy). Trong ván, phiếu Trưởng làng tính 1,5.',
      ],
    });
    Object.assign(RL, {
      soi: ['🐺 Ma Sói', 'Đêm: chọn và loại 1 người. Ngày: giả làm Dân Làng.'],
      tientri: ['🔮 Tiên Tri', 'Mỗi đêm chọn 1 người để xem là Ma Sói hay Dân Làng.'],
      baove: ['🛡️ Bảo Vệ', 'Mỗi đêm che 1 người khỏi Sói cắn. Không che một người 2 đêm liền (tự che: tuỳ phòng).'],
      thosan: ['🏹 Thợ Săn', 'Khi bị loại, chọn 1 người bị loại cùng ngay lập tức.'],
      xathu: [
        '🔫 Xạ Thủ',
        'Mỗi đêm bắn 1 người. Trúng Sói thì đêm sau bắn tiếp, bắn nhầm dân thì mất khả năng.',
      ],
      thobay: [
        '🪤 Thợ Đặt Bẫy',
        'Mỗi đêm đặt 2 bẫy tại chỗ đứng, bẫy tồn tại đến sáng. Sói dính bẫy bị choáng đêm kế tiếp.',
      ],
    });
    let R = null;
    /* hình dạng ban đêm theo vai: chỉ gắn vào nhân vật của mình, dân làng không đổi */
    const skins = {};
    function skin(k) {
      const g = new V.Group(),
        m = (geo, c, x, y, z, r = [0, 0, 0], lit) => {
          const o = new V.Mesh(
            geo,
            lit
              ? new V.MeshBasicMaterial({ color: c })
              : new V.MeshLambertMaterial({ color: c, flatShading: true, side: V.DoubleSide }),
          );
          o.position.set(x, y, z);
          o.rotation.set(...r);
          o.castShadow = true;
          g.add(o);
          return o;
        };
      const C = (a, b, h, n = 12) => new V.CylinderGeometry(a, b, h, n),
        N = (r, h, n = 12) => new V.ConeGeometry(r, h, n),
        B = (w, h, d) => new V.BoxGeometry(w, h, d),
        O = (r) => new V.IcosahedronGeometry(r, 1),
        T = (r, t, a) => new V.TorusGeometry(r, t, 6, 20, a),
        cape = (c) =>
          m(new V.CylinderGeometry(0.6, 1.08, 1.65, 14, 1, true, Math.PI / 2, Math.PI), c, 0, 1.25, -0.12),
        brim = (c, top, h) => {
          m(C(1.05, 1.05, 0.08, 18), c, 0, 3.2, 0);
          m(C(top, 0.68, h), c, 0, 3.24 + h / 2, 0);
        };
      if (k === 'tientri') {
        cape(0x2c2a78);
        m(C(1.1, 1.1, 0.08, 18), 0x3b348f, 0, 3.2, 0);
        m(N(0.7, 1.5), 0x3b348f, 0, 3.95, -0.1, [-0.2, 0, 0]);
        m(O(0.17), 0xffe58a, 0, 3.55, 0.62, [0, 0, 0], true);
        m(O(0.27), 0x9fe8ff, -0.95, 2.1, 0.45, [0, 0, 0], true);
        m(T(0.34, 0.03), 0xf0c46a, -0.95, 2.1, 0.45, [1.2, 0.3, 0]);
      } else if (k === 'baove') {
        cape(0x23549a);
        m(new V.SphereGeometry(0.8, 16, 8, 0, Math.PI * 2, 0, 1.15), 0xc3cede, 0, 2.82, 0);
        m(B(0.14, 0.42, 1.1), 0xd9455a, 0, 3.72, -0.05);
        [-1, 1].forEach((n) => m(O(0.3), 0xc3cede, n * 0.62, 1.95, 0));
        m(C(0.62, 0.62, 0.12, 6), 0xc3cede, -0.88, 1.35, 0.45, [Math.PI / 2, 0, 0]);
        m(C(0.42, 0.42, 0.16, 6), 0x2f6fc4, -0.88, 1.35, 0.47, [Math.PI / 2, 0, 0]);
        m(B(0.1, 0.55, 0.06), 0xf0c46a, -0.88, 1.35, 0.57);
        m(B(0.4, 0.1, 0.06), 0xf0c46a, -0.88, 1.43, 0.57);
      } else if (k === 'thosan') {
        cape(0x3f5e34);
        brim(0x7a5232, 0.45, 0.55);
        m(N(0.13, 0.9, 4), 0xe2483d, 0.55, 3.85, 0, [0, 0, -0.5]);
        m(T(0.95, 0.06, Math.PI), 0x9b6b3d, 0, 1.8, -0.95, [0, 0, -0.9]);
        m(C(0.24, 0.2, 1.1), 0x5a3a28, 0.4, 1.9, -0.85, [0, 0, -0.5]);
        [-0.1, 0.1].forEach((x) => m(N(0.1, 0.3, 4), 0xf6efdc, 0.7 + x, 2.55, -0.85, [0, 0, -0.5]));
      } else if (k === 'xathu') {
        cape(0x6b4a35);
        brim(0x3b2a20, 0.5, 0.6);
        m(C(0.66, 0.67, 0.14), 0xd9455a, 0, 3.34, 0);
        m(C(0.07, 0.07, 1.9, 8), 0x565b6a, 0, 1.95, -0.95, [0, 0, -0.7]);
        m(B(0.22, 0.7, 0.14), 0x7a5232, -0.62, 1.2, -0.95, [0, 0, -0.7]);
      } else if (k === 'thobay') {
        cape(0x5d6336);
        brim(0x8a8f4a, 0.6, 0.35);
        [-0.24, 0.24].forEach((x) => {
          m(T(0.17, 0.05), 0x3d2c4a, x, 3.38, 0.68);
          m(O(0.11), 0x8ff0d0, x, 3.38, 0.68, [0, 0, 0], true);
        });
        m(T(0.55, 0.08), 0x8b909c, 0, 1.6, -1);
        for (let i = 0; i < 10; i++) {
          const a = i * 0.628;
          m(N(0.07, 0.25, 4), 0xd5d9e0, Math.sin(a) * 0.45, 1.6 + Math.cos(a) * 0.45, -1, [
            0,
            0,
            Math.PI - a,
          ]);
        }
      } else if (k === 'phuthuy') {
        cape(0x241a33);
        m(C(1.12, 1.12, 0.08, 18), 0x241a33, 0, 3.2, 0);
        m(N(0.68, 1.3), 0x241a33, 0, 3.85, 0, [0, 0, 0.18]);
        m(C(0.6, 0.66, 0.14), 0x8a4fd0, 0, 3.34, 0);
        m(O(0.22), 0x8cff7a, -0.9, 1.35, 0.4, [0, 0, 0], true);
        m(C(0.07, 0.07, 0.2), 0xd8c7a0, -0.9, 1.62, 0.4);
      } else if (k === 'ngoc') {
        [-1, 0, 1].forEach((n) => {
          m(N(0.28, 0.95), n ? 0x2fa58c : 0xe2483d, n * 0.5, 3.6, 0, [0, 0, -n * 0.8]);
          m(O(0.14), 0xffd23f, n * 0.9, n ? 3.93 : 4.12, 0);
        });
        for (let i = 0; i < 10; i++) {
          const a = i * 0.628;
          m(N(0.16, 0.42, 4), i % 2 ? 0xe2483d : 0xffd23f, Math.sin(a) * 0.55, 1.86, Math.cos(a) * 0.55, [
            Math.PI,
            0,
            0,
          ]);
        }
      } else return null;
      return g;
    }
    let worn = null,
      wornKey = '';
    setInterval(() => {
      const role = M ? M.sub : R ? R.k : '',
        k = isNight && !spirit && !hunting ? role : '';
      if (k !== wornKey) {
        if (worn) hero.remove(worn);
        wornKey = k;
        worn = null;
        if (k) {
          worn = skins[k] || (skins[k] = skin(k));
          if (worn) {
            hero.add(worn);
            say('✨ Đêm xuống, bạn hiện hình vai của mình. Chỉ bạn thấy.', 3);
          }
        }
      }
      if (worn) worn.visible = !hunting;
    }, 200);
    /* ---------- tiên tri: xem bài tarot ---------- */
    const ART = {
      back: '@@A:a037.webp@@',
      soi: '@@A:a038.webp@@',
      daudan: '@@A:a039.webp@@',
      baove: '@@A:a040.webp@@',
      tientri: '@@A:a041.webp@@',
      dan: '@@A:a042.webp@@',
      thosan: '@@A:a043.webp@@',
      phuthuy: '@@A:a044.webp@@',
    };
    const art = (k) =>
      `<img src="${ART[k]}" alt="" style="max-width:100%;max-height:100%;object-fit:contain;display:block">`;
    const tcss = document.createElement('style');
    tcss.textContent = `#tarot{position:fixed;inset:0;z-index:50;background:radial-gradient(circle at 50% 35%,#3a2766f7,#0b0818fc);color:#f3eaff;font:700 14px system-ui;display:none;overflow:auto;text-align:center;padding:calc(20px + env(safe-area-inset-top,0px)) 10px 24px}
#tarot button{background:#4a3570;color:#f3eaff;border:1px solid #c9a96b;border-radius:12px;padding:12px 18px;margin:6px;font:700 14px system-ui}
.tg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:360px;margin:16px auto}
.tc{height:150px;perspective:800px;transition:filter .5s,transform .5s,opacity .5s}.tc>div{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .7s}.tc.down>div{transform:rotateY(180deg)}
.tc i{position:absolute;inset:0;border-radius:12px;border:3px double #c9a96b;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-style:normal;background:#2d2058;font-size:12px}
.tc i+i{transform:rotateY(180deg);background:repeating-linear-gradient(45deg,#1b1340 0 8px,#2a1d55 8px 16px);font-size:34px}.tc em{font-size:40px;font-style:normal}
.tc i.bk{background:none;border:0;padding:0;transform-origin:center}.tc.on{transform:scale(1.08);filter:drop-shadow(0 0 14px #ffe9a0)}.tc.off{opacity:.45}
.tg.one{display:block}.tg.one .tc{width:200px;height:320px;margin:30px auto}.tg.one em{font-size:80px}
.tc.cast{animation:tg 2.2s ease-in forwards}@keyframes tg{to{filter:drop-shadow(0 0 40px #c9a0ff) brightness(1.9);transform:scale(1.08)}}
.ring{font-size:44px;animation:sp 1s linear infinite;display:inline-block}@keyframes sp{to{transform:rotate(360deg)}}`;
    document.head.append(tcss);
    const tarot = document.createElement('div');
    tarot.id = 'tarot';
    document.body.append(tarot);
    const CARD = {
      dan: ['🏡', 'Dân Làng'],
      soi: ['🐺', 'Ma Sói'],
      ngoc: ['🤡', 'Kẻ Ngốc'],
      baove: ['🛡️', 'Bảo Vệ'],
      thosan: ['🏹', 'Thợ Săn'],
    };
    const seerBtn = document.createElement('button');
    seerBtn.className = 'p b';
    seerBtn.style.cssText = 'position:fixed;display:none;z-index:20;line-height:1.3';
    document.body.append(seerBtn);
    let pickI = null;
    const tclose = () => {
      clearTimeout(casting);
      casting = 0;
      tarot.style.display = 'none';
      busy = false;
    };
    const wait = () => (R ? Math.max(0, Math.ceil((R.ready - Date.now()) / 1000)) : 0);
    /* Bảo vệ nhập vai: đến gần, bấm nút tròn, giơ tay dựng khiên */
    function dome(n) {
      const m = new V.Mesh(
        new V.SphereGeometry(2.6, 20, 10, 0, 6.283, 0, 1.571),
        new V.MeshBasicMaterial({
          color: 0x4aa8ff,
          transparent: true,
          opacity: 0.3,
          depthWrite: false,
          side: V.DoubleSide,
        }),
      );
      m.position.copy(n.o.position);
      S.add(m);
      R.marks.push(m);
      R.follow.push([m, n.o]);
      return m;
    }
    /* đã dựng khiên thì sói đi tuần không cắn được mình: đụng vào là choáng */
    window.msShield = (wolf) => {
      if (window.msWolfFull) return true;
      if (window.msMatch || !R || R.k !== 'baove' || !R.guard || R.broken || !isNight) return false;
      if (!window.msStunUntil) {
        window.msStunUntil = Date.now() + 4000;
        window.msStunFx(wolf, 4);
        shieldBreak(hero);
      }
      return true;
    };
    function shieldBreak(o) {
      window.msClang();
      window.msShatter(o.position);
      unguard();
      R.broken = true;
      window.msWolfFull = true;
      say('💥 Keng! Khiên vỡ, Sói mất lượt và coi như đã no.', 4);
    }
    function unguard() {
      if (R.self) {
        S.remove(R.self);
        R.marks = R.marks.filter((m) => m !== R.self);
        R.follow = R.follow.filter((f) => f[0] !== R.self);
        R.self = null;
      }
      if (!R.dome) return;
      S.remove(R.dome);
      R.marks = R.marks.filter((m) => m !== R.dome);
      R.follow = R.follow.filter((f) => f[0] !== R.dome);
      R.dome = null;
    }
    function guardCast(n) {
      if (!isNight || spirit || casting || R.guard || R.skip) return;
      busy = true;
      /* không quay mặt hay giơ tay về phía người được che, để không bị lộ */
      say('🛡️ Đang dựng khiên...', 1.6);
      sfx('pop');
      casting = setTimeout(() => {
        casting = 0;
        busy = false;
        hero.act = '';
        if (!R || !isNight || dying || spirit || hunting) return;
        R.guard = n;
        R.dome = dome(n);
        R.self = dome({ o: hero });
        R.hitAt = Date.now() + 8000;
        say('🛡️ Khiên đã che ' + n.job.name + ' đến sáng.', 3);
        draw();
      }, 1600);
    }
    const bar = document.createElement('div'),
      pickBox = document.createElement('div');
    bar.style.cssText =
      'position:fixed;right:10px;display:none;flex-direction:column-reverse;flex-wrap:wrap-reverse;gap:8px;max-height:60vh;z-index:20';
    pickBox.style.cssText =
      'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(330px,92vw);display:none;z-index:45;padding:12px;background:#1b1633f2;border:2px solid #c9a96b;border-radius:16px;color:#f3eaff;text-align:center;font:700 14px sans-serif';
    document.body.append(bar, pickBox);
    const SELF = {
      get o() {
        return hero;
      },
      job: { name: 'Bạn' },
    };
    function pickCards(title, off, skip, fn) {
      const l = folk.map((n, i) => ({ id: i, name: n.job.name, off: n.dead || n === off })).filter((p) => !folk[p.id].out); /* bỏ ghế không có người */
      if (title.startsWith('🛡️')) l.unshift({ id: -1, name: 'Bạn', off: off === SELF });
      window.msFan(title, l, skip, (i) => {
        if (R) fn(i === null ? null : i === -1 ? SELF : folk[i]);
      });
    }
    function hideBar() {
      bar.style.display = pickBox.style.display = 'none';
      const f = document.getElementById('fan');
      f && f.remove();
    }
    window.msCardImg = '@@A:a045.webp@@';
    window.msFan = function (title, list, cancel, fn) {
      const el = (tag, css, txt) => {
        const e = document.createElement(tag);
        e.style.cssText = css;
        if (txt !== undefined) e.textContent = txt;
        return e;
      };
      const old = document.getElementById('fan');
      old && old.remove();
      const root = el(
        'div',
        'position:fixed;inset:0;z-index:70;background:radial-gradient(circle,#3a1466ee,#150826fa);overflow:hidden;touch-action:none;font-family:system-ui',
      );
      root.id = 'fan';
      const W = innerWidth,
        H = innerHeight,
        n = list.length,
        per = Math.min(10, Math.max(1, n)),
        rows = Math.ceil(n / per);
      const w = Math.min(104, (W - 30) / (per * 0.85 + 0.4), (H - 110) / (rows * 1.14 + 0.2) / 1.5),
        h = w * 1.5;
      root.append(
        el(
          'div',
          'position:absolute;left:0;right:0;top:10px;text-align:center;color:#ffe9b0;font-weight:800;font-size:16px',
          title,
        ),
      );
      const bar = el(
        'div',
        'position:absolute;left:0;right:0;bottom:8px;display:flex;justify-content:center;gap:10px;z-index:99',
      );
      const btn = (t, f) => {
        const b = el(
          'button',
          'background:#4a2a78;color:#fff;border:2px solid #ffd96b;border-radius:20px;padding:9px 22px;font:800 14px system-ui',
          t,
        );
        b.onclick = f;
        bar.append(b);
      };
      let chosen = null;
      const idle = () => {
        bar.textContent = '';
        if (cancel) btn(cancel, () => done(null));
      };
      const done = (id) => {
        root.remove();
        fn(id);
      };
      const cards = list.map((p, k) => {
        const c = el(
          'button',
          'position:absolute;padding:0;border:0;background:url(' +
            window.msCardImg +
            ') center/100% 100%;width:' +
            w +
            'px;height:' +
            h +
            'px;left:' +
            (W - w) / 2 +
            'px;top:' +
            (H - h) / 2 +
            'px;border-radius:' +
            w * 0.1 +
            'px;transition:transform .45s cubic-bezier(.2,.9,.3,1.15),filter .3s,opacity .3s;z-index:' +
            (k + 1),
        );
        c.className = 'lb'; /* lá bài: không để CSS nút đè mất ảnh */
        c.append(
          el(
            'span',
            'position:absolute;left:14%;right:14%;top:79.8%;height:10.6%;display:flex;align-items:center;justify-content:center;color:#3a1a52;font-weight:800;white-space:nowrap;overflow:hidden;font-size:' +
              Math.max(8, w * 0.13) +
              'px',
            p.name,
          ),
        );
        const r = Math.floor(k / per),
          m = Math.min(per, n - r * per),
          j = k - r * per - (m - 1) / 2;
        const x = j * w * 0.85,
          y = (r - (rows - 1) / 2) * h * 1.08 + j * j * w * 0.012 - 6;
        c.home = 'translate(' + x + 'px,' + y + 'px) rotate(' + j * 3 + 'deg)';
        c.px = x;
        c.py = y;
        if (p.off) c.style.pointerEvents = 'none';
        if (p.off) {
          c.disabled = true;
          c.style.filter = 'grayscale(1) brightness(.55)';
        }
        c.onclick = () => {
          if (chosen === c) return;
          chosen = c;
          cards.forEach((o, i) => {
            const on = o === c;
            o.style.zIndex = on ? 90 : i + 1;
            o.style.opacity = on ? 1 : 0.35;
            o.style.transform = on
              ? 'translate(0px,-8px) scale(' + Math.min(2.6, (H * 0.62) / h) + ')'
              : o.home;
            if (!list[i].off) o.style.filter = on ? 'drop-shadow(0 0 12px #ffe56b) brightness(1.12)' : '';
          });
          bar.textContent = '';
          btn('✔ Chọn ' + p.name, () => done(p.id));
          btn('↩ Đổi lá', () => {
            chosen = null;
            cards.forEach((o, i) => {
              o.style.zIndex = i + 1;
              o.style.opacity = 1;
              o.style.transform = o.home;
              if (!list[i].off) o.style.filter = '';
            });
            idle();
          });
        };
        root.append(c);
        return c;
      });
      root.append(bar);
      document.body.append(root);
      idle();
      let start = null,
        swiped = false,
        hot = null;
      const rest = () =>
        cards.forEach((o, i) => {
          o.style.zIndex = i + 1;
          o.style.opacity = 1;
          o.style.transform = o.home;
          if (!list[i].off) o.style.filter = '';
        });
      const lift = (c) => {
        if (c === hot) return;
        hot = c;
        rest();
        if (!c) return;
        c.style.zIndex = 90;
        const at = cards.indexOf(c);
        cards.forEach((o, i) => {
          if (o !== c && Math.floor(i / per) === Math.floor(at / per))
            o.style.transform = o.home.replace(
              'translate(',
              'translate(' + ((i < at ? -1 : 1) * w * 0.28) / Math.abs(i - at) + 'px,0px) translate(',
            );
        });
        c.style.transform = 'translate(' + c.px + 'px,' + (c.py - h * 0.32) + 'px) rotate(0deg) scale(1.42)';
        c.style.filter = 'drop-shadow(0 8px 14px #ffe56b) brightness(1.12)';
        navigator.vibrate && navigator.vibrate(8);
      };
      const under = (e) => {
        let best = null,
          d = Infinity;
        cards.forEach((c, i) => {
          if (list[i].off) return;
          const q = Math.hypot((e.clientX - W / 2 - c.px) / w, ((e.clientY - H / 2 - c.py) / h) * 0.6);
          if (q < d) {
            d = q;
            best = c;
          }
        });
        return best;
      };
      root.addEventListener('pointerdown', (e) => {
        swiped = false;
        hot = null;
        start = bar.contains(e.target) ? null : [e.clientX, e.clientY];
      });
      root.addEventListener('pointermove', (e) => {
        if (!start) return;
        if (!swiped) {
          if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 5) return;
          swiped = true;
          chosen = null;
          idle();
          rest();
          cards.forEach((c) => (c.style.transitionDuration = '.18s'));
        }
        lift(under(e));
      });
      const end = () => {
        if (!start) return;
        start = null;
        if (!swiped || !hot) return;
        const k = cards.indexOf(hot),
          p = list[k];
        chosen = hot;
        bar.textContent = '';
        btn('✔ Chọn ' + p.name, () => done(p.id));
        btn('↩ Đổi lá', () => {
          chosen = null;
          hot = null;
          rest();
          idle();
        });
      };
      root.addEventListener('pointerup', end);
      root.addEventListener('pointercancel', end);
      root.addEventListener(
        'click',
        (e) => {
          if (swiped && !bar.contains(e.target)) {
            swiped = false;
            e.stopPropagation();
          }
        },
        true,
      );
      /* từ cọc bài xoè ra */
      setTimeout(
        () =>
          cards.forEach((c, k) => {
            c.style.transitionDelay = k * 35 + 'ms';
            c.style.transform = c.home;
          }),
        60,
      );
      setTimeout(() => cards.forEach((c) => (c.style.transitionDelay = '0ms')), 600 + n * 35);
    };

    const BTN = {
      phuthuy: [
        ['save', '💚', 'Cứu'],
        ['poison', '☠️', 'Độc', 1],
      ],
      thosan: [
        ['aim', '🎯', 'Ghim', 1],
        ['die', '💀', 'Bị hạ'],
      ],
      xathu: [['shoot', '🔫', 'Bắn', 1]],
      thobay: [['trap', '🪤', 'Bẫy']],
      truongla: [['chief', '👑', 'Trao', 1]],
      soi: [['wolf', '🐺', 'Sói']],
      daudan: [
        ['wolf', '🐺', 'Sói'],
        ['curse', '🌑', 'Nguyền', 1],
        ['blame', '🗣️', 'Nghi', 1],
      ],
      ngoc: [
        ['act', '🤡', 'Trò'],
        ['lynch', '🪢', 'Treo'],
      ],
      baove: [['guard', '🛡️', 'Che']],
    };
    function barDraw() {
      const k = R.k,
        count = { save: R.save, poison: R.poison, curse: R.curse, act: R.fool + '/3' };
      const b = (a, i, t, dim) =>
        `<button data-r="${a}" class="p b" style="position:static;width:60px;height:60px;border-radius:50%;padding:0;font-size:12px;line-height:1.3;opacity:${dim ? 0.5 : 1}"><span style="font-size:20px">${i}</span><br>${t}</button>`;
      bar.innerHTML =
        (BTN[k] || [])
          .map(([a, i, t]) =>
            a === 'guard'
              ? b(a, i, R.guard ? 'Đã che' : R.skip ? 'Bỏ qua' : t, R.guard || R.skip || !isNight)
              : b(a, i, count[a] === undefined ? t : t + ' ' + count[a], NIGHT_ONLY.includes(a) && !isNight),
          )
          .join('') +
        b('time', '🌗', 'Giờ') +
        b('menu', '↩', 'Vai') +
        b('exit', '✖', 'Đóng');
      bar.style.display = 'flex';
      if (k === 'tientri') {
        seerBtn.style.cssText =
          'position:static;display:block;width:60px;height:60px;border-radius:50%;padding:0;font-size:12px;line-height:1.3;flex:0 0 auto';
        bar.prepend(seerBtn);
        seerDraw();
      }
      const gap = 100;
      Object.assign(bar.style, {
        flexDirection: 'row-reverse',
        flexWrap: 'wrap-reverse',
        right: gap + 'px',
        bottom: '10px',
        maxWidth: 'calc(100vw - ' + (gap + 160) + 'px)',
        maxHeight: 'none',
      });
      bar.onclick = rbox.onclick;
      rbox.style.display = 'none';
    }
    function wolfHit(n) {
      const w = werewolf();
      w.position.set(n.o.position.x + 3, n.o.position.y, n.o.position.z);
      w.rotation.y = -Math.PI / 2;
      S.add(w);
      window.msStunFx(w, 4);
      setTimeout(() => S.remove(w), 4000);
      shieldBreak(n.o);
    }
    /* sói thử tấn công một lần mỗi đêm để thấy khiên hoạt động */
    function guardStep() {
      if (R.dome) {
        R.dome.scale.setScalar(1 + Math.sin(Date.now() / 250) * 0.05);
        if (!isNight) unguard();
      }
      if (!R.guard || !R.hitAt || Date.now() < R.hitAt || !isNight) return;
      R.hitAt = 0;
      const al = folk.filter((n) => n.o.visible && !n.dead),
        v = Math.random() < 0.5 ? R.guard : al[(Math.random() * al.length) | 0];
      if (!v) return;
      if (window.msWolfFull) return;
      if (v === R.guard && !R.broken) {
        emote(v.o, '❗', 2);
        wolfHit(v);
      } else {
        fall(v);
      }
    }
    function seerDraw() {
      const c = wait();
      seerBtn.innerHTML = '<span style="font-size:20px">🔮</span><br>' + (c ? c + 's' : 'Soi');
      seerBtn.style.opacity = c || !isNight ? 0.5 : 1;
    }
    seerBtn.onclick = (e) => {
      e && e.stopPropagation();
      if (!R) return;
      if (!isNight) return say('🌙 Tiên tri chỉ soi ban đêm.');
      if (wait()) return say('⏳ Hồi chiêu còn ' + wait() + 's.');
      if (spirit) return;
      window.msFan(
        '🔮 Soi ai?',
        folk.map((n, i) => ({ id: i, name: n.job.name, off: n.dead })),
        'Đóng',
        (i) => {
          if (i === null || !R) return;
          busy = true;
          jx = jy = 0;
          pickI = i;
          tarot.style.display = 'block';
          tarot.innerHTML = '<div class="tg"></div><span id="tact"><button data-s="1">✨ Soi</button></span>';
          tarot.querySelector('[data-s]').click();
        },
      );
    };
    tarot.onclick = (e) => {
      if (!R && !M) return;
      if (e.target.closest('[data-x]')) return tclose();
      if (e.target.closest('[data-bite]')) {
        tclose();
        window.msDie(() => {
          setSpirit(true);
          say('👻 Bạn đã bị cắn, phép soi bị đứt.', 4);
        });
        return;
      }
      if (casting) return;
      const card = e.target.closest('.tc[data-i]'),
        grid = tarot.querySelector('.tg');
      if (card) {
        pickI = +card.dataset.i;
        tarot.querySelectorAll('.tc').forEach((c) => {
          const on = c === card;
          c.classList.toggle('on', on);
          c.classList.toggle('off', !on);
          c.classList.toggle('down', !on);
        });
        $('tact').innerHTML = '<button data-s="1">✨ Soi</button>';
        sfx('pop');
        return;
      }
      if (!e.target.closest('[data-s]') || pickI === null) return;
      const role = R ? R.roles[pickI] : M.wolves.has(pickI) ? 'soi' : 'dan',
        [ic, title] = CARD[role],
        evil = role === 'soi',
        n = folk[pickI];
      if (R) {
        R.ready = Date.now() + 30000;
        seerDraw();
      }
      /* chỉ một lá, đúng lá vừa chọn: ra giữa → sáng lên → lật một lần ra vai */
      const ch = innerHeight * 0.62,
        cw = ch / 1.5;
      tarot.style.padding = '0';
      grid.className = '';
      grid.style.cssText = 'margin:0';
      grid.innerHTML = `<div class="tc" style="width:${cw}px;height:${ch}px;margin:${Math.max(8, (innerHeight - ch - 70) / 2)}px auto 8px"><div><i style="border:0;border-radius:${cw * 0.1}px;background:url(${window.msCardImg}) center/100% 100%"><span style="position:absolute;left:14%;right:14%;top:79.8%;height:10.6%;display:flex;align-items:center;justify-content:center;color:#3a1a52;font-weight:800;white-space:nowrap;overflow:hidden;font-size:${cw * 0.13}px">${n.job.name}</span></i><i class="bk">${art('back').replace('max-width:100%;max-height:100%;object-fit:contain', 'width:100%;height:100%;object-fit:fill')}</i></div></div>`;
      const c = grid.firstChild;
      $('tact').innerHTML = '';
      /* vẽ sẵn vai ở mặt sau để chỉ cần lật một lần */
      const face = c.querySelector('i.bk');
            face.style.cssText =
              'border:0;background:' +
              (ART[role] ? 'none' : evil ? '#a5142f' : '#f6f3ea') +
              ';color:' +
              (evil ? '#fff' : '#241a48');
            face.innerHTML = ART[role]
              ? art(role).replace(
                  'max-width:100%;max-height:100%;object-fit:contain',
                  'width:100%;height:100%;object-fit:fill',
                )
              : `<em>${ic}</em><b style="font-size:24px">${title}</b>`;
      casting = setTimeout(() => {
        c.style.animationDuration = '.9s';
        c.classList.add('cast');
        if (AC && !muted) [392, 494, 587, 784].forEach((f, i) => tone(f, 0.6, 0.07, 'sine', i * 0.18));
        casting = setTimeout(() => {
          c.classList.remove('cast');
          c.classList.add('down');
          casting = setTimeout(() => {
            c.style.filter = `drop-shadow(0 0 22px ${evil ? '#ff2848' : '#ffffff'})`;
            $('tact').innerHTML =
              `<b style="font-size:16px;color:${evil ? '#ff6b7f' : '#fff'}">${n.job.name}: ${title}</b> <button data-x="1">Đóng</button>`;
            sfx(evil ? 'howl' : 'pop');
            casting = 0;
          }, 700);
        }, 900);
      }, 300);
    };
    const rb = (a, t) => `<button data-r="${a}">${t}</button>`;
    function roleExit() {
      rbox.classList.remove('pickrole');
      hideBar();
      const cr = window.msCrown;
      cr && cr.parent && cr.parent.remove(cr);
      tclose();
      seerBtn.style.display = 'none';
      wolfBtn.style.visibility = '';
      if (R) {
        R.marks.forEach((m) => S.remove(m));
        R.held.forEach((n) => {
          n.held = false;
          n.o.rotation.z = 0;
        });
        clearInterval(R.timer);
      }
      R = null;
      rbox.style.display = 'none';
    }
    function roleMenu() {
      roleExit();
      rbox.style.display = '';
      rbox.classList.add('pickrole');
      rbox.scrollTop = 0;
      rbox.innerHTML =
        '<b>Chọn vai để thử</b><div class="rs" style="display:flex;gap:6px;overflow:hidden;padding:8px 2px">' +
        Object.keys(RL)
          .map((k) =>
            rb(
              'pick:' + k,
              ART[k]
                ? `<img src="${ART[k]}" alt="${RL[k][0]}" style="width:104px!important;min-width:104px;max-width:104px!important;height:auto!important;flex:none;display:block;pointer-events:none">`
                : RL[k][0],
            ),
          )
          .join('') +
        '</div>' +
        rb('exit', 'Đóng');
    }
    function mark(o, color) {
      const m = new V.Mesh(new V.TorusGeometry(1, 0.12, 6, 20), new V.MeshBasicMaterial({ color }));
      m.rotation.x = Math.PI / 2;
      m.position.set(o.position.x, o.position.y + 0.2, o.position.z);
      S.add(m);
      R.marks.push(m);
      R.follow.push([m, o]);
      return m;
    }
    function hold(n) {
      n.held = true;
      n.o.visible = true;
      n.o.act = '';
      if (!R.held.includes(n)) R.held.push(n);
    }
    function fall(n) {
      hold(n);
      n.o.rotation.z = 1.4;
      emote(n.o, '💀', 4);
    }
    function target() {
      if (R.picked) {
        const n = R.picked;
        R.picked = null;
        return n;
      }
      let best = null,
        d = 6;
      folk.forEach((n) => {
        const g = n.o.position.distanceTo(hero.position);
        if (n.o.visible && !n.dead && g < d) {
          d = g;
          best = n;
        }
      });
      if (!best) say('Lại gần một dân làng (đang hiện) rồi bấm lại.');
      return best;
    }
    function draw() {
      barDraw();
      if (R.k === 'tientri') seerDraw();
      return;
      const k = R.k,
        b = {
          tientri: rb('see', '🔮 Soi') + rb('shard', '🌙 Tìm mảnh trăng'),
          phuthuy:
            rb('hurt', '🩸 Giả lập sói cắn') +
            rb('save', '💚 Cứu (' + R.save + ')') +
            rb('poison', '☠️ Độc (' + R.poison + ')') +
            rb('selfdie', '👻 Tôi bị cắn'),
          baove: rb('guard', '🛡️ Che chở') + rb('attack', '🐺 Giả lập sói tấn công'),
          thosan: rb('die', '💀 Tôi bị loại'),
          xathu: rb('shoot', '🔫 Bắn'),
          thobay: rb('trap', '🪤 Đặt bẫy'),
          truongla: rb('chief', '👑 Trao vương miện'),
          soi: rb('wolf', '🐺 Hoá sói / Người'),
          daudan:
            rb('wolf', '🐺 Hoá sói / Người') +
            rb('curse', '🌑 Nguyền (' + R.curse + ')') +
            rb('blame', '🗣️ Đổ nghi'),
          ngoc: rb('act', '🤡 Làm trò (' + R.fool + '/3)') + rb('lynch', '🪢 Để làng treo'),
        }[k];
      rbox.innerHTML = `<b>${RL[k][0]}</b> · ${isNight ? '🌙 Đêm' : '☀️ Ngày'}<br>${RL[k][1]}<br>${b}${rb('card', '🃏 Xem thẻ')}${rb('time', '🌗 Đổi ngày/đêm')}${rb('menu', '↩ Vai khác')}${rb('exit', 'Đóng')}`;
    }
    function roleStart(k) {
      roleExit();
      setTimeout(() => window.msViewRole && window.msViewRole(k), 50);
      rbox.style.display = '';
      R = {
        k,
        marks: [],
        follow: [],
        held: [],
        shards: [],
        charge: 1,
        got: 0,
        save: 1,
        poison: 1,
        curse: 1,
        fool: 0,
        wolf: folk[(Math.random() * 6) | 0],
        night: isNight,
        last: null,
        guard: null,
      };
      const deck = shuffle(['soi', 'baove', 'thosan', 'dan', 'dan', 'dan']);
      R.roles = folk.map((_, i) => deck[i % deck.length]);
      R.hitAt = Date.now() + 6000;
      wolfBtn.style.visibility = 'hidden';
      if (k === 'tientri') {
        R.ready = 0;
        rbox.style.display = 'none';
        seerBtn.style.cssText =
          'position:fixed;display:block;z-index:20;line-height:1.3;left:auto!important;top:auto!important;right:86px!important;bottom:10px!important;width:60px!important;height:60px!important;border-radius:50%!important;padding:0!important;font-size:12px!important;margin:0!important';
        wolfBtn.style.visibility = 'hidden';
        say('🔮 Bạn đã là Tiên tri. Đêm xuống thì bấm Soi.', 4);
      }
      R.timer = setInterval(() => {
        if (window.msMatch) return roleExit();
        R.follow.forEach(([m, o]) => m.position.set(o.position.x, o.position.y + 0.2, o.position.z));
        if (isNight !== R.night) {
          R.night = isNight;
          if (!isNight) R.marks.forEach((m) => m.userData.trap && S.remove(m));
          if (isNight) {
            unguard();
            R.skip = false;
            R.hitAt = Date.now() + 6000;
            R.charge = Math.max(1, R.charge);
            R.shot = 0;
            R.traps = 0;
            R.last = R.guard;
            R.guard = null;
            R.broken = false;
            window.msWolfFull = false;
          }
          draw();
        }
        if (R.k === 'baove') guardStep();
        if (R.k === 'phuthuy' && R.hitAt && isNight && Date.now() > R.hitAt) {
          R.hitAt = 0;
          const al = folk.filter((n) => n.o.visible && !n.dead),
            v = al[(Math.random() * al.length) | 0];
          if (v) {
            R.hurt = v;
            fall(v);
            say('🩸 ' + v.job.name + ' bị sói cắn, lại gần rồi bấm Cứu.', 5);
          }
        }
        if (R.k === 'tientri') {
          if ((dying || spirit) && tarot.style.display === 'block') {
            tclose();
            say('🩸 Bị sói cắn: phép soi bị đứt!', 3);
          }
          /* hoá sói (kể cả bị ép đêm trăng máu) thì ngừng phép */
          if ((hunting || (window.msBlood && isNight)) && tarot.style.display === 'block') tclose();
          if (hunting !== !!R.beast) {
            R.beast = hunting;
            seerBtn.style.display = hunting ? 'none' : 'block';
            wolfBtn.style.visibility = hunting ? '' : 'hidden';
            say(hunting ? '🐺 Đã hoá sói: kỹ năng tạm ngừng.' : '🧑‍🌾 Trở lại làm người.', 3);
          }
          seerDraw();
        }
        R.shards = R.shards.filter((m) => {
          m.rotation.y += 0.3;
          if (Math.hypot(m.position.x - hero.position.x, m.position.z - hero.position.z) > 2) return true;
          S.remove(m);
          sfx('pop');
          if (++R.got === 3) {
            R.got = 0;
            R.charge++;
            R.hazy = true;
            say('🌙 Đủ 3 mảnh: thêm 1 lượt soi mờ.');
          } else say('🌙 Mảnh trăng ' + R.got + '/3');
          return false;
        });
      }, 200);
      draw();
    }
    const NIGHT_ONLY = ['see', 'poison', 'guard', 'curse'];
    rbox.onclick = (e) => {
      const d = e.target.closest('button')?.dataset.r;
      if (!d) return;
      const [a, v] = d.split(':');
      if (a === 'pick') return roleStart(v);
      if (a === 'exit') return roleExit();
      if (a === 'menu') {
        roleExit();
        return roleMenu();
      }
      if (a === 'time') {
        $('dn').onclick();
        return;
      }
      if (NIGHT_ONLY.includes(a) && !isNight) return say('🌙 Kỹ năng này chỉ dùng ban đêm.');
      const CARDS = {
        poison: '☠️ Ném độc ai?',
        aim: '🎯 Ghim ai?',
        shoot: '🔫 Bắn ai?',
        chief: '👑 Trao cho ai?',
        curse: '🌑 Nguyền ai?',
        blame: '🗣️ Đổ nghi cho ai?',
      };
      if (CARDS[a] && !R.picked) {
        if (a === 'blame' && isNight) return say('☀️ Đổ nghi ngờ vào ban ngày.');
        return pickCards(CARDS[a], null, 'Thôi, không dùng', (n) => {
          if (n) {
            R.picked = n;
            bar.onclick({ target: { closest: () => ({ dataset: { r: a } }) } });
            if (R) R.picked = null;
          }
        });
      }
      if (a === 'shoot') {
        if (!isNight) return say('🌙 Chỉ bắn ban đêm.');
        if (R.dud) return say('Bạn đã bắn nhầm dân nên mất khả năng bắn.');
        if (R.shot) return say('Đêm nay đã bắn rồi.');
        return pickCards('🔫 Bắn ai?', null, 'Thôi, không bắn', (n) => {
          if (!n) return;
          R.shot = 1;
          fall(n);
          sfx('bite');
          if (n === R.wolf) say('🎯 Trúng Sói! Đêm sau bạn được bắn tiếp.', 4);
          else {
            R.dud = true;
            say('❌ Bắn nhầm dân. Bạn mất khả năng bắn.', 4);
          }
          draw();
        });
      }
      if (a === 'trap') {
        if (!isNight) return say('🌙 Chỉ đặt bẫy ban đêm.');
        if ((R.traps || 0) >= 2) return say('Đêm nay đã đặt đủ 2 bẫy.');
        R.traps = (R.traps || 0) + 1;
        const q = hero.position,
          m = new V.Mesh(new V.TorusGeometry(0.9, 0.18, 6, 10), new V.MeshBasicMaterial({ color: 0x9aa3b8 }));
        m.userData.trap = 1;
        m.rotation.x = Math.PI / 2;
        m.position.set(q.x, q.y + 0.2, q.z);
        S.add(m);
        R.marks.push(m);
        say('🪤 Đã đặt bẫy ' + R.traps + '/2.');
      }
      if (a === 'chief') {
        const n = target();
        if (!n) return;
        n.o.add(window.msCrown);
        window.msCrown.visible = !isNight;
        say('👑 ' + n.job.name + ' là Trưởng làng.');
      }
      if (a === 'see') {
        if (R.charge < 1) return say('Hết lượt soi đêm nay.');
        tpick();
      }
      if (a === 'shard') {
        if (isNight) return say('☀️ Mảnh trăng chỉ tìm được ban ngày.');
        if (!R.shards.length)
          for (let i = 0; i < 3 - R.got; i++) {
            const x = PLAZA[0] + Math.cos(i * 2.1) * 11,
              z = PLAZA[1] + Math.sin(i * 2.1) * 11,
              m = new V.Mesh(new V.OctahedronGeometry(0.6), new V.MeshBasicMaterial({ color: 0xfff0a0 }));
            m.position.set(x, 1.4, z);
            S.add(m);
            R.shards.push(m);
            R.marks.push(m);
          }
        say('Ba mảnh trăng đã hiện quanh quảng trường.');
      }
      if (a === 'hurt') {
        const n = target();
        if (!n) return;
        R.hurt = n;
        fall(n);
        say('🩸 ' + n.job.name + ' trọng thương, còn cứu được tới sáng.', 4);
      }
      if (a === 'save') {
        const h = R.hurt;
        if (!R.save || !h) return say(R.save ? 'Chưa có ai bị thương.' : 'Hết bình cứu.');
        return pickCards('💚 Cứu ai?', null, 'Thôi, không cứu', (n) => {
          if (!n) return;
          if (n !== R.hurt) return say('Người này không bị thương.');
          R.save--;
          R.hurt = null;
          n.o.rotation.z = 0;
          n.held = false;
          mark(n.o, 0x52e08a);
          emote(n.o, '❗', 2);
          say('💚 Đã cứu!');
          draw();
        });
      }
      if (a === 'selfdie') {
        if (!R.save) return say('Hết bình cứu: bạn thành linh hồn.'), setSpirit(true);
        R.save--;
        setSpirit(true);
        say('👻 Linh hồn đang uống bình cứu...', 3);
        const r = R;
        setTimeout(() => {
          if (R === r) {
            setSpirit(false);
            say('💚 Bạn sống lại.');
            draw();
          }
        }, 3000);
      }
      if (a === 'poison') {
        if (!R.poison) return say('Hết bình độc.');
        const n = target();
        if (!n) return;
        R.poison--;
        mark(n.o, 0xa040ff);
        fall(n);
      }
      if (a === 'guard') {
        if (R.guard) return say('🛡️ Đêm nay đã che ' + R.guard.job.name + '.');
        if (R.skip) return say('Đêm nay bạn đã chọn không che.');
        return pickCards('🛡️ Che chở ai đêm nay?', cfg.selfGuard && R.last === SELF ? null : R.last, 'Không che đêm nay', (n) => {
          if (!n) {
            R.skip = true;
            R.hitAt = Date.now() + 8000;
            say('Đêm nay bạn không che ai.');
          } else guardCast(n);
          draw();
        });
      }
      if (a === 'attack') {
        const n = target();
        if (!n) return;
        if (window.msWolfFull) return say('🍖 Sói no rồi, đêm sau mới cắn.');
        if (n === R.guard && !R.broken) {
          emote(n.o, '❗', 2);
          wolfHit(n);
        } else fall(n);
      }
      if (a === 'aim') {
        const n = target();
        if (!n) return;
        R.aim = n;
        mark(n.o, 0xff8a20);
        say('🎯 Đã ghim ' + n.job.name);
      }
      if (a === 'die') {
        return pickCards('🏹 Kéo ai theo?', null, 'Thôi', (n) => {
          if (!n) return;
          fall(n);
          setSpirit(true);
          say('🏹 Phát tên cuối: ' + n.job.name + ' bị loại cùng bạn.', 4);
        });
      }
      if (a === 'card') return window.msViewRole(R.k);
      if (a === 'wolf') {
        if (spirit) setSpirit(false);
        setWolf(!hunting, true);
      }
      if (a === 'curse') {
        if (!R.curse) return say('Đã dùng lời nguyền.');
        const n = target();
        if (!n) return;
        R.curse--;
        hold(n);
        form(n, true);
        sfx('howl');
        say('🌑 ' + n.job.name + ' đã hoá sói theo bạn.');
        const r = R;
        setTimeout(() => {
          if (R === r) {
            form(n, false);
            n.held = false;
            mark(n.o, 0xff3040);
          }
        }, 3500);
      }
      if (a === 'blame') {
        if (isNight) return say('☀️ Đổ nghi ngờ vào ban ngày.');
        const n = target();
        if (!n) return;
        emote(n.o, '❓', 3);
        mark(n.o, 0xffd34d);
        say('🗣️ Làng bắt đầu nghi ' + n.job.name);
      }
      if (a === 'act') {
        if (isNight) return say('☀️ Diễn trò vào ban ngày.');
        R.fool = Math.min(3, R.fool + 1);
        emote(hero, '👀', 2);
        say(R.fool < 3 ? 'Vài người bắt đầu nghi bạn.' : 'Cả làng nghi bạn rồi!');
      }
      if (a === 'lynch') {
        if (R.fool < 3) return say('Chưa đủ khả nghi, diễn thêm.');
        const c = villager(0xc8445c);
        S.add(c);
        roleExit();
        execute(c, 'hang', () => {
          S.remove(c);
          disperse();
          say('🤡 Kẻ ngốc thắng!', 5);
        });
      }
      if (R) draw();
    };
