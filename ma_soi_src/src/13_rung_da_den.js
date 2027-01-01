  /* ---------- forest, rocks, lamps (instanced) ---------- */
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const DOORS = [
    {
      name: 'Nhà Dân',
      p: [335, 385],
      dz: 5,
      task: 'fire',
      label: 'Nhóm lò sưởi',
      floor: 0x9a6a4a,
      wall: 0xc9a27a,
    },
    {
      name: 'Nhà Kho',
      p: [1140, 605],
      dz: 5.2,
      task: 'crate',
      label: 'Kiểm kho',
      floor: 0x7d5a44,
      wall: 0xa9784f,
    },
    {
      name: 'Tháp Canh',
      p: [260, 240],
      dz: 4.5,
      task: 'beacon',
      label: 'Thắp đèn hiệu',
      floor: 0x6f627f,
      wall: 0x8d81a8,
    },
    {
      name: 'Đền Dưới Rễ',
      p: [1215, 195],
      dz: 3,
      task: 'rune',
      label: 'Đánh thức cổ ngữ',
      floor: 0x554a70,
      wall: 0x6f618f,
    },
  ];
  DOORS.forEach((d, i) => {
    const q = P(...d.p);
    d.x = q[0];
    d.z = q[1] + d.dz;
    d.rx = 600 + i * 40;
    d.rz = 0;
  });
  const KIND = {
    pine: [
      cyl(0x6b4636, 0.35, 0.45, 1.4, 0, 0.7, 0),
      cone(0x1f5c4c, 1.9, 2.6, 0, 2.4, 0),
      cone(0x2a6e55, 1.5, 2.3, 0, 3.8, 0),
      cone(0x388562, 1.05, 2, 0, 5.1, 0),
    ],
    sakura: [
      cyl(0x6e4654, 0.3, 0.55, 3, 0, 1.5, 0),
      ball(0xe59be4, 1.9, 0, 4, 0),
      ball(0xffc4ea, 1.3, 1.4, 3.5, 0.3),
      ball(0xf2b0ec, 1.3, -1.3, 3.6, 0),
    ],
    rock: [{ g: new V.DodecahedronGeometry(1.6, 0).scale(1, 1.5, 1).translate(0, 1, 0), c: 0x8579a6 }],
    shroom: [cyl(0xf1e2ff, 0.2, 0.3, 1.2, 0, 0.6, 0), cone(0xc46bff, 1, 0.9, 0, 1.5, 0)],
    fence: [box(0x8a5c42, 0.3, 1.2, 0.3, 0, 0.6, 0), box(0x8a5c42, 1.8, 0.18, 0.15, 0, 0.85, 0)],
    lamp: [
      cyl(0x8d81a8, 0.4, 0.55, 0.4, 0, 0.2, 0, 6),
      box(0x4a3440, 0.22, 2.2, 0.22, 0, 1.4, 0),
      box(0x4a3440, 0.75, 0.12, 0.75, 0, 2.3, 0),
      cone(0x4a3440, 0.65, 0.5, 0, 3.28, 0, 4),
    ],
  };
  const put = {};
  const add = (k, x, z, s, r, y) =>
    (put[k] = put[k] || []).push([x, y !== undefined ? y : hill(x, z), z, s, r || 0]);
  const clearOf = (x, z, r) =>
    !DOORS.some((d) => Math.hypot(x - d.x, z - d.z) < 5) &&
    pathD(x, z) > 2 + r &&
    waterD(x, z) > 1 + r &&
    Math.hypot(x - PLAZA[0], z - PLAZA[1]) > 15 &&
    !solids.some((s) => Math.hypot(x - s[0], z - s[1]) < s[2] + r + 1);
  const lampAt = [];
  const lampPost = (x, z, force) => {
    if (
      !force &&
      (pathD(x, z) < 2.4 ||
        waterD(x, z) < 1.5 ||
        Math.hypot(x - PLAZA[0], z - PLAZA[1]) < 15.5 ||
        solids.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2] + 0.6) ||
        DOORS.some((d) => Math.hypot(x - d.x, z - d.z) < 4) ||
        lampAt.some((q) => Math.hypot(x - q[0], z - q[2]) < 10))
    )
      return;
    add('lamp', x, z, 1);
    lampAt.push([x, hill(x, z), z]);
    solid(x, z, 0.4);
  };
  /* 8 posts evenly round the bell square, a pair at each door and bridge end */
  for (let n = 0; n < 8; n++) {
    const a = (n / 8) * 6.283 + 0.39,
      x = PLAZA[0] + Math.cos(a) * 13,
      z = PLAZA[1] + Math.sin(a) * 13;
    if (pathD(x, z) > 2.2) lampPost(x, z, true);
  }
  DOORS.forEach((d) => [-3, 3].forEach((o) => lampPost(d.x + o, d.z, true)));
  /* bridge ends first: always a matched pair, stepped back until both posts are on dry land */
  PATHS.forEach((l) => {
    let wet = false;
    for (let i = 1; i < l.length; i++) {
      const a = l[i - 1],
        b = l[i],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]),
        ux = (b[0] - a[0]) / len,
        uz = (b[1] - a[1]) / len;
      for (let t = 0; t < len; t += 1) {
        const x = a[0] + ux * t,
          z = a[1] + uz * t,
          w = waterD(x, z) < 1;
        if (w !== wet) {
          for (let k = 2.5; k <= 9; k += 0.5) {
            const back = w ? -k : k,
              pair = [-3.3, 3.3].map((o) => [x + ux * back - uz * o, z + uz * back + ux * o]);
            if (pair.every((q) => waterD(...q) > 0.8)) {
              pair.forEach((q) => {
                if (!lampAt.some((m) => Math.hypot(q[0] - m[0], q[1] - m[2]) < 2)) lampPost(q[0], q[1], true);
              });
              break;
            }
          }
          wet = w;
        }
      }
    }
  });
  /* then the road lamps, which keep 10m clear of the ones above */
  PATHS.forEach((l) => {
    let gone = 7,
      side = 1;
    for (let i = 1; i < l.length; i++) {
      const a = l[i - 1],
        b = l[i],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]),
        ux = (b[0] - a[0]) / len,
        uz = (b[1] - a[1]) / len;
      for (let t = 0; t < len; t += 1) {
        const x = a[0] + ux * t,
          z = a[1] + uz * t;
        if (++gone >= 13) {
          lampPost(x - uz * 3 * side, z + ux * 3 * side);
          side = -side;
          gone = 0;
        }
      }
    }
  });
  const deep = P(300, 730),
    town = P(300, 440),
    shed = P(1130, 630);
  for (let i = 0, n = 0; i < 5000 && n < 560; i++) {
    const x = rnd() * 188 - 94,
      z = rnd() * 160 - 80;
    const inDeep = Math.hypot(x - deep[0], z - deep[1]) < 26;
    if (edge(x, z) > 0.97 || !clearOf(x, z, 1.4)) continue;
    if (
      !inDeep &&
      (Math.hypot(x - town[0], (z - town[1]) * 1.3) < 22 ||
        Math.hypot(x - shed[0], z - shed[1]) < 14 ||
        rnd() < 0.45)
    )
      continue;
    const k = rnd() < 0.06 ? 'sakura' : 'pine',
      s = 0.7 + rnd() * 0.5;
    add(k, x, z, s, rnd() * 6);
    solid(x, z, 0.7 * s);
    n++;
  }
  [
    [50, 400],
    [405, 880],
    [720, 385],
    [1040, 225],
    [1390, 620],
    [1385, 375],
    [900, 470],
  ].forEach((p) => {
    const [x, z] = P(...p);
    add('sakura', x, z, 1.3, rnd() * 6);
    solid(x, z, 1);
  });
  for (let a = 0; a < 6.28; a += 0.055) {
    const x = Math.cos(a) * 90,
      z = Math.sin(a) * 76;
    if (
      clearOf(x, z, 0.5) &&
      ![P(260, 240), P(1215, 195), P(780, 195)].some((q) => Math.hypot(x - q[0], z - q[1]) < 15)
    ) {
      add('rock', x, z, 1 + rnd() * 1.4, rnd() * 6);
      solid(x, z, 2);
      SITES.rock.push([x, z]);
    }
  }
  for (let i = 0; i < 26; i++) {
    const x = deep[0] + rnd() * 30 - 15,
      z = deep[1] + rnd() * 30 - 15;
    if (pathD(x, z) > 2) add('shroom', x, z, 0.6 + rnd() * (i < 5 ? 2 : 0.6), 0);
  }
  for (let a = 0; a < 6.28; a += 0.13) {
    const x = PLAZA[0] + Math.cos(a) * 14,
      z = PLAZA[1] + Math.sin(a) * 14;
    if (pathD(x, z) > 2.6) {
      add('fence', x, z, 1, Math.PI / 2 - a);
      solid(x, z, 0.8);
    }
  }
  const dum = new V.Object3D(),
    treeMeshes = [];
  /* cây che nhân vật thì làm thủng quanh nhân vật */
  const cut = { uC: { value: new V.Vector2() }, uR: { value: 0 }, uZ: { value: 0 } };
  const seeThrough = (base) => {
    const m = base.clone();
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, cut);
      sh.fragmentShader =
        'uniform vec2 uC;uniform float uR,uZ;\n' +
        sh.fragmentShader.replace(
          'void main() {',
          'void main() {\n if(distance(gl_FragCoord.xy,uC)<uR&&gl_FragCoord.z<uZ&&mod(floor(gl_FragCoord.x/2.)+floor(gl_FragCoord.y/2.),4.)>0.5)discard;',
        );
    };
    return m;
  };
  const treeToon = seeThrough(toon),
    treeLine = seeThrough(line);
  for (const k in put) {
    const list = put[k],
      tree = k === 'pine' || k === 'sakura',
      a = new V.InstancedMesh(merge(KIND[k]), k === 'shroom' ? glow : tree ? treeToon : toon, list.length),
      o = new V.InstancedMesh(merge(KIND[k], 0.18), tree ? treeLine : line, list.length);
    list.forEach((q, i) => {
      dum.position.set(q[0], q[1], q[2]);
      dum.scale.setScalar(q[3]);
      dum.rotation.y = q[4];
      dum.updateMatrix();
      a.setMatrixAt(i, dum.matrix);
      o.setMatrixAt(i, dum.matrix);
    });
    a.castShadow = true;
    a.frustumCulled = o.frustumCulled = false;
    o.visible = !LOW;
    DETAIL.push([o, 0], [a, -1]);
    S.add(a, o);
    if (tree) treeMeshes.push([list, a, o]);
  }
  const halo = new V.SpriteMaterial({
    transparent: true,
    depthWrite: false,
    blending: V.AdditiveBlending,
    opacity: 0.2,
  });
  {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const c = cv.getContext('2d'),
      g = c.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,200,100,.9)');
    g.addColorStop(1, 'rgba(255,160,60,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    halo.map = new V.CanvasTexture(cv);
  }
  lampAt.forEach((q) => {
    const h = new V.Sprite(halo);
    h.scale.set(4.5, 4.5, 1);
    h.position.set(q[0], q[1] + 2.7, q[2]);
    S.add(h);
  });
  lampAt.forEach((q) => {
    const m = new V.Mesh(new V.BoxGeometry(0.6, 0.7, 0.6), new V.MeshBasicMaterial({ color: 0xffc861 }));
    m.position.set(q[0], q[1] + 2.65, q[2]);
    S.add(m);
  });

