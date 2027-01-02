/* ===== TÀI KHOẢN (Firebase Auth + Realtime Database, gọi REST) ===== */
(() => {
  const CFG = { apiKey: 'AIzaSyAUoGAY_vAATd6fdXZtfmkjxaWjFef8TRE', db: 'https://masoinhapvai-default-rtdb.asia-southeast1.firebasedatabase.app' };
  const ready = !CFG.apiKey.startsWith('DIEN') && !CFG.db.startsWith('DIEN');
  const get = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  let acc = get('msAcc'); // {uid, user, refresh}
  let token = '', until = 0;
  const MSG = {
    EMAIL_EXISTS: 'Tên đăng nhập đã có người dùng.',
    INVALID_LOGIN_CREDENTIALS: 'Sai tên đăng nhập hoặc mật khẩu.',
    TOO_MANY_ATTEMPTS_TRY_LATER: 'Thử sai quá nhiều lần, đợi một lúc nhé.',
  };
  const call = async (url, opt) => {
    const r = await fetch(url, opt), j = await r.json();
    if (!r.ok) {
      const m = (j.error && (j.error.message || j.error)) || '';
      throw new Error(MSG[m] || 'Lỗi máy chủ: ' + m);
    }
    return j;
  };
  const post = (url, body) => call(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const idToken = async () => {
    if (token && Date.now() < until) return token;
    const j = await post('https://securetoken.googleapis.com/v1/token?key=' + CFG.apiKey, { grant_type: 'refresh_token', refresh_token: acc.refresh });
    token = j.id_token; until = Date.now() + 3e6;
    return token;
  };
  const cloud = async (method, data) =>
    call(CFG.db.replace(/\/$/, '') + '/users/' + acc.uid + '.json?auth=' + (await idToken()),
      { method, body: data ? JSON.stringify(data) : undefined });
  const local = () => ({ name: localStorage.getItem('msName') || 'Người Chơi', av: +localStorage.getItem('msAv') || 0 });
  const pull = async () => {
    const p = await cloud('GET');
    if (p && p.name) {
      window.msSetProfile && window.msSetProfile(p.name, p.av);
      return p;
    }
    const fresh = { ...local(), win: 0, lose: 0 };
    await cloud('PUT', fresh);
    return fresh;
  };

  /* game gọi khi đổi tên/avatar và khi hết ván */
  window.msSync = () => { if (ready && acc) cloud('PATCH', local()).catch(() => {}); };
  window.msResult = async (win, role, wolf) => {
    const add = (p) => {
      const streak = win ? (p.streak || 0) + 1 : 0, o = { streak, best: Math.max(p.best || 0, streak) };
      const inc = (k, on) => (o[k] = (p[k] || 0) + (on ? 1 : 0));
      inc('win', win); inc('lose', !win); inc('ww', wolf); inc('wwin', wolf && win); inc('vill', !wolf); inc('vwin', !wolf && win);
      return o;
    };
    if (!ready || !acc) { const p = get('msStat') || {}; put('msStat', { ...p, ...add(p) }); return; }
    try {
      const p = (await cloud('GET')) || {};
      await cloud('PATCH', { ...add(p), ['matches/' + Date.now()]: { role: String(role), wolf: !!wolf, win: !!win } });
    } catch (e) {}
  };

  const css = document.createElement('style');
  css.textContent = `#mm#mm#mm .box{z-index:50!important}
html body #tk#tk#tk#tk#tk,html body #tk#tk#tk#tk#tk *{visibility:visible!important}
#tkb{position:absolute;left:2%;bottom:3%;z-index:1;pointer-events:auto;padding:8px 14px;border-radius:12px;border:2px solid #d9b56a;background:#2a1f55;color:#ffeec2;font:700 14px system-ui}
#tk{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:#0d0922cc;font:15px system-ui;color:#ffeec2}
#tk>div{width:min(380px,94%);max-height:92%;overflow:auto;padding:16px;border-radius:16px;border:2px solid #d9b56a;background:#2a1f55;text-align:center}
#tk input,#tk button{box-sizing:border-box;width:100%;margin-top:8px;padding:9px;border-radius:10px;font:16px system-ui;user-select:text}
#tk input{border:0;background:#fff;color:#222}#tk>div{touch-action:none}#tk>div *{touch-action:none}#tk button{min-height:44px}
#tk .hd{display:flex;gap:10px;align-items:center;text-align:left}#tk .hd img{width:64px;height:64px;border-radius:14px;border:2px solid #d9b56a}
#tk .tabs{display:flex;gap:4px}#tk .tabs button.on,#tk .av button.on{background:#ffcf4a;color:#3d2a2a}
#tk .r{display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left;margin-top:6px;padding:6px 8px;border-radius:8px;background:#fbefdc;color:#3d2a3f}#tk .r button{width:64px;margin:0}
#tk .av{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}#tk .av button{margin:0;padding:3px}#tk .av img{width:100%}
#tk button{border:1px solid #d9b56a;background:#4a3590;color:#fff}`;
  css.textContent += `
#tk#tk{background:#140c2ecc}
#tk#tk>div{width:min(500px,94%);padding:12px;background:#fbefdc;color:#3d2a3f;border:4px solid #2e1445;border-radius:22px;box-shadow:inset 0 0 0 3px #c9a06b,0 10px 30px #0008;display:grid;grid-template-columns:1fr 1fr;gap:8px;align-content:start}
#tk#tk>div>*{grid-column:1/-1;margin:0}
#tk#tk>div>b,#tk#tk .hd{background:linear-gradient(#5f388c,#42215f);color:#ffe9b0;border:2px solid #c9a06b;border-radius:14px;padding:10px;box-shadow:0 3px 0 #2e1445}
#tk#tk>div>b{font-size:20px;text-shadow:0 2px 0 #2e1445}
#tk#tk .hd b{font-size:19px}
#tk#tk input{background:#fffaf0;border:2px solid #e3c48f;border-radius:12px;text-align:center;color:#3d2a3f;min-height:44px}
#tk#tk input:focus{border-color:#7b4fb0;outline:none}
#tk#tk button{background:linear-gradient(#5b477a,#453460);border:2px solid #c9a06b;border-radius:14px;color:#fff6e8;font-weight:700;box-shadow:0 4px 0 #2e2142;margin-bottom:4px}
#tk#tk button:active{transform:translateY(3px);box-shadow:0 1px 0 #2e2142}
#tk#tk button[data-a=in],#tk#tk button[data-a=name],#tk#tk .tabs button.on{background:linear-gradient(#ffdc6e,#ffc22e);border-color:#fff0b0;color:#3d2a2a}
#tk#tk button[data-a=in],#tk#tk button[data-a=up]{grid-column:auto}
#tk#tk .tabs{display:flex}
#tk#tk .r{background:#fffaf0;border:2px solid #ecd6ac}
#tk#tk .av{grid-template-columns:repeat(6,1fr)}#tk#tk .hd{padding:6px}#tk#tk .hd img{width:48px;height:48px}#tk#tk .av button{margin:0;padding:2px}#tk#tk .av button.on{background:#ffcf4a;border-color:#fff0b0}
#tk#tk p{text-align:center}#tk#tk p:empty{display:none}
`;
  document.head.appendChild(css);

  const open = () => {
    const o = document.createElement('div');
    o.id = 'tk';
    o.innerHTML = '<div></div>';
    document.body.appendChild(o);
    const box = o.firstChild;
    const close = '<button data-a="x">Đóng</button>';
    const form = (note) => {
      box.innerHTML = '<b>Tài khoản</b><input id="tku" placeholder="Tên đăng nhập" maxlength="16" autocapitalize="none"><input id="tkp" type="password" placeholder="Mật khẩu (từ 6 ký tự)"><p id="tkm"></p><button data-a="in">Đăng nhập</button><button data-a="up">Tạo tài khoản</button>' + close;
      box.querySelector('#tkm').textContent = note || '';
    };
    let P = null, tab = 'hs', msg = '';
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';');
    const ACH = [
      ['first', 'Tân binh', 'Chiến đấu', 'Chơi xong 1 ván', (p) => (p.win || 0) + (p.lose || 0), 1],
      ['win10', 'Dũng sĩ làng', 'Chiến đấu', 'Thắng 10 ván', (p) => p.win || 0, 10],
      ['streak3', 'Bất bại', 'Chiến đấu', 'Thắng 3 ván liên tiếp', (p) => p.best || 0, 3],
      ['vill5', 'Người giữ làng', 'Sinh tồn', 'Thắng 5 ván phe Dân', (p) => p.vwin || 0, 5],
      ['wolf5', 'Sói đầu đàn', 'Ma Sói', 'Thắng 5 ván phe Sói', (p) => p.wwin || 0, 5],
    ];
    const row = (a, b) => `<div class="r"><span>${a}</span><b>${b}</b></div>`;
    const draw = () => {
      const p = P, n = (p.win || 0) + (p.lose || 0), title = ACH.find((a) => a[0] === p.title), avs = window.msAvatars();
      let h = `<div class="hd"><img src="${avs[p.av] || avs[0]}" alt=""><div><b>${esc(p.name)}</b><br>${title ? title[1] : 'Chưa có danh hiệu'}</div></div><div class="tabs">` +
        [['hs', 'Hồ sơ'], ['tt', 'Thành tích'], ['kd', 'Kho đồ']].map(([k, t]) => `<button data-a="tab" data-v="${k}" class="${k === tab ? 'on' : ''}">${t}</button>`).join('') + '</div>' +
        (msg ? `<p>${msg}</p>` : '');
      if (tab === 'hs') {
        const roles = {}, list = Object.entries(p.matches || {}).sort((a, b) => b[0] - a[0]);
        list.forEach(([, m]) => (roles[m.role] = (roles[m.role] || 0) + 1));
        const top = Object.keys(roles).sort((a, b) => roles[b] - roles[a])[0];
        h += `<input id="tkn" maxlength="14" value="${esc(p.name)}"><button data-a="name">Đổi tên</button><button data-a="copy">Sao chép ID người chơi</button>` +
          row('Số ván', n) + row('Thắng / thua', `${p.win || 0} / ${p.lose || 0}`) + row('Tỷ lệ thắng', n ? Math.round(((p.win || 0) * 100) / n) + '%' : 'Chưa có') +
          row('Phe Dân (thắng/ván)', `${p.vwin || 0}/${p.vill || 0}`) + row('Phe Sói (thắng/ván)', `${p.wwin || 0}/${p.ww || 0}`) +
          row('Chuỗi thắng tốt nhất', p.best || 0) + row('Vai hay chơi', top ? esc(top) : 'Chưa có') + '<p><b>Lịch sử gần đây</b></p>' +
          (list.slice(0, 20).map(([t, m]) => row(`${new Date(+t).toLocaleDateString('vi-VN')}, ${esc(m.role)} (${m.wolf ? 'Sói' : 'Dân'})`, m.win ? 'Thắng' : 'Thua')).join('') || '<p>Chưa có ván nào được ghi.</p>') +
          '<button data-a="out">Đăng xuất</button>';
      } else if (tab === 'tt') {
        h += ACH.map(([id, name, group, desc, f, need]) => {
          const v = Math.min(f(p), need);
          return row(`<b>${name}</b><br>${group}: ${desc}`, v < need ? `${v}/${need}` : `<button data-a="title" data-v="${id}">${p.title === id ? 'Tháo' : 'Dùng'}</button>`);
        }).join('');
      } else {
        h += '<p>Avatar đang sở hữu</p><div class="av">' + avs.map((u, i) => `<button data-a="av" data-v="${i}" class="${i === p.av ? 'on' : ''}"><img src="${u}" alt="Avatar ${i + 1}"></button>`).join('') +
          '</div><p>Khung, trang phục, biểu cảm: chưa có vật phẩm.</p>';
      }
      box.innerHTML = h + close;
    };
    const me = async () => {
      box.textContent = 'Đang tải…';
      try { P = await pull(); draw(); }
      catch (e) {
        box.innerHTML = '<p></p><button data-a="retry">Thử lại</button><button data-a="out">Đăng xuất</button>' + close;
        box.querySelector('p').textContent = navigator.onLine ? 'Không tải được hồ sơ. Thử lại nhé.' : 'Đang mất mạng.';
      }
    };
    const save = async (data) => {
      msg = 'Đang lưu…'; draw();
      try {
        await cloud('PATCH', data);
        Object.assign(P, data);
        window.msSetProfile(P.name, P.av);
        msg = 'Đã lưu.';
      } catch (e) { msg = 'Chưa lưu được, kiểm tra mạng.'; }
      draw();
    };
    const act = (a, v) => {
      if (a === 'retry') me();
      else if (a === 'tab') { tab = v; msg = ''; draw(); }
      else if (a === 'av') save({ av: +v });
      else if (a === 'title') save({ title: P.title === v ? '' : v });
      else if (a === 'name') {
        const name = box.querySelector('#tkn').value.trim();
        if (name.length < 2 || /[<>]/.test(name)) { msg = 'Tên cần 2–14 ký tự, không có < >.'; draw(); } else save({ name });
      } else if (a === 'copy') {
        const old = () => { const t = document.createElement('textarea'); t.value = acc.uid; box.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); msg = ok ? 'Đã sao chép ID.' : 'ID: ' + acc.uid; draw(); };
        navigator.clipboard ? navigator.clipboard.writeText(acc.uid).then(() => { msg = 'Đã sao chép ID.'; draw(); }, old) : old();
      } else return false;
      return true;
    };
    box.onclick = async (ev) => {
      const el = ev.target.closest('[data-a]');
      if (!el) return;
      const a = el.dataset.a;
      if (a !== 'x' && act(a, el.dataset.v) !== false) return;
      if (a === 'x') return o.remove();
      if (a === 'out') { acc = null; token = ''; put('msAcc', null); return form('Đã đăng xuất.'); }
      const user = box.querySelector('#tku').value.trim().toLowerCase(), password = box.querySelector('#tkp').value;
      const say = (t) => (box.querySelector('#tkm').textContent = t);
      if (!/^[a-z0-9_]{3,16}$/.test(user)) return say('Tên dùng 3–16 chữ không dấu, số hoặc _');
      if (password.length < 6) return say('Mật khẩu cần ít nhất 6 ký tự.');
      say('Đang xử lý…');
      try {
        const j = await post('https://identitytoolkit.googleapis.com/v1/accounts:' + (a === 'up' ? 'signUp' : 'signInWithPassword') + '?key=' + CFG.apiKey,
          { email: user + '@masoi.local', password, returnSecureToken: true });
        acc = { uid: j.localId, user, refresh: j.refreshToken };
        token = j.idToken; until = Date.now() + 3e6;
        put('msAcc', acc);
        me();
      } catch (e) { say(e.message); }
    };
    if (!ready) box.innerHTML = '<p>Chưa kết nối máy chủ tài khoản. Bạn vẫn chơi được như khách.</p>' + close;
    else if (acc) me();
    else form();
  };

  const b = document.createElement('button');
  b.id = 'tkb';
  b.textContent = 'Tài khoản';
  b.onclick = (e) => { e.stopPropagation(); open(); };
  /* menu chính được vẽ lại mỗi lần quay về, nên phải gắn lại nút */
  const menu = document.getElementById('mm');
  const keep = () => { if (menu.querySelector('#mmn') && !b.isConnected) menu.appendChild(b); };
  new MutationObserver(keep).observe(menu, { childList: true });
  keep();
  if (ready && acc) pull().catch(() => {});
})();
