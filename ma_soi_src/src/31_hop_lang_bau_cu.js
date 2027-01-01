    /* ===== họp làng nhập vai ===== */
    const voteTags = (list, off, notes) =>
      `<div class="stg">${list.map((i) => `<button class="vtag" data-pick="${i}"${off && (off === i || off.has?.(i) || off.includes?.(i)) ? ' disabled' : ''}>${short(i)}${notes && notes[i] ? ' 🐾' : ''}</button>`).join('')}</div>`;
    let T = null;
    function trial(i, al, condemn) {
      const me = i === ME,
        o = me ? hero : folk[i].o;
      o.position.set(RING[0], 0, RING[1]);
      o.rotation.set(0, 0, 0);
      o.visible = true;
      const lines = [
        'Tôi bị oan! Đêm qua tôi ngủ ở nhà.',
        'Xin mọi người nghĩ lại, sói thật đang cười đấy.',
        'Treo tôi thì làng mất thêm một người tốt.',
        'Hãy nhìn kẻ vội vàng bỏ phiếu cho tôi!',
      ];
      open(
        `<div class="trial"><h3>⚖️ ${short(i)} biện hộ · <b id="tsec">60</b>s</h3>${me ? '<input id="tsay" maxlength="90" placeholder="Nói lời biện hộ của bạn…">' : `<p>“${lines[(Math.random() * lines.length) | 0]}”</p>`}<footer>${me ? '<button data-t="end">Nói xong</button>' : M.dead.has(ME) ? '<button data-t="end">Nghe phán quyết</button>' : '<button data-t="1">👍 Cứu</button><button data-t="0">👎 Không cứu</button>'}</footer></div>`,
      );
      T = { o };
      let left = 60;
      const done = (v, res) => {
        if (!T) return;
        clearInterval(T.id);
        if (window.msSeats && !res) return netJudge(i, v, al, done);
        let yes = v === 1 ? 1 : 0,
          no = v === 0 ? 1 : 0;
        if (res) {
          yes = res.y;
          no = res.no;
        } else
          al.filter((j) => j !== i).forEach((j) => {
            const p =
              M.wolves.has(j) && (M.wolves.has(i) || (me && M.role === 'soi'))
                ? 1
                : M.wolves.has(j)
                  ? 0.15
                  : Math.max(0.15, 0.65 - (M.sus[i] || 0) * 0.12);
            Math.random() < p ? yes++ : no++;
          });
        const save = yes >= no;
        pnl.querySelector('.trial').innerHTML =
          `<h3>👍 ${yes} · 👎 ${no}</h3><p>${save ? short(i) + ' được thả!' : short(i) + ' bị kết tội!'}</p>`;
        setTimeout(() => {
          T = null;
          if (!save) return condemn();
          check();
          if (!M.over) open(`<button data-c="go">Trời sáng</button>`, true);
        }, 2200);
      };
      T.id = setInterval(() => {
        const e = document.getElementById('tsec');
        if (!e) {
          clearInterval(T?.id);
          T = null;
          return;
        }
        e.textContent = --left;
        if (left <= 0) done();
      }, 1000);
      pnl.querySelectorAll('[data-t]').forEach(
        (b) =>
          (b.onclick = (ev) => {
            ev.stopPropagation();
            done(b.dataset.t === 'end' ? undefined : +b.dataset.t);
          }),
      );
    }
    {
      const q = document.createElement('style'),
        B = 'body #cgbox:has(.stg),body #cgbox:has(.trial),body #cgbox:has([data-c="go"])';
      q.textContent =
        B.split(',').join(',') +
        '{left:0!important;top:0!important;width:100vw!important;height:100%;max-width:none!important;max-height:none!important;transform:none!important;background:none!important;border:0!important;box-shadow:none!important;pointer-events:none;overflow:hidden!important}' +
        '#cgbox:has(.stg) h3,#cgbox .trial h3{display:table;margin:4px auto;padding:5px 18px;background:#3a2b52ee;border:2px solid #f0cf8a;border-radius:12px}#cgbox:has(.stg) .news p{background:#3a2b52cc}' +
        'body #cgbox .stg button{position:fixed;left:0;top:0;transform:translate(-50%,-100%);pointer-events:auto;margin:0;padding:5px 9px;font:700 12px system-ui;white-space:nowrap;background:#1b1633dd;color:#fff;border:2px solid #c9a06b;border-radius:8px}body #cgbox .stg button.on{background:#ffcf4a;color:#3d2a2a}' +
        '#cgbox nav button,#cgbox footer button,#cgbox .trial input{pointer-events:auto}body #cgbox:has(.stg) footer,body #cgbox .trial footer{position:fixed;left:0;right:0;bottom:8px;display:flex;justify-content:center;gap:12px}' +
        '#cgbox .trial p{display:table;margin:4px auto;padding:6px 14px;background:#fff9ee;color:#3d2a3f;border-radius:14px}#cgbox .trial input{display:block;width:70%;margin:4px auto;padding:7px;border-radius:12px}#cgbox .trial footer button{font-size:16px;padding:10px 20px}';
      q.textContent +=
        'body #cgbox .stg .vtag em{font-style:normal;margin-left:2px}body.voting #msh,body.voting #emo,body.voting #emobar,body.voting:not(.ghost) #joy,body.voting:not(.ghost) #run{display:none!important}body #cgbox .stg button.vtag{width:auto;height:auto;min-width:0;min-height:0;line-height:1.3;box-shadow:0 2px 0 #140c2e}';
      q.textContent +=
        'body.ghost #cgbox .stg button{pointer-events:none!important}body.ghost #cgbox:has(.stg) footer .ok,body.ghost #cgbox:has(.stg) footer [data-v]{display:none!important}';
      document.head.appendChild(q);
    }
    {
      const v = new V.Vector3();
      let hid = false,
        goT = 0;
      const gone = new Set();
      (function loop() {
        requestAnimationFrame(loop);
        liveVote();
        const st = pnl.style.display !== 'none' && pnl.querySelector('.stg');
        if (st) {
          const c = new V.Vector3(RING[0], 1, RING[1]);
          if (window.msIsSoul) window.msShot = null; /* linh hồn tự bay, camera đi theo */
          else {
            /* camera đứng sau lưng người chơi của CHÍNH máy này, nhìn vào giữa vòng */
            let dx = hero.position.x - RING[0],
              dz = hero.position.z - RING[1];
            const r = Math.hypot(dx, dz);
            if (r < 5 || r > 9) (dx = 0), (dz = 1);
            else (dx /= r), (dz /= r);
            const D = Math.max(19, 8.5 / (0.445 * cam.aspect));
            c.set(RING[0] + dx, 1, RING[1] + dz);
            window.msShot = {
              p: new V.Vector3(c.x + dx * D * 0.76, 1 + D * 0.65, c.z + dz * D * 0.76),
              t: c,
            };
          }
          st.querySelectorAll('button').forEach((b) => {
            const k = +b.dataset.pick,
              o = k === ME ? hero : folk[k].o;
            v.set(o.position.x, o.position.y + 3.6, o.position.z).project(cam);
            const w = b.offsetWidth / 2;
            b.style.left =
              Math.min(innerWidth - 6 - w, Math.max(6 + w, ((v.x + 1) / 2) * innerWidth)) + 'px';
            b.style.top = Math.max(76, ((1 - v.y) / 2) * innerHeight) + 'px';
          });
          /* tên nào chồng lên nhau thì đẩy xuống cho đọc và bấm được hết */
          const done = [];
          [...st.querySelectorAll('button')]
            .sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top))
            .forEach((b) => {
              const x = parseFloat(b.style.left),
                w = b.offsetWidth,
                h = b.offsetHeight + 3;
              let y = parseFloat(b.style.top);
              done.forEach((d) => {
                if (Math.abs(d.x - x) < (d.w + w) / 2 && Math.abs(d.y - y) < h) y = d.y + h;
              });
              b.style.top = y + 'px';
              done.push({ x, y, w });
            });
        } else if (T && !window.msIsSoul && pnl.querySelector('.trial')) {
          const q = T.o.position;
          window.msShot = { p: new V.Vector3(q.x, q.y + 4.5, q.z + 10), t: new V.Vector3(q.x, q.y + 3, q.z) };
        } else window.msShot = null;
        const tr = pnl.style.display !== 'none' && pnl.querySelector('.stg,.trial');
        document.body.classList.toggle('voting', !!tr);
        if (st) {
          const k = st.parentNode.querySelector('.ok');
          if (k && k.disabled && k.textContent !== 'Chạm vào tên để chọn')
            k.textContent = 'Chạm vào tên để chọn';
        }
        const solo = pnl.style.display !== 'none' && T && pnl.querySelector('.trial') ? T.o : null;
        if (solo)
          [hero, ...folk.map((f) => f.o)].forEach((o) => {
            if (o !== solo && o.visible && !(o === hero && window.msIsSoul)) {
              o.visible = false;
              gone.add(o);
            }
          });
        else if (gone.size) {
          gone.forEach((o) => (o.visible = true));
          gone.clear();
        }
        if (st) {
          hid = true;
          folk.forEach((f) => f.ui && (f.ui.tag.material.visible = false));
        } else if (hid) {
          hid = false;
          folk.forEach((f) => f.ui && (f.ui.tag.material.visible = true));
        }
        const go = pnl.style.display !== 'none' && pnl.querySelector('[data-c="go"]');
        if (go && !go.dataset.auto) {
          go.dataset.auto = 1;
          go.style.display = 'none';
          setTimeout(() => go.isConnected && go.click(), 2500);
        }
      })();
    }
    function cards(title, list, off, fn) {
      if (title.includes('Bầu') && !window.msSeats) {
        gather(living(), !M.dead.has(ME));
        const f0 = fn;
        fn = Object.assign(
          (k) => {
            const al = living(),
              picks = {},
              tally = {},
              all = M.dead.has(ME) ? al : [ME, ...al];
            if (!M.dead.has(ME)) picks[ME] = k;
            al.forEach((j) => {
              const c = all.filter((x) => x !== j);
              picks[j] = Math.random() < 0.35 && j !== k ? k : c[(Math.random() * c.length) | 0];
            });
            Object.values(picks).forEach((x) => (tally[x] = (tally[x] || 0) + 1));
            const w = +Object.keys(tally).sort((x, y) => tally[y] - tally[x] || (+y === k) - (+x === k))[0];
            ballot(picks, tally, () =>
              announce(`👑 Dân làng đã chọn <b>${short(w)}</b> làm Trưởng Làng`, () => {
                disperse();
                f0(w);
              }),
            );
          },
          { must: f0.must },
        );
      }
      pickFn = fn;
      if (!title.includes('Bầu')) {
        busy = true;
        window.msPause = true;
        jx = jy = 0;
        window.msFan(
          title,
          list.map((i) => ({
            id: i,
            name: short(i),
            off: off && (off === i || off.has?.(i) || off.includes?.(i)),
          })),
          fn.must ? null : 'Đóng',
          (i) => {
            shut();
            if (i !== null) {
              pickFn = null;
              fn(i);
            }
          },
        );
        return;
      }
      const no = (i) => off && (off === i || off.has?.(i) || off.includes?.(i)),
        deck = `<div class="deck" style="--c:${Math.min(5, list.length)}">${list.map((i) => `<button class="tbc" data-pick="${i}"${no(i) ? ' disabled style="opacity:.35"' : ''}><em>🃏</em>${short(i)}</button>`).join('')}</div>`;
      open(
        `<h3>${title}</h3>${title.includes('Bầu') ? voteTags(list, off) : deck}<footer>${fn.must ? '' : '<button data-k="x">Đóng</button>'}<button class="ok" data-k="" disabled>Chọn một thẻ</button></footer>`,
      );
    }
    const crown = new V.Mesh(
      merge([
        cyl(0xf0c46a, 0.55, 0.5, 0.35, 0, 3.85, 0, 8),
        cone(0xffe27a, 0.16, 0.4, 0, 4.2, 0.45, 4),
        cone(0xffe27a, 0.16, 0.4, 0.43, 4.2, -0.2, 4),
        cone(0xffe27a, 0.16, 0.4, -0.43, 4.2, -0.2, 4),
        ball(0xd8324a, 0.14, 0, 3.85, 0.55),
      ]),
      toon,
    );
    window.msCrown = crown;
    function elect(then) {
      M.elected = true;
      const f = (i) => {
        M.chief = i;
        (i === ME ? hero : folk[i].o).add(crown);
        shut();
        if (i === ME) viewChief(then);
        else then && then();
      };
      if (M.dead.has(ME) || window.msIsSoul) {
        const al = living(),
          picks = {},
          tally = {};
        gather(al, false);
        al.forEach((j) => {
          const c = al.filter((x) => x !== j);
          const x = c.length ? c[(Math.random() * c.length) | 0] : j;
          picks[j] = x;
          tally[x] = (tally[x] || 0) + 1;
        });
        const w = +Object.keys(tally).sort((a, b) => tally[b] - tally[a])[0];
        return ballot(picks, tally, () => {
          disperse();
          f(w);
        });
      }
      f.must = true;
      cards('👑 Bầu Trưởng Làng', [ME, ...living()], null, f);
    }
    function netElect(then) {
      M.elected = true;
      gather(living(), !M.dead.has(ME));
      const wait = () => {
        M.ce = then;
        window.msPause = true;
        const night = M.night,
          m = M;
        /* quá 75 giây chưa có kết quả thì tự chọn (giống nhau trên mọi máy) để còn họp và treo cổ */
        setTimeout(() => {
          if (M !== m || M.over || M.ce !== then || M.night !== night) return;
          const g = (i) => (i === ME ? window.msMap.at : window.msMap.g[i]),
            l = [...living(), ...(M.dead.has(ME) ? [] : [ME])].sort((a, b) => g(a) - g(b));
          M.ce = null;
          M.chief = l[night % l.length];
          (M.chief === ME ? hero : folk[M.chief].o).add(crown);
          then && then();
        }, 75000);
        say('⏳ Đang chờ mọi người bầu Trưởng làng…', 6);
      };
      if (M.dead.has(ME) || window.msIsSoul) {
        window.msNet.vote = { n: 'c', p: -1 }; /* phiếu trắng để chủ phòng không phải chờ */
        return wait();
      }
      const f = (i) => {
        window.msNet.vote = { n: 'c', p: toG(i) };
        shut();
        wait();
      };
      f.must = true;
      cards('👑 Bầu Trưởng Làng', [ME, ...living()], null, f);
    }
    function die(i, why) {
      report(i, true);
      (M.by = M.by || new Set()).add(i);
      M.dead.add(i);
      form(folk[i], false);
      killBot(i);
      say(why, 4);
      window.msAlert();
    }
    function fall(then) {
      if (M.sub !== 'thosan' || M.hunted) return then();
      M.hunted = true;
      const f = (i) => {
        die(i, '🏹 Bạn kéo ' + name(i) + ' theo!');
        shut();
        then();
      };
      f.must = true;
      cards('🏹 Kéo một người theo bạn', living(), null, f);
    }
    const NIGHT = { tientri: '🔮 Soi', baove: '🛡️ Bảo vệ', xathu: '🔫 Bắn', thobay: '🪤 Đặt bẫy' };
    const skillBtn = document.createElement('button');
    skillBtn.id = 'skill';
    skillBtn.className = 'p';
    skillBtn.hidden = true;
    $('dock').append(skillBtn);
    const uses = () => (M.sub === 'thobay' ? 2 - M.acts : M.sub === 'xathu' && M.dud ? 0 : 1 - M.acts);
    const passBtn = document.createElement('button');
    passBtn.className = 'p';
    passBtn.hidden = true;
    passBtn.style.cssText = 'background:#3a3548;color:#fff';
    $('dock').append(passBtn);
    document.head.insertAdjacentHTML('beforeend', '<style>#dock [hidden]{display:none!important}</style>');
    const myTurn = () => (M.wolf === ME ? ate < 1 : !!NIGHT[M.sub] && uses() > 0);
    passBtn.onclick = () => {
      if (!M || !isNight) return;
      M.passed = true;
      if (M.wolf === ME) ate = 1;
      say(M.wolf === ME ? 'Đêm nay sói không cắn.' : '💤 Bạn đã xong lượt.', 3);
    };
    /* không bắt buộc dùng kỹ năng: bỏ lượt, hoặc hết giờ thì tự bỏ. Ai cũng xong thì còn 8 giây là sáng */
