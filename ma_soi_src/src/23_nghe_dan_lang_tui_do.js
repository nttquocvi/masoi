  /* ---------- nghề của dân làng (need/reward để làm nhiệm vụ sau này) ---------- */
  const JOBS = [
    {
      id: 'tieuphu',
      name: 'Tiều phu',
      icon: '🪓',
      at: [330, 650],
      need: null,
      reward: 0,
      line: 'Gỗ trong rừng sâu chắc lắm, mà tối thì tôi không dám vào.',
      tool: [box(WOOD, 0.1, 1, 0.1, 0, -1, 0), box(IRON, 0.45, 0.3, 0.1, 0.18, -1.45, 0)],
      prop: [cyl(0x9a6444, 0.55, 0.65, 0.7, 0, 0.35, 0), cyl(0x6b4636, 0.25, 0.25, 1.8, 1.2, 0.25, 0)],
    },
    {
      id: 'nongdan',
      name: 'Nông dân',
      icon: '🌾',
      at: [620, 745],
      need: null,
      reward: 0,
      line: 'Lúa sắp chín rồi, mong đêm nay sói đừng phá.',
      tool: [box(WOOD, 0.1, 1.4, 0.1, 0, -1.1, 0), box(IRON, 0.55, 0.1, 0.1, 0, -1.8, 0)],
      prop: [
        box(0x7a5236, 3, 0.2, 2, 0, 0.1, 0),
        ...[-1, 0, 1].flatMap((x) => [-0.5, 0.5].map((z) => cone(0xe9c45a, 0.25, 0.9, x, 0.6, z))),
      ],
    },
    {
      id: 'nguphu',
      name: 'Ngư dân',
      icon: '🎣',
      at: [1040, 385],
      need: null,
      reward: 0,
      line: 'Hồ Linh Hồn nhiều cá, nhưng đừng nhìn xuống nước quá lâu.',
      tool: [box(WOOD, 0.07, 2, 0.07, 0, -0.7, 0.5)],
      prop: [cyl(WOOD, 0.5, 0.45, 0.8, 0, 0.4, 0), ball(0xff8a3d, 0.3, 0, 0.85, 0)],
    },
    {
      id: 'thoren',
      name: 'Thợ rèn',
      icon: '⚒️',
      at: [1100, 700],
      need: null,
      reward: 0,
      line: 'Cần sắt tốt tôi mới rèn được vũ khí chống sói.',
      tool: [box(WOOD, 0.1, 0.8, 0.1, 0, -1, 0), box(IRON, 0.45, 0.3, 0.3, 0, -1.4, 0)],
      prop: [box(0x4a4458, 0.8, 0.8, 0.8, 0, 0.4, 0), box(IRON, 1.5, 0.35, 0.7, 0, 0.95, 0)],
    },
    {
      id: 'thayThuoc',
      name: 'Thầy thuốc',
      icon: '🌿',
      at: [420, 480],
      need: 'nam',
      reward: 8,
      line: 'Ai hái giúp tôi ít nấm để pha thuốc thì tốt quá.',
      tool: [box(0x5b9c6a, 0.45, 0.4, 0.3, 0, -1.1, 0)],
      prop: [
        box(WOOD, 1.6, 0.8, 0.9, 0, 0.4, 0),
        ball(0x6fae5c, 0.35, -0.4, 1, 0),
        ball(0xc46bff, 0.25, 0.4, 1, 0),
      ],
    },
    {
      id: 'gacchuong',
      name: 'Người gác chuông',
      icon: '🔔',
      at: [645, 465],
      need: null,
      reward: 0,
      line: 'Ban ngày chuông gọi mọi người, ban đêm thì tuyệt đối im lặng.',
      tool: [ball(0xffd34d, 0.22, 0, -1.1, 0)],
      prop: [box(WOOD, 0.2, 2, 0.2, 0, 1, 0), box(0xf0c46a, 1.1, 0.7, 0.12, 0, 2, 0)],
    },
  ];
  window.msJobs = JOBS;
  window.msActs = ACTS;
  const NAMES =
    'An,Bình,Chi,Dũng,Giang,Hà,Hải,Hạnh,Hiếu,Hoa,Hùng,Khang,Lan,Linh,Long,Mai,Minh,Nam,Nga,Ngọc,Phúc,Quân,Quỳnh,Sơn,Tâm,Thảo,Thịnh,Trang,Tú,Vy'
      .split(',')
      .sort(() => Math.random() - 0.5);
  folk.forEach((n, i) => {
    const j = JOBS[i % JOBS.length],
      o = n.o;
    n.job = { ...j, name: NAMES[i] };
    const own = ACTS.find((a) => a.icon === { nongdan: '🌾', tieuphu: '🪓' }[j.id]);
    let x, z;
    if (own) {
      x = own.x;
      z = own.z - 1.8;
    } else {
      [x, z] = free(...j.at);
      if (i < 6) {
        model(j.prop, x, z);
        solid(x, z, 0.8);
      }
    }
    n.post = own || { x, z: z + 1.8 };
    n.to = n.post;
    n.plan = 'work';
    const tool = new V.Mesh(merge(j.tool), toon);
    tool.add(new V.Mesh(merge(j.tool, 0.1), line));
    o.children.filter((c) => c.type === 'Group')[3].add(tool);
    /* bảng tên cùng kiểu với khung tên lúc họp làng */
    const cv = document.createElement('canvas'),
      c = cv.getContext('2d'),
      font = '800 46px system-ui,sans-serif';
    c.font = font;
    cv.width = Math.ceil(c.measureText(n.job.name).width) + 64;
    cv.height = 96;
    const box = (y, fill) => {
      const x = 4,
        w = cv.width - 8,
        h = 80,
        r = 24;
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    };
    box(12, '#140c2e');
    box(4, 'rgba(43,32,70,.95)');
    c.lineWidth = 6;
    c.strokeStyle = '#c9a06b';
    c.stroke();
    c.fillStyle = '#fff';
    c.font = font;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(n.job.name, cv.width / 2, 47);
    const tag = new V.Sprite(
      new V.SpriteMaterial({ map: new V.CanvasTexture(cv), transparent: true, depthWrite: false }),
    );
    tag.material.map.minFilter = V.LinearFilter;
    tag.scale.set(cv.width * 0.0095, 0.91, 1);
    tag.position.y = 4.2;
    o.add(tag);
    const u = {
      x: 1e9,
      z: 0,
      r: 2.6,
      label: '💬 ' + n.job.name,
      time: 0.5,
      act: 'chat',
      cd: 4,
      ready: 0,
      day: true,
      done: () => {
        n.busy = 4;
        n.mate = null;
        o.act = 'chat';
        emote(o, j.icon, 3);
        say(j.icon + ' ' + n.job.name + ': “' + j.line + '”', 5);
      },
    };
    USES.push(u);
    n.ui = { u, tag, tool };
  });
  /* ---------- túi đồ và đồng hồ ---------- */
  const bagBtn = document.createElement('button'),
    bagBox = document.createElement('div');
  bagBtn.className = 'p b';
  bagBtn.style.cssText =
    'top:calc(62px + env(safe-area-inset-top,0px));right:10px;width:46px;height:46px;font-size:22px;z-index:6';
  bagBtn.textContent = '🎒';
  bagBox.style.cssText =
    'position:fixed;right:10px;top:calc(116px + env(safe-area-inset-top,0px));width:210px;display:none;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px;background:#1b1633ee;border:2px solid #c9a96b;border-radius:14px;color:#f3eaff;text-align:center;font:700 13px sans-serif;z-index:25';
  document.body.append(bagBtn, bagBox);
  let bagShown = '';
  bagBtn.onclick = () => {
    bagBox.style.display = bagBox.style.display === 'grid' ? 'none' : 'grid';
    bagShown = '';
  };
  function hudStep() {
    const key = JSON.stringify(bag);
    if (key !== bagShown) {
      bagShown = key;
      bagBox.innerHTML = Object.entries(ITEMS)
        .map(
          ([k, [icon, name]]) =>
            '<div style="background:#2b2350;border-radius:10px;padding:6px 2px;opacity:' +
            (bag[k] ? 1 : 0.4) +
            '"><div style="font-size:22px">' +
            icon +
            '</div>' +
            bag[k] +
            '<div style="font-size:10px;font-weight:400">' +
            name +
            '</div></div>',
        )
        .join('');
    }
    /* ngày: 60 giây = 06:00–18:00, đêm: 150 giây = 18:00–06:00 */
    let text;
    if (window.msNight !== undefined) text = (isNight ? '🌙 Đêm ' : '☀️ Ngày ') + (window.msNightNo || 1);
    else {
      const c = dayT % 210,
        day = c < 60,
        h = day ? 6 + (c / 60) * 12 : (18 + ((c - 60) / 150) * 12) % 24,
        left = Math.ceil(day ? 60 - c : 210 - c),
        m = Math.floor((h % 1) * 6) * 10;
      text = (day ? '☀️ Ngày ' + (nightNo + 1) : '🌙 Đêm ' + Math.max(1, nightNo)) + ' · ' + left + 's';
    }
    if (isNight && window.msBlood) text = text.replace('🌙', '🩸');
    const el = $('phase');
    if (el.textContent !== text) el.textContent = text;
  }
  /* ---------- khi là sói: ẩn việc làng, thấy dấu vết dân làng ---------- */
  const trail = Array.from({ length: 90 }, () => {
    const m = new V.Mesh(
      new V.CircleGeometry(0.35, 8),
      new V.MeshBasicMaterial({ color: 0xff5a3d, transparent: true, depthTest: false, depthWrite: false }),
    );
    m.rotation.x = -Math.PI / 2;
    m.renderOrder = 8;
    m.visible = false;
    S.add(m);
    return { m, t: 0 };
  });
  let ti = 0,
    wasWolf = false;
  const sniffs = HIDES.map((q) => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    g.font = '48px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('👃', 32, 36);
    const sp = new V.Sprite(
      new V.SpriteMaterial({ map: new V.CanvasTexture(c), transparent: true, depthTest: false }),
    );
    sp.scale.set(2.2, 2.2, 1);
    sp.renderOrder = 9;
    sp.visible = false;
    S.add(sp);
    return { q, sp, until: 0 };
  });
  /* ---------- bị sói cắn: xem cảnh bị ăn rồi mới hồi sinh ---------- */
  let dying = null;
  const red = document.createElement('div');
  red.style.cssText =
    'position:fixed;inset:0;pointer-events:none;z-index:4;display:none;background:radial-gradient(circle,transparent 35%,#a0001ecc)';
  document.body.append(red);
  const alarm = document.createElement('div');
  let alarmT = 0;
  alarm.style.cssText =
    'position:fixed;left:50%;top:26%;transform:translateX(-50%);width:max-content;max-width:90vw;padding:10px 16px;border-radius:14px;background:#7a1026ee;border:2px solid #ff8a9a;color:#fff;font:700 15px sans-serif;text-align:center;z-index:40;display:none;pointer-events:none';
  document.body.append(alarm);
  window.msAlert = () => {
    return; /* v27: không báo có người bị cắn, sáng họp làng mới biết */
    alarm.style.display = '';
    clearTimeout(alarmT);
    alarmT = setTimeout(() => (alarm.style.display = 'none'), 3500);
  };
  window.msDie = (done) => {
    if (dying) return;
    window.msAlert();
    closeTask();
    carry = false;
    using = null;
    const w = werewolf(),
      h = hero.position;
    S.add(w);
    dying = { w, t: 0, next: 0.3, done, x: h.x, y: h.y, z: h.z };
    red.style.display = '';
    sfx('howl');
    sfx('scream');
  };
  const moon = document.createElement('div');
  moon.style.cssText =
    'position:fixed;inset:0;pointer-events:none;z-index:3;display:none;background:#ff002233';
  document.body.append(moon);
  function wolfStep(dt) {
    const now = performance.now() / 1000,
      on = hunting || !!window.msWolf,
      free = window.msNight === undefined;
    if (free) {
      if (isNight !== wasN) {
        wasN = isNight;
        if (isNight) {
          ate = 0;
          nightNo++;
          window.msBlood = nightNo % 3 === 0 && !window.msNoWolf;
          say(
            window.msBlood
              ? '🩸 Đêm ' + nightNo + ': trăng máu! Sói bị ép hiện hình.'
              : '🌙 Đêm thứ ' + nightNo,
            4,
          );
        } else {
          window.msBlood = false;
          if (hunting) setWolf(false, true);
        }
      }
      if (window.msMatch) window.msBlood = false;
      if (isNight && window.msBlood && !hunting && !spirit && !eat && !dying) {
        window.msLeave();
        setWolf(true, true);
      }
    }
    decoStep(now, dt);
    moon.style.display = isNight && window.msBlood ? '' : 'none';
    wolfBtn.style.opacity = free && (!isNight || (hunting && (window.msBlood || ate < quota()))) ? 0.5 : 1;
    if (on !== wasWolf) {
      wasWolf = on;
      if (on) carry = false;
      bagBtn.style.display = on ? 'none' : '';
      if (on) {
        bagBox.style.display = 'none';
        say('👣 Dấu đỏ là dân làng vừa đi qua, 👃 là có mùi người đang trốn.', 5);
      }
      DOORS.forEach((d) => (d.mark.visible = d.star.visible = !on && !d.done));
    }
    if (on) {
      MARKS.forEach((m) => (m.sp.visible = m.ring.visible = false));
      folk.forEach((n) => (n.ui.tag.visible = false));
    } else
      MARKS.forEach((m) => {
        if (!m.u && m !== takeMark) m.sp.visible = m.ring.visible = true;
      });
    /* luôn ghi dấu chân, chỉ sói mới nhìn thấy */
    folk.forEach((n) => {
      const p = n.o.position;
      if (!n.o.visible || n.dead) return;
      if (!n.step || Math.hypot(p.x - n.step.x, p.z - n.step.z) > 2.2) {
        n.step = { x: p.x, z: p.z };
        const q = trail[ti++ % 90];
        q.t = 14;
        q.m.position.set(p.x, hill(p.x, p.z) + 0.25, p.z);
      }
    });
    trail.forEach((q) => {
      q.t -= dt;
      q.m.visible = on && q.t > 0;
      q.m.material.opacity = Math.max(0, q.t / 14);
    });
    sniffs.forEach((k) => {
      if (folk.some((n) => n.inHide && n.spot === k.q)) k.until = now + 20;
      k.sp.visible = on && k.until > now;
      k.sp.position.set(k.q.x, hill(k.q.x, k.q.z) + 5 + Math.sin(now * 4) * 0.3, k.q.z);
    });
    if (!dying) return;
    const e = dying,
      h = hero.position,
      down = Math.min(1, (e.t += dt) / 0.35),
      chomp = Math.abs(Math.sin(e.t * 11));
    h.set(e.x, e.y + 0.4 * down, e.z);
    hero.rotation.z = 1.4 * down;
    hunter.visible = false;
    e.w.position.set(e.x, e.y + chomp * 0.2, e.z + 2.4 - down * 1.1 - chomp * 0.25);
    e.w.rotation.set(down * (0.5 + chomp * 0.35), Math.PI, 0);
    (e.w.userData.limbs || []).forEach(
      (q) => (q[0].rotation.x = -0.8 * down + Math.sin(e.t * 14) * 0.5 * q[1]),
    );
    if (e.t > e.next) {
      e.next += 0.4;
      sfx('chew');
      for (let i = 0; i < 6; i++) {
        const q = gore[goreN++ % 30],
          a = Math.random() * 6.283;
        q.m.position.set(e.x, e.y + 0.8, e.z);
        q.v.set(Math.cos(a) * 3, 3 + Math.random() * 3, Math.sin(a) * 3);
        q.t = 1.8;
        q.m.visible = true;
      }
    }
    if (e.t > 2.8) {
      S.remove(e.w);
      red.style.display = 'none';
      hero.rotation.z = 0;
      dying = null;
      e.done();
    }
  }
