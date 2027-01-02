/* ===== HẬU KỲ: chép khung hình vừa vẽ rồi vẽ lại qua một shader ===== */
(() => {
  const ROWS = [
    ['bloom', 'Tỏa sáng', [[0, 'Tắt'], [0.5, 'Nhẹ'], [1, 'Mạnh']]],
    ['vig', 'Viền tối', [[0, 'Tắt'], [0.35, 'Nhẹ'], [0.65, 'Đậm']]],
    ['sat', 'Màu sắc', [[0.75, 'Nhạt'], [1, 'Gốc'], [1.18, 'Rực']]],
    ['con', 'Tương phản', [[0.9, 'Thấp'], [1, 'Gốc'], [1.08, 'Cao']]],
    ['bri', 'Độ sáng', [[0.9, 'Tối'], [1, 'Gốc'], [1.15, 'Sáng']]],
    ['temp', 'Tông màu', [[-1, 'Lạnh'], [0, 'Gốc'], [1, 'Ấm']]],
    ['grain', 'Hạt phim', [[0, 'Tắt'], [0.05, 'Nhẹ'], [0.1, 'Đậm']]],
  ];
  const DEF = { bloom: 0, vig: 0, sat: 1, con: 1, bri: 1, temp: 0, grain: 0 };
  let C = { ...DEF };
  try { Object.assign(C, JSON.parse(localStorage.getItem('msFx') || '{}')); } catch (e) {}

  let tex, mat, scene, cam, size, px;
  window.msFX = (R) => {
    if (Object.keys(DEF).every((k) => C[k] === DEF[k])) return;
    const T = window.THREE;
    if (!mat) {
      size = new T.Vector2(); px = new T.Vector2(0, 0);
      const U = { t: { value: null }, res: { value: new T.Vector2() }, time: { value: 0 } };
      for (const k in DEF) U[k] = { value: C[k] };
      mat = new T.ShaderMaterial({
        uniforms: U, depthTest: false, depthWrite: false,
        vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: `uniform sampler2D t;uniform vec2 res;uniform float time,bloom,vig,sat,con,bri,temp,grain;varying vec2 v;
void main(){
  vec3 c=texture2D(t,v).rgb;
  if(bloom>0.){
    vec3 g=vec3(0.);
    for(int i=0;i<12;i++){
      float a=float(i)*.5236;
      float r=mod(float(i),2.)<.5?5.:11.;
      g+=max(texture2D(t,v+vec2(cos(a),sin(a))*r*res.y/540./res).rgb-.82,0.);
    }
    c+=g/12.*bloom*1.6;
  }
  c*=bri;
  c=(c-.5)*con+.5;
  c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,sat);
  c*=vec3(1.+.08*temp,1.,1.-.1*temp);
  c*=1.-vig*smoothstep(.3,.75,distance(v,vec2(.5)));
  c+=(fract(sin(dot(v*res+fract(time),vec2(12.9898,78.233)))*43758.5453)-.5)*grain;
  gl_FragColor=vec4(c,1.);
}`,
      });
      scene = new T.Scene();
      const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat);
      quad.frustumCulled = false;
      scene.add(quad);
      cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    }
    R.getDrawingBufferSize(size);
    if (!tex || tex.image.width !== size.x || tex.image.height !== size.y) {
      tex && tex.dispose();
      tex = new T.DataTexture(null, size.x, size.y, T.RGBFormat);
      tex.minFilter = tex.magFilter = T.LinearFilter;
      mat.uniforms.t.value = tex;
      mat.uniforms.res.value.copy(size);
    }
    R.copyFramebufferToTexture(px, tex);
    mat.uniforms.time.value = performance.now() / 1000;
    R.render(scene, cam);
  };

  const rows = () =>
    '<div class="gxl"><b>Hậu kỳ</b><div class="seg"><button data-p="off">Đặt về gốc</button><button data-p="cine">Điện ảnh</button></div></div>' +
    ROWS.map((q) => '<div class="gxl"><b>' + q[1] + '</b><div class="seg">' +
      q[2].map((o) => `<button data-p="${q[0]}" data-v="${o[0]}" class="${C[q[0]] === o[0] ? 'on' : ''}">${o[1]}</button>`).join('') +
      '</div></div>').join('');
  const base = window.msGfxRows;
  window.msGfxRows = () => base().replace(/<\/div>$/, '<div id="fxr" style="display:contents">' + rows() + '</div></div>');

  window.msFxRows = rows;

  /* bảng trong ván: tự kéo để cuộn, vì game có thể đang bị xoay 90 độ */
  const st = document.createElement('style');
  st.textContent = `html body #ig [data-pane=do]{max-height:42vh;overflow-y:auto;overscroll-behavior:contain}
html body #ig [data-pane=do],html body #ig [data-pane=do] *{touch-action:none!important}
html body #ig #fxr .gxl{display:flex;align-items:center;gap:6px;margin-top:6px}
html body #ig#ig#ig #fxr .gxl>b{display:block!important;width:84px!important;flex:none!important;margin:0!important;padding:0!important;font:600 12px system-ui!important;text-align:left!important;background:none!important;border:0!important;border-image:none!important;box-shadow:none!important;color:#3d2a3f!important;text-shadow:none!important}
html body #ig #fxr .seg{flex:1;display:flex;gap:4px}
html body #ig #fxr button{flex:1;min-width:0!important;min-height:0!important;height:28px!important;margin:0!important;padding:0!important;font:600 12px system-ui!important}`;
  document.head.appendChild(st);
  let pane = null, y = 0, moved = 0;
  addEventListener('pointerdown', (e) => { pane = e.target.closest && e.target.closest('#ig [data-pane=do],#tk>div'); y = e.clientY; moved = 0; }, true);
  addEventListener('pointermove', (e) => {
    if (!pane) return;
    const d = y - e.clientY;
    moved += Math.abs(d);
    pane.scrollTop += d;
    y = e.clientY;
    if (moved > 8) window.msDragT = Date.now(); /* kéo thì không tính là bấm */
  }, true);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => (pane = null), true);

  addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#fxr [data-p]');
    if (!b) return;
    e.stopImmediatePropagation();
    const k = b.dataset.p;
    if (k === 'off') C = { ...DEF };
    else if (k === 'cine') C = { bloom: 0.5, vig: 0.35, sat: 1.18, con: 1.08, bri: 1, temp: 1, grain: 0 };
    else C[k] = +b.dataset.v;
    if (mat) for (const n in DEF) mat.uniforms[n].value = C[n];
    try { localStorage.setItem('msFx', JSON.stringify(C)); } catch (er) {}
    document.getElementById('fxr').innerHTML = rows();
  }, true);
})();
