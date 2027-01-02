    function nightRush() {
      const dead = M.dead.has(ME);
      passBtn.hidden = dead || M.passed || !myTurn() || !!window.msPause;
      const t = '⏭️ Bỏ lượt';
      if (passBtn.textContent !== t) passBtn.textContent = t;
      const me = dead || M.passed || !myTurn(),
        wolf = M.wolf === ME ? me : M.dead.has(M.wolf) || M.bitten;
      if (M.rushed || !me || !wolf || window.msPause || dying) return;
      M.rushed = true;
      const left = 210 - (dayT % 210);
      if (left > 8) {
        dayT += left - 8;
        say('🌅 Mọi lượt đã xong, trời sắp sáng...', 4);
      }
    }
    skillBtn.onclick = () => {
      if (!M || !isNight || uses() <= 0) return;
      const k = M.sub,
        al = living();
      if (k === 'thobay') {
        if (inside || hiding) return say('Ra ngoài rồi mới đặt bẫy được.');
        const p = hero.position,
          m = new V.Mesh(
            new V.TorusGeometry(0.9, 0.18, 6, 10),
            new V.MeshLambertMaterial({ color: 0x9aa3b8 }),
          );
        m.rotation.x = Math.PI / 2;
        m.position.set(p.x, hill(p.x, p.z) + 0.2, p.z);
        S.add(m);
        M.traps.push(m);
        M.acts++;
        m.userData.role = 1;
        return say('🪤 Đã đặt bẫy.');
      }
      cards(
        NIGHT[k] + ' ai?',
        k === 'baove' ? [ME, ...al] : al,
        k === 'baove' ? new Set(cfg.selfGuard && M.prevGuard === ME ? [] : [M.prevGuard]) : k === 'tientri' ? M.seen : null,
        (i) => {
          M.acts++;
          if (k === 'tientri') {
            M.seen.add(i);
            shut();
            busy = true;
            jx = jy = 0;
            pickI = i;
            tarot.style.display = 'block';
            tarot.innerHTML =
              '<div class="tg"></div><span id="tact"><button data-s="1">✨ Soi</button></span>';
            tarot.querySelector('[data-s]').click();
            return;
          }
          if (0) {
            const w = M.wolves.has(i);
            return open(
              `<img src="${window.msART[w ? 'soi' : 'dan']}" alt="" style="width:160px;display:block;margin:0 auto 8px"><b>${name(i)}: ${w ? 'LÀ SÓI' : 'Không phải Sói'}</b><br><button data-k="x">Đã hiểu</button>`,
              true,
            );
          }
          shut();
          if (k === 'baove') {
            M.guard = i;
            M.lastGuard = i;
            if (window.msSeats) window.msNet.shield = { n: M.night, g: toG(i) };
            say('🛡️ Đêm nay bạn che ' + short(i));
          } else {
            if (!M.wolves.has(i)) {
              M.dud = true;
              setTimeout(() => say('❌ Bắn nhầm dân. Bạn mất khả năng bắn.', 4), 1500);
            }
            die(i, '🔫 Đoàng! ' + name(i) + ' đã gục.');
            check();
          }
        },
      );
    };
    function skills() {
      crown.visible = !isNight;
      MARKS.forEach(
        (m) => (m.sp.material.visible = m.ring.material.visible = !window.msWait && (!M || !isNight)),
      );
      DOORS.forEach((d) => (d.mark.material.visible = !window.msWait));
      if (M && !isNight)
        for (let i = M.traps.length; i--; )
          if (M.traps[i].userData.role) {
            S.remove(M.traps[i]);
            M.traps.splice(i, 1);
          }
      const on =
        M &&
        !M.over &&
        isNight &&
        NIGHT[M.sub] &&
        !M.dead.has(ME) &&
        !window.msPause &&
        !M.passed &&
        uses() > 0;
      skillBtn.hidden = !on;
      if (on) {
        const t = NIGHT[M.sub] + (M.sub === 'thobay' ? ' (' + uses() + ')' : '');
        if (skillBtn.textContent !== t) skillBtn.textContent = t;
      }
    }
    /* vai do máy giữ */
    const botOf = (r) => living().find((i) => M.cards[i] === r);
    function botNight() {
      const b = botOf('thobay');
      if (b !== undefined)
        for (let k = 0; k < 2; k++) {
          const q = folk[rand(living())].post,
            m = new V.Mesh(
              new V.TorusGeometry(0.9, 0.18, 6, 10),
              new V.MeshLambertMaterial({ color: 0x9aa3b8 }),
            );
          m.rotation.x = Math.PI / 2;
          m.position.set(q.x, hill(q.x, q.z) + 0.2, q.z);
          S.add(m);
          m.userData.role = 1;
          M.traps.push(m);
        }
      const g = botOf('xathu');
      if (g !== undefined && M.night > 1 && !M.botDud) {
        const t = living()
          .filter((i) => i !== g)
          .sort((a, c) => (M.sus[c] || 0) - (M.sus[a] || 0))[0];
        if (t !== undefined && (M.sus[t] || 0) > 2 && (!window.msSeats || window.msHost)) {
          M.botDud = !M.wolves.has(t);
          die(t, '🔫 Có tiếng súng trong đêm…');
        }
      }
    }
    function end(win, why) {
      skillBtn.hidden = true;
      if (!M || M.over) return;
      M.over = true;
      window.msResult &&
        window.msResult(win, (ROLES[M.sub || M.role] || {}).name || (CARD[M.sub] || [])[1] || 'Dân làng', M.role === 'soi');
      snd(win ? 'thang' : 'thua', 0.8);
      /* slider lá bài của mọi người trong ván, Sói đứng đầu */
      const isWolf = (i) => (i === ME ? M.role === 'soi' : M.wolves.has(i));
      const cards = [ME, ...Array.from({ length: M.bots }, (_, i) => i)]
        .sort((a, c) => isWolf(c) - isWolf(a))
        .map((i) => {
          const wolf = isWolf(i),
            k = (i === ME ? M.sub : M.cards[i]) || (wolf ? 'soi' : 'dan'),
            r = ROLES[k] || (CARD[k] && { name: CARD[k][1] }) || ROLES.dan,
            src = ART[k] || (ROLES[k] ? svgCard(k, null, '') : ART.dan);
          return `<figure class="${wolf ? 'w' : ''}" data-n="${i === ME ? 'Bạn' : name(i)}" data-r="${r.name}"><img src="${src}" alt="${r.name}"></figure>`;
        })
        .join('');
      open(
        `<b>${win ? '🏆 Bạn thắng!' : '💀 Bạn thua'}</b> · ${why}<div class="cardsrv">${cards}</div><div class="srvname"><h2></h2><small></small></div><button data-c="again">${window.msSeats ? '🏠 Về sảnh (15s)' : '🔁 Chơi lại'}</button><button data-c="menu">📋 Menu</button>`,
      );
      pnl.classList.add('rv');
      {
        const box = pnl.querySelector('.cardsrv'),
          figs = [...box.children],
          head = pnl.querySelector('.srvname');
        let cur = -1;
        const show = () => {
          const mid = box.scrollLeft + box.clientWidth / 2,
            dist = (f) => Math.abs(f.offsetLeft + f.offsetWidth / 2 - mid),
            n = figs.reduce((best, f, j) => (dist(f) < dist(figs[best]) ? j : best), 0);
          if (n === cur) return;
          cur = n;
          figs.forEach((f, j) => f.classList.toggle('on', j === n));
          const f = figs[n];
          head.firstElementChild.textContent = f.dataset.n;
          head.lastElementChild.textContent = f.dataset.r;
          head.classList.toggle('w', f.classList.contains('w'));
        };
        /* tự kéo bằng tay: cuộn gốc của trình duyệt bị nhảy về đầu khi game xoay ngang */
        const at = (j) => figs[j].offsetLeft + figs[j].offsetWidth / 2 - box.clientWidth / 2,
          go = (j) => {
            box.scrollLeft = at(Math.max(0, Math.min(figs.length - 1, j)));
            show();
          };
        /* vuốt bằng ngón tay: đo theo toạ độ màn hình thật. Khi máy cầm dọc, game xoay 90°
           nên chiều ngang của game là chiều dọc của màn hình. */
        const along = (p) => {
          let rot = false;
          try {
            rot = parent !== window && parent.innerHeight > parent.innerWidth;
          } catch (e) {}
          return rot ? p.screenY : p.screenX;
        };
        let drag = null;
        const begin = (p, target) => {
            drag = { a: along(p), d: 0, left: box.scrollLeft, from: cur, fig: target.closest('figure') };
          },
          move = (p) => {
            if (!drag) return;
            drag.d = along(p) - drag.a;
            box.scrollLeft = drag.left - drag.d;
            show();
          },
          drop = () => {
            if (!drag) return;
            const g = drag;
            drag = null;
            if (Math.abs(g.d) < 8 && g.fig) return go(figs.indexOf(g.fig));
            go(cur === g.from && Math.abs(g.d) > 24 ? cur - Math.sign(g.d) : cur);
          };
        box.addEventListener('touchstart', (e) => begin(e.touches[0], e.target), { passive: true });
        box.addEventListener(
          'touchmove',
          (e) => {
            e.preventDefault(); /* giữ thao tác trong game, không cho khung bên ngoài giành */
            e.stopPropagation();
            move(e.touches[0]);
          },
          { passive: false },
        );
        box.addEventListener('touchend', drop);
        box.addEventListener('touchcancel', drop);
        box.addEventListener('pointerdown', (e) => {
          if (e.pointerType !== 'mouse') return;
          box.setPointerCapture(e.pointerId);
          begin(e, e.target);
        });
        box.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && move(e));
        box.addEventListener('pointerup', (e) => e.pointerType === 'mouse' && drop());
        show();
      }
      if (window.msSeats) {
        const m = M;
        let n = 15;
        const iv = setInterval(() => {
          if (M !== m) return clearInterval(iv);
          if (--n <= 0) {
            clearInterval(iv);
            return window.msBack();
          }
          const b = pnl.querySelector('[data-c=again]');
          if (b) b.textContent = '🏠 Về sảnh (' + n + 's)';
        }, 1000);
      }
    }
    document.head.insertAdjacentHTML(
      'beforeend',
      '<style>body .cg.rv{left:50%!important;top:50%!important;right:auto!important;bottom:auto!important;transform:translate(-50%,-50%);width:94vw!important;max-width:560px!important;max-height:94vh!important;overflow-y:auto!important;box-sizing:border-box;padding:8px!important;text-align:center;touch-action:pan-y}.cardsrv{--c:clamp(90px,31vh,170px);position:relative;display:flex;gap:10px;overflow:hidden;cursor:grab;padding:8px calc(50% - var(--c)/2)}.cardsrv,.cardsrv *{touch-action:none;user-select:none;-webkit-user-select:none}.cardsrv figure{margin:0;flex:0 0 var(--c);opacity:.5;transform:scale(.86);transition:transform .2s,opacity .2s}.cardsrv figure.on{opacity:1;transform:none}.cardsrv img{width:100%;aspect-ratio:2/3;object-fit:contain;border-radius:10px;display:block;pointer-events:none}.cardsrv .w img{box-shadow:0 0 0 3px #ff5a6a}.srvname{margin:0 auto 8px;max-width:260px;padding:6px 16px;border-radius:14px;background:#2a2150;border:2px solid #c9a06b}.srvname h2{margin:0;font-size:22px;line-height:1.2}.srvname small{color:#ffd36b;font-size:12px}.srvname.w{border-color:#ff5a6a}.srvname.w small{color:#ff8a96}</style>',
    );
    /* chốt an toàn: hết họp mà dân còn đứng ở quảng trường quá 5 giây thì giải tán */
    {
      let idle = 0;
      setInterval(() => {
        const stuck =
          M && !M.over && !E && !T && !judge && !M.ce && !M.live && !window.msPause &&
          folk.some((n) => n.meet && n.held);
        idle = stuck ? idle + 1 : 0;
        if (idle >= 5) disperse();
      }, 1000);
    }
    /* test qua đêm: bấm một lần là vào đêm, sói máy cắn một người, rồi trời sáng */
    {
      let run = false,
        seen = 0;
      const btn = document.createElement('button');
      btn.style.cssText =
        'position:fixed;left:50%;transform:translateX(-50%);bottom:40px;z-index:200;background:#2c2a5a;color:#fff;border:2px solid #c9a96b;border-radius:10px;padding:5px 10px;font:600 12px system-ui';
      const label = () => (btn.textContent = run ? '⏳ Đang qua đêm…' : '🌙 Test qua đêm');
      label();
      document.body.append(btn);
      btn.onclick = () => {
        if (!M || M.over) return say('Vào ván rồi mới test qua đêm được.', 3);
        if (window.msSeats && !window.msHost) return say('Chỉ máy chủ phòng bấm được nút này.', 3);
        run = !run;
        seen = 0;
        label();
      };
      setInterval(() => {
        btn.style.display = M && !M.over ? '' : 'none';
        if (!M || M.over) (run = false), label();
        if (!run || window.msPause) return;
        if (!isNight) {
          if (dayT % 210 < 60) dayT += 60 - (dayT % 210);
          return;
        }
        if (++seen < 4) return;
        const w = M.wolf;
        if (w !== ME && !M.dead.has(w) && !folk[w].human && !M.bitten) {
          const i = rand(living().filter((k) => !M.wolves.has(k) && k !== M.guard && !folk[k].human));
          if (i !== undefined) {
            record(i, w);
            killBot(i);
            M.bitten = true;
          }
        }
        dayT += Math.max(0, 210 - (dayT % 210) - 2);
        run = false;
        label();
      }, 700);
    }
    function check() {
      if (!M || M.over) return;
      const h = M.cards.indexOf('thosan');
      if (h >= 0 && M.dead.has(h) && !M.hunted && (!window.msSeats || (window.msHost && !folk[h].human))) {
        M.hunted = true;
        const t = rand(living());
        if (t !== undefined) die(t, '🏹 Thợ Săn kéo ' + name(t) + ' theo!');
      }
      const al = living(),
        w = al.filter((i) => M.wolves.has(i)),
        rest = al.length - w.length;
      if (window.msSeats) {
        const me = M.dead.has(ME) ? 0 : 1,
          boss = M.role !== 'dan',
          W = w.length + (boss ? me : 0),
          V = rest + (boss ? 0 : me);
        /* online: hết người chơi thật còn sống thì kết thúc ván */
        if (!me && W && !al.some((i) => folk[i].human) && (M.sub !== 'thosan' || M.hunted))
          return end(boss, 'Tất cả người chơi đã bị loại.');
        if (!W) return end(!boss, 'Làng đã diệt sạch bầy Sói.');
        if (W >= V) return end(boss, 'Sói đã áp đảo dân làng.');
      } else if (M.role === 'dan') {
        if (M.dead.has(ME)) return;
        if (!w.length) return end(true, 'Làng đã diệt sạch bầy Sói.');
        if (w.length >= rest + 1) return end(false, 'Sói đã áp đảo dân làng.');
      } else {
        if (M.dead.has(ME)) return end(false, 'Bạn đã bị tiêu diệt.');
        if (rest <= w.length + 1) return end(true, 'Bầy Sói đã áp đảo làng.');
      }
      if (M.wolf !== ME && M.dead.has(M.wolf)) {
        M.wolf = w[0];
        folk[w[0]].wolfAI = true;
        M.prey = M.skip = undefined;
      }
    }
    /* một vụ cắn: ghi manh mối cho buổi họp */
    function myDeath() {
      M.bitten = true;
      M.over = true;
      M.dying = true;
      if (window.msSeats) M.dead.add(ME);
      window.msDie(() => {
        const m = M;
        setSpirit(true);
        say('👻 Bạn đã hoá thành linh hồn.', 4);
        setTimeout(() => {
          if (M !== m) return;
          M.over = M.dying = false;
          fall(() => (window.msSeats ? check() : end(false, 'Bạn bị Sói cắn trong đêm.')));
        }, 5000);
      });
    }
    /* cn = chết do chức năng (không phải sói cắn): gửi đi với số ghế + 100 */
    const report = (i, cn) => {
      if (!window.msSeats) return;
      const v = i === ME ? window.msMap.at : window.msMap.g[i];
      window.msNet.kills.push(cn ? v + 100 : v);
    };
    /* người này có đang được Bảo Vệ che không (cả khiên của người chơi khác) */
    window.msSeatOf = (n) => folk.indexOf(n);
    window.msGuarded = (n) => {
      if (!M) return false;
      const i = folk.indexOf(n);
      if (M.broken?.has(brokenKey(i))) return false;
      return (
        i === M.guard ||
        (window.msGd || []).some((d) => d.n === M.night && window.msMap && window.msMap.g[i] === d.g)
      );
    };
    /* tiếng keng kim loại */
    window.msClang = () => {
      if (AC && !muted) [1568, 2349, 3322].forEach((h, i) => tone(h, 0.7 - i * 0.15, 0.16, 'triangle', 0));
    };
    /* khiên vỡ thành mảnh văng ra rồi rơi */
    window.msShatter = (at) => {
      const mat = new V.MeshBasicMaterial({ color: 0x7cc4ff }),
        bits = Array.from({ length: 22 }, (_, k) => {
          const m = new V.Mesh(new V.TetrahedronGeometry(0.35), mat),
            a = k * 2.4,
            up = 2 + (k % 5);
          m.position.set(at.x + Math.cos(a) * 1.8, at.y + 0.5 + (k % 4) * 0.5, at.z + Math.sin(a) * 1.8);
          S.add(m);
          return { m, v: [Math.cos(a) * 5, up, Math.sin(a) * 5] };
        });
      let last = Date.now();
      const t0 = last;
      (function fly() {
        const now = Date.now(),
          dt = (now - last) / 1000;
        last = now;
        if (now - t0 > 900) return bits.forEach((b) => S.remove(b.m));
        bits.forEach((b) => {
          b.v[1] -= 14 * dt;
          b.m.position.x += b.v[0] * dt;
          b.m.position.y += b.v[1] * dt;
          b.m.position.z += b.v[2] * dt;
          b.m.rotation.x += dt * 9;
        });
        requestAnimationFrame(fly);
      })();
    };
    const brokenKey = (i) => M.night + ':' + i;
    /* khiên của người i vừa vỡ: Bảo Vệ và người được che nghe keng */
    const breakShield = (i) => {
      (M.broken = M.broken || new Set()).add(brokenKey(i));
      if (!(M.role === 'baove' && M.guard === i)) return; /* chỉ Bảo Vệ biết */
      window.msClang();
      window.msShatter(i === ME ? hero.position : folk[i].o.position);
      say('💥 Keng! Khiên đỡ cú cắn rồi vỡ.', 4);
    };
    /* gọi ở máy đang xử lý cú cắn, rồi báo cho các máy khác */
    window.msShieldHit = (i) => {
      breakShield(i);
      if (window.msSeats) {
        const k = window.msNet.kills,
          g = i === ME ? window.msMap.at : window.msMap.g[i];
        k.push(-(1e6 + 1000 * (k.length + 1) + g));
      }
    };
    /* sao vàng quay trên đầu và lảo đảo */
    window.msStunFx = (o, sec) => {
      const ring = new V.Group(),
        mat = new V.MeshBasicMaterial({ color: 0xffe14a });
      for (let k = 0; k < 4; k++) {
        const st = new V.Mesh(new V.OctahedronGeometry(0.28), mat);
        st.position.set(Math.cos(k * 1.57) * 0.9, 0, Math.sin(k * 1.57) * 0.9);
        ring.add(st);
      }
      S.add(ring);
      const t0 = Date.now();
      (function spin() {
        const t = (Date.now() - t0) / 1000;
        if (t >= sec) {
          S.remove(ring);
          o.rotation.z = 0;
          return;
        }
        ring.position.set(o.position.x, o.position.y + 3.4, o.position.z);
        ring.rotation.y = t * 6;
        o.rotation.z = Math.sin(t * 9) * 0.22;
        requestAnimationFrame(spin);
      })();
    };
    /* khiên trong ván: chỉ máy của Bảo Vệ vẽ, Sói không thấy */
    const shieldMesh = new V.Mesh(
      new V.SphereGeometry(2.6, 20, 10, 0, 6.283, 0, 1.571),
      new V.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.3, depthWrite: false, side: V.DoubleSide }),
    );
    shieldMesh.visible = false;
    S.add(shieldMesh);
    setInterval(() => {
      const on = !!(window.msMatch && M && !M.over && isNight && M.role === 'baove' && M.guard != null && !M.broken?.has(brokenKey(M.guard)));
      shieldMesh.visible = on;
      if (on) shieldMesh.position.copy(M.guard === ME ? hero.position : folk[M.guard].o.position);
    }, 60);
    window.msBlock = (i) => {
      if (!window.msSeats || !folk[i].human || !(window.msAm && window.msAm[i] > 0)) return false;
      window.msAm[i]--;
      const k = window.msNet.kills;
      k.push(-(1000 * (k.length + 1) + window.msMap.g[i]));
      say('🧿 Người này có bùa hộ mệnh!', 4);
      return true;
    };
    const trapKey = (q) => Math.round(q.position.x * 10) + '_' + Math.round(q.position.z * 10);
    const sprung = (q) => {
      (M.sk = M.sk || []).push(trapKey(q));
      S.remove(q);
      const i = M.traps.indexOf(q);
      if (i >= 0) M.traps.splice(i, 1);
    };
    window.msTraps = () =>
      M && window.msSeats
        ? {
            n: M.night,
            a: M.traps
              .filter((q) => q.userData.role && !q.userData.far)
              .map((q) => [q.position.x, q.position.z]),
            s: M.sk || [],
          }
        : null;
    const trapSync = (list) => {
      M.got = M.got || new Set();
      list.forEach((p) => {
        const d = p.tr;
        if (!d || p.me) return;
        (d.s || []).forEach((k) => {
          M.got.add(M.night + k);
          const q = M.traps.find((m) => trapKey(m) === k);
          if (q) sprung(q);
        });
        if (d.n !== M.night || !isNight) return;
        (d.a || []).forEach(([x, z]) => {
          const m = new V.Mesh(
            new V.TorusGeometry(0.9, 0.18, 6, 10),
            new V.MeshLambertMaterial({ color: 0x9aa3b8 }),
          );
          m.position.set(x, hill(x, z) + 0.2, z);
          const k = M.night + trapKey(m);
          if (M.got.has(k)) return;
          M.got.add(k);
          m.userData.role = 1;
          m.userData.far = 1;
          m.visible = false;
          S.add(m);
          M.traps.push(m);
        });
      });
    };
    setInterval(() => {
      if (!M || M.over || !window.msSeats || !isNight || M.dead.has(ME)) return;
      const q = M.traps.find((m) => m.userData.far && gap(hero.position, m.position) < 1.2);
      if (!q) return;
      sprung(q);
      window.msStun = performance.now() + 8000;
      emote(hero, '💢', 6);
      sfx('howl');
      say('🪤 Bạn dính bẫy! Đứng yên 8 giây.', 5);
    }, 100);
    window.msCatch = (d) => {
      if (M && !M.over && M.dead.has(ME)) (d || []).forEach((g) => window.msApply(g));
    };
    window.msToLobby = () => {
      window.msStun = 0;
      window.msCap = undefined;
      if (spirit) setSpirit(false);
      hero.visible = true;
      if (M) quit();
      const n = window.msNet;
      n.kills = [];
      n.vote = n.res = n.shield = null;
      n.ready = false;
      n.am = 0;
      n.rejoin = false;
    };
    window.msSnap = () =>
      M && window.msSeats
        ? {
            n: M.night,
            w: M.was ? 1 : 0,
            d: [...M.dead].filter((i) => Number.isInteger(toG(i))).map((i) => toG(i) + (M.by?.has(i) ? 100 : 0)),
            e: window.msEvNow || 0,
            c: toG(M.chief) ?? -1,
          }
        : null;
    window.msRestore = (q) => {
      if (!M || M.over) return false;
      M.night = q.n;
      M.was = !!q.w;
      (q.d || []).forEach((g) => window.msApply(g));
      if (q.c >= 0) {
        M.chief = toL(q.c);
        M.elected = true;
        (M.chief === ME ? hero : folk[M.chief].o).add(crown);
      }
      return true;
    };
    window.msApply = (v) => {
      if (!M || M.over) return;
      if (v < 0) {
        if (v <= -1e6) {
          const g = -v % 1000;
          return breakShield(g === window.msMap.at ? ME : window.msMap.g.indexOf(g));
        }
        if (-v % 1000 === window.msMap.at && M.amulet > 0) {
          M.amulet--;
          window.msNet.am = M.amulet;
          say('🧿 Bùa hộ mệnh vỡ ra, bạn thoát chết!', 4);
        }
        return;
      }
      const cn = v >= 100;
      if (cn) v -= 100;
      const i = v === window.msMap.at ? ME : window.msMap.g.indexOf(v);
      if ((i === ME && v !== window.msMap.at) || M.dead.has(i)) return;
      if (cn) {
        (M.by = M.by || new Set()).add(i);
        M.dead.add(i);
        if (i !== ME) killBot(i);
        else {
          window.msLeave();
          setSpirit(true);
          say('☠️ Bạn chết do kỹ năng (không phải Sói cắn) và đã hoá thành linh hồn.', 6);
          return fall(() => check());
        }
        return window.msAlert();
      }
      M.bitten = true;
      M.clue = { victim: i, culprit: M.wolf, seen: [], night: M.night };
        bones(i);
      if (i === ME) {
        window.msLeave();
        myDeath();
      } else {
        M.dead.add(i);
        killBot(i);
        window.msAlert();
      }
    };
    function record(victim, culprit) {
      report(victim);
      M.dead.add(victim);
      M.bitten = true;
      const at = pos(victim);
      const seen = living().filter(
        (i) => i !== culprit && i !== M.wolf && !folk[i].inHide && folk[i].o.visible && gap(pos(i), at) < 12,
      );
      M.clue = { victim, culprit, seen, night: M.night };
      bones(victim);
    }
    /* Sói ăn thịt: xác biến mất, chỗ đó chỉ còn lại xương */
    function bones(i) {
      if (i === ME || !folk[i]) return;
      const n = folk[i],
        m = M,
        g = new V.Group(),
        mat = new V.MeshLambertMaterial({ color: 0xf1e9d2, emissive: 0x3a362c }),
        add = (geo, x, y, z, turn) => {
          const o = new V.Mesh(geo, mat);
          o.position.set(x, y, z);
          if (turn !== undefined) {
            o.rotation.z = Math.PI / 2;
            o.rotation.y = turn;
          }
          g.add(o);
          return o;
        };
      /* ba khúc xương và một cái đầu lâu */
      for (const [x, z, turn] of [[0, 0, 0.5], [0.1, 0.15, -0.7], [-0.25, -0.3, 1.5]]) {
        add(new V.CylinderGeometry(0.07, 0.07, 0.85, 6), x, 0.1, z, turn);
        for (const end of [-0.42, 0.42])
          add(new V.SphereGeometry(0.12, 6, 5), x + Math.cos(turn) * end, 0.1, z - Math.sin(turn) * end);
      }
      add(new V.SphereGeometry(0.26, 8, 7), 0.55, 0.26, -0.35);
      const eye = new V.MeshBasicMaterial({ color: 0x241c2e });
      for (const x of [0.47, 0.65]) {
        const o = new V.Mesh(new V.SphereGeometry(0.065, 6, 5), eye);
        o.position.set(x, 0.3, -0.12);
        g.add(o);
      }
      const p = n.o.position;
      g.position.set(p.x, hill(p.x, p.z), p.z);
      S.add(g);
      n.o.scale.setScalar(0.0001);
      /* được cứu, hồi sinh hoặc sang ván mới: dọn xương và trả lại nhân vật */
      const iv = setInterval(() => {
        if (M === m && n.dead > 1e8) return n.o.scale.setScalar(0.0001);
        clearInterval(iv);
        S.remove(g);
        n.o.scale.set(1, 1, 1);
      }, 200);
    }
    function killBot(i) {
      const n = folk[i];
      release(n);
      n.dead = 1e9;
      n.o.visible = true;
      n.o.rotation.z = 1.4;
      emote(n.o, '💀', 9);
    }
    /* sói máy: chọn người lẻ loi, lục chỗ trốn, né nhân chứng */
    function wolfAI(dt) {
      const n = folk[M.wolf],
        o = n.o;
      n.dead = 0;
      o.visible = true;
      if (!isNight) {
        form(n, false);
        if (n.plan !== 'work') {
          n.plan = 'work';
          n.to = n.post;
        }
        /* sói máy ban ngày cũng phải rời chỗ họp như dân thường */
        if (!n.held && n.to && gap(o.position, n.to) > 1.8) walkTo(o, n.to.x, n.to.z, 4, dt);
        return;
      }
      M.wait += dt;
      if (n.stun > 0) {
        n.stun -= dt;
        return;
      }
      if (M.bitten || M.wait < 14) {
        if (M.wait > (n.back || 0)) form(n, false);
        if (!n.to || walkTo(o, n.to.x, n.to.z, o.userData.w ? 7 : 4, dt) < 2) n.to = workAt();
        return;
      }
      const ids = living().filter((i) => !M.wolves.has(i)); /* đêm đầu tha người chơi để kịp làm quen */
      if (M.night > 1 && !M.dead.has(ME) && !(window.msInside() || dying)) ids.push(ME);
      if (!ids.length) return;
      const heard = ids.includes(ME) && window.noiseAt('me');
      const crowd2 = (i) =>
        ids.filter((k) => k !== i && !(k !== ME && folk[k].inHide) && gap(pos(k), pos(i)) < 9).length;
      const where = (i) => (i !== ME && folk[i].inHide && folk[i].spot ? folk[i].spot : pos(i));
      const score = (i) =>
        gap(o.position, where(i)) +
        crowd2(i) * 14 +
        (i !== ME && folk[i].inHide ? 18 : 0) +
        (M.skip === i ? 60 : 0);
      M.think = (M.think || 0) - dt;
      M.chase = (M.chase || 0) + dt;
      if (M.chase > 18) {
        M.skip = M.prey;
        M.prey = undefined;
      }
      if (M.prey === undefined || !ids.includes(M.prey) || M.think <= 0) {
        M.think = 2;
        const best = ids.sort((a, b) => score(a) - score(b))[0];
        if (M.prey === undefined || !ids.includes(M.prey) || score(best) + 8 < score(M.prey)) {
          M.prey = best;
          M.chase = 0;
        }
      }
      if (heard) {
        M.prey = ME;
        M.chase = 0;
      }
      const i = M.prey,
        hid = i !== ME && folk[i].inHide,
        to = heard ? heard : where(i),
        d = gap(o.position, to),
        calm = !heard && M.wait < 40 && !hid && crowd2(i) > 0;
      if (calm) {
        form(n, false);
        if (d > 6) walkTo(o, to.x, to.z, 4, dt);
        return;
      }
      if (d < 9) form(n, true);
      walkTo(o, to.x, to.z, o.userData.w ? 6 : 4, dt);
      if (hid) {
        if (d < (folk[i].spot.r || 3)) {
          if (Math.random() < 0.5) {
            release(folk[i]);
            o.userData.w || form(n, true);
            if (window.msGuarded(folk[i])) {
              M.bitten = true;
              n.stun = 4;
              window.msStunFx(o, 4);
              window.msShieldHit(i);
              return;
            }
            if (window.msBlock(i)) {
              n.stun = 2;
              return;
            }
            record(i, M.wolf);
            killBot(i);
            window.msAlert();
            n.back = M.wait + 3;
            n.to = workAt();
          } else {
            M.skip = i;
            M.prey = undefined;
            say('👃 Có tiếng lục lọi trong đêm…', 2);
          }
        }
        return;
      }
      if ((i === ME ? gap(o.position, pos(ME)) < (hiding ? 3.2 : 1.8) : d < 1.8) && o.userData.w) {
        if (i === ME && hiding) window.msLeave();
        n.back = M.wait + 3;
        n.to = workAt();
        if (window.msGuarded(folk[i])) {
          M.bitten = true;
          n.stun = 4;
          window.msStunFx(o, 4);
          window.msShieldHit(i);
          return;
        }
        if (i === ME) {
          if (M.amulet) {
            M.amulet--;
            M.bitten = true;
            n.stun = 2;
            say('🧿 Bùa hộ mệnh vỡ ra, Sói hoảng sợ bỏ chạy!', 4);
          } else {
            report(ME);
            myDeath();
          }
        } else {
          if (window.msBlock(i)) {
            M.bitten = true;
            n.stun = 2;
            return;
          }
          record(i, M.wolf);
          killBot(i);
          window.msAlert();
        }
      }
    }
    /* sáng: họp làng */
