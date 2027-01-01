    /* ===== bảng thử nghiệm (chỉ có ở Dạo chơi) ===== */
    const lab = el('cglab'),
      labBtn = document.createElement('button');
    labBtn.textContent = '🧪 Thử nghiệm';
    labBtn.style.cssText =
      'position:fixed;left:8px;top:calc(66px + env(safe-area-inset-top,0px));z-index:20;display:none;background:#4a3570;color:#f3eaff;border:2px solid #c9a96b;border-radius:12px;padding:8px 12px;font:700 12px system-ui';
    document.body.append(labBtn);
    labBtn.onclick = () => {
      disperse();
      labHome();
      lab.style.display = lab.style.display === 'none' ? '' : 'none';
    };
    const lb = (k, t) => `<button data-l="${k}">${t}</button>`;
    function labHome() {
      lab.innerHTML = `${lb('roles', '🎭 Thử vai trò')}<br><b>Vai</b><br>${lb('wolf', '🐺 Sói / Người')}${lb('spirit', '👻 Linh hồn')}<br><b>Kiểu chết</b> (hình nhân)<br>${Object.entries(
        METHODS,
      )
        .map(([k, [i, n]]) => lb('x:' + k, i + ' ' + n))
        .join(
          '',
        )}${lb('eaten', '🩸 Bị sói cắn')}<br><b>Chức năng</b><br>${lb('nowolf', window.msNoWolf ? '🐺 Sói đêm: TẮT' : '🐺 Sói đêm: BẬT')}${lb('gather', '🔔 Tập trung')}${lb('meet', '⚖️ Họp & xử thử')}${lb('time', '🌗 Ngày / Đêm')}<br><b>Thời tiết</b><br>${EVENTS.map((v, i) => lb('w:' + i, i ? v.name : '☀️ Bình thường')).join('')}<br>${lb('close', '✖ Đóng')}`;
    }
    /* bảng thử nghiệm: đặt ngón lên đâu (cả nút, icon) cũng kéo được, có quán tính */
    document.head.insertAdjacentHTML(
      'beforeend',
      '<style>#cglab,#cglab *{touch-action:none!important;user-select:none;-webkit-user-select:none}#cglab{overflow-y:auto!important;overscroll-behavior:contain}#cglab img{pointer-events:none}</style>',
    );
    {
      let id = null,
        y0 = 0,
        last = 0,
        t = 0,
        v = 0,
        pos = 0,
        moved = false,
        raf = 0;
      const max = () => lab.scrollHeight - lab.clientHeight,
        go = (d) => {
          pos = Math.max(0, Math.min(max(), pos + d));
          lab.scrollTop = pos;
        };
      lab.addEventListener(
        'pointerdown',
        (e) => {
          cancelAnimationFrame(raf);
          id = e.pointerId;
          y0 = last = e.clientY;
          t = e.timeStamp;
          v = 0;
          pos = lab.scrollTop;
          moved = false;
        },
        true,
      );
      addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerId !== id) return;
          if (!moved) {
            if (Math.abs(e.clientY - y0) < 6) return;
            moved = true;
          }
          const d = last - e.clientY;
          go(d);
          v = 0.7 * (d / Math.max(8, e.timeStamp - t)) + 0.3 * v;
          last = e.clientY;
          t = e.timeStamp;
        },
        true,
      );
      const stop = (e) => {
        if (e.pointerId !== id) return;
        id = null;
        if (!moved || e.timeStamp - t > 100) return;
        let p = performance.now();
        const glide = (n) => {
          const dt = Math.max(0, Math.min(32, n - p));
          p = n;
          go(v * dt);
          v *= Math.pow(0.96, dt / 16);
          if (Math.abs(v) > 0.02 && pos > 0 && pos < max()) raf = requestAnimationFrame(glide);
        };
        raf = requestAnimationFrame(glide);
      };
      addEventListener('pointerup', stop, true);
      addEventListener('pointercancel', stop, true);
      lab.addEventListener(
        'click',
        (e) => {
          if (moved) {
            moved = false;
            e.stopImmediatePropagation();
            e.preventDefault();
          }
        },
        true,
      );
    }
    let cast = null;
    lab.onclick = (ev2) => {
      const a = ev2.target.closest('button')?.dataset.l;
      if (!a || E) return;
      const [k, v, m] = a.split(':');
      if (k === 'home') return labHome();
      if (k === 'pick')
        return void (lab.innerHTML =
          `<b>Xử ${name(+v)} bằng gì?</b><br>` +
          Object.entries(METHODS)
            .map(([q, [i, n]]) => lb('run:' + v + ':' + q, i + ' ' + n))
            .join('') +
          lb('home', '↩ Quay lại'));
      lab.style.display = 'none';
      if (k === 'close') return disperse();
      if (k === 'wolf') {
        disperse();
        setWolf(!hunting, true);
      }
      if (k === 'spirit') {
        disperse();
        setSpirit(!spirit);
      }
      if (k === 'roles') {
        lab.style.display = 'none';
        return roleMenu();
      }
      if (k === 'time') $('dn').onclick();
      if (k === 'nowolf') {
        window.msNoWolf = !window.msNoWolf;
        if (window.msNoWolf) window.msBlood = false;
        labHome();
        lab.style.display = '';
        say(window.msNoWolf ? '🛡️ Đã tắt sói ban đêm.' : '🐺 Đã bật sói ban đêm.', 3);
      }
      if (k === 'w') setEvent(+v);
      if (k === 'eaten') {
        if (hunting) setWolf(false, true);
        if (spirit) setSpirit(false);
        disperse();
        window.msDie(() => {
          setSpirit(true);
          say('👻 Bạn đã hoá linh hồn. Bấm nút linh hồn lần nữa để hoá người.', 4);
        });
      }
      if (k === 'x') {
        if (hunting) setWolf(false, true);
        disperse();
        cast = villager(0x4a7fc0);
        S.add(cast);
        execute(cast, v, () => {
          S.remove(cast);
          cast = null;
          disperse();
          lab.style.display = '';
        });
      }
      if (k === 'gather' || k === 'meet') {
        if (hunting) setWolf(false, true);
        if (spirit) setSpirit(false);
        gather(
          folk.map((_, i) => i),
          true,
        );
        if (k === 'meet') {
          lab.style.display = '';
          lab.innerHTML =
            '<b>🔔 Họp thử: chọn người</b><br>' +
            folk.map((_, i) => lb('pick:' + i, name(i))).join('') +
            lb('close', '✖ Giải tán');
        } else say('Cả làng đã tập trung. Bấm 🧪 để giải tán.', 4);
      }
      if (k === 'run') {
        const i = +v,
          n = folk[i];
        execute(
          n.o,
          m,
          () => {
            disperse();
            n.o.position.set(n.post.x, hill(n.post.x, n.post.z), n.post.z);
            say('Đã xử thử, ' + name(i) + ' sống lại.');
          },
          [ME, ...folk.map((_, j) => j).filter((j) => j !== i)],
        );
      }
    };
    function labShow(on) {
      labBtn.style.display = on ? '' : 'none';
      lab.style.display = 'none';
      if (on) labHome();
    }

    function finishClean() {
      if (E) {
        E.done = () => {};
        finishExec();
      }
      clearStage();
      window.msFocus = null;
    }
    /* sói máy đổi hình */
    window.msForm = form;
    function form(n, on) {
      const o = n.o,
        u = o.userData;
      if (!!u.w === on) return;
      if (on) {
        u.hid = o.children.filter((c) => c.visible);
        u.hid.forEach((c) => (c.visible = false));
        u.w = werewolf();
        o.add(u.w);
      } else {
        o.remove(u.w);
        u.w = null;
        u.hid.forEach((c) => (c.visible = true));
      }
    }
    function clean() {
      finishClean();
      window.msSeats = null;
      folk.forEach((n) => {
        n.human = n.gname = null;
        n.held = false;
        form(n, false);
        release(n);
        n.wolfAI = false;
        n.dead = 0;
        n.busy = 1;
        n.night = null;
        n.o.visible = true;
        n.o.rotation.z = 0;
        n.o.scale.set(1, 1, 1);
        const a = workAt();
        n.o.position.set(a.x, hill(a.x, a.z), a.z);
        n.to = n.post;
        n.plan = 'work';
      });
      if (M) M.traps.forEach((q) => S.remove(q));
    }
