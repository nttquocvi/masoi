(function () {
  if (!window.THREE) {
    document.getElementById('err').textContent = 'Không tải được Three.js. Hãy kiểm tra mạng rồi mở lại.';
    return;
  }
  const V = THREE,
    $ = (id) => document.getElementById(id);
  const UA = /Android (\d+)([^)]*)/.exec(navigator.userAgent);
  const WEAK = navigator.deviceMemory <= 4 || !!(UA && +UA[1] <= 10 && !/^; K\b/.test(UA[2]));
  const MOBILE = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  const DETAIL = [],
    detail = () =>
      DETAIL.forEach(([m, full]) => {
        if (full > 0) m.count = Math.ceil(full / [4, 2, 1][CU.veg ?? (LOW ? 0 : 2)]);
        else if (full === 0) m.visible = CU.line ?? !LOW;
      });
  let CU = {};
  try {
    CU = JSON.parse(localStorage.getItem('msGfxC') || '{}');
  } catch (e) {}
  window.msC = CU;
  let GM = 'auto';
  try {
    GM = localStorage.getItem('msGfx') || 'auto';
  } catch (e) {}
  const level = () =>
    window.msBoot
      ? 0
      : GM === 'auto'
        ? WEAK
          ? 0
          : MOBILE && !((navigator.deviceMemory || 0) >= 8 && navigator.hardwareConcurrency >= 8)
            ? 1
            : 2
        : +GM;
  let LOW = level() === 0;
  const gfxRatio = () => Math.min(devicePixelRatio || 1, CU.res ?? [0.6, 1, 1.5][level()]);
  const R = new V.WebGLRenderer({ canvas: $('c'), antialias: level() === 2 });
  R.setPixelRatio(gfxRatio());
  R.shadowMap.enabled = CU.sh ?? !LOW;
  R.shadowMap.type = V.PCFSoftShadowMap;
  const S = new V.Scene();
  S.background = new V.Color(0x4b3a78);
  S.fog = new V.Fog(0x5a4590, 75, 190);
  const cam = new V.PerspectiveCamera(48, 1, 1, 400);
  function size() {
    R.setSize(innerWidth, innerHeight, false);
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
  }
  addEventListener('resize', size);
  size();
  const hemi = new V.HemisphereLight(0xd9c8ff, 0x3b4a55, 0.75);
  S.add(hemi);
  const sun = new V.DirectionalLight(0xffdfc0, 0.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 });
  sun.shadow.bias = -0.001;
  S.add(sun, sun.target);

  const grad = new V.DataTexture(
    new Uint8Array([110, 110, 110, 255, 185, 185, 185, 255, 255, 255, 255, 255]),
    3,
    1,
    V.RGBAFormat,
  );
  grad.needsUpdate = true;
  const toon = new V.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
  const glow = new V.MeshBasicMaterial({ vertexColors: true });
  const line = new V.MeshBasicMaterial({ color: 0x241a30, side: V.BackSide });

