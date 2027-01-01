/* mic trong phòng online: WebRTC nối thẳng máy–máy, tín hiệu đi qua dữ liệu phòng */
(() => {
  const net = window.msNet;
  if (!net) return;
  const pcs = {};
  let ac, mic, out, gNormal, gWolf, me, list = [], on = false, muted = false, inRoom = false;
  const btn = document.createElement('button');
  btn.style.cssText = 'position:fixed;left:8px;top:45%;z-index:80;display:none;border:2px solid #f0cf8a;border-radius:99px;background:#3a2b52ee;color:#fff;font:800 12px system-ui;padding:9px 12px';
  btn.textContent = '🎙️ Bật mic';
  document.body.append(btn);
  const push = () => net.again && net.again();
  /* hạ giọng: hai đầu đọc trễ, đọc chậm hơn tốc độ ghi */
  const deep = () => {
    const p = ac.createScriptProcessor(1024, 1, 1), N = 4096, W = 2048, ring = new Float32Array(N);
    let w = 0, ph = 0;
    p.onaudioprocess = (e) => {
      const i = e.inputBuffer.getChannelData(0), o = e.outputBuffer.getChannelData(0);
      for (let k = 0; k < i.length; k++) {
        ring[w] = i[k];
        ph = (ph + 0.38) % W;
        let s = 0;
        for (const d of [ph, (ph + W / 2) % W]) s += ring[(w - (d | 0) + N) % N] * Math.sin((Math.PI * d) / W) ** 2;
        o[k] = Math.tanh(s * 1.8);
        w = (w + 1) % N;
      }
    };
    return p;
  };
  const mode = () => (window.msSeats && window.msVoiceMode ? window.msVoiceMode() : 'thuong');
  /* mic theo tầm: trong NEAR nghe đủ, xa dần thì nhỏ lại, quá FAR là tắt. Sảnh chờ và họp làng nghe toàn bộ */
  const NEAR = 5, FAR = 16;
  const range = () => {
    const all = !window.msSeats || (window.msMeeting && window.msMeeting());
    const soul = mode() === 'ma';
    for (const id in pcs) {
      /* kênh linh hồn: linh hồn nghe nhau mọi khoảng cách, người sống không nghe được linh hồn */
      const dead = !!(window.msDeadPeer && window.msDeadPeer(id));
      const s = pcs[id].pc.getSenders()[0],
        want = soul && !dead ? null : out && out.stream.getAudioTracks()[0];
      if (s && s.track !== want) s.replaceTrack(want).catch(() => {});
      const d = dead ? (soul ? 0 : Infinity) : all ? 0 : net.dist ? net.dist(id) : Infinity;
      const v = Math.max(0, Math.min(1, (FAR - d) / (FAR - NEAR))) || 0;
      pcs[id].audio.muted = v === 0;
      pcs[id].audio.volume = v;
    }
  };
  const tick = () => {
    range();
    btn.style.display = inRoom ? '' : 'none';
    if (!on) return;
    const m = muted ? 'tat' : mode();
    gNormal.gain.value = m === 'thuong' || m === 'ma' ? 1 : 0;
    gWolf.gain.value = m === 'soi' ? 1 : 0;
    btn.textContent = { thuong: '🎙️ Đang nói', soi: '🐺 Giọng sói', cam: '🤫 Đêm: im lặng', ma: '👻 Kênh linh hồn', tat: '🔇 Đã tắt mic' }[m];
  };
  setInterval(tick, 150);
  const close = (id) => {
    const c = pcs[id];
    if (!c) return;
    c.pc.close();
    c.audio.srcObject = null;
    delete pcs[id];
    if (net.sg) delete net.sg[id];
  };
  const make = (id, j) => {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }),
      c = (pcs[id] = { pc, j, audio: new Audio(), t: Date.now() });
    out.stream.getTracks().forEach((t) => pc.addTrack(t, out.stream));
    pc.ontrack = (e) => {
      c.audio.srcObject = e.streams[0];
      c.audio.play().catch(() => {});
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected' && net.sg) delete net.sg[id], push();
      if (pc.connectionState === 'failed') close(id);
    };
    return c;
  };
  /* gom đủ ICE rồi mới gửi một lần (tối đa 2,5 giây) */
  const send = async (id, c, desc) => {
    await c.pc.setLocalDescription(desc);
    await new Promise((ok) => {
      if (c.pc.iceGatheringState === 'complete') return ok();
      c.pc.onicegatheringstatechange = () => c.pc.iceGatheringState === 'complete' && ok();
      setTimeout(ok, 2500);
    });
    if (pcs[id] !== c) return;
    (net.sg = net.sg || {})[id] = { d: c.pc.localDescription.type, s: c.pc.localDescription.sdp, from: net.mic, to: c.j };
    push();
  };
  const link = async () => {
    if (!on || !me) return;
    for (const id in pcs) if (!list.some((p) => p.id === id && p.mic === pcs[id].j)) close(id);
    for (const p of list) {
      if (p.me || !p.mic) continue;
      let c = pcs[p.id];
      /* kẹt quá 20 giây thì nối lại */
      if (c && c.pc.connectionState !== 'connected' && Date.now() - c.t > 20000) close(p.id), (c = null);
      const m = p.sg && p.sg[me], fresh = m && m.to === net.mic && m.from === p.mic;
      try {
        if (me < p.id) {
          if (!c) {
            c = make(p.id, p.mic);
            await send(p.id, c, await c.pc.createOffer());
          } else if (fresh && m.d === 'answer' && c.pc.signalingState === 'have-local-offer') {
            await c.pc.setRemoteDescription({ type: 'answer', sdp: m.s });
            if (net.sg) delete net.sg[p.id];
            push();
          }
        } else if (fresh && m.d === 'offer' && (!c || c.offer !== m.s)) {
          close(p.id);
          c = make(p.id, p.mic);
          c.offer = m.s;
          await c.pc.setRemoteDescription({ type: 'offer', sdp: m.s });
          await send(p.id, c, await c.pc.createAnswer());
        }
      } catch (e) {
        close(p.id);
      }
    }
  };
  const base = net.onchange;
  net.onchange = (s) => {
    inRoom = true;
    list = s.list;
    me = (list.find((p) => p.me) || {}).id;
    base && base(s);
    link();
  };
  setInterval(link, 5000);
  const quit = net.quit;
  net.quit = (...a) => {
    inRoom = on = false;
    Object.keys(pcs).forEach(close);
    net.mic = 0;
    net.sg = null;
    if (mic) mic.getTracks().forEach((t) => t.stop()), ac.close();
    mic = null;
    btn.textContent = '🎙️ Bật mic';
    return quit && quit(...a);
  };
  /* game chạy trong iframe nên phải xem địa chỉ của trang ngoài; không đọc được cũng coi là mở từ file */
  const local = () => {
    try {
      return /^(content|file):$/.test(window.parent.location.protocol);
    } catch (e) {
      return true;
    }
  };
  btn.onclick = async () => {
    if (on) return void ((muted = !muted), tick());
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw { name: 'Insecure' };
      mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      ac = new (window.AudioContext || window.webkitAudioContext)();
      await ac.resume();
      const src = ac.createMediaStreamSource(mic), p = deep();
      out = ac.createMediaStreamDestination();
      gNormal = ac.createGain();
      gWolf = ac.createGain();
      gNormal.gain.value = gWolf.gain.value = 0;
      src.connect(gNormal).connect(out);
      src.connect(p).connect(gWolf).connect(out);
      on = true;
      muted = false;
      net.mic = 1 + Math.floor(Math.random() * 1e9);
      tick();
      push();
      link();
    } catch (e) {
      if (mic) mic.getTracks().forEach((t) => t.stop()), (mic = null);
      btn.textContent =
        e.name === 'NotReadableError' ? '🚫 Mic đang bị app khác dùng' :
        local() || e.name === 'Insecure' ? '🚫 Cần mở bằng link https' :
        e.name === 'NotAllowedError' ? '🚫 Hãy cho phép quyền mic' : '🚫 Lỗi mic: ' + e.name;
    }
  };
})();
