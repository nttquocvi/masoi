  /* ---------- layout (pixel coords of the reference map) ---------- */
  const P = (px, py) => [(px - 768) / 8, (py - 512) / 6];
  const path = (a) => a.map((p) => P(p[0], p[1]));
  const PATHS = [
    [
      [230, 290],
      [360, 320],
      [520, 325],
      [660, 350],
      [780, 300],
    ],
    [
      [320, 450],
      [430, 525],
      [520, 525],
      [660, 520],
      [780, 520],
    ],
    [
      [780, 520],
      [690, 610],
      [590, 645],
      [500, 700],
      [460, 830],
      [330, 780],
      [330, 720],
    ],
    [
      [780, 520],
      [900, 620],
      [1000, 660],
      [1130, 665],
    ],
    [
      [780, 300],
      [780, 390],
      [780, 520],
    ],
    [
      [780, 520],
      [910, 420],
      [1000, 330],
      [1100, 260],
      [1215, 245],
    ],
    [
      [780, 520],
      [800, 650],
      [870, 790],
      [950, 740],
      [1000, 660],
    ],
    [
      [900, 430],
      [990, 500],
      [1080, 465],
    ],
  ].map(path);
  const RIVER = path([
    [490, 290],
    [520, 345],
    [600, 390],
    [545, 470],
    [500, 560],
    [560, 620],
    [660, 720],
    [780, 800],
    [880, 870],
    [900, 960],
    [910, 1060],
  ]);
  const LAKE = { x: P(1210, 445)[0], z: P(1210, 445)[1], a: 25, b: 16 };
  const seg = (x, z, a, b) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
  };
  const along = (x, z, l) => {
    let d = 1e9;
    for (let i = 1; i < l.length; i++) d = Math.min(d, seg(x, z, l[i - 1], l[i]));
    return d;
  };
  const pathD = (x, z) => Math.min(...PATHS.map((l) => along(x, z, l)));
  const waterD = (x, z) =>
    Math.min(
      along(x, z, RIVER) - 3.6,
      (Math.hypot((x - LAKE.x) / LAKE.a, (z - LAKE.z) / LAKE.b) - 1) * LAKE.b,
    );
  const edge = (x, z) => Math.hypot(x / 94, z / 80) + Math.sin(Math.atan2(z, x) * 9) * 0.02;
  const sm = (a, b, v) => {
    const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const HILLS = [
    [...P(260, 250), 15, 5],
    [...P(780, 230), 20, 5],
    [...P(1215, 200), 16, 5],
  ];
  const hill = (x, z) =>
    HILLS.reduce((h, k) => Math.max(h, k[3] * sm(k[2], k[2] * 0.5, Math.hypot(x - k[0], z - k[1]))), 0);
  const PLAZA = P(780, 520);
  const onBridge = (x, z) =>
    planks.some((q) => {
      const dx = x - q[0],
        dz = z - q[1],
        s = Math.sin(q[2]),
        c = Math.cos(q[2]);
      return Math.abs(dx * s + dz * c) < 0.85 && Math.abs(dx * c - dz * s) < 2.1;
    });
  const planks = [];

  /* ---------- ground: hand-painted texture ---------- */
  {
    const K = 8,
      W = 210 * K,
      H = 180 * K,
      cv = document.createElement('canvas');
    const q2 = R.capabilities.maxTextureSize >= 4096 ? 2 : 1;
    cv.width = W * q2;
    cv.height = H * q2;
    const c = cv.getContext('2d');
    c.scale(q2, q2);
    let gs = 99;
    const r = () => (gs = (gs * 16807) % 2147483647) / 2147483647;
    const X = (x) => (x + 105) * K,
      Z = (z) => (z + 90) * K;
    const dot = (x, z, rad, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.arc(X(x), Z(z), rad * K, 0, 7);
      c.fill();
    };
    const soft = (x, z, rad, rgb, a) => {
      const g = c.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), rad * K);
      g.addColorStop(0, `rgba(${rgb},${a})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.fillRect(X(x - rad), Z(z - rad), rad * 2 * K, rad * 2 * K);
    };
    const stroke = (pts, w, col) => {
      c.strokeStyle = col;
      c.lineWidth = w * K;
      c.lineCap = c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(X(pts[0][0]), Z(pts[0][1]));
      for (let n = 1; n < pts.length - 1; n++)
        c.quadraticCurveTo(
          X(pts[n][0]),
          Z(pts[n][1]),
          X((pts[n][0] + pts[n + 1][0]) / 2),
          Z((pts[n][1] + pts[n + 1][1]) / 2),
        );
      const e = pts[pts.length - 1];
      c.lineTo(X(e[0]), Z(e[1]));
      c.stroke();
    };
    const any = () => [r() * 200 - 100, r() * 170 - 85];
    c.fillStyle = '#4f8a57';
    c.fillRect(0, 0, W, H);
    const tones = ['122,170,88', '46,104,84', '98,150,80', '70,96,120'];
    for (let n = 0; n < 900; n++) {
      const [x, z] = any();
      soft(x, z, 3 + r() * 8, tones[n % 4], 0.45);
    }
    c.lineWidth = 2;
    c.lineCap = 'round';
    for (let n = 0; n < 9000; n++) {
      const [x, z] = any();
      c.strokeStyle = n % 3 ? 'rgba(160,205,105,.3)' : 'rgba(32,80,66,.3)';
      c.beginPath();
      c.moveTo(X(x), Z(z));
      c.lineTo(X(x) + r() * 3 - 1.5, Z(z) - 2 - r() * 3);
      c.stroke();
    }
    /* stone tone on hill slopes */
    HILLS.forEach((k) => {
      const g = c.createRadialGradient(X(k[0]), Z(k[1]), k[2] * 0.45 * K, X(k[0]), Z(k[1]), k[2] * 1.05 * K);
      g.addColorStop(0, 'rgba(139,125,168,0)');
      g.addColorStop(0.25, '#8b7da8');
      g.addColorStop(0.75, '#7d719c');
      g.addColorStop(1, 'rgba(125,113,156,0)');
      c.fillStyle = g;
      dot(k[0], k[1], k[2] * 1.05, g);
    });
    /* dirt paths with ragged edges and pebbles */
    PATHS.forEach((l) => stroke(l, 5.4, 'rgba(92,82,66,.45)'));
    PATHS.forEach((l) => stroke(l, 4.3, '#bd9570'));
    PATHS.forEach((l) => stroke(l, 2.8, '#d4ae83'));
    PATHS.forEach((l) => {
      for (let n = 1; n < l.length; n++) {
        const a = l[n - 1],
          b = l[n],
          len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let t = 0; t < len * 2; t++) {
          const u = r(),
            x = a[0] + (b[0] - a[0]) * u,
            z = a[1] + (b[1] - a[1]) * u;
          dot(
            x + r() * 5 - 2.5,
            z + r() * 5 - 2.5,
            0.06 + r() * 0.1,
            ['#e8cba3', '#a57f62', '#c9b6a4'][t % 3],
          );
        }
      }
    });
    /* plaza: ring of stone tiles */
    const [px, pz] = PLAZA;
    dot(px, pz, 13.6, '#6f627f');
    for (let ring = 0; ring < 6; ring++) {
      const r0 = ring * 2.1 + 0.9,
        r1 = r0 + 1.85,
        count = 6 + ring * 7;
      for (let n = 0; n < count; n++) {
        const a0 = (n / count) * 6.283 + ring * 0.3,
          a1 = a0 + 6.283 / count - 0.13 / r1;
        c.fillStyle = ['#b9aac4', '#a999b8', '#c6b7cc', '#b0a0bd'][(n + ring * 3) % 4];
        c.beginPath();
        c.arc(X(px), Z(pz), r1 * K, a0, a1);
        c.arc(X(px), Z(pz), r0 * K, a1, a0, true);
        c.fill();
      }
    }
    soft(px, pz - 4, 13, '255,205,120', 0.4);
    /* shores, river bed and lake */
    const lakeAt = (grow, col) => {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(X(LAKE.x), Z(LAKE.z), (LAKE.a + grow) * K, (LAKE.b + grow) * K, 0, 0, 7);
      c.fill();
    };
    stroke(RIVER, 10.5, '#7d7392');
    lakeAt(2, '#7d7392');
    stroke(RIVER, 7.6, '#2c5c96');
    lakeAt(0, '#2c5c96');
    stroke(RIVER, 3.5, '#21477c');
    /* warm light pools around buildings */
    [
      [140, 385],
      [335, 385],
      [450, 375],
      [140, 490],
      [450, 450],
      [1055, 595],
      [1140, 605],
      [1225, 615],
      [1040, 825],
      [260, 240],
    ].forEach((q) => {
      const [x, z] = P(...q);
      soft(x, z, 6, '214,170,120', 0.85);
      soft(x, z + 3, 6, '255,200,110', 0.35);
    });
    /* rock beyond the cliff edge */
    for (let y = 0; y < H; y += 6)
      for (let x = 0; x < W; x += 6) {
        const e = edge(x / K - 105, y / K - 90);
        if (e > 0.99) {
          c.fillStyle = '#6f618f';
          c.fillRect(x, y, 7, 7);
        }
      }
    const gw = Math.min(cv.width, [1680, 2048, 2520][level()]),
      gc = document.createElement(`canvas`);
    gc.width = gw;
    gc.height = Math.round((cv.height * gw) / cv.width);
    gc.getContext(`2d`).drawImage(cv, 0, 0, gc.width, gc.height);
    const tex = new V.CanvasTexture(gc);
    tex.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy());
    const g = new V.PlaneGeometry(210, 180, 210, 180);
    g.rotateX(-Math.PI / 2);
    const q = g.attributes.position,
      col = [];
    for (let n = 0; n < q.count; n++) {
      const x = q.getX(n),
        z = q.getZ(n),
        e = edge(x, z);
      let h = hill(x, z) - 3 * sm(0.8, -0.8, waterD(x, z));
      if (e > 1) h = -40;
      q.setY(n, h);
      const k = e > 1 ? 0.6 : 1;
      col.push(k, k, k);
    }
    g.setAttribute('color', new V.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    const m = new V.Mesh(g, new V.MeshToonMaterial({ map: tex, vertexColors: true, gradientMap: grad }));
    m.receiveShadow = true;
    S.add(m);
  }
  const water = new V.MeshBasicMaterial({ color: 0x56a0e0 });
  const waterTime = { value: 0 };
  {
    const W = 420,
      H = 360,
      data = new Uint8Array(W * H * 4);
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const d = (0.3 - waterD((i + 0.5) / 2 - 105, (j + 0.5) / 2 - 90)) / 4,
          n = (j * W + i) * 4;
        data[n] = 255 * Math.max(0, Math.min(1, d));
        data[n + 3] = 255;
      }
    const map = new V.DataTexture(data, W, H, V.RGBAFormat);
    map.magFilter = map.minFilter = V.LinearFilter;
    map.needsUpdate = true;
    water.onBeforeCompile = (sh) => {
      sh.uniforms.uT = waterTime;
      sh.uniforms.uDepth = { value: map };
      sh.vertexShader =
        'varying vec3 vW;varying float vFlat;\n' +
        sh.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n vW=(modelMatrix*vec4(position,1.)).xyz;vFlat=abs(normalize(mat3(modelMatrix)*normal).y);',
        );
      sh.fragmentShader =
        'uniform float uT;uniform sampler2D uDepth;varying vec3 vW;varying float vFlat;\n' +
        sh.fragmentShader.replace(
          'vec4 diffuseColor = vec4( diffuse, opacity );',
          `vec4 diffuseColor=vec4(diffuse,opacity);
 {vec3 base=diffuse,lite=diffuse*1.5+.18;vec2 p=vW.xz;
 if(vFlat>.5){float d=texture2D(uDepth,(p+vec2(105.,90.))/vec2(210.,180.)).r*4.;
  vec3 c=mix(base*vec3(1.05,1.3,1.12),base*vec3(.62,.74,.92),smoothstep(.2,3.2,d));
  float w=sin(p.x*.9+uT*1.1+sin(p.y*.7+uT*.6)*1.6)+sin(p.y*1.3-uT*.9+sin(p.x*.5)*2.);
  c=mix(c,lite,smoothstep(.13,.04,abs(w-.7))*.35);
  float g=sin(p.x*2.3+uT*1.7)*sin(p.y*2.9-uT*1.3)*sin((p.x+p.y)*.8+uT);
  c=mix(c,vec3(1.),smoothstep(.72,.86,g)*diffuse.b*.8);
  float wob=sin(p.x*1.7+p.y*1.9+uT*2.)*.12;
  float foam=max(smoothstep(.55,.35,d+wob),smoothstep(.14,.04,abs(d+wob-1.05-.2*sin(uT*1.4)))*.6);
  diffuseColor.rgb=mix(c,lite+.12*diffuse.b,foam);
 }else{float s=sin((p.x+p.y)*4.+sin(vW.y*.7+uT*4.))*sin(vW.y*1.1+uT*7.+p.x*2.);
  diffuseColor.rgb=mix(base,lite,smoothstep(.15,.6,s));}}`,
        );
    };
  }
  function flat(geo, x, y, z) {
    const m = new V.Mesh(geo, water);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    S.add(m);
    return m;
  }
  const lake = flat(new V.CircleGeometry(1, 40), LAKE.x, -0.8, LAKE.z);
  lake.scale.set(LAKE.a + 1, LAKE.b + 1, 1);
  for (let i = 1; i < RIVER.length; i++) {
    const a = RIVER[i - 1],
      b = RIVER[i];
    if (edge(...a) > 1) continue;
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const m = flat(new V.PlaneGeometry(Math.hypot(dx, dz), 8), (a[0] + b[0]) / 2, -0.82, (a[1] + b[1]) / 2);
    m.rotation.z = Math.atan2(-dz, dx);
    flat(new V.CircleGeometry(4, 16), a[0], -0.83, a[1]);
  }
  const foam = [];
  function fall(px, py, top, bot, w) {
    const [x, z] = P(px, py);
    const m = new V.Mesh(new V.PlaneGeometry(w, top - bot), water);
    m.position.set(x, (top + bot) / 2, z);
    S.add(m);
    for (let i = 0; i < 14; i++) {
      const d = new V.Mesh(new V.BoxGeometry(0.25, 1.6, 0.1), new V.MeshBasicMaterial({ color: 0xe8fbff }));
      d.position.set(x + (Math.random() - 0.5) * w, 0, z + 0.2);
      S.add(d);
      foam.push({ d, top, bot, o: Math.random() });
    }
  }
  fall(490, 290, 10, -1, 6);
  fall(1305, 300, 8, -1, 5);
  fall(900, 975, -0.8, -20, 9);

