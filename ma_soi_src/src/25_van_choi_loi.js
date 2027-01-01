  /* ---------- VÁN CHƠI: ngày làm việc → đêm sói cắn → sáng họp làng ---------- */
  const core = (() => {
    const css = document.createElement('style');
    css.textContent =
      '.cg{position:fixed;background:#1b1633ee;color:#f3eaff;border:2px solid #c9a96b;border-radius:14px;font:600 12px system-ui}.cg button{background:#4a3570;color:#f3eaff;border:1px solid #c9a96b;border-radius:10px;padding:8px 10px;font:700 12px system-ui;margin:3px 3px 0 0}.cg button:disabled{opacity:.4}#cghud{left:8px;top:calc(66px + env(safe-area-inset-top,0px));width:220px;padding:6px 8px;z-index:6}#cgbox{left:50%;top:50%;transform:translate(-50%,-50%);width:min(340px,92vw);max-height:80vh;overflow:auto;padding:12px;z-index:45;line-height:1.5}#cgbox.low{top:auto;bottom:8px;transform:translateX(-50%);max-height:44vh}#cglab{left:8px;top:calc(108px + env(safe-area-inset-top,0px));width:min(300px,86vw);max-height:60vh;overflow:auto;padding:10px;z-index:30}';
    document.head.append(css);
    const el = (id) => {
      const e = document.createElement('div');
      e.id = id;
      e.className = 'cg';
      e.style.display = 'none';
      document.body.append(e);
      return e;
    };
    const hud = el('cghud'),
      pnl = el('cgbox');
    let M = null,
      shown = '';
    const rand = (l) => l[(Math.random() * l.length) | 0],
      shuffle = (l) =>
        l
          .map((v) => [Math.random(), v])
          .sort((a, b) => a[0] - b[0])
          .map((v) => v[1]);
    const FEATURES = { chief: true, villagerCardOnly: false };
    const ME = -1,
      name = (i) => folk[i]?.human || folk[i]?.gname || (i === ME ? '🧍 Bạn' : folk[i].job.name);
    const park = (k) =>
      folk.forEach((n, i) => {
        if (i >= k) {
          release(n);
          n.dead = 1e9;
          n.o.position.set(0, -60, 0);
        }
      });
    /* thêm role mới: khai báo ở đây rồi viết luật trong meeting()/wolfAI */
    const ROLES = {
      soi: { icon: '🐺', name: 'Ma Sói', max: 5 },
      tientri: { icon: '🔮', name: 'Tiên Tri', max: 1 },
      baove: { icon: '🛡️', name: 'Bảo Vệ', max: 1 },
      thosan: { icon: '🏹', name: 'Thợ Săn', max: 1 },
      xathu: { icon: '🔫', name: 'Xạ Thủ', max: 1 },
      thobay: { icon: '🪤', name: 'Thợ Đặt Bẫy', max: 1 },
      dan: { icon: '🧑‍🌾', name: 'Dân Làng' },
    };
    const wolfCount = { 6: 1, 8: 1, 12: 1, 13: 1, 16: 1 },
      defRoles = (n) => ({
        soi: 1,
        tientri: 1,
        baove: +(n >= 6),
        thosan: +(n >= 8),
        xathu: +(n >= 12),
        thobay: +(n >= 13),
      }),
      cfg = { n: 8, roles: { soi: 1, tientri: 1, baove: 1, thosan: 1, xathu: 0, thobay: 0 }, me: 'random' };
    const living = () => folk.map((n, i) => i).filter((i) => !M.dead.has(i));
    const pos = (i) => (i === ME ? hero.position : folk[i].o.position);
    const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    const open = (html, low) => {
      pnl.className = low ? 'cg low' : 'cg';
      pnl.innerHTML = html;
      pnl.style.display = '';
      busy = true;
      window.msPause = true;
      jx = jy = 0;
    };
    const shut = () => {
      pnl.style.display = 'none';
      busy = false;
      window.msPause = false;
    };
