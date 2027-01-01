    /* ===== thẻ bài, trưởng làng, kỹ năng ban đêm ===== */
    css.textContent +=
      '.tbc{display:inline-flex!important;flex-direction:column;align-items:center;justify-content:center;width:78px;height:108px;vertical-align:top;border:3px double #ffd97a!important;background:linear-gradient(160deg,#4a3570,#1b1633)!important;font-size:10px!important}.tbc em{font-size:34px;font-style:normal}.tbc:disabled{filter:grayscale(1) brightness(.45)}#skill{background:#2d4a7a;color:#fff}#skill[hidden]{display:none}';
    let pickFn = null;
    const short = (i) => folk[i]?.human || folk[i]?.gname || (i === ME ? 'Bạn' : folk[i].job.name),
      face = (i) => (i === ME ? '🧍' : folk[i].job.icon);
    /* lưới thẻ: chạm để chọn, bấm nút dưới để chốt nên không lỡ tay */
    const deck = (list, off, badge) =>
      `<div class="deck" style="--c:${list.length <= 4 ? list.length : list.length <= 10 ? 5 : list.length <= 12 ? 6 : 7}">${list.map((i) => `<button class="tbc" data-pick="${i}"${off && off.has(i) ? ' disabled' : ''}><em>${face(i)}</em><span>${short(i)}</span>${badge && badge[i] ? `<u>🐾${badge[i]}</u>` : ''}</button>`).join('')}</div>`;
    /* ===== thông báo, chỉ tay, đếm phiếu ===== */
    const reveal = () => false;
    function announce(html, then) {
      open(`<div class="ann"><h3>${html}</h3></div>`);
      setTimeout(() => {
        shut();
        then();
      }, 3200);
    }
    function morning(then) {
      M.told = M.told || new Set();
      const d = [...M.dead].filter((i) => !M.told.has(i));
      d.forEach((i) => M.told.add(i));
      const role = (i) => {
        if (!reveal()) return '';
        const k = i === ME ? (M.role === 'soi' ? 'soi' : M.sub) : M.wolves.has(i) ? 'soi' : M.cards[i],
          r = ROLES[k] || ROLES.dan;
        return ` (${r.icon} ${r.name})`;
      };
      announce(
        d.length
          ? [
              ['🐺 Bị Sói cắn: ', d.filter((i) => !M.by?.has(i))],
              ['☠️ Chết do kỹ năng: ', d.filter((i) => M.by?.has(i))],
            ]
              .filter(([, l]) => l.length)
              .map(([t, l]) => t + l.map((i) => `<b>${short(i)}</b>${role(i)}`).join(', '))
              .join('<br>')
          : '🌙 Đêm nay không có ai chết',
        then,
      );
    }
    let B = null;
    /* online: phiếu dân làng máy tính theo mã chung nên mọi máy thấy giống nhau */
    function botPick(j) {
      const g = (i) => (i === ME ? window.msMap.at : window.msMap.g[i]),
        wolf = (i) => M.wolves.has(i) || (i === ME && M.role === 'soi'),
        c = [...living(), ...(M.dead.has(ME) ? [] : [ME])]
          .filter((i) => i !== j && !(M.wolves.has(j) && wolf(i)))
          .sort((a, b) => g(a) - g(b));
      let h = 2166136261;
      for (const ch of `${window.msSeed}|${M.night}|${g(j)}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
      h = (h ^ (h >>> 15)) >>> 0;
      /* khoảng 2/3 dân làng máy dồn phiếu vào một người bị nghi chung trong đêm đó */
      let s = M.night * 7919;
      for (const ch of String(window.msSeed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
      const all = [...c, j].sort((a, b) => g(a) - g(b)),
        hot = all[s % all.length];
      return { t: h % 3 && c.includes(hot) ? hot : c.length ? c[(h >>> 3) % c.length] : null, wait: 4000 + (h % 16000) };
    }
    function ballot(picks, tally, next) {
      const ids = [...new Set([...Object.keys(tally), ...Object.keys(picks)].map(Number))];
      open(
        `<h3>🗳️ Kết quả bỏ phiếu</h3><div class="stg">${ids.map((i) => `<button class="vtag${tally[i] ? ' on' : ''}" data-pick="${i}">${short(i)}${tally[i] ? ' · ' + tally[i] + ' phiếu' : ''}</button>`).join('')}</div>`,
      );
      B = { picks };
      setTimeout(() => {
        B = null;
        shut();
        next();
      }, 4000);
    }
    function liveVote() {
      if (!M || M.over) return;
      const open_ = pnl.style.display !== 'none' && pnl.querySelector('.stg');
      if (M.chief != null && !M.dead.has(M.chief)) {
        const h = M.chief === ME ? hero : folk[M.chief].o;
        if (crown.parent !== h) h.add(crown);
        crown.position.y = 0.6;
      }
      if (!open_) return;
      const meet = M.tab === 'v' && pnl.querySelector('[data-v="skip"]');
      if (meet && !M.live) {
        const al = living(),
          plan = {},
          now = Date.now();
        al.forEach((j) => {
          if (window.msSeats) {
            if (!folk[j].human) {
              const p = botPick(j);
              plan[j] = { t: p.t, at: now + p.wait };
            }
            return;
          }
          const c = [...al, ...(M.dead.has(ME) ? [] : [ME])].filter(
            (i) => i !== j && !(M.wolves.has(j) && (M.wolves.has(i) || (i === ME && M.role === 'soi'))),
          );
          const b = c.map((i) => [i, (M.sus[i] || 0) + Math.random() * 1.2]).sort((x, y) => y[1] - x[1])[0];
          const dan = !M.wolves.has(j) && (!M.cards[j] || M.cards[j] === 'dan');
          plan[j] = {
            t: b && (dan || b[1] >= 0.9 || Math.random() < 0.3) ? b[0] : null,
            at: now + 4000 + Math.random() * 35000,
          };
        });
        M.live = { plan, shown: {}, end: now + 90000 };
      }
      const plain = M.role !== 'soi' && (!M.sub || M.sub === 'dan') && !M.dead.has(ME),
        sk = pnl.querySelector('[data-v="skip"]');
      if (sk && sk.hidden !== plain) {
        sk.hidden = plain;
        sk.style.display = plain ? 'none' : '';
      }
      const L = M.live,
        now = Date.now(),
        n = {};
      if (L) {
        for (const j in L.plan) {
          const q = L.plan[j];
          if (q.t != null && now >= q.at && !M.dead.has(+j)) L.shown[j] = q.t;
        }
        for (const [j, t] of Object.entries(L.shown)) n[t] = (n[t] || 0) + (+j === M.chief ? 1.5 : 1);
        const h = pnl.querySelector('h3'),
          left = Math.max(0, Math.ceil((L.end - now) / 1000));
        let c = h.querySelector('.cd');
        if (!c) {
          c = document.createElement('b');
          c.className = 'cd';
          h.append(c);
        }
        if (c.dataset.s != left) {
          c.dataset.s = left;
          c.textContent = ' · ' + left + 's';
        }
        if (!left) {
          L.end = now + 1e9;
          if (!meet) {
            M.tab = 'v';
            panel();
          }
          if (plain && pnl.querySelector('.ok:disabled')) {
            const a = pnl.querySelectorAll('.stg .vtag:not(:disabled)');
            a[(Math.random() * a.length) | 0]?.click();
          }
          (pnl.querySelector('.ok:not(:disabled)') || pnl.querySelector('[data-v="skip"]'))?.click();
          return;
        }
      }
      pnl.querySelectorAll('.stg .vtag').forEach((b) => {
        const k = +b.dataset.pick,
          add = (cls, txt) => {
            let e = b.querySelector('.' + cls);
            if (!txt) {
              e?.remove();
              return;
            }
            if (!e) {
              e = document.createElement('em');
              e.className = cls;
              b.append(e);
            }
            if (e.dataset.v !== txt) {
              e.dataset.v = txt;
              e.textContent = txt;
            }
          };
        add('cr', k === M.chief ? ' 👑' : '');
        add('cnt', n[k] ? ' 👍 ' + n[k] : '');
      });
    }
    window.msPoint = () => {
      let P = B && B.picks;
      if (!P) {
        if (pnl.style.display === 'none' || !pnl.querySelector('.stg')) return;
        P = { ...M.live?.shown };
        const c = pnl.querySelector('.stg .vtag.on');
        if (c && !M.dead.has(ME)) P[ME] = +c.dataset.pick;
      }
      for (const [j, t] of Object.entries(P)) {
        const o = +j === ME ? hero : folk[j].o,
          q = t === ME ? hero : folk[t].o;
        if (!o.arms || o === q) continue;
        o.rotation.y = Math.atan2(q.position.x - o.position.x, q.position.z - o.position.z);
        o.arms[1].rotation.set(-1.6, 0, 0);
      }
    };
    {
      const q = document.createElement('style'),
        S = 'body #cgbox:has(.stg) ';
      q.textContent =
        'body #cgbox:has(.ann){left:0!important;top:0!important;width:100vw!important;height:100%;max-width:none!important;transform:none!important;background:none!important;border:0!important;box-shadow:none!important;pointer-events:none}#cgbox .ann h3{display:table;max-width:80%;margin:22vh auto;padding:14px 24px;font-size:19px;background:#3a2b52f2;border:3px solid #f0cf8a;border-radius:16px}' +
        S +
        'h3{position:fixed;left:8px;top:40px;margin:0;width:124px;box-sizing:border-box;padding:5px 6px;font-size:13px;pointer-events:none}' +
        S +
        '.news{position:fixed;left:8px;top:80px;width:124px;flex-direction:column;flex-wrap:nowrap}' +
        S +
        '.news p{border-radius:8px;padding:3px 7px;font-size:11px;white-space:normal}' +
        S +
        'nav{position:fixed;left:8px;bottom:8px;flex-direction:column;margin:0}' +
        S +
        'footer{left:auto!important;right:8px!important;width:104px;flex-direction:column;gap:8px!important}' +
        S +
        'footer button{width:100%;margin:0;padding:8px 6px!important}';
      document.head.appendChild(q);
    }

