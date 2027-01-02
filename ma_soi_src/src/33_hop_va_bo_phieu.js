    function meeting() {
      const c = M.clue,
        al = living(),
        lines = [];
      if (c) {
        const cul = M.frame ?? c.culprit,
          others = shuffle(
            [...al, ...(M.role === 'soi' ? [] : [])].filter((i) => i !== cul && i !== c.culprit),
          );
        let set = c.trapped ? [c.culprit] : shuffle([cul, ...others.slice(0, c.seen.length ? 1 : 2)]);
        set.forEach((i) => {
          M.sus[i] = (M.sus[i] || 0) + 2 / set.length;
          M.notes[i] = (M.notes[i] || 0) + 1;
        });
        lines.push(`💀 <b>${name(c.victim)}</b> đã chết`);
        lines.push(
          c.trapped
            ? `🪤 Sói dính bẫy: <b>${name(set[0])}</b>`
            : `🐾 Nghi: <b>${set.map(name).join(', ')}</b>`,
        );
        if (c.culprit === ME && c.seen.length) {
          M.sus[ME] = (M.sus[ME] || 0) + 2.5 * c.seen.length;
          c.seen.forEach((i) => lines.push(`😱 ${name(i)} thấy <b>Bạn</b> hoá sói`));
        } else if (c.seen.length) lines.push(`👀 ${name(c.seen[0])}: là một trong số đó`);
      } else if (M.trapHit != null) {
        M.sus[M.trapHit] = (M.sus[M.trapHit] || 0) + 3;
        lines.push(`🪤 Sói dính bẫy: <b>${name(M.trapHit)}</b>`);
      } else lines.push('🌙 Đêm yên bình');
      M.clue = null;
      M.frame = null;
      M.trapHit = null;
      M.blamed = false;
      M.lines = lines;
      M.live = null;
      M.looked = false;
      M.guard = null;
      const has = (r) => al.find((i) => M.cards[i] === r);
      if (has('tientri') !== undefined) {
        const t = rand(al.filter((i) => i !== has('tientri') && !M.seen.has(i)));
        if (t !== undefined) {
          M.seen.add(t);
          if (M.wolves.has(t)) {
            M.sus[t] = (M.sus[t] || 0) + 3;
            lines.push(`🔮 Tiên Tri: “<b>${name(t)}</b> là Sói!”`);
          }
        }
      }
      const bv = has('baove');
      if (bv !== undefined && bv !== ME && !folk[bv].human)
        M.guard = M.botGuard = rand(al.filter((i) => i !== M.botGuard || (i === bv && cfg.selfGuard)));
      gather(living(), true);
      panel();
    }
    const TABS = {
      v: ['⚖️ Treo', 'Treo'],
      b: ['🗣️ Đổ tội', 'Đổ tội cho'],
      s: ['🔮 Soi', 'Soi'],
      g: ['🛡️ Che', 'Che'],
    };
    function panel() {
      const al = living(),
        tabs = ['v'];
      if (M.role === 'soi' && !M.blamed) tabs.push('b');
      if (!tabs.includes(M.tab)) M.tab = 'v';
      open(
        `<h3>🔔 Họp làng</h3><div class="news">${M.lines.map((l) => `<p>${l}</p>`).join('')}</div>${tabs.length > 1 ? `<nav>${tabs.map((t) => `<button data-tab="${t}"${t === M.tab ? ' class="on"' : ''}>${TABS[t][0]}</button>`).join('')}</nav>` : ''}${voteTags(M.tab === 'v' && !M.dead.has(ME) ? [...al, ME] : al, null, M.notes)}<footer>${M.tab === 'v' ? '<button data-v="skip">Không treo</button>' : ''}<button class="ok" data-${M.tab}="" disabled>Chọn một thẻ</button></footer>`,
      );
    }
    const toG = (i) => (i === ME ? window.msMap.at : window.msMap.g[i]),
      toL = (v) => (v === window.msMap.at ? ME : window.msMap.g.indexOf(v));
    let waiting = null;
    /* linh hồn xem trực tiếp ai đang bầu ai */
    const seen = document.createElement('div');
    seen.style.cssText =
      'position:fixed;right:8px;top:34%;z-index:60;background:#1b1633dd;color:#dff6ff;font:600 12px system-ui;padding:6px 10px;border-radius:10px;white-space:pre-line;pointer-events:none;display:none';
    document.body.append(seen);
    setInterval(() => (!window.msIsSoul || !window.msSeats) && (seen.style.display = 'none'), 500);
    function ghostVotes(list) {
      const who = (g) => (toL(g) === ME ? 'Bạn' : short(toL(g)));
      const rows = list
        .filter((p) => p.gid >= 0 && p.v && p.v.p >= 0 && !M.dead.has(toL(p.gid)))
        .filter((p) => (M.ce ? p.v.n === 'c' : p.v.n !== 'c'))
        .map((p) => `${p.n} → ${judge && p.v.n === judge.key ? (p.v.p ? '👍 Cứu' : '👎 Treo') : who(p.v.p)}`);
      if (!M.ce && !judge && M.live)
        for (const [j, t] of Object.entries(M.live.shown))
          if (!folk[j].human && !M.dead.has(+j)) rows.push(`${short(+j)} → ${who(toG(t))}`);
      const on = window.msIsSoul && (M.ce || judge || pnl.querySelector('.stg')) && rows.length;
      seen.style.display = on ? '' : 'none';
      if (on) seen.textContent = '👻 Phiếu dân làng\n' + rows.join('\n');
    }
    window.msMeeting = () => !!M && !M.over && pnl.style.display !== 'none';
    window.msDeadPeer = (id) => {
      const k = window.msSeats ? window.msSeats.indexOf(id) : -1;
      return !!M && (!M.over || !!M.dying) && k >= 0 && M.dead.has(k);
    };
    window.msVoiceMode = () =>
      !M || (M.over && !M.dying) ? 'thuong' : M.dead.has(ME) ? 'ma' : !isNight ? 'thuong' : M.role === 'soi' || M.wolves.has(ME) ? 'soi' : 'cam';
    window.msVotes = (list, isHost) => {
      const net = window.msNet;
      if (!M || M.over) return;
      window.msGd = list.map((p) => p.gd).filter(Boolean);
      trapSync(list);
      ghostVotes(list);
      if (tie && tie.m === M) {
        const t = tie,
          host = list.find((p) => p.host);
        if (isHost && !(net.res && net.res.n === t.key)) {
          const c = list.find((p) => p.gid === t.c);
          if (c && c.v && c.v.n === t.key && t.all.includes(c.v.p)) net.res = { n: t.key, w: c.v.p };
          else if (!c || Date.now() > t.end) net.res = { n: t.key, w: t.all[0] };
        }
        const r = isHost ? net.res : host && host.r;
        if (r && r.n === t.key) {
          tie = null;
          document.getElementById('fan')?.remove();
          shut();
          t.hang(toL(r.w));
        }
        return;
      }
      if (M.ce) {
        const host = list.find((p) => p.host),
          res = isHost ? net.res : host && host.r;
        if (res && res.n === 'c') {
          M.chief = toL(res.w);
          (M.chief === ME ? hero : folk[M.chief].o).add(crown);
          say('👑 ' + (M.chief === ME ? 'Bạn' : name(M.chief)) + ' là Trưởng làng.', 5);
          const then = M.ce;
          M.ce = null;
          const picks = {},
            tally = {};
          (res.p || []).forEach(([a, b]) => {
            picks[toL(a)] = toL(b);
            tally[toL(b)] = (tally[toL(b)] || 0) + 1;
          });
          const w = M.chief;
          ballot(picks, tally, () =>
            announce(`👑 Dân làng đã chọn <b>${short(w)}</b> làm Trưởng Làng`, () => {
              disperse();
              then && then();
            }),
          );
        } else if (isHost) {
          const people = list.filter((p) => p.gid >= 0 && !M.dead.has(toL(p.gid)));
          if (people.every((p) => p.v && p.v.n === 'c')) {
            const tally = {},
              all = [...living(), ...(M.dead.has(ME) || window.msIsSoul ? [] : [ME])],
              pv = [],
              add = (a, g) => {
                tally[g] = (tally[g] || 0) + 1;
                pv.push([a, g]);
              };
            people.forEach((p) => p.v.p >= 0 && add(p.gid, p.v.p));
            all
              .filter((j) => j !== ME && !folk[j].human)
              .forEach((j) => {
                const c = all.filter((x) => x !== j),
                  mine = people.filter((p) => p.v.p >= 0);
                if (!c.length) return;
                const f = mine.length && Math.random() < 0.35 ? mine[(Math.random() * mine.length) | 0].v.p : null;
                add(toG(j), f != null && f !== toG(j) ? f : toG(c[(Math.random() * c.length) | 0]));
              });
            const best = Object.keys(tally).sort((a, b) => tally[b] - tally[a] || a - b)[0];
            if (best !== undefined) net.res = { n: 'c', w: +best, p: pv };
          }
        }
        return;
      }
      const night = M.night;
      list.forEach((p) => {
        if (p.gd && p.gd.n === night) M.guard = toL(p.gd.g);
      });
      net.am = M.amulet || 0;
      window.msAm = {};
      list.forEach((p) => {
        if (p.gid >= 0) window.msAm[toL(p.gid)] = p.am || 0;
      });
      if (M.live)
        list.forEach((p) => {
          if (!p.me && p.gid >= 0 && p.v && p.v.n === night && p.v.p >= 0) M.live.shown[toL(p.gid)] = toL(p.v.p);
        });
      if (judge) {
        const j = judge;
        if (isHost && !(net.res && net.res.n === j.key)) {
          const acc = toL(j.g),
            people = list.filter((p) => p.gid >= 0 && p.gid !== j.g && !M.dead.has(toL(p.gid)));
          if (people.every((p) => p.v && p.v.n === j.key)) {
            let y = 0,
              no = 0;
            people.forEach((p) => {
              if (p.v.p === 1) y++;
              if (p.v.p === 0) no++;
            });
            j.al
              .filter((k) => k !== acc && k !== ME && !folk[k].human)
              .forEach((k) => {
                Math.random() <
                (M.wolves.has(k)
                  ? M.wolves.has(acc)
                    ? 1
                    : 0.15
                  : Math.max(0.15, 0.65 - (M.sus[acc] || 0) * 0.12))
                  ? y++
                  : no++;
              });
            net.res = { n: j.key, y, no };
          }
        }
        const hh = list.find((p) => p.host),
          r = isHost ? net.res : hh && hh.r;
        if (r && r.n === j.key) {
          judge = null;
          j.done(undefined, r);
        }
        return;
      }
      if (isHost && waiting === night && !(net.res && net.res.n === night)) {
        const people = list.filter((p) => {
          const i = toL(p.gid);
          return p.gid >= 0 && !M.dead.has(i);
        });
        if (people.every((p) => p.v && p.v.n === night)) {
          const al = living(),
            picks = [];
          people.forEach((p) => {
            if (p.v.p >= 0) picks.push([toG(toL(p.gid)), p.v.p]);
          });
          al.filter((j) => j !== ME && !folk[j].human).forEach((j) => {
            const t = botPick(j).t;
            if (t != null) picks.push([toG(j), toG(t)]);
          });
          net.res = { n: night, p: picks };
        }
      }
      const h = list.find((p) => p.host),
        res = isHost ? net.res : h && h.r;
      if (waiting === night && res && res.n === night) {
        waiting = null;
        const f = {};
        (res.p || []).forEach(([a, b]) => (f[toL(a)] = toL(b)));
        vote(null, f);
      }
    };
    let judge = null,
      tie = null;
    function netTie(tied, hang) {
      const key = 'h' + M.night;
      tie = { key, m: M, c: toG(M.chief), all: tied.map(toG), end: Date.now() + 25000, hang };
      setTimeout(() => window.msNet.again && window.msNet.again(), 25500);
      if (M.chief !== ME) return open('<h3>👑 Hoà phiếu, đang chờ Trưởng làng chọn…</h3>');
      const f = (i) => {
        window.msNet.vote = { n: key, p: toG(i) };
        open('<h3>⏳ Đang chốt phán quyết…</h3>');
        window.msNet.again && window.msNet.again();
      };
      f.must = true;
      cards('👑 Hoà phiếu: Trưởng làng chọn người bị treo', tied, null, f);
    }
    function netJudge(i, v, al, done) {
      const key = 't' + M.night;
      judge = { key, g: toG(i), al, done };
      window.msNet.vote = { n: key, p: v === 1 ? 1 : v === 0 ? 0 : -1 };
      const e = pnl.querySelector('.trial');
      if (e) e.innerHTML = '<h3>⏳ Đang chờ phán quyết…</h3>';
      window.msNet.again && window.msNet.again();
    }
    function netVote(pick) {
      waiting = M.night;
      window.msNet.vote = { n: M.night, p: pick == null ? -1 : toG(pick) };
      open('<h3>⏳ Đang chờ mọi người bỏ phiếu…</h3>');
    }
    function vote(pick, forced) {
      if (window.msSeats && !forced) return netVote(pick);
      heir();
      const al = living(),
        tally = {},
        add = (i) => {
          tally[i] = (tally[i] || 0) + (by === M.chief ? 1.5 : 1);
          picks[by] = i;
        },
        picks = {};
      let by = ME;
      if (forced)
        Object.keys(forced).forEach((v) => {
          by = +v;
          add(forced[v]);
        });
      else {
        if (pick != null) {
          add(pick);
        }
        al.forEach((j) => {
          by = j;
          const L = M.live?.plan[j];
          if (L) {
            if (L.t != null) {
              add(L.t);
            }
            return;
          }
          const cands = [...al, ME].filter(
            (i) => i !== j && !(M.wolves.has(j) && (M.wolves.has(i) || (i === ME && M.role === 'soi'))),
          );
          if (!cands.length) return;
          if (pick != null && pick !== j && !M.wolves.has(j) && Math.random() < 0.35) return add(pick);
          const sc = cands
            .map((i) => [i, (M.sus[i] || 0) + Math.random() * 1.2])
            .sort((a, b) => b[1] - a[1])[0];
          if (sc[1] >= 1.5 || (M.wolves.has(j) && sc[1] > 0.8)) {
            add(sc[0]);
          }
        });
      }
      M.live = null;
      return ballot(picks, tally, () => {
        /* người đã chết trong lúc bỏ phiếu thì không bị treo nữa */
        const top = Object.entries(tally).filter(([i]) => !M.dead.has(+i)).sort(
          (a, b) => b[1] - a[1] || (window.msSeats ? toG(+a[0]) - toG(+b[0]) : 0),
        );
        const boss = M.chief !== null && !M.dead.has(M.chief),
          best = top.length ? top[0][1] : 0,
          tied = top.filter((t) => t[1] === best).map((t) => +t[0]);
        const hang = (i) => {
          const condemn = () => {
            const kind = rand(Object.keys(METHODS)),
              crowd3 = [...al, ME].filter((j) => j !== i);
            if (i === ME) {
              execute(
                hero,
                kind,
                () => {
                  if (window.msSeats) {
                    hero.visible = true;
                    M.dead.add(ME);
                    setSpirit(true);
                    say('👻 Bạn đã hoá thành linh hồn.', 4);
                    return fall(() => {
                      check();
                      if (M && !M.over) disperse();
                    });
                  }
                  hero.visible = false;
                  fall(() => end(false, 'Cả làng đã xử bạn.'));
                },
                al,
              );
              return;
            }
            M.dead.add(i);
            const n = folk[i];
            form(n, false);
            n.wolfAI = false;
            release(n);
            n.dead = 1e9;
            n.held = true;
            execute(
              n.o,
              kind,
              () => {
                n.o.position.set(0, -60, 0);
                check();
                if (!M.over)
                  open(
                    `⚖️ Làng xử <b>${name(i)}</b> (${best} phiếu): ${METHODS[kind][0]} ${METHODS[kind][1]}.<br>${reveal() ? (M.wolves.has(i) ? 'Đúng là Sói!' : 'Người vô tội…') + '<br>' : ''}<button data-c="go">🛠️ Ra làm việc</button>`,
                    true,
                  );
              },
              crowd3,
            );
          };
          trial(i, al, () => {
            M.told?.add(i);
            if (!M.dead.has(i)) return condemn();
            check();
            if (!M.over) open('☠️ Người này đã chết trước khi bị xử.<br><button data-c="go">🛠️ Ra làm việc</button>', true);
          });
        };
        /* online: hoà thì mọi máy cùng lấy người đứng đầu theo thứ tự ghế */
        
        if (boss ? best > 0 : best >= 2 && tied.length === 1) {
          if (tied.length === 1) return hang(tied[0]);
          if (window.msSeats) return netTie(tied, hang);
          if (M.chief !== ME) return hang(tied[(Math.random() * tied.length) | 0]);
          const f = (i) => hang(i);
          f.must = true;
          return cards('👑 Hoà phiếu: Trưởng làng chọn người bị treo', tied, null, f);
        }
        check();
        if (!M.over)
          open('🤝 Không đủ phiếu, không ai bị xử.<br><button data-c="go">🛠️ Ra làm việc</button>', true);
      });
    }
    /* tự giải tán sau 4 giây để dân làng đi làm lại, không phải chờ ai bấm */
    let goAt = null,
      goT = 0;
    setInterval(() => {
      const b = pnl.style.display !== 'none' && pnl.querySelector('[data-c="go"]');
      if (b !== goAt) {
        goAt = b;
        goT = Date.now();
      } else if (b && Date.now() - goT >= 4000) b.click();
    }, 500);
    document.head.insertAdjacentHTML('beforeend', '<style>body #cgbox [data-c="go"]{pointer-events:auto!important}</style>');
    pnl.onclick = (e) => {
      const d = e.target.closest('button')?.dataset;
      if (!d) return;
      if (d.pick !== undefined) {
        if (!pnl.querySelector('.ok')) return;
        pnl
          .querySelectorAll('.tbc,.vtag')
          .forEach((c) => c.classList.toggle('on', c.dataset.pick === d.pick));
        const ok = pnl.querySelector('.ok'),
          k = ['k', 'v', 'b', 's', 'g'].find((k) => ok.dataset[k] !== undefined);
        ok.dataset[k] = d.pick;
        ok.disabled = false;
        ok.textContent = (k === 'k' ? 'Chốt' : 'Chốt: ' + TABS[k][1]) + ' ' + short(+d.pick);
        return;
      }
      if (d.tab) {
        M.tab = d.tab;
        return panel();
      }
      if (d.k !== undefined) {
        if (d.k === 'x') return shut();
        const f = pickFn;
        pickFn = null;
        if (f) f(+d.k);
        return;
      }
      if (d.c === 'go') {
        disperse();
        return shut();
      }
      if (d.c === 'free') return quit();
      if (d.c === 'again') {
        if (!window.msSeats) return load(start);
        return window.msBack();
      }
      if (d.c === 'menu') {
        if (window.msSeats) window.msNet.quit();
        quit();
        return intro();
      }
      if (d.c === 'off') return setup();
      if (d.c === 'lab') {
        quit();
        labShow(false);
        return roleMenu();
      }
      if (d.c === 'home') return intro();
      if (d.c === 'play') return load(start);
      if (d.n) {
        cfg.n = +d.n;
        cfg.roles.soi = wolfCount[cfg.n];
        return setup();
      }
      if (d.r) {
        const k = d.r,
          max = k === 'soi' ? Math.min(ROLES.soi.max, (cfg.n - 1) >> 1) : ROLES[k].max;
        cfg.roles[k] = Math.max(k === 'soi' ? 1 : 0, Math.min(max, cfg.roles[k] + +d.d));
        if (Object.values(cfg.roles).reduce((a, b) => a + b, 0) > cfg.n) cfg.roles[k]--;
        if (cfg.me !== 'random' && cfg.me !== 'dan' && !cfg.roles[cfg.me]) cfg.me = 'random';
        return setup();
      }
      if (d.m) {
        cfg.me = d.m;
        return setup();
      }
      if (d.s !== undefined) {
        const i = +d.s;
        M.looked = true;
        M.lines.push(`🔮 <b>${name(i)}</b> ${M.wolves.has(i) ? 'LÀ SÓI!' : 'không phải Sói.'}`);
        return panel();
      }
      if (d.g !== undefined) {
        M.guard = +d.g;
        if (window.msSeats) window.msNet.shield = { n: M.night + 1, g: toG(M.guard) };
        M.lines.push(`🛡️ Đêm tới bạn bảo vệ ${name(M.guard)}.`);
        return panel();
      }
      if (d.b !== undefined) {
        const i = +d.b;
        M.sus[i] = (M.sus[i] || 0) + 1.5;
        M.blamed = true;
        M.lines.push(`🗣️ Bạn: “Tôi nghi ${name(i)}!”`);
        return panel();
      }
      if (d.v !== undefined) vote(d.v === 'skip' ? null : +d.v);
    };
    /* cửa hàng đêm, bẫy, dấu giả */
    hud.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.a;
      if (!a || !M || M.over) return;
      if (a === 'amulet' && bag.xu >= 12) {
        bag.xu -= 12;
        M.amulet++;
        say('🧿 Đã mua bùa: đỡ được một lần cắn.');
      }
      if (a === 'trap' && bag.xu >= 10 && !inside && !hiding) {
        bag.xu -= 10;
        const m = new V.Mesh(
          new V.TorusGeometry(0.9, 0.18, 6, 10),
          new V.MeshLambertMaterial({ color: 0x9aa3b8 }),
        );
        m.rotation.x = Math.PI / 2;
        const p = hero.position;
        m.position.set(p.x, hill(p.x, p.z) + 0.2, p.z);
        S.add(m);
        M.traps.push(m);
        say('🪤 Đã đặt bẫy ngay dưới chân.');
      }
      if (a === 'frame') {
        const i = living().find((k) => gap(hero.position, folk[k].post) < 6);
        if (i === undefined) return say('Đến gần chỗ làm của một dân làng rồi mới tạo dấu giả được.', 4);
        M.frame = i;
        say('🐾 Đã để dấu giả hướng về ' + name(i) + '.', 4);
      }
      shown = '';
    };
    function heir() {
      if (!FEATURES.chief || M.chief === null || (!window.msSeats && M.chief === ME) || !M.dead.has(M.chief))
        return;
      const l = [...living(), ...(M.dead.has(ME) ? [] : [ME])];
      if (!l.length) return;
      if (window.msSeats) l.sort((a, b) => toG(a) - toG(b));
      M.chief = l[window.msSeats ? M.night % l.length : (Math.random() * l.length) | 0];
      (M.chief === ME ? hero : folk[M.chief].o).add(crown);
      say('👑 Trưởng làng đã mất, chức được trao cho ' + short(M.chief) + '.', 5);
    }
    function step(dt) {
      exStep(dt);
      skills();
      if (E || !M || M.over) return;
      if (!window.msPause) heir();
      if (isNight !== M.was) {
        M.was = isNight;
        if (isNight) {
          M.prevGuard = M.lastGuard;
          M.lastGuard = null;
          if (M.stunNext) {
            M.stunNext = false;
            folk[M.wolf].stun = 60;
            say('🪤 Sói còn choáng vì bẫy đêm trước.', 4);
          }
          M.acts = 0;
          M.passed = false;
          M.rushed = false;
          M.night++;
          if (M.night === 1) {
            const put = (o) => {
              const a = workAt();
              o.position.set(a.x, hill(a.x, a.z), a.z);
            };
            if (!M.dead.has(ME)) put(hero);
            living()
              .filter((i) => !folk[i].human)
              .forEach((i) => put(folk[i].o));
          }
          botNight();
          M.bitten = false;
          M.wait = 0;
          M.prey = M.skip = undefined;
          M.chase = 0;
          if (M.wolf !== ME) {
            folk[M.wolf].to = null;
            folk[M.wolf].back = 0;
          }
        } else if (M.night) {
          if (hiding) unhide();
          morning(() => {
            if (FEATURES.chief && M.chief === null && !M.elected && living().length)
              (window.msSeats ? netElect : elect)(meeting);
            else meeting();
          });
        }
      }
      if (isNight) nightRush();
      else passBtn.hidden = true;
      if (M.role === 'dan') {
        wolfBtn.style.display = 'none';
        biteBtn.hidden = true;
      }
      if (
        !window.msPause &&
        M.wolf !== ME &&
        !M.dead.has(M.wolf) &&
        (!window.msSeats || (window.msHost && !folk[M.wolf].human))
      ) {
        wolfAI(dt);
        const n = folk[M.wolf];
        if (isNight)
          for (const q of M.traps)
            if (gap(n.o.position, q.position) < 1.8) {
              sprung(q);
              if (q.userData.role) M.stunNext = true;
              else n.stun = 8;
              M.trapHit = M.wolf;
              if (M.clue) M.clue.trapped = true;
              emote(n.o, '💢', 6);
              say('🪤 Bẫy sập! Có tiếng sói rú đau đớn.', 4);
              sfx('howl');
              break;
            }
      }
      check();
      if (!M || M.over) return;
      const b = (a, t, off) => `<button data-a="${a}"${off ? ' disabled' : ''}>${t}</button>`;
      const h = '<u data-list aria-label="Danh sách" style="display:block;text-decoration:none;line-height:0;padding:4px"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg></u>';
      if (h !== shown) hud.innerHTML = shown = h;
    }
    hud.addEventListener('click', (e) => {
      if (!M) return;
      const o = document.createElement('div');
      o.style.cssText =
        'position:fixed;inset:0;z-index:90;background:#150826f5;color:#fff;overflow:auto;padding:24px 16px;font:700 14px system-ui';
      const NAMECARD = '@@A:a075.webp@@';
      const art = (k, guide) => {
        const old = M.sub;
        M.sub = k;
        try {
          return cardSrc(guide);
        } finally {
          M.sub = old;
        }
      };
      const all = [ME, ...Array.from({ length: M.bots }, (_, i) => i)],
        /* người vừa bị cắn đêm nay chưa hiện là đã chết cho tới khi trời sáng */
        gone = (i) => M.dead.has(i) && !(isNight && i !== ME && M.clue && M.clue.victim === i && M.clue.night === M.night),
        alive = all.filter((i) => !gone(i)).length;
      const count = {};
      [...M.cards.slice(0, M.bots), M.sub].forEach((r) => {
        r = r || 'dan';
        count[r] = (count[r] || 0) + 1;
      });
      const card = (src, name, attr, dead, num) => {
        const img = (st) =>
            `<img src="${src}" alt="" draggable="false" style="pointer-events:none;width:100%;height:100%;object-fit:cover;border-radius:8px;${st}">`,
          stack = Math.min((num || 1) - 1, 2);
        return `<button ${attr} style="padding:0;border:0;background:none;color:#fff;font:700 12px system-ui;width:100%;max-width:80px;min-width:0;touch-action:pan-y;-webkit-user-select:none;user-select:none"><span style="display:block;position:relative;aspect-ratio:358/529;margin:0 ${stack * 5}px ${stack * 5}px 0">${Array.from({ length: stack }, (_, j) => img(`position:absolute;left:${(stack - j) * 5}px;top:${(stack - j) * 5}px;filter:brightness(.55)`)).join('')}${img('position:relative;display:block;' + (dead ? 'filter:grayscale(1) brightness(.4)' : num === 0 ? 'filter:brightness(.45)' : ''))}${dead ? '<span style="position:absolute;left:0;right:0;top:30%;font-size:26px">💀</span>' : ''}${num !== undefined ? `<b style="position:absolute;right:-4px;top:-4px;min-width:20px;line-height:20px;border-radius:10px;background:${num ? '#c9a96b' : '#4a4166'};color:${num ? '#1b1433' : '#fff'}">${num}</b>` : ''}</span><span style="display:block;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${dead ? 'opacity:.5;text-decoration:line-through' : ''}">${name}</span></button>`;
      };
      const roles = ['dan', ...Object.keys(ROLES).filter((k) => k !== 'dan')].filter((k) => count[k] > 0);
      o.style.cssText =
        'position:fixed;inset:0;z-index:90;background:#0b0818dd;color:#fff;display:flex;align-items:center;justify-content:center;font:700 13px system-ui';
      o.innerHTML = `<div style="display:flex;align-items:flex-start;gap:8px;width:min(620px,96vw)"><div style="flex:1;min-width:0;height:min(420px,92vh);display:flex;flex-direction:column;background:#1b1433;border-radius:18px;padding:12px"><div data-title style="margin-bottom:8px;font-size:15px"></div><div data-body style="flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;touch-action:pan-y;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:6px 6px 12px 2px;display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:12px 8px;align-content:start;justify-items:center"></div></div><div style="display:flex;flex-direction:column;gap:8px;width:64px">${[
        ['x', '✕', ''],
        ['p', '👥', 'Người chơi'],
        ['r', '🎭', 'Vai trò'],
      ]
        .map(
          ([t, ic, l]) =>
            `<button data-tab="${t}" aria-label="${l || 'Đóng'}" style="min-height:${l ? 64 : 40}px;border:0;border-radius:14px;background:#2f2450;color:#fff;font:700 11px system-ui"><span style="font-size:${l ? 22 : 16}px">${ic}</span>${l ? '<br>' + l : ''}</button>`,
        )
        .join('')}</div></div>`;
      const body = o.querySelector('[data-body]'),
        title = o.querySelector('[data-title]');
      let tab = 'p';
      const show = (t) => {
        tab = t;
        o.querySelectorAll('[data-tab]').forEach((b) => {
          const on = b.dataset.tab === t;
          b.style.background = on ? '#c9a96b' : '#2f2450';
          b.style.color = on ? '#1b1433' : '#fff';
        });
        title.textContent =
          t === 'p' ? `Còn sống ${alive}/${all.length}` : 'Các vai trong ván này (ấn vào thẻ để xem)';
        body.innerHTML =
          t === 'p'
            ? all
                .map((i) => {
                  const d = gone(i);
                  return `<div style="position:relative;width:100%;max-width:80px;aspect-ratio:2/3;container-type:inline-size"><img src="${NAMECARD}" alt="" draggable="false" style="display:block;width:100%;height:100%;pointer-events:none;border-radius:8px;${d ? 'filter:grayscale(1) brightness(.45)' : ''}"><span style="position:absolute;left:12%;width:76%;top:79%;height:12.3%;display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden;color:${d ? '#888' : '#2b0f45'};font:800 11px system-ui;font-size:13cqw;${d ? 'text-decoration:line-through' : ''}">${short(i)}${M.chief === i ? ' 👑' : ''}</span>${d ? '<span style="position:absolute;left:0;right:0;top:30%;text-align:center;font-size:26px">💀</span>' : ''}</div>`;
                })
                .join('')
            : roles
                .map((k) => card(art(k, false), ROLES[k].name, `data-role="${k}"`, false, count[k] || 0))
                .join('');
        body.scrollTop = 0;
      };
      o.onclick = (ev) => {
        const b = ev.target.closest('button');
        if (!b) return;
        if (b.dataset.tab === 'x') return o.remove();
        if (b.dataset.tab) return show(b.dataset.tab);
        const k = b.dataset.role;
        if (!k || tab !== 'r') return;
        let guide = false;
        const z = document.createElement('div');
        z.style.cssText =
          'position:fixed;inset:0;z-index:91;background:#0b0818f5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px';
        z.innerHTML = `<img src="${art(k, false)}" alt="${ROLES[k].name}" style="max-height:82vh;max-width:90vw;border-radius:14px"><span>Ấn thẻ để lật, ấn ra ngoài để đóng</span>`;
        z.onclick = (e) => {
          e.stopPropagation();
          if (e.target.tagName === 'IMG') {
            guide = !guide;
            e.target.src = art(k, guide);
          } else z.remove();
        };
        o.append(z);
      };
      ['touchstart', 'touchmove', 'touchend', 'pointerdown', 'pointermove'].forEach((t) =>
        o.addEventListener(t, (e) => e.stopPropagation(), { passive: true }),
      );
      show('p');
      document.body.append(o);
    });
    hud.style.pointerEvents = 'auto';
    hud.style.cursor = 'pointer';
    /* đêm tối: phe dân chỉ nhìn rõ ở gần, sói nhìn bình thường */
    {
      const d = document.createElement('div'),
        v = new V.Vector3();
      d.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity 1.2s';
      $('c').after(d);
      (function see() {
        requestAnimationFrame(see);
        const on =
          !!M &&
          !M.over &&
          isNight &&
          M.role !== 'soi' &&
          M.sub !== 'daudan' &&
          !M.wolves.has(ME) &&
          !M.dead.has(ME);
        d.style.opacity = on ? 1 : 0;
        if (!on) return;
        v.set(hero.position.x, hero.position.y + 1, hero.position.z).project(cam);
        const s = Math.min(innerWidth, innerHeight);
        d.style.background = `radial-gradient(circle at ${(v.x + 1) * 50}% ${(1 - v.y) * 50}%,transparent ${s * 0.17}px,rgba(4,3,14,.86) ${s * 0.32}px,rgba(2,1,8,.98) ${s * 0.5}px)`;
      })();
    }
    /* hỏi vai khi vào game, và nút ván mới trong ⚙️ */
