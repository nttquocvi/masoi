    /* ===== phòng online ===== */
    let inLobby = false;
    const say = (t) => {
      const m = $('omsg');
      if (m) m.textContent = t;
      else mmBox('<b id="omsg"></b>'), ($('omsg').textContent = t);
    };
    const joinScr = () => {
      view(
        'join',
        'Vào Phòng',
        `<div class="line">Mã Phòng <input id="jc" maxlength="4" inputmode="numeric" placeholder="4 số"></div><div style="text-align:center"><button class="on" data-m2="ojoin">🚪 Vào Phòng</button><p id="omsg"></p></div>`,
      );
    };
    const wbar = document.createElement('div');
    wbar.id = 'mswait';
    document.head.insertAdjacentHTML(
      'beforeend',
      '<style>#mswait{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:45;display:none;text-align:center;color:#fff;font:700 13px system-ui;background:#1b1633dd;border-radius:14px;padding:8px 12px;max-width:60vw}body.msw #mswait{display:block}#mswait button{margin-top:6px;padding:8px 22px;border:0;border-radius:99px;background:#ffcf4a;color:#3d2a2a;font:800 14px system-ui}#mswait button:disabled{opacity:.45}body.msw :is(#quest,#phase,#dn,#act,#mini,.tb){display:none!important}</style>',
    );
    document.body.append(wbar);
    wbar.innerHTML = '<div></div><button></button>';
    const names = wbar.firstChild,
      go = wbar.lastChild;
    let last = null;
    go.onclick = () => {
      if (last.isHost) {
        const n = total();
        cfg.n = n;
        fit(n);
        const d = [];
        for (const k in cfg.roles) for (let i = 0; i < cfg.roles[k]; i++) d.push(k);
        while (d.length < n) d.push('dan');
        window.msNet.start({ ids: last.list.map((p) => p.id), cards: shuffle(d), sg: !!cfg.selfGuard });
      } else window.msNet.ready = !window.msNet.ready;
    };
    const lobby = (s) => {
      last = s;
      window.msWait = true;
      document.body.classList.add('msw');
      labShow(false);
      names.textContent =
        'Sảnh chờ ' +
        s.list.length +
        '/' +
        s.max +
        ': ' +
        s.list.map((p) => (p.host ? '👑' : p.rd ? '✅' : '⏳') + p.n + (p.me ? ' (bạn)' : '')).join(' · ') +
        (s.hasHost ? '' : ' — Chủ phòng đã rời');
      go.textContent = s.isHost
        ? '▶ Bắt đầu'
        : window.msNet.ready
          ? '✅ Đã sẵn sàng (bấm để hủy)'
          : 'Sẵn sàng';
      go.disabled =
        s.isHost && !(s.list.length >= (cfg.bots === false ? 4 : 2) && s.list.every((p) => p.host || p.rd));
      if (s.isHost && cfg.bots === false && s.list.length < 4)
        names.textContent += ' — tắt máy thì cần ít nhất 4 người';
      faces(s);
      roleBtn.style.display = s.isHost ? '' : 'none';
      if ($('rolep')) drawRoles();
    };
    const faces = (s) => {
      s.list.forEach((p) => {
        const i = document.createElement('img');
        if (typeof AV === 'undefined') return;
        i.src = AV[p.av] || AV[0];
        i.title = p.n;
        i.style.cssText = 'width:34px;height:34px;border-radius:50%;margin:4px 2px 0';
        names.appendChild(i);
      });
    };
    const total = () => (cfg.bots === false ? last.list.length : last.max);
    const wmax = (n) => Math.max(1, Math.min(ROLES.soi.max, (n - 1) >> 1));
    /* bớt vai cho vừa số người */
    const fit = (n) => {
      const r = cfg.roles;
      r.soi = Math.max(1, Math.min(r.soi, wmax(n)));
      for (const k of Object.keys(r).reverse()) while (k !== 'soi' && r[k] > 0 && special() > n) r[k]--;
    };
    const roleBtn = document.createElement('button');
    roleBtn.textContent = '🎭 Vai trò';
    roleBtn.style.marginRight = '8px';
    wbar.insertBefore(roleBtn, go);
    let solo = false,
      rsig = '';
    const count = () => (solo ? cfg.n : total());
    const drawRoles = () => {
      if (!solo && (!last || !last.isHost)) return;
      let p = $('rolep');
      if (!p) {
        p = document.createElement('div');
        p.id = 'rolep';
        document.body.appendChild(p);
        rsig = '';
        p.onclick = (e) => {
          const b = e.target.closest('[data-a]');
          if (!b) return;
          const a = b.dataset.a,
            k = b.dataset.k,
            n = count(),
            r = cfg.roles;
          if (a === 'x') {
            p.remove();
            if (cfg.me !== 'random' && cfg.me !== 'dan' && !r[cfg.me]) cfg.me = 'random';
            if (solo) {
              solo = false;
              SCR.room();
            }
            return;
          }
          if (a === 'bot') {
            cfg.bots = cfg.bots === false;
            return lobby(last);
          }
          if (a === 'self') {
            cfg.selfGuard = !cfg.selfGuard;
            return drawRoles();
          }
          if (a === 'def') {
            Object.assign(r, defRoles(n));
            fit(n);
            return drawRoles();
          }
          const add = a === 'add',
            v = add ? 1 : +b.dataset.v,
            nv = Math.max(k === 'soi' ? 1 : 0, Math.min(k === 'soi' ? wmax(n) : ROLES[k].max, r[k] + v));
          if (nv === r[k] || (v > 0 && special() - r[k] + nv > n)) return shake();
          const from = add ? b.getBoundingClientRect() : null;
          r[k] = nv;
          drawRoles();
          if (from) {
            const m = p.querySelector('.rmid'),
              c = m.querySelector(`[data-c="${k}"]`);
            if (c) m.scrollLeft = c.offsetLeft - (m.clientWidth - c.offsetWidth) / 2;
            fly(k, from);
          }
        };
      }
      p.className = solo ? 'solo' : '';
      const n = count(),
        r = cfg.roles,
        dan = Math.max(0, n - special()),
        on = cfg.bots !== false;
      const sig = [n, on, solo, JSON.stringify(r), !!cfg.selfGuard].join();
      if (sig === rsig) return;
      rsig = sig;
      const art = (k) => (window.msART || {})[k],
        name = (k) => (k === 'dan' ? 'Dân Làng' : ROLES[k].name);
      const added = Object.keys(r)
          .filter((k) => r[k] > 0)
          .concat(dan ? ['dan'] : []),
        rest = Object.keys(r).filter((k) => !r[k]);
      const cards = added
        .map(
          (k) =>
            `<div class="rcard" data-c="${k}">${art(k) ? `<img src="${art(k)}" alt="${name(k)}">` : `<div class="noart">${name(k)}</div>`}<div class="step">${k === 'dan' ? `<span>× ${dan}</span>` : `<button data-a="n" data-k="${k}" data-v="-1">−</button><span>${r[k]}</span><button data-a="n" data-k="${k}" data-v="1">+</button>`}</div></div>`,
        )
        .join('');
      const old = p.querySelector('.rmid'),
        left = old ? old.scrollLeft : 0;
      p.innerHTML = `<div class="rbox"><header>Vai trò cho ${n} người</header><button class="rx" data-a="x">✕</button>
 <div class="rl">${rest.map((k) => `<button class="rrow" data-a="add" data-k="${k}">${art(k) ? `<img src="${art(k)}" alt="">` : ''}<span>${name(k)}</span><b>+</b></button>`).join('') || '<p>Đã thêm đủ vai</p>'}</div>
 <div class="rmid">${cards}</div>
 <footer><button data-a="def">Mặc định</button>${r.baove ? `<button data-a="self">🛡️ Tự che 2 đêm liền: ${cfg.selfGuard ? 'Cho' : 'Cấm'}</button>` : ''}<em>${special() > n ? 'Dư vai, sẽ tự bớt' : `${special()} vai đặc biệt · ${dan} dân · vuốt thẻ lên để bỏ`}</em>${solo ? '<button class="go" data-a="x">Xong</button>' : `<button class="go ${on ? '' : 'off'}" data-a="bot">Máy lấp chỗ: ${on ? 'Bật' : 'Tắt'}</button>`}</footer></div>`;
      scale();
      p.querySelector('.rmid').scrollLeft = left;
    };
    const scale = () => {
      const b = document.querySelector('#rolep .rbox');
      if (b)
        b.style.transform = `translate(-50%,-50%) scale(${Math.min(innerWidth / 776, innerHeight / 416)})`;
    };
    addEventListener('resize', scale);
    const shake = () => {
      const t = document.querySelector('#rolep footer em');
      if (t && t.animate)
        t.animate(
          [
            { transform: 'translateX(-6px)', color: '#ff7b7b' },
            { transform: 'translateX(6px)' },
            { transform: 'none' },
          ],
          { duration: 300 },
        );
    };
    /* thẻ bay từ danh sách vào chỗ của nó */
    const fly = (k, f) => {
      const c = document.querySelector(`#rolep [data-c="${k}"]`);
      if (!c || !c.animate) return;
      const t = c.getBoundingClientRect(),
        s = document.querySelector('#rolep .rbox').getBoundingClientRect().width / 760 || 1;
      c.animate(
        [
          {
            transform: `translate(${(f.left - t.left) / s}px,${(f.top - t.top) / s}px) scale(.3) rotate(-15deg)`,
            opacity: 0.4,
          },
          { transform: 'scale(1.08)', opacity: 1, offset: 0.8 },
          { transform: 'none' },
        ],
        { duration: 420, easing: 'ease-out' },
      );
    };
    SCR.role = () => {
      solo = true;
      drawRoles();
    };
    /* vuốt thẻ lên để bỏ vai */
    const OUT = 90;
    const rsfx = (n) => {
      try {
        if (!AC || muted || AC.state !== 'running') return;
        if (n === 'arm') tone(420, 0.09, 0.12, 'square', 0, 640);
        if (n === 'toss') {
          burst(1800, 0.5, 0.22);
          tone(520, 0.32, 0.14, 'sawtooth', 0, 90);
          tone(90, 0.2, 0.25, 'sine', 0.18, 50);
        }
        if (n === 'no') {
          tone(160, 0.12, 0.14, 'square');
          tone(120, 0.16, 0.14, 'square', 0.1);
        }
      } catch (e) {}
    };
    const lift = (c, s) => {
      const k = c.dataset.c,
        box = c.closest('.rbox');
      if (k === 'dan') {
        shake();
        rsfx('no');
      }
      const locked = k === 'dan' || (k === 'soi' && cfg.roles.soi <= 1);
      const B = box.getBoundingClientRect(),
        C = c.getBoundingClientRect(),
        g = document.createElement('div');
      g.className = 'rghost';
      g.style.left = (C.left - B.left) / s - 3 + 'px';
      g.style.top = (C.top - B.top) / s - 3 + 'px';
      const card = c.cloneNode(true);
      card.removeAttribute('data-c');
      g.appendChild(card);
      const tag = document.createElement('b');
      g.appendChild(tag);
      box.appendChild(g);
      c.style.opacity = 0.18;
      let x = 0,
        y = 0,
        armed = false,
        py = 0,
        pt = 0,
        vy = 0;
      const label = () => {
        tag.textContent = locked
          ? k === 'soi'
            ? 'Phải có ít nhất 1 Sói'
            : 'Dân tự lấp chỗ trống'
          : armed
            ? 'Thả để bỏ!'
            : 'Vuốt lên để bỏ';
        g.classList.toggle('armed', armed);
        g.classList.toggle('locked', locked);
      };
      label();
      return {
        move(dx, dy, t) {
          x = dx;
          y = Math.min(0, dy);
          if (locked) y = -Math.min(28, -y * 0.25);
          if (pt) vy = (y - py) / Math.max(8, t - pt);
          py = y;
          pt = t;
          g.style.transform = `translate(${x * 0.5}px,${y}px) rotate(${Math.max(-14, Math.min(14, x * 0.12))}deg) scale(1.06)`;
          const a = !locked && -y >= OUT;
          if (a !== armed) {
            armed = a;
            label();
            if (a) {
              buzz(25);
              rsfx('arm');
            }
          }
        },
        end(cancel, t) {
          const flick = !locked && -y > 30 && vy < -0.6 && t - pt < 90;
          const done = () => {
            g.remove();
            const e = document.querySelector(`#rolep [data-c="${k}"]`);
            if (e) e.style.opacity = '';
          };
          if (cancel || !(armed || flick)) {
            if (locked) {
              buzz(15);
              if (k === 'soi') {
                shake();
                rsfx('no');
              }
            }
            const a = g.animate(
              [
                { transform: g.style.transform || 'none' },
                { transform: 'translate(0,6px) scale(.98)', offset: 0.75 },
                { transform: 'none' },
              ],
              { duration: 260, easing: 'ease-out' },
            );
            a.onfinish = done;
            return;
          }
          buzz([30, 40, 60]);
          rsfx('toss');
          const a = g.animate(
            [
              { transform: g.style.transform, opacity: 1 },
              {
                transform: `translate(${x * 1.4}px,${y - 320}px) rotate(${x < 0 ? -55 : 55}deg) scale(.55)`,
                opacity: 0,
              },
            ],
            { duration: 300, easing: 'cubic-bezier(.4,0,.9,.5)', fill: 'forwards' },
          );
          a.onfinish = () => {
            g.remove();
            toss(k, s);
          };
        },
      };
    };
    /* bỏ vai rồi cho các thẻ còn lại trượt vào chỗ */
    const toss = (k, s) => {
      const p = $('rolep');
      if (!p) return;
      const r = cfg.roles;
      if (!r[k] || (k === 'soi' && r[k] <= 1)) return;
      const pos = () =>
        Object.fromEntries(
          [...p.querySelectorAll('.rmid [data-c]')].map((e) => [e.dataset.c, e.getBoundingClientRect().left]),
        );
      const old = pos();
      r[k]--;
      drawRoles();
      const now = pos();
      for (const e of p.querySelectorAll('.rmid [data-c]')) {
        const key = e.dataset.c,
          dx = key in old ? (old[key] - now[key]) / s : 0;
        if (key === k || !(key in old))
          e.animate(
            [
              { transform: 'scale(.7)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 280, easing: 'ease-out' },
          );
        else if (dx)
          e.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], {
            duration: 320,
            easing: 'cubic-bezier(.3,1.4,.5,1)',
          });
      }
      const row = p.querySelector(`.rrow[data-k="${k}"]`);
      if (row)
        row.animate([{ transform: 'scale(1.12)', background: '#e3a94f' }, { transform: 'none' }], {
          duration: 450,
        });
    };
    /* vuốt ngang khung thẻ, có quán tính */
    {
      let d = null,
        raf;
      addEventListener(
        'pointerdown',
        (e) => {
          cancelAnimationFrame(raf);
          const m = e.target.closest && e.target.closest('#rolep .rmid');
          if (!m) return;
          d = {
            id: e.pointerId,
            m,
            x: e.clientX,
            y: e.clientY,
            c: e.target.closest('.rcard'),
            lift: null,
            last: e.clientX,
            t: e.timeStamp,
            v: 0,
            moved: false,
            k: m.parentElement.getBoundingClientRect().width / 760 || 1,
          };
        },
        true,
      );
      addEventListener(
        'pointermove',
        (e) => {
          if (!d || e.pointerId !== d.id) return;
          const ax = e.clientX - d.x,
            ay = e.clientY - d.y;
          if (!d.moved) {
            if (Math.hypot(ax, ay) < 6) return;
            d.moved = true;
            if (d.c && ay < 0 && -ay > Math.abs(ax)) d.lift = lift(d.c, d.k);
          }
          if (d.lift) return d.lift.move(ax / d.k, ay / d.k, e.timeStamp);
          const dx = (d.last - e.clientX) / d.k;
          d.m.scrollLeft += dx;
          d.v = (0.6 * dx) / Math.max(8, e.timeStamp - d.t) + 0.4 * d.v;
          d.last = e.clientX;
          d.t = e.timeStamp;
        },
        true,
      );
      const up = (e) => {
        if (!d || e.pointerId !== d.id) return;
        const o = d;
        d = null;
        if (!o.moved) return;
        window.msDragT = Date.now();
        if (o.lift) return o.lift.end(e.type === 'pointercancel', e.timeStamp);
        if (e.timeStamp - o.t > 90) return;
        let v = o.v,
          p = performance.now(),
          pos = o.m.scrollLeft;
        const glide = (n) => {
          const t = Math.max(0, Math.min(32, n - p));
          p = n;
          pos = Math.max(0, Math.min(o.m.scrollWidth - o.m.clientWidth, pos + v * t));
          o.m.scrollLeft = pos;
          v *= Math.pow(0.95, t / 16);
          if (Math.abs(v) > 0.02) raf = requestAnimationFrame(glide);
        };
        raf = requestAnimationFrame(glide);
      };
      addEventListener('pointerup', up, true);
      addEventListener('pointercancel', up, true);
    }
    roleBtn.onclick = () => ($('rolep') ? $('rolep').remove() : drawRoles());
    document.head.insertAdjacentHTML(
      'beforeend',
      '<style>#rolep{position:fixed;inset:0;z-index:300;background:#1c1648cc;font-family:system-ui;color:#fff6e8;color-scheme:only light;visibility:visible!important}body:not(.msw) #rolep:not(.solo){display:none}\n#rolep *{box-sizing:border-box;touch-action:none!important;white-space:nowrap}#rolep button{font-family:system-ui;color:#fff6e8;cursor:pointer;padding:0}\n#rolep .rbox{position:absolute;left:50%;top:50%;width:760px;height:400px;background:#3a2b52;border:3px solid #e3b56a;border-radius:24px}\n#rolep .rghost{position:absolute;z-index:5;width:164px;height:254px;pointer-events:none;will-change:transform}\n#rolep .rghost .rcard{margin:0;box-shadow:0 16px 30px #0009}\n#rolep .rghost>b{position:absolute;left:50%;bottom:44px;transform:translateX(-50%);padding:6px 12px;border-radius:99px;background:#1c1648e6;font:800 12px system-ui}\n#rolep .rghost.armed .rcard{border-color:#ff5b5b;box-shadow:0 0 28px 6px #ff4d4d99;filter:saturate(1.3) brightness(1.08)}\n#rolep .rghost.armed>b{background:#e5484d;font-size:14px}\n#rolep .rghost.locked .rcard{filter:grayscale(.7)}\n#rolep header{position:absolute;left:0;right:0;top:0;height:52px;text-align:center;font:900 22px/52px system-ui;color:#ffd36b}\n#rolep .rx{position:absolute;right:12px;top:8px;width:38px;height:38px;border:2px solid #e3b56a;border-radius:11px;background:#4b3862;font-size:18px}\n#rolep .rl{position:absolute;left:14px;top:56px;width:184px;height:268px;display:flex;flex-direction:column;gap:6px}#rolep .rl p{text-align:center;color:#b9a8d0;font:600 13px system-ui}\n#rolep .rrow{display:flex;align-items:center;gap:8px;height:39px;flex:none;padding:0 6px!important;background:#4b3862;border:2px solid #7b6496;border-radius:11px;font:700 13px system-ui;text-align:left}\n#rolep .rrow img{width:29px;height:31px;object-fit:cover;object-position:top;border-radius:6px}#rolep .rrow span{flex:1}\n#rolep .rrow b{width:26px;height:26px;border-radius:8px;background:#e3a94f;color:#2e1d3a;font-size:20px;line-height:25px;text-align:center}\n#rolep .rmid{position:absolute;left:208px;right:12px;top:54px;height:278px;background:#2b2045;border-radius:16px;display:flex;align-items:center;gap:12px;padding:0 16px;overflow:hidden}#rolep .rmid>:first-child{margin-left:auto}#rolep .rmid>:last-child{margin-right:auto}\n#rolep .rcard{position:relative;flex:none;width:164px;height:254px;padding:6px;background:#4b3862;border:2px solid #e3b56a;border-radius:12px}\n#rolep .rcard img,#rolep .noart{display:block;width:100%;height:204px;object-fit:contain;pointer-events:none}#rolep .noart{font:800 16px/204px system-ui;text-align:center}\n#rolep .step{display:flex;justify-content:center;align-items:center;gap:16px;height:36px;font:900 20px system-ui}#rolep .step button{width:38px;height:32px;border:0;border-radius:7px;background:#e3a94f;color:#2e1d3a;font-size:19px;font-weight:900}\n#rolep footer{position:absolute;left:14px;right:12px;bottom:12px;height:44px;display:flex;align-items:center;justify-content:space-between}\n#rolep footer button{height:40px;min-width:130px;padding:0 18px;border:2px solid #e3b56a;border-radius:99px;background:#4b3862;font-weight:800;font-size:14px}\n#rolep footer em{display:inline-block;font:700 14px system-ui;color:#d9c9ee}\n#rolep footer .go{background:#ffcf4a;color:#3d2a2a;border-color:#ffe9a0}#rolep footer .go.off{background:#b7abc6;border-color:#d8cfe3}\n</style>',
    );
    let begun = '',
      done = new Set();
    let lastS = null;
    window.msBack = () => {
      if (window.msHost) return window.msNet.toLobby();
      window.msToLobby();
      window.msNet.back = true;
      if (lastS) lobby(lastS);
    };
    window.msNet.onchange = (s) => {
      lastS = s;
      if (!s.go && begun) {
        if (!s.hasHost || loading) return;
        if (!window.msNet.back) window.msToLobby();
        window.msNet.back = false;
      }
      if (s.go && window.msNet.back && begun === s.code) return lobby(s);
      if (s.go) {
        if (!s.isHost) {
          const h = s.list.find((p) => p.host);
          if (h && h.q) {
            if (window.msCatch) window.msCatch(h.q.d);
            if (window.msSeats && window.msWeather && h.q.e !== window.msEvNow) window.msWeather(h.q.e || 0);
          }
        }
        if (begun === s.code) {
          if (!loading && window.msSeats) {
            const h = s.list.find((p) => p.host);
            if (!s.isHost && h && h.t !== undefined) window.msClock(h.t);
            if (window.msNet.rejoin && !s.isHost && h && h.q && window.msRestore(h.q))
              window.msNet.rejoin = false;
            s.list.forEach((p) => {
              if (!p.me)
                p.k.forEach((v) => {
                  if (!done.has(v)) {
                    done.add(v);
                    window.msApply(v);
                  }
                });
            });
            window.msVotes(
              s.list.map((p) => Object.assign({ gid: s.go.ids.indexOf(p.id) }, p)),
              s.isHost,
            );
          }
          return;
        }
        if (loading) return;
        begun = s.code;
        window.msWait = false;
        document.body.classList.remove('msw');
        cfg.n = s.go.cards.length;
        cfg.selfGuard = !!s.go.sg;
        for (const k in cfg.roles) cfg.roles[k] = s.go.cards.filter((c) => c === k).length;
        const mine = s.list.find((p) => p.me),
          at = s.go.ids.indexOf(mine.id);
        if (at < 0) return;
        const others = s.go.ids.filter((id) => id !== mine.id);
        window.msNet.kills = [];
        window.msSeed = s.code + s.go.cards.join();
        window.msNet.vote = window.msNet.res = window.msNet.shield = null;
        window.msMap = {
          at,
          g: others
            .map((id) => s.go.ids.indexOf(id))
            .concat(s.go.cards.map((c, i) => i).slice(s.go.ids.length)),
        };
        done = new Set();
        window.msHost = s.isHost;
        window.msDeal = {
          mine: s.go.cards[at],
          seats: others,
          names: others.map((id) => s.list.find((p) => p.id === id)?.n || 'Người chơi'),
          others: s.go.cards.filter((c, i) => i !== at),
        };
        /* ghế người thật đứng đầu, dân máy theo sau */
        const c = s.go.cards;
        window.msDeal.others = others.map((id) => c[s.go.ids.indexOf(id)]).concat(c.slice(s.go.ids.length));
        load(start);
        return;
      }
      begun = '';
      lobby(s);
      if (window.msMenu && !loading && mm.querySelector('.scr')) load(() => {});
    };
    window.msNet.onerror = (t) => say('Lỗi: ' + t);
    const baseNet = mm.onclick;
    mm.onclick = (e) => {
      const k = e.target.closest('button')?.dataset.m2;
      if (k === 'home' || k === 'make' || k === 'join') inLobby = false;
      if (k === 'join') return joinScr();
      if (k === 'ocreate') {
        say0('Đang tạo phòng…');
        return window.msNet.create(cfg.n, myName, roomName.trim() || 'Làng Sói');
      }
      if (k === 'ojoin') {
        const c = $('jc').value.trim();
        if (!/^\d{4}$/.test(c)) return say('Mã gồm 4 số');
        say('Đang vào phòng…');
        return window.msNet.join(c, myName);
      }
      if (k === 'ostart') return window.msNet.start();
      baseNet(e);
    };
    const say0 = (t) => {
      let m = $('omsg');
      if (!m) {
        m = document.createElement('p');
        m.id = 'omsg';
        m.style.textAlign = 'center';
        mm.querySelector('.paper').appendChild(m);
      }
      m.textContent = t;
    };
    /* credit + cài đặt trong game */
    SCR.credit = () =>
      view(
        'credit',
        'Credit',
        '<div style="text-align:center"><b>Làng Vọng Nguyệt · Ma Sói Nhập Vai</b><br><br>Ý tưởng, thiết kế và hình vẽ: chủ dự án<br>Lập trình: cùng Claude<br>Đồ họa 3D: Three.js<br><br>Cảm ơn bạn đã chơi!</div>',
      );
    const base3 = mm.onclick;
    mm.onclick = (e) => (e.target.closest('button')?.dataset.m2 === 'credit' ? SCR.credit() : base3(e));
    let skipGear = false;
    const igOpen = () => {
      if ($('ig')) return;
      const was = busy,
        wp = window.msPause;
      busy = true;
      window.msPause = true;
      jx = jy = 0;
      const d = document.createElement('div');
      d.id = 'ig';
      d.innerHTML = `<div><b>⚙️ Cài đặt trong game</b><div style="display:flex;gap:8px;margin-bottom:8px">${[
        ['am', '🔊 Âm Thanh'],
        ['do', '🖼️ Đồ Họa'],
        ['hn', '📊 Hiệu Năng'],
      ]
        .map(([k, t], i) => `<button data-tab="${k}" class="${i ? '' : 'on'}" style="flex:1">${t}</button>`)
        .join(
          '',
        )}</div><div data-pane="am" style="min-height:150px">${msSliders()}<div style="text-align:center"><button data-g="snd">🔊 Bật / tắt tiếng</button></div></div><div data-pane="do" style="min-height:150px;display:none"><nav>${[
        ['auto', 'Tự động'],
        ['0', 'Thấp'],
        ['1', 'Vừa'],
        ['2', 'Cao'],
      ]
        .map(
          (a) => `<button data-q="${a[0]}" class="${window.msGfx() === a[0] ? 'on' : ''}">${a[1]}</button>`,
        )
        .join(
          '',
        )}</nav><div id="fxr">${window.msFxRows ? window.msFxRows() : ''}</div></div><div data-pane="hn" style="min-height:150px;display:none"><p>Kiểm tra hiệu năng</p>${window.msDbgBtns()}</div><section><button data-g="home" style="grid-column:1/-1;width:100%;flex:1 1 100%">🏠 Menu chính</button><button class="go" data-g="x">▶ Tiếp tục</button></section></div>`;
      document.body.appendChild(d);
      const shutIg = () => {
        d.remove();
        busy = was;
        window.msPause = wp;
      };
      d.onclick = (e) => {
        const t = e.target.closest('button')?.dataset.tab;
        if (t) {
          d.querySelectorAll('[data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
          d.querySelectorAll('[data-pane]').forEach(
            (p) => (p.style.display = p.dataset.pane === t ? '' : 'none'),
          );
          return;
        }
        const q = e.target.closest('button')?.dataset.q;
        if (q) {
          window.msGfx(q);
          d.querySelectorAll('[data-q]').forEach((b) => (b.className = b.dataset.q === q ? 'on' : ''));
          return;
        }
        const k = e.target.closest('button')?.dataset.g;
        if (!k) return;
        if (k === 'snd') return $('snd').click();
        shutIg();
        if (k === 'home') intro();
      };
    };
    addEventListener(
      'click',
      (e) => {
        if (!skipGear && e.target.closest?.('#gear') && !$('menu').offsetWidth) {
          e.stopImmediatePropagation();
          e.preventDefault();
          igOpen();
        }
      },
      true,
    );

    function setup() {
      const special = Object.values(cfg.roles).reduce((a, b) => a + b, 0),
        on = (v) => (v ? ' style="background:#c9a96b;color:#1b1633"' : '');
      open(
        '<b>Thiết lập ván</b><br><i>Số người (gồm bạn)</i><br>' +
          [6, 8, 12, 13, 16].map((n) => `<button data-n="${n}"${on(cfg.n === n)}>${n}</button>`).join('') +
          '<br><i>Vai trò</i><br>' +
          Object.keys(cfg.roles)
            .map(
              (k) =>
                `${ROLES[k].icon} ${ROLES[k].name}: <button data-r="${k}" data-d="-1">−</button> <b>${cfg.roles[k]}</b> <button data-r="${k}" data-d="1">+</button><br>`,
            )
            .join('') +
          `🧑‍🌾 Dân Làng: <b>${cfg.n - special}</b><br><i>Vai của bạn</i><br>` +
          ['random', 'dan', ...Object.keys(cfg.roles).filter((k) => cfg.roles[k])]
            .map(
              (k) =>
                `<button data-m="${k}"${on(cfg.me === k)}>${k === 'random' ? '🎲 Ngẫu nhiên' : ROLES[k].icon + ' ' + ROLES[k].name}</button>`,
            )
            .join('') +
          '<br><button data-c="play">▶️ Bắt đầu</button><button data-c="home">↩️ Quay lại</button>',
      );
    }
    park(6);
    {
      const b = document.createElement('button');
      b.textContent = '🎮 Ván mới';
      b.onclick = intro;
      $('menu').append(b);
    }
    $('soul').style.display = $('evbtn').style.display = 'none';
    intro();
    return {
      step,
      chore: (u) => {
        if (!M || M.over || u.label.startsWith('💬') || u.label.startsWith('🔔')) return;
        if (M.role !== 'dan') M.sus[ME] = Math.max(0, (M.sus[ME] || 0) - 0.5);
      },
      bite: (n) => {
        if (!M || M.over || M.role !== 'soi') return;
        const i = folk.indexOf(n);
        if (M.wolves.has(i)) return say('🐺 Đó là đồng bọn!');
        if (window.msGuarded(n)) {
          window.msShieldHit(i);
          return say('🐺 Cú cắn bị chặn!');
        }
        if (window.msBlock(i)) return;
        record(i, ME);
        n.dead = 1e9;
      },
    };
  })();

