    /* ===== xấp bài chọn vai + thẻ Dân Làng ===== */
    const CARD_ART = { back: '@@A:a046.webp@@', front: '@@A:a047.webp@@', guide: '@@A:a048.webp@@', ava: '@@A:a049.webp@@' };
    const ov = document.createElement('div');
    ov.id = 'deal';
    ov.hidden = true;
    document.body.append(ov);
    const ava = document.createElement('button');
    ava.id = 'ava';
    ava.hidden = true;
    ava.innerHTML = `<img src="${CARD_ART.ava}" alt="Dân Làng">`;
    document.body.append(ava);
    let dealT = [],
      dealWas = null;
    const later = (f, ms) => dealT.push(setTimeout(f, ms));
    const chime = (list) => {
      if (AC && !muted) list.forEach((f, i) => tone(f, 0.6, 0.1, 'sine', i * 0.09));
    };
    function dealClose() {
      dealT.forEach(clearTimeout);
      dealT = [];
      ov.hidden = true;
      ov.innerHTML = '';
      if (dealWas) {
        busy = dealWas[0];
        window.msPause = dealWas[1];
        dealWas = null;
      }
    }
    function dealOpen() {
      if (!dealWas) dealWas = [busy, window.msPause];
      busy = true;
      window.msPause = true;
      jx = jy = 0;
      ov.hidden = false;
    }
    /* lật qua lại giữa mặt nhân vật và mặt hướng dẫn */
    /* thẻ cho từng vai: Dân Làng giữ bộ cũ; Sói, Tiên Tri, Bảo Vệ, Thợ Săn dùng tranh có sẵn; Xạ Thủ, Thợ Bẫy là thẻ tạm */
    const HOW = {
      soi: ['Đêm: lại gần dân làng rồi Cắn.', 'Ngày: giả làm dân,', 'đừng để bị nghi.'],
      tientri: ['Đêm: bấm 🔮 Soi,', 'chọn một người để biết', 'có phải Sói không.'],
      baove: ['Đêm: bấm 🛡️ Bảo vệ,', 'chọn một người để che.', 'Đã che thì không chọn lại.'],
      thosan: ['Khi bị treo hoặc bị cắn,', 'chọn một người', 'kéo theo mình.'],
      xathu: ['Đêm: bấm 🔫 Bắn,', 'mỗi đêm 1 người.', 'Cả ván có 2 viên đạn.'],
      thobay: ['Đêm: bấm 🪤 Đặt bẫy', 'ngay chỗ đang đứng.', 'Mỗi đêm 2 bẫy.'],
    };
    const svgCard = (role, lines, note) =>
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="404" height="600" viewBox="0 0 404 600" font-family="system-ui,sans-serif" text-anchor="middle"><rect x="6" y="6" width="392" height="588" rx="28" fill="#2b1d4a" stroke="#ffd36b" stroke-width="10"/><rect x="26" y="26" width="352" height="548" rx="18" fill="none" stroke="#c9a96b" stroke-width="3" stroke-dasharray="10 8"/><text x="202" y="${lines ? 150 : 310}" font-size="${lines ? 90 : 170}">${ROLES[role].icon}</text><text x="202" y="${lines ? 235 : 440}" font-size="44" font-weight="800" fill="#ffd36b">${ROLES[role].name}</text>${(lines || []).map((t, n) => `<text x="202" y="${320 + n * 48}" font-size="27" fill="#fff6e8">${t}</text>`).join('')}<text x="202" y="548" font-size="22" fill="#c9b8e8">${note}</text></svg>`,
      );
    const NEW_CARDS = {
      xathu: { front: '@@A:a050.webp@@', guide: '@@A:a051.webp@@', ava: '@@A:a052.webp@@' },
      soi: { front: '@@A:a053.webp@@', guide: '@@A:a054.webp@@', ava: '@@A:a055.webp@@' },
      tientri: { front: '@@A:a056.webp@@', guide: '@@A:a057.webp@@', ava: '@@A:a058.webp@@' },
      baove: { front: '@@A:a059.webp@@', guide: '@@A:a060.webp@@', ava: '@@A:a061.webp@@' },
      thosan: { front: '@@A:a062.webp@@', guide: '@@A:a063.webp@@', ava: '@@A:a064.webp@@' },
      phuthuy: { front: '@@A:a065.webp@@', guide: '@@A:a066.webp@@', ava: '@@A:a067.webp@@' },
      thobay: { front: '@@A:a068.webp@@', guide: '@@A:a069.webp@@', ava: '@@A:a070.webp@@' },
      truongla: { front: '@@A:a071.webp@@', guide: '@@A:a072.webp@@', ava: '@@A:a073.webp@@' },
    };
    for (const k in NEW_CARDS) ART[k] = NEW_CARDS[k].front;
    ART.dan = CARD_ART.front;
    window.msART = ART;
    ART.back = CARD_ART.back = '@@A:a074.webp@@';
    function cardSrc(guide) {
      if (M && NEW_CARDS[M.sub]) return NEW_CARDS[M.sub][guide ? 'guide' : 'front'];
      const r = M ? M.sub : 'dan';
      if (r === 'dan') return CARD_ART[guide ? 'guide' : 'front'];
      if (guide) return svgCard(r, HOW[r], 'Ấn để lật lại');
      return ['soi', 'tientri', 'baove', 'thosan'].includes(r) ? ART[r] : svgCard(r, null, 'THẺ TẠM');
    }
    window.msViewRole = (k) => viewRole(k, '');
    function viewChief(then) {
      viewRole('truongla', 'Bạn là Trưởng Làng!', then);
    }
    function viewRole(k, title, then) {
      if (!NEW_CARDS[k]) return then && then();
      dealOpen();
      let guide = false;
      ov.innerHTML = `<h3>${title}</h3><button class="flip glow"><img src="${NEW_CARDS[k].front}" alt="Thẻ vai"></button><p>👆 Ấn vào thẻ để xem cách chơi</p><button class="go2">Đóng</button>`;
      ov.querySelector('.flip').onclick = () => {
        guide = !guide;
        ov.querySelector('.flip img').src = NEW_CARDS[k][guide ? 'guide' : 'front'];
      };
      ov.querySelector('.go2').onclick = () => {
        dealClose();
        then && then();
      };
    }
    function flipper(card, side) {
      let guide = side,
        turning = false;
      card.onclick = () => {
        if (turning) return;
        turning = true;
        card.classList.add('edge');
        if (AC && !muted) grain('highpass', 2000, 1, 0.22, 0.12);
        later(() => {
          guide = !guide;
          card.querySelector('img').src = cardSrc(guide);
          card.classList.remove('edge');
          turning = false;
        }, 180);
      };
    }
    function viewCard() {
      dealOpen();
      ov.innerHTML = `<button class="flip shown"><img src="${cardSrc(false)}" alt="Thẻ ${ROLES[M.sub].name}"></button><p>👆 Ấn vào thẻ để xem cách chơi</p><button class="go2">Đóng</button>`;
      flipper(ov.querySelector('.flip'), false);
      ov.querySelector('.go2').onclick = dealClose;
    }
    function dealCards(done) {
      dealOpen();
      if (dealWas) dealWas = [false, false];
      const n = 7;
      ov.innerHTML = `<h3>Đang chia bài…</h3><div class="pile">${Array.from({ length: n }, (_, i) => `<button class="back" data-i="${i}" style="--k:${i - (n - 1) / 2};--d:${i * 0.07}s" disabled><img src="${CARD_ART.back}" alt="Lá bài úp"></button>`).join('')}</div><p></p>`;
      const pile = ov.querySelector('.pile'),
        cards = [...pile.children];
      /* chờ màn loading xong mới xáo bài */
      const begin = () => {
        if (document.getElementById('load')) return later(begin, 150);
        pile.classList.add('shuffle');
        for (let i = 0; i < 8; i++)
          later(() => {
            if (AC && !muted) grain('bandpass', 1800, 1, 0.25, 0.08);
          }, i * 110);
        later(() => {
          pile.classList.remove('shuffle');
          pile.classList.add('fan');
          cards.forEach((c) => (c.disabled = false));
          later(() => cards[(Math.random() * n) | 0].click(), 700);
        }, 950);
      };
      begin();
      cards.forEach(
        (c) =>
          (c.onclick = () => {
            cards.forEach((q) => {
              q.disabled = true;
              q.classList.add(q === c ? 'pick' : 'gone');
            });
            ov.querySelector('h3').textContent = '';
            chime([523, 659, 784]);
            later(() => c.classList.add('edge'), 1100);
            later(() => {
              ov.innerHTML = `<button class="flip edge glow"><img src="${cardSrc(false)}" alt="Thẻ ${ROLES[M.sub].name}"></button><p>👆 Ấn vào thẻ để xem vai của bạn</p><button class="go2">Vào làng</button>`;
              const f = ov.querySelector('.flip');
              void f.offsetWidth;
              f.classList.remove('edge');
              chime([784, 988, 1175, 1568]);
              flipper(f, false);
              const go = ov.querySelector('.go2'),
                enter = () => {
                  dealClose();
                  done && done();
                };
              go.onclick = enter;
              const count = (s) => {
                if (!s) return enter();
                go.textContent = 'Vào làng (' + s + ')';
                later(() => count(s - 1), 1000);
              };
              count(12);
            }, 1290);
          }),
      );
    }
    ava.onclick = viewCard;
    setInterval(() => {
      const on = !!(M && !M.over && window.msMatch);
      if (ava.hidden === on) ava.hidden = !on;
      if (on && ava.dataset.role !== M.sub) {
        ava.dataset.role = M.sub;
        const im = ava.querySelector('img');
        im.src = M.sub === 'dan' ? CARD_ART.ava : NEW_CARDS[M.sub] ? NEW_CARDS[M.sub].ava : cardSrc(false);
        im.alt = ROLES[M.sub].name;
      }
    }, 200);
    document.head.insertAdjacentHTML(
      'beforeend',
      `<style>
