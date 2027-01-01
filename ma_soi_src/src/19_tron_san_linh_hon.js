  function unhide() {
    if (hiding && isNight) hiding.cd = now + 20;
    hiding = null;
    hero.visible = true;
  }
  /* luật: trốn tối đa 30s, sói nhìn hạn chế, có thể lục chỗ trốn, ném đá dụ sói, lỡ gây tiếng động */
  const WOLF = false; /* đổi thành true để bật lại sói săn */
  let fly = null,
    regen = 0,
    now = 0,
    hideT = 0,
    noiseT = 8,
    stones = 3,
    goal = null,
    seen = 0,
    last = null;
  const rock = new V.Mesh(new V.DodecahedronGeometry(0.45), new V.MeshLambertMaterial({ color: 0x9a94a8 }));
  rock.visible = false;
  S.add(rock);
  const toss = document.createElement('button');
  toss.className = 'tb';
  toss.style.cssText =
    'position:fixed;right:12px;bottom:calc(200px + env(safe-area-inset-bottom,0px));z-index:12;display:none';
  document.body.appendChild(toss);
  toss.onclick = () => {
    if (!stones || fly) return;
    startAudio();
    snd('nem_da', 0.8, { wait: 0.6 });
    stones--;
    const f = hero.position,
      a = hero.rotation.y,
      x = f.x + Math.sin(a) * ev.toss,
      z = f.z + Math.cos(a) * ev.toss;
    fly = { k: 0, x0: f.x, y0: f.y + 2, z0: f.z, x, y: hill(x, z) + 0.4, z };
    myToss = { x0: f.x, y0: f.y + 2, z0: f.z, x, y: hill(x, z) + 0.4, z, n: Date.now() };
    rock.visible = true;
  };
  function stoneStep(dt) {
    if (stones < 3) {
      if ((regen += dt) >= 8) {
        regen = 0;
        stones++;
      }
    } else regen = 0;
    if (!fly) return;
    const f = fly,
      k = (f.k = Math.min(1, f.k + dt / 0.7));
    rock.position.set(
      f.x0 + (f.x - f.x0) * k,
      f.y0 + (f.y - f.y0) * k + Math.sin(k * Math.PI) * 5,
      f.z0 + (f.z - f.z0) * k,
    );
    rock.rotation.x += dt * 12;
    if (k === 1) {
      fly = null;
      smash(f.x, f.y, f.z);
      if (!WOLF && hunter.visible) {
        prowl = { x: f.x, z: f.z, r: 1.5, clue: true, until: now + 8 };
        sniff = 0;
      }
      if (AC && !muted) {
        burst(2200, 0.5, 0.08);
        tone(900, 0.09, 0.2, 'square', 0, 300);
      }
      say('🪨 Cạch!', 1.5);
      if (WOLF) {
        goal = { x: f.x, z: f.z, v: 5, until: now + 7, type: 'lure' };
        seen = 0;
      }
    }
  }
  function leave() {
    const d = inside;
    if (d) {
      d.cd = now + 20;
      warp(d, false);
    } else unhide();
  }
  function caught(msg) {
    if (dying) return;
    if (window.msShield && window.msShield(hunter)) return;
    leave();
    say(msg, 3);
    window.msDie(() => {
      const p = hero.position;
      p.set(PLAZA[0], 0, PLAZA[1] + 6);
      look.copy(p);
      goal = null;
      seen = 0;
      placeWolf();
      say('Bạn tỉnh lại ở quảng trường.', 3);
    });
  }
  function hunt(t, dt) {
    now = t;
    if (noteT > 0 && (noteT -= dt) <= 0) note.style.display = 'none';
    if (
      hiding &&
      (Math.hypot(hero.position.x - hiding.x, hero.position.z - hiding.z) > hiding.r || window.msWolf)
    )
      unhide();
    stoneStep(dt);
    toss.style.display = !spirit && !busy && !inside && !window.msWolf ? '' : 'none';
    toss.textContent =
      '🪨 Ném đá (' + stones + ')' + (stones < 3 ? ' · +1 sau ' + Math.ceil(8 - regen) + 's' : '');
    life(t, dt);
    if (!WOLF) {
      patrol(t, dt);
      if (isNight && (hiding || inside)) {
        if ((hideT += dt) > 30) {
          leave();
          hideT = 0;
          say('⏱️ Hết 30 giây, phải tìm chỗ khác!');
        }
      } else hideT = 0;
      return;
    }
    if (dying) return;
    const on = isNight && !window.msWolf && !(window.msNoWolf && !window.msMatch);
    if (!on) {
      if (hunter.visible) {
        hunter.visible = false;
        goal = null;
        seen = 0;
        if (!isNight) say('☀️ Trời sáng, sói đã rút lui.');
      }
      hideT = 0;
      return;
    }
    if (!hunter.visible) {
      hunter.visible = true;
      placeWolf();
      say('🐺 Sói đi săn! Trốn tối đa 30 giây mỗi chỗ.', 5);
    }
    const p = hero.position,
      w = hunter.position,
      spot = hiding || inside;
    if (spot) {
      hideT += dt;
      if (hideT > 30) {
        leave();
        hideT = 0;
        say('⏱️ Hết 30 giây, phải tìm chỗ khác!');
      } else if ((noiseT -= dt) <= 0) {
        noiseT = 8;
        if (Math.random() < 0.3) {
          goal = { x: spot.x, z: spot.z, v: 5, until: now + 12, type: 'check', spot };
          say('🤧 Bạn lỡ gây tiếng động!');
        }
      }
    } else {
      hideT = 0;
      noiseT = 8;
    }
    /* tầm nhìn: xa 16, góc khoảng 110 độ, hoặc sát bên */
    const d = Math.hypot(p.x - w.x, p.z - w.z),
      off = Math.atan2(p.x - w.x, p.z - w.z) - hunter.rotation.y;
    if (
      !hiding &&
      !inside &&
      (d < 4 || (d < 16 && Math.cos(off) > 0.57)) &&
      (!goal || goal.type !== 'lure' || d < 6)
    ) {
      if (!seen) say('👁️ Sói thấy bạn!', 2);
      seen = 3;
      const vx = last ? p.x - (last.px ?? p.x) : 0,
        vz = last ? p.z - (last.pz ?? p.z) : 0,
        lead = (Math.min(1, d / 10) / Math.max(dt, 0.016)) * 0.5,
        c = (q) => Math.max(-6, Math.min(6, q * lead));
      last = { x: d > 4 ? p.x + c(vx) : p.x, z: d > 4 ? p.z + c(vz) : p.z, px: p.x, pz: p.z };
    } else {
      const had = seen > 0;
      seen = Math.max(0, seen - dt);
      if (had && !seen && last) {
        const q = HIDES.slice().sort(
          (a, b) => Math.hypot(a.x - last.x, a.z - last.z) - Math.hypot(b.x - last.x, b.z - last.z),
        )[0];
        goal = { x: q.x, z: q.z, v: 5, until: now + 14, type: 'check', spot: q };
        say('🐺 Sói mất dấu, đang lục quanh đó...', 2);
      }
    }
    if (goal && now > goal.until) {
      goal = null;
    }
    if (!goal && !seen) {
      const near = HIDES.filter((q) => Math.hypot(q.x - w.x, q.z - w.z) < 30);
      if (near.length && Math.random() < 0.4) {
        const q = near[(Math.random() * near.length) | 0];
        goal = { x: q.x, z: q.z, v: 4, until: now + 12, type: 'check', spot: q };
      } else {
        const a = Math.random() * 6.283;
        goal = { x: p.x + Math.cos(a) * 14, z: p.z + Math.sin(a) * 14, v: 3.5, until: now + 8, type: 'walk' };
      }
    }
    const to = seen && !spot ? last : goal || w,
      dx = to.x - w.x,
      dz = to.z - w.z,
      l = Math.hypot(dx, dz);
    if (l > 0.6) {
      walkTo(hunter, to.x, to.z, seen && !spot ? 8 : goal.v * 1.2, dt);
      w.y += Math.abs(Math.sin(t * 9)) * 0.15;
    }
    if (goal) {
      const g = goal,
        gd = Math.hypot(g.x - w.x, g.z - w.z);
      if (g.type === 'check' && gd < (g.spot.r || 3)) {
        goal = null;
        if (spot === g.spot) {
          if (Math.random() < 0.5) return caught('💀 Sói lục đúng chỗ bạn trốn!');
          say('😮‍💨 Sói đánh hơi rồi bỏ đi...');
        }
      } else if (g.type === 'walk' && gd < 1) goal = null;
      else if (g.type === 'lure' && gd < 1) hunter.rotation.y += dt * 3;
    }
    if (!hiding && !inside && d < 1.8) caught('💀 Bạn bị sói bắt! Quay về quảng trường.');
  }
  $('act').onclick = () => {
    if (action) action();
  };
  /* ---------- linh hồn ---------- */
  const soulMat = new V.MeshBasicMaterial({
    color: 0x9fe8ff,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const soulBtn = document.createElement('button');
  soulBtn.id = 'soul';
  soulBtn.className = 'tb';
  soulBtn.style.cssText = 'position:fixed;left:12px;top:42%;z-index:20';
  document.body.appendChild(soulBtn);
  const soulLabel = () => (soulBtn.textContent = spirit ? '🧍 Test: hoá người' : '👻 Test: hoá linh hồn');
  soulLabel();
  const soulTail = new V.Mesh(new V.ConeGeometry(0.68, 1.5, 12), soulMat);
  soulTail.rotation.x = Math.PI;
  soulTail.position.y = 0.1;
  function setSpirit(on) {
    if (on === spirit) return;
    if (on) snd('linh_hon', 0.8);
    window.msLeave();
    spirit = on;
    window.msIsSoul = on;
    document.body.classList.toggle('ghost', on);
    legs.concat(arms).forEach((g) => (g.visible = !on));
    if (on) hero.add(soulTail);
    else hero.remove(soulTail);
    if (on) {
      hero.traverse((o) => {
        if (!o.isMesh) return;
        o.userData.body = { m: o.material, v: o.visible };
        if (o.material.side === V.BackSide) o.visible = false;
        else o.material = soulMat;
      });
      prints.forEach((q) => {
        q.life = 0;
        q.m.visible = false;
      });
      heard = null;
      prevSpot = null;
      lastAt = null;
      prowl = null;
      ring.visible = false;
      ringT = 1;
    } else {
      hero.traverse((o) => {
        const b = o.userData.body;
        if (b) {
          o.material = b.m;
          o.visible = b.v;
          delete o.userData.body;
        }
      });
      /* hồi sinh ở quảng trường */
      hero.position.set(PLAZA[0], 0, PLAZA[1] + 6);
      look.copy(hero.position);
      if (hunter.visible) placeWolf();
    }
    soulLabel();
  }
  window.msSpirit = setSpirit;
  soulBtn.onclick = () => setSpirit(!spirit);
  const N_DROP = 700,
    dropPos = new Float32Array(N_DROP * 6),
    drops = Array.from({ length: N_DROP }, () => [
      Math.random() * 60 - 30,
      Math.random() * 24,
      Math.random() * 50 - 25,
    ]);
  const dropGeo = new V.BufferGeometry();
  dropGeo.setAttribute('position', new V.BufferAttribute(dropPos, 3));
  const rain = new V.LineSegments(dropGeo, new V.LineBasicMaterial({ transparent: true, opacity: 0.7 }));
  rain.frustumCulled = false;
  rain.visible = false;
  S.add(rain);
  const tint = document.createElement('div');
  tint.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1';
  document.body.appendChild(tint);
  const info = document.createElement('div');
  info.id = 'evinfo';
  info.style.cssText =
    'position:fixed;left:12px;top:calc(42% + 92px);max-width:52vw;background:#1b1633cc;color:#f3eaff;border-radius:10px;padding:6px 9px;font:600 11px system-ui;white-space:pre-line;pointer-events:none;z-index:2';
  document.body.appendChild(info);
  const evBtn = document.createElement('button');
  evBtn.id = 'evbtn';
  evBtn.className = 'tb';
  evBtn.style.cssText = 'position:fixed;left:12px;top:calc(42% + 46px);z-index:20';
  evBtn.textContent = '🎲 Test: đổi sự kiện';
  document.body.appendChild(evBtn);
