    /* ===== màn hình chính ===== */
    {
      const c = document.createElement('style');
      c.textContent = `
body .p,body .cg{background:#3a2b52ee;color:#fff6e8;border:2px solid #c9a06b;border-radius:14px;box-shadow:0 4px 0 #2e2142;font-family:system-ui}
body .p.b,body .cg button,body .tb{background:#4b3862;color:#fff6e8;border:2px solid #2e2142;border-radius:999px;box-shadow:inset 0 0 0 2px #8d76a8,0 3px 0 #2e2142;font-weight:800}
body .cg button{margin:3px;padding:7px 12px}body .cg button[data-c=play],body #act{background:#ffcf4a;color:#3d2a2a;box-shadow:inset 0 0 0 2px #ffe9a0,0 3px 0 #2e2142}
body #cgbox{padding:14px;border-width:3px;border-radius:20px}body #cgbox b{color:#ffd36b}
body #emobar button{background:#4b3862;box-shadow:inset 0 0 0 2px #8d76a8}
body .p:active,body .cg button:active{filter:brightness(1.15)}
#load{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#5b4393,#1c1648);color:#ffd36b;font:800 20px system-ui;text-align:center}
#load em{display:block;font-style:normal;font-size:64px}#load p{width:min(260px,70vw);height:16px;margin:16px auto;border:3px solid #2e2142;border-radius:99px;background:#3a2b52;overflow:hidden}
#load i{display:block;height:100%;background:#ffcf4a;animation:ld 1.9s ease-in-out forwards}#load small{color:#fff6e8;font-size:13px}@keyframes ld{from{width:4%}to{width:100%}}`;
      document.head.appendChild(c);
    }
    const mm = document.createElement('div');
    mm.id = 'mm';
    document.body.appendChild(mm);
    {
      const c = document.createElement('style');
      c.textContent = `body.inmm>:not(canvas):not(#mm):not(#intro):not(#cgbox):not(#load):not(script):not(style){visibility:hidden!important}
#mm{position:fixed;inset:0;z-index:30;font-family:system-ui;color:#fff6e8;--u:min(1vw,1.75vh);padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
#mm button{font:800 calc(var(--u)*2.3) system-ui;color:inherit;cursor:pointer;background:#4b3862ee;border:max(2px,calc(var(--u)*.3)) solid #2e2142;box-shadow:inset 0 0 0 2px #8d76a8,0 4px 0 #2e2142}
#mm button:active{transform:translateY(3px)}
#mm .col{position:absolute;left:calc(var(--u)*3);top:calc(var(--u)*2);width:calc(var(--u)*25);display:flex;flex-direction:column;gap:calc(var(--u)*1.3)}
#mm .logo{text-align:center;background:#6b4330;border:3px solid #3d2418;border-radius:18px;padding:calc(var(--u)*1);font:900 calc(var(--u)*3.9)/1.1 system-ui;color:#ffd36b;text-shadow:0 3px 0 #3d2418}
#mm .col button{text-align:left;padding:calc(var(--u)*1.2) calc(var(--u)*3);border-radius:999px}
#mm .col .go{background:#ffcf4a;color:#3d2a2a;box-shadow:inset 0 0 0 2px #ffe9a0,0 4px 0 #2e2142}
#mm .me{position:absolute;right:calc(var(--u)*2);top:calc(var(--u)*2);display:flex;align-items:center;gap:8px;border-radius:999px;padding:4px 14px 4px 6px;font-size:calc(var(--u)*1.9)!important}
#mm .me em{font-style:normal;font-size:calc(var(--u)*4)}#mm .me small{display:block;color:#ffcf4a;text-align:left}
#mm .row{position:absolute;right:calc(var(--u)*2);bottom:calc(var(--u)*2);display:flex;gap:calc(var(--u)*1)}
#mm .row button{width:calc(var(--u)*11);height:calc(var(--u)*10);border-radius:14px;font-size:calc(var(--u)*1.5);padding:0}
#mm .row em{display:block;font-style:normal;font-size:calc(var(--u)*4)}
#mm .box{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(86vw,420px);max-height:80vh;overflow:auto;background:#2b2045f7;border:2px solid #c9a96b;border-radius:16px;padding:16px;font:600 14px/1.6 system-ui;text-align:center}
@media (orientation:portrait){#mm{--u:min(2vw,1.1vh)}#mm .col{top:calc(var(--u)*9);left:50%;transform:translateX(-50%)}}
#mm .me{left:calc(var(--u)*2);right:auto;top:calc(var(--u)*1.5);width:calc(var(--u)*25);text-align:left}
#mm .me img{width:calc(var(--u)*5);height:calc(var(--u)*5);border-radius:50%;border:2px solid #ffd36b}
#mm .me>span{flex:1}#mm .me i{display:block;height:calc(var(--u)*.8);border-radius:9px;background:linear-gradient(90deg,#ffcf4a 70%,#2e2142 70%)}
#mm .col{top:calc(var(--u)*9.5);gap:calc(var(--u)*.9)}
#mm .col button{height:calc(var(--u)*4.8);padding:0 calc(var(--u)*2);text-align:center;position:relative;white-space:nowrap}
#mm .col em{position:absolute;left:calc(var(--u)*2.5);font-style:normal}
#mm .col .go{height:calc(var(--u)*6.4);font-size:calc(var(--u)*3)}
#mm .logo{font-size:calc(var(--u)*3.6);padding:calc(var(--u)*.6);position:relative}
#mm .logo span{position:absolute;left:calc(var(--u)*.6);top:calc(var(--u)*.4);font-size:calc(var(--u)*3)}
#mm .money,#mm .top,#mm .extra{position:absolute;display:flex;gap:calc(var(--u)*1)}
#mm .money{left:52%;top:calc(var(--u)*2);transform:translateX(-50%)}
#mm .money span{background:#2e2142ee;border:2px solid #c9a96b;border-radius:99px;padding:calc(var(--u)*.7) calc(var(--u)*2);font:800 calc(var(--u)*2) system-ui;white-space:nowrap}
#mm .top{right:calc(var(--u)*2);top:calc(var(--u)*1.5)}
#mm .top button{width:calc(var(--u)*5);height:calc(var(--u)*5);border-radius:12px;padding:0}
#mm .side{position:absolute;right:calc(var(--u)*2);top:calc(var(--u)*17);width:calc(var(--u)*19);display:flex;flex-direction:column;gap:calc(var(--u)*1.2)}
#mm .side button{display:flex;align-items:center;gap:calc(var(--u)*1);height:calc(var(--u)*6.6);border-radius:14px;padding:0 calc(var(--u)*1);font-size:calc(var(--u)*1.8);border-color:#ffd9a0}
#mm .side em{font-style:normal;font-size:calc(var(--u)*3.6)}#mm .side span{flex:1}
#mm .extra{left:52%;bottom:calc(var(--u)*2);transform:translateX(-50%);white-space:nowrap}
#mm .extra button{border-radius:99px;padding:calc(var(--u)*.8) calc(var(--u)*1.5);font-size:calc(var(--u)*1.6)}
#mm .box{z-index:5}
@media (orientation:portrait){#mm .me{width:calc(var(--u)*22)}#mm .money{left:auto;transform:none;right:calc(var(--u)*2);top:calc(var(--u)*8)}#mm .col{top:calc(var(--u)*14)}#mm .side{width:calc(var(--u)*11);right:calc(var(--u)*.5)}#mm .side button{flex-direction:column;justify-content:center;gap:0;height:calc(var(--u)*9);font-size:calc(var(--u)*1.4);padding:0}#mm .extra{left:calc(var(--u)*2);transform:none;flex-direction:column;bottom:calc(var(--u)*2)}}
`;
      document.head.appendChild(c);
    }
    let myName = 'Người Chơi';
    try {
      myName = localStorage.getItem('msName') || myName;
    } catch (e) {}
    const AV = [
        '@@A:a076.webp@@',
        '@@A:a077.webp@@',
        '@@A:a078.webp@@',
        '@@A:a079.webp@@',
        '@@A:a080.webp@@',
        '@@A:a081.webp@@',
        '@@A:a082.webp@@',
        '@@A:a083.webp@@',
        '@@A:a084.webp@@',
        '@@A:a085.webp@@',
        '@@A:a086.webp@@',
        '@@A:a087.webp@@',
        '@@A:a088.webp@@',
        '@@A:a089.webp@@',
        '@@A:a090.webp@@',
        '@@A:a091.webp@@',
        '@@A:a092.webp@@',
        '@@A:a093.webp@@',
        '@@A:a094.webp@@',
        '@@A:a095.webp@@',
        '@@A:a096.webp@@',
        '@@A:a097.webp@@',
        '@@A:a098.webp@@',
        '@@A:a099.webp@@',
        '@@A:a100.webp@@',
        '@@A:a101.webp@@',
        '@@A:a102.webp@@',
        '@@A:a103.webp@@',
        '@@A:a104.webp@@',
        '@@A:a105.webp@@',
        '@@A:a106.webp@@',
        '@@A:a107.webp@@',
        '@@A:a108.webp@@',
        '@@A:a109.webp@@',
        '@@A:a110.webp@@',
        '@@A:a111.webp@@',
        '@@A:a112.webp@@',
        '@@A:a113.webp@@',
        '@@A:a114.webp@@',
        '@@A:a115.webp@@',
        '@@A:a116.webp@@',
        '@@A:a117.webp@@',
        '@@A:a118.webp@@',
        '@@A:a119.webp@@',
        '@@A:a120.webp@@',
        '@@A:a121.webp@@',
        '@@A:a122.webp@@',
        '@@A:a123.webp@@',
        '@@A:a124.webp@@',
        '@@A:a125.webp@@',
        '@@A:a126.webp@@',
        '@@A:a127.webp@@',
        '@@A:a128.webp@@',
        '@@A:a129.webp@@',
        '@@A:a130.webp@@',
      ],
      AVFREE = 15;
    let myAv = 0;
    try {
      const v = +localStorage.getItem('msAv');
      if (v >= 0 && v < AVFREE) myAv = v;
    } catch (e) {}
    window.msAvatars = () => AV.slice(0, AVFREE);
    window.msSetProfile = (n, a) => {
      myName = String(n).slice(0, 14);
      if (a >= 0 && a < AVFREE) myAv = a;
      try {
        localStorage.setItem('msName', myName);
        localStorage.setItem('msAv', myAv);
      } catch (e) {}
      $('mmn').textContent = myName;
      $('mmav').src = AV[myAv];
    };
    const mmHide = () => {
      mm.style.display = 'none';
      document.body.classList.remove('inmm');
      window.msMenu = false;
      hero.visible = true;
      shut();
    };
    const fresh = () => {
      roleExit();
      if (hunting) setWolf(false, true);
      if (spirit) setSpirit(false);
      window.msLeave();
      quit();
      for (const k in bag) bag[k] = 0;
      won = 0;
      dayT = 0;
      ate = 0;
      nightNo = 0;
      hunter.visible = false;
      hero.position.set(PLAZA[0], 0, PLAZA[1] + 6);
      look.copy(hero.position);
    };
    let loading = false;
    const load = (fn) => {
      if (loading) return;
      loading = true;
      const d = document.createElement('div');
      d.id = 'load';
      d.innerHTML = '<div class="art"><span class="bar"><i></i><b>0%</b></span></div>';
      let pc = 0;
      const tm = setInterval(() => {
        if (d.dataset.real) return;
        pc = Math.min(10, pc + 1);
        d.querySelector('i').style.width = pc + '%';
        d.querySelector('b').textContent = pc + '%';
      }, 72);
      document.body.appendChild(d);
      setTimeout(() => {
        mmHide();
        fresh();
        const t0 = Date.now(),
          w = setInterval(() => {
            if (window.msWarm && Date.now() - t0 < 20000) return;
            clearInterval(w);
            clearInterval(tm);
            d.querySelector('i').style.width = '100%';
            d.querySelector('b').textContent = '100%';
            fn();
            setTimeout(() => {
              d.remove();
              loading = false;
            }, 600);
          }, 100);
      }, 900);
    };
    const mmBox = (h) => {
      mm.querySelector('.box')?.remove();
      const d = document.createElement('div');
      d.className = 'box';
      d.innerHTML = h + '<br><button data-m2="x">Đóng</button>';
      mm.appendChild(d);
    };
    const gfxBox = () =>
      mmBox(
        '<b>Đồ họa</b>' +
          [
            ['auto', 'Tự động'],
            ['0', 'Thấp'],
            ['1', 'Vừa'],
            ['2', 'Cao'],
          ]
            .map(
              (a) =>
                '<button data-m2="q" data-q="' +
                a[0] +
                '">' +
                (window.msGfx() === a[0] ? '✔ ' : '') +
                a[1] +
                '</button>',
            )
            .join(''),
      );
    addEventListener(
      'click',
      (e) => {
        const b = e.target.closest && e.target.closest('#mm [data-m2="gfx"],#mm [data-m2="q"]');
        if (!b) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        if (b.dataset.q) {
          window.msGfx(b.dataset.q);
          mm.querySelectorAll('[data-q]').forEach((x) =>
            x.classList.toggle('on', x.dataset.q === b.dataset.q),
          );
        }
      },
      true,
    );
    const intro = () => {
      window.msNet.quit();
      shut();
      busy = true;
      window.msPause = true;
      jx = jy = 0;
      mm.style.display = '';
      document.body.classList.add('inmm');
      window.msMenu = true;
      mm.innerHTML = `<button class="me" data-m2="name"><img id="mmav" alt="Avatar" src="${AV[myAv]}"><span><span id="mmn"></span><small>Lv. 1</small><i></i></span></button>
<div class="col"><div class="logo"><span>🐺</span>Ma Sói<br>Nhập Vai</div>${[
        ['play', '▶', 'Chơi Ngay', 'go'],
        ['free', '🚶', 'Dạo Chơi'],
        ['make', '👥', 'Tạo Phòng'],
        ['join', '🚪', 'Vào Phòng'],
        ['help', '📖', 'Hướng Dẫn'],
        ['set', '⚙️', 'Cài Đặt'],
      ]
        .map(([k, i, t, c]) => `<button class="${c || ''}" data-m2="${k}"><em>${i}</em>${t}</button>`)
        .join('')}</div>
<div class="money"><span>🪙 <b>${typeof bag !== 'undefined' ? bag.xu : 0}</b></span><span>💎 <b>0</b></span></div>
<div class="top">${['✉️', '👥', '🏆', '🎒'].map((i) => `<button data-m2="soon">${i}</button>`).join('')}</div>
<div class="side">${[
        ['🐺', 'Sự Kiện<br>Đặc Biệt'],
        ['📋', 'Nhiệm Vụ<br>Hàng Ngày'],
        ['🎁', 'Quà Đăng Nhập'],
      ]
        .map(([i, t]) => `<button data-m2="soon"><em>${i}</em><span>${t}</span></button>`)
        .join('')}</div>

<div class="row">${[
        ['🏆', 'Thành Tích'],
        ['🥇', 'Xếp Hạng'],
        ['🏪', 'Cửa Hàng'],
      ]
        .map(([i, t]) => `<button data-m2="soon"><em>${i}</em>${t}</button>`)
        .join('')}</div>`;
      $('mmn').textContent = myName;
    };
    mm.onclick = (e) => {
      const k = e.target.closest('button')?.dataset.m2;
      if (!k) return;
      if (k === 'x') return mm.querySelector('.box').remove();
      if (k === 'play') return load(start);
      if (k === 'make') {
        mm.style.display = 'none';
        return setup();
      }
      if (k === 'soon') return mmBox('🔒 Tính năng này sắp có.');
      if (k === 'help')
        return mmBox(
          '<b>Hướng dẫn</b><br>Ban ngày: họp làng và bỏ phiếu treo người bị nghi là Sói.<br>Ban đêm: Sói đi cắn, các vai khác dùng kỹ năng.<br>Dân thắng khi hết Sói.',
        );
      if (k === 'set')
        return mmBox(
          '<b>Cài đặt</b><br><button data-m2="snd">🔊 Bật / tắt tiếng</button><br>' + window.msDbgBtns(),
        );
      if (k === 'snd') return $('snd').click();
      if (k === 'free') return load(() => {});
      if (k === 'name') {
        mmBox(
          '<b>Đổi tên</b><br><input id="mmi" maxlength="14" style="font:16px system-ui;padding:6px"><br><button data-m2="save">Lưu</button>',
        );
        $('mmi').value = myName;
        return;
      }
      if (k === 'save') {
        myName = $('mmi').value.trim() || myName;
        try {
          localStorage.setItem('msName', myName);
        } catch (e) {}
        $('mmn').textContent = myName;
        window.msSync && window.msSync();
        mm.querySelector('.box').remove();
      }
    };
    /* ===== avatar người chơi ===== */
    {
      const st = document.createElement('style');
      st.textContent =
        '#mm#mm .box.pf{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:6px 8px;align-items:center;width:min(540px,94vw);max-width:94vw;box-sizing:border-box;padding:10px 12px;border-width:2px;border-radius:16px}#mm#mm .box.pf b{grid-area:1/1;width:auto;text-align:left;font-size:15px}#mm#mm .box.pf .avnote{grid-area:1/2/2/4;text-align:right;font-size:12px}#mm#mm .box.pf input{grid-area:2/1;width:100%;min-width:0;height:34px;padding:0 10px!important;font-size:14px!important;text-align:left;border-width:2px;border-radius:10px}#mm#mm .box.pf button[data-m2="save"],#mm#mm .box.pf button[data-m2="x"]{grid-area:2/2;min-width:0;min-height:0;height:34px;margin:0;padding:0 16px;font-size:13px;border-radius:10px}#mm#mm .box.pf button[data-m2="x"]{grid-area:2/3}#mm#mm .box.pf .avg{grid-area:3/1/4/4;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-auto-rows:max-content;gap:4px;max-height:calc(94vh - 110px);overflow-y:auto;touch-action:pan-y;padding:2px}#mm#mm .box.pf .avg button{position:relative;display:block;min-width:0;min-height:0;width:100%;height:auto;margin:0;padding:1px;border:2px solid transparent;border-radius:11px;background:none;box-shadow:none;line-height:0}#mm#mm .box.pf .avg button.on{border-color:#ffd36b;background:#ffd36b}#mm#mm .box.pf .avg img{display:block;width:100%;height:auto;border-radius:8px}#mm#mm .box.pf .avg .lk img{filter:brightness(.55)}#mm#mm .box.pf .avg .lk span{position:absolute;left:2px;top:2px;font-size:11px;line-height:1}';
      document.head.appendChild(st);
    }
    const avBase = mm.onclick;
    mm.onclick = (e) => {
      const b = e.target.closest('button'),
        k = b?.dataset.m2;
      if (k === 'av') {
        const i = +b.dataset.v;
        if (i >= AVFREE) {
          mm.querySelector('.avnote').textContent = '🔒 Avatar này chưa mở khoá.';
          return;
        }
        myAv = i;
        try {
          localStorage.setItem('msAv', i);
        } catch (e) {}
        $('mmav').src = AV[i];
        window.msSync && window.msSync();
        mm.querySelectorAll('.avg button').forEach((x) => x.classList.toggle('on', x === b));
        return;
      }
      avBase(e);
      if (k === 'name') {
        const box = mm.querySelector('.box');
        box.classList.add('pf');
        box.querySelector('b').textContent = 'Hồ sơ người chơi';
        const d = document.createElement('div');
        d.className = 'avg';
        d.innerHTML = AV.map(
          (u, i) =>
            `<button data-m2="av" data-v="${i}" class="${i >= AVFREE ? 'lk' : i === myAv ? 'on' : ''}"><img src="${u}" alt="Avatar ${i + 1}">${i >= 35 ? '<span>🔒</span>' : ''}</button>`,
        ).join('');
        const note = document.createElement('div');
        note.className = 'avnote';
        note.textContent = 'Chọn avatar';
        box.querySelector('[data-m2="x"]').before(note, d);
      }
    };
    /* kéo ngay trên avatar để cuộn */
    {
      let d = null,
        skip = 0,
        raf = 0;
      const q = document.createElement('style');
      q.textContent =
        '#mm#mm#mm button.me{border-radius:14px;padding:6px 12px 6px 6px}#mm#mm .box.pf .avg,#mm#mm .box.pf .avg *{touch-action:none!important}#mm .avg img{-webkit-user-drag:none;user-select:none;-webkit-touch-callout:none;pointer-events:none}';
      document.head.appendChild(q);
      addEventListener(
        'pointerdown',
        (e) => {
          cancelAnimationFrame(raf);
          skip = 0;
          const l = e.target.closest?.('.avg');
          d = l ? { l, id: e.pointerId, y: e.clientY, last: e.clientY, v: 0, moved: false } : null;
        },
        true,
      );
      addEventListener(
        'pointermove',
        (e) => {
          if (!d || e.pointerId !== d.id) return;
          if (!d.moved && Math.abs(e.clientY - d.y) < 7) return;
          d.moved = true;
          d.v = d.last - e.clientY;
          d.l.scrollTop += d.v;
          d.last = e.clientY;
          e.preventDefault();
        },
        true,
      );
      const end = (e) => {
        if (!d || e.pointerId !== d.id) return;
        if (d.moved) {
          skip = Date.now();
          const l = d.l;
          let v = d.v;
          const glide = () => {
            v *= 0.93;
            if (Math.abs(v) < 0.5) return;
            l.scrollTop += v;
            raf = requestAnimationFrame(glide);
          };
          glide();
        }
        d = null;
      };
      addEventListener('pointerup', end, true);
      addEventListener('pointercancel', end, true);
      addEventListener(
        'click',
        (e) => {
          if (Date.now() - skip < 400 && e.target.closest?.('.avg')) {
            e.stopPropagation();
            e.preventDefault();
          }
        },
        true,
      );
    }
    {
      const q = document.createElement('style');
      q.textContent =
        '#mm#mm#mm .box.pf{position:fixed!important;top:6px!important;bottom:6px!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;margin:0!important;height:auto!important;max-height:none!important;overflow:hidden!important;grid-template-rows:auto auto minmax(0,1fr);animation:none!important}#mm#mm#mm .box.pf .avg{min-height:0;height:100%;max-height:none;box-sizing:border-box;align-content:start;padding-bottom:20px}';
      document.head.appendChild(q);
    }
    /* ===== các màn hình theo bản thiết kế ===== */
    {
      const c = document.createElement('style');
      c.textContent = `
#load{display:block!important;overflow:hidden}#load .art{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:max(100vw,177.7vh);aspect-ratio:1672/941;background:url(@@A:a131.webp@@) center/cover}
#load .bar{position:absolute;left:26.2%;top:85.8%;width:47.5%;height:6.3%;border-radius:99px;background:#4b3862;border:3px solid #2e2142;overflow:hidden;box-sizing:border-box}
#load .bar i{animation:none;width:0;height:100%;background:#ffcf4a;display:block}#load .bar b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#2e2142;font-size:min(2vw,3.5vh);text-shadow:0 0 4px #fff}
#mm .logo{background:url(@@A:a132.webp@@) center/contain no-repeat;border:0;padding:0;font-size:0;aspect-ratio:540/322;width:88%;margin:auto}
#mm .scr{position:absolute;inset:0;background:radial-gradient(circle at 15% 85%,#6b4a7e,#33254f 70%);display:flex;flex-direction:column;padding:calc(var(--u)*1.5) calc(var(--u)*3);gap:calc(var(--u)*1.5)}
#mm .scr h2{margin:0 auto;background:#7a3f52;border:3px solid #c9a06b;border-radius:14px;padding:calc(var(--u)*.6) calc(var(--u)*5);font-size:calc(var(--u)*3)}
#mm .back{position:absolute;left:calc(var(--u)*2);top:calc(var(--u)*1.5);padding:4px 16px;border-radius:12px}
#mm .main{flex:1;min-height:0;display:flex;gap:calc(var(--u)*2)}#mm .tabs{display:flex;flex-direction:column;gap:calc(var(--u)*1.2);width:24%}
#mm .paper{flex:1;overflow:auto;background:#fbeedc;color:#3d2a3f;border:3px solid #c9a06b;border-radius:18px;padding:calc(var(--u)*2);font:700 calc(var(--u)*2)/1.6 system-ui;touch-action:pan-y}
#mm .scr button{padding:calc(var(--u)*.9) calc(var(--u)*2);border-radius:99px;touch-action:pan-y}#mm .scr .on{background:#ffcf4a;color:#3d2a2a}
#mm .line{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:calc(var(--u)*1.4)}
#mm .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:calc(var(--u)*1.2);text-align:center}#mm .card{border:2px solid #c9a06b;border-radius:12px;background:#fff8ec;padding:6px}#mm .card em{display:block;font-style:normal;font-size:calc(var(--u)*4.5)}
#mm .slot{display:flex;align-items:center;gap:8px;border:2px solid #c9a06b;border-radius:10px;padding:2px 10px}#mm .slot img{height:calc(var(--u)*4)}
#mm input{font:700 calc(var(--u)*2) system-ui;padding:6px 10px;border:2px solid #c9a06b;border-radius:10px;min-width:0}
#rot{display:none;position:fixed;inset:0;z-index:200;background:#2b2045;color:#ffd36b;align-items:center;justify-content:center;text-align:center;font:800 22px system-ui}@media (orientation:portrait){#rot{display:flex}}`;
      document.head.appendChild(c);
    }
    {
      const r = document.createElement('div');
      r.id = 'rot';
      r.innerHTML = '🔄<br>Xoay ngang điện thoại để chơi';
      document.body.appendChild(r);
      addEventListener(
        'pointerup',
        () => {
          try {
            screen.orientation.lock('landscape').catch(() => {});
          } catch (e) {}
        },
        { once: true },
      );
    }
    let roomName = 'Làng Sói Vui Vẻ',
      tab = 0,
      vol = 80;
    const SIZES = [6, 8, 12, 13, 16],
      special = () => Object.values(cfg.roles).reduce((a, b) => a + b, 0);
    const DESC = {
      soi: 'Ban đêm đi cắn dân làng, ban ngày giả làm dân.',
      tientri: 'Ban đêm soi vai của một người.',
      baove: 'Ban đêm che chở một người.',
      thosan: 'Ghim một mục tiêu để kéo theo khi chết.',
      xathu: 'Có đạn để bắn người bị nghi.',
      thobay: 'Đặt bẫy để bắt Sói.',
    };
    Object.assign(DESC, {
      baove: 'Mỗi đêm che 1 người, không che cùng một người hai đêm liên tiếp.',
      xathu: 'Mỗi đêm bắn 1 người. Trúng Sói được bắn tiếp, bắn nhầm dân thì mất khả năng.',
      thobay: 'Mỗi đêm đặt 2 bẫy tại chỗ đứng. Sói dính bẫy bị choáng đêm kế tiếp.',
    });
    const view = (name, title, body, tabs) => {
      mm.innerHTML = `<div class="scr"><button class="back" data-m2="${name === 'role' ? 'room' : 'home'}">←</button><h2>${title}</h2><div class="main">${tabs ? `<div class="tabs">${tabs.map((t, i) => `<button class="${i === tab ? 'on' : ''}" data-m2="tab" data-v="${i}" data-s="${name}">${t}</button>`).join('')}</div>` : ''}<div class="paper">${body}</div></div></div>`;
    };
    const SCR = {
      create() {
        view(
          'create',
          'Tạo Phòng',
          `<div class="line">Tên Phòng <input id="rn" maxlength="24"></div><div class="line">Số Người <span><button data-m2="n" data-v="-1">−</button> ${cfg.n} <button data-m2="n" data-v="1">+</button></span></div><div class="line">Chế Độ <button class="on">🐾 Cổ Điển</button></div><div style="text-align:center"><button class="on" data-m2="ocreate">🌐 Tạo Phòng Online</button> <button data-m2="room">🤖 Chơi với máy</button></div>`,
        );
        $('rn').value = roomName;
        $('rn').oninput = (e) => (roomName = e.target.value);
      },
      room() {
        view(
          'room',
          'Phòng: <span id="rt"></span>',
          `<div class="line">Người chơi (${cfg.n}) · chơi với máy<button data-m2="role">🎭 Chọn vai trò</button></div><div class="grid">${Array.from({ length: cfg.n }, (_, i) => `<div class="slot"><img src="${AV[i ? (i - 1) % AV.length : myAv]}" alt="">${i ? 'Máy ' + i : '👑 <span id="me"></span>'}</div>`).join('')}</div><p style="text-align:center"><button class="on" data-m2="begin">▶ Bắt Đầu</button></p>`,
        );
        $('rt').textContent = roomName;
        $('me').textContent = myName;
      },
      role() {
        view(
          'role',
          'Chọn Vai Trò',
          `<div class="grid">${Object.keys(cfg.roles)
            .map(
              (k) =>
                `<div class="card"><em>${ROLES[k].icon}</em>${ROLES[k].name}<br><button data-m2="r" data-k="${k}" data-v="-1">−</button> ${cfg.roles[k]} <button data-m2="r" data-k="${k}" data-v="1">+</button><br><small>${DESC[k] || ''}</small></div>`,
            )
            .join('')}<div class="card"><em>🧑‍🌾</em>Dân Làng<br>${cfg.n - special()}</div></div>`,
        );
      },
      set() {
        view(
          'set',
          'Cài Đặt',
          tab === 2
            ? `${window.msGfxRows()}`
            : tab
              ? `<div class="line">Di chuyển <span>Cần gạt bên trái màn hình</span></div>`
              : `${msSliders()}<div class="line">Bật / tắt tiếng <button data-m2="snd">🔈</button></div><div class="line">Nền động <button data-m2="bgm" class="${window.msStill ? '' : 'on'}">${window.msStill ? 'Tắt' : 'Bật'}</button></div><div class="line">Thông tin game <button data-m2="credit">📜 Credit</button></div>`,
          window.msTabs(),
        );
        window.msSkin(mm);
      },
      help() {
        view(
          'help',
          'Hướng Dẫn',
          [
            '<b>Giới thiệu</b><br>Trò chơi suy luận xã hội với hai phe.<br>Dân Làng: tìm ra và loại bỏ Ma Sói.<br>Ma Sói: âm thầm loại Dân Làng mỗi đêm.',
            '<b>Luật chơi</b><br>Đêm: Sói cắn, các vai dùng kỹ năng.<br>Ngày: họp làng, thảo luận và bỏ phiếu treo.',
            Object.keys(DESC)
              .map((k) => `<b>${ROLES[k].icon} ${ROLES[k].name}</b>: ${DESC[k]}`)
              .join('<br>'),
            '<b>Mẹo</b><br>Để ý dấu chân, tiếng động và ai hay đổ tội cho người khác.',
          ][tab],
          ['📖 Giới Thiệu', '📋 Luật Chơi', '🎭 Các Vai Trò', '💡 Mẹo'],
        );
      },
    };
    const base2 = mm.onclick;
    mm.onclick = (e) => {
      const b = e.target.closest('button');
      const k = b?.dataset.m2;
      if (!k) return;
      const v = +b.dataset.v;
      if (k === 'make') {
        tab = 0;
        return SCR.create();
      }
      if (k === 'set' || k === 'help') {
        tab = 0;
        return SCR[k]();
      }
      if (k === 'room' || k === 'role') return SCR[k]();
      if (k === 'home') return intro();
      if (k === 'tab') {
        tab = v;
        return SCR[b.dataset.s]();
      }
      if (k === 'n') {
        cfg.n = SIZES[Math.max(0, Math.min(SIZES.length - 1, SIZES.indexOf(cfg.n) + v))];
        Object.assign(cfg.roles, defRoles(cfg.n));
        return SCR.create();
      }
      if (k === 'r') {
        const r = b.dataset.k,
          nv = Math.max(r === 'soi' ? 1 : 0, Math.min(ROLES[r].max, cfg.roles[r] + v));
        if (special() - cfg.roles[r] + nv <= cfg.n) {
          cfg.roles[r] = nv;
          if (cfg.me !== 'dan' && !cfg.roles[cfg.me]) cfg.me = 'random';
        }
        return SCR.role();
      }
      if (k === 'begin') return load(start);
      base2(e);
    };