#ava{position:fixed;left:8px;top:68px;width:54px;height:52px;padding:0;border:0;background:none;z-index:8}#ava img{width:100%;height:100%;display:block;object-fit:contain}#ava[hidden],#deal[hidden]{display:none!important}
body.picking #ava{visibility:hidden}
#deal{position:fixed;inset:0;z-index:60;background:radial-gradient(circle,#4b2a68f2,#1c0f30fa);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;overflow:hidden;font-family:system-ui;color:#fff6e8;perspective:900px}
#deal h3{margin:0;min-height:22px;font:800 18px system-ui;color:#ffd36b}#deal p{margin:0;min-height:16px;font:600 12px system-ui;opacity:.85}
#deal button{touch-action:manipulation}#deal img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none}
#deal .pile{position:relative;width:100%;height:min(62vh,300px)}
#deal .back{position:absolute;left:50%;top:50%;width:calc(min(46vh,220px,24vw)*.673);height:min(46vh,220px,24vw);padding:0;border:0;background:none;filter:drop-shadow(0 4px 5px #0008);transform:translate(calc(-50% + var(--k)*1px),calc(-50% - var(--k)*2px));transition:transform .45s cubic-bezier(.3,1.3,.5,1) var(--d),opacity .4s}
#deal .fan .back{transform:translate(calc(-50% + var(--k)*min(12vw,74px)),calc(-50% + var(--k)*var(--k)*5px)) rotate(calc(var(--k)*6deg))}
#deal .fan .back:active{filter:brightness(1.2)}
#deal .shuffle .back:nth-child(odd){animation:xao .32s ease-in-out 3}#deal .shuffle .back:nth-child(even){animation:xao .32s ease-in-out 3 reverse}
@keyframes xao{50%{translate:46px 0;rotate:9deg}}
#deal .fan .back.gone{opacity:0;transform:translate(calc(-50% + var(--k)*90px),90%) rotate(calc(var(--k)*20deg));transition-delay:0s}
#deal .fan .back.pick{transform:translate(-50%,-50%) scale(1.3);z-index:5;animation:sang .55s ease-in-out infinite alternate;transition-delay:0s}
#deal .fan .back.pick.edge{transform:translate(-50%,-50%) scale(1.3) rotateY(90deg);transition:transform .18s}
@keyframes sang{from{filter:drop-shadow(0 0 6px #ffe27a) brightness(1)}to{filter:drop-shadow(0 0 26px #fff1a8) brightness(1.45)}}
#deal .flip{height:min(74vh,400px,120vw);width:calc(min(74vh,400px,120vw)*.7);max-width:92vw;padding:0;border:0;background:none;transition:transform .18s;filter:drop-shadow(0 8px 12px #0009)}
#deal .flip.glow{filter:drop-shadow(0 0 18px #ffe27a)}#deal .flip.edge{transform:rotateY(90deg)}
#deal .go2{padding:7px 30px;border-radius:99px;border:2px solid #2e2142;background:#ffcf4a;color:#3d2a2a;font:800 14px system-ui;box-shadow:0 3px 0 #2e2142}
</style>`,
    );
    function start() {
      roleExit();
      hero.visible = true;
      if (hunting) setWolf(false, true);
      if (spirit) setSpirit(false);
      window.msLeave();
      clean();
      const deck = [];
      for (const k in cfg.roles) for (let i = 0; i < cfg.roles[k]; i++) deck.push(k);
      while (deck.length < cfg.n) deck.push('dan');
      const D = window.msDeal;
      window.msDeal = null;
      const cards = D ? [D.mine, ...D.others] : shuffle(deck),
        want = D
          ? 0
          : cfg.me === 'random'
            ? FEATURES.villagerCardOnly
              ? cards.indexOf('dan')
              : 0
            : cards.indexOf(cfg.me);
      const mine = cards.splice(Math.max(0, want), 1)[0];
      const bots = cfg.n - 1,
        wolves = new Set(cards.map((c, i) => (c === 'soi' ? i : -9)).filter((i) => i >= 0));
      M = {
        role: mine === 'soi' ? 'soi' : 'dan',
        sub: mine,
        cards,
        wolves,
        seen: new Set(),
        guard: null,
        dead: new Set(),
        night: 0,
        was: false,
        wolf: mine === 'soi' ? ME : [...wolves][0],
        sus: {},
        notes: {},
        traps: [],
        amulet: 0,
        bitten: false,
        clue: null,
        frame: null,
        wait: 0,
        over: false,
      };
      park(bots);
      M.told = new Set();
      if (D) {
        D.seats.forEach((id, k) => (folk[k].human = D.names[k]));
        window.msSeats = D.seats;
        const COL = SHIRT.concat([
          0x2fa3a3, 0xd97b29, 0x7a9a2f, 0xb0457f, 0x3d6fd1, 0x8c5a3c, 0x6d6d86, 0xc9a227, 0x934bd0,
        ]);
        for (let k = 0; k < bots; k++) {
          const n = folk[k],
            c = COL[window.msMap.g[k] % COL.length],
            o = window.msVillager(c);
          o.position.copy(n.o.position);
          o.visible = n.o.visible;
          S.remove(n.o);
          S.add(o);
          n.o = o;
          n.c = c;
        }
        for (let k = 0; k < bots; k++)
          folk[k].gname = [
            'An',
            'Bình',
            'Chi',
            'Dũng',
            'Giang',
            'Hà',
            'Hải',
            'Hoa',
            'Lan',
            'Mai',
            'Nam',
            'Nga',
            'Phúc',
            'Sơn',
            'Tâm',
            'Thảo',
          ][window.msMap.g[k]];
      }
      folk.forEach((n, i) => (n.out = i >= bots));
      for (let i = bots; i < folk.length; i++) {
        M.dead.add(i);
        M.told.add(i);
      }
      Object.assign(M, {
        guarded: new Set(),
        acts: 0,
        shots: 2,
        hunted: false,
        chief: null,
        elected: false,
        bots,
      });
      if (M.wolf !== ME) folk[M.wolf].wolfAI = true;
      for (const k in bag) bag[k] = 0;
      won = 0;
      window.msMatch = true;
      labShow(false);
      wolfBtn.style.display = '';
      dayT = 60;
      ate = 0;
      nightNo = 0;
      {
        const a = workAt();
        hero.position.set(a.x, hill(a.x, a.z), a.z);
      }
      look.copy(hero.position);
      shut();
      hud.style.display = '';
      shown = '';
      ['soul', 'evbtn'].forEach((id) => ($(id).style.display = 'none'));
      setEvent(0);
      const mates = [...wolves].map(name).join(', ');
      const intro2 = () =>
        say(
          'Vai của bạn: ' +
            ROLES[mine].icon +
            ' ' +
            ROLES[mine].name +
            (mine === 'soi' && mates ? ' · Đồng bọn: ' + mates : ' · Có ' + cfg.roles.soi + ' Sói'),
          7,
        );
      dealCards(intro2);
    }
    function quit() {
      dealClose();
      ava.hidden = true;
      crown.parent && crown.parent.remove(crown);
      skillBtn.hidden = true;
      passBtn.hidden = true;
      clean();
      park(6);
      M = null;
      window.msMatch = false;
      wolfBtn.style.display = '';
      shut();
      hud.style.display = 'none';
      labShow(true);
    }
