  /* ---------- ecosystem: extra props, plants and wildlife ---------- */
  const woodSpots = [];
  const eco = (() => {
    let es = 4321;
    const er = () => (es = (es * 16807) % 2147483647) / 2147483647,
      pick = (a) => a[(er() * a.length) | 0];
    const windT = { value: 0 };
    /* plants that sway: bend grows with height */
    const sway = () => {
      const m = new V.MeshToonMaterial({ vertexColors: true, gradientMap: grad });
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uW = windT;
        sh.vertexShader =
          'uniform float uW;\n' +
          sh.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n float ph=instanceMatrix[3][0]*.35+instanceMatrix[3][2]*.27;transformed.x+=sin(uW*1.8+ph)*position.y*.16;transformed.z+=cos(uW*1.3+ph)*position.y*.07;',
          );
      };
      return m;
    };
    const windy = sway();
    function scatter(parts, list, mat, shadow) {
      if (!list.length) return;
      const a = new V.InstancedMesh(merge(parts), mat || toon, list.length);
      DETAIL.push([a, list.length]);
      if (LOW) a.count = Math.ceil(list.length / 4);
      list.forEach((q, i) => {
        dum.position.set(q[0], q[1], q[2]);
        dum.scale.setScalar(q[3]);
        dum.rotation.set(0, q[4], 0);
        dum.updateMatrix();
        a.setMatrixAt(i, dum.matrix);
      });
      a.castShadow = !!shadow;
      a.frustumCulled = false;
      S.add(a);
      return a;
    }
    function spots(n, test, smin, smax) {
      const out = [];
      for (let i = 0; i < n * 12 && out.length < n; i++) {
        const x = er() * 186 - 93,
          z = er() * 158 - 79;
        if (edge(x, z) < 0.95 && test(x, z))
          out.push([x, hill(x, z), z, smin + er() * (smax - smin), er() * 6.283]);
      }
      return out;
    }
    const dry = (x, z) =>
      waterD(x, z) > 1.3 && pathD(x, z) > 2.8 && Math.hypot(x - PLAZA[0], z - PLAZA[1]) > 14.8;
    const free = (x, z) => dry(x, z) && !solids.some((s) => Math.hypot(x - s[0], z - s[1]) < s[2] + 0.4);

    /* grass tufts, flowers, bushes, ferns */
    const blade = (c, x, z, h) => cone(c, 0.13, h, x, h / 2, z, 4);
    scatter(
      [
        blade(0x6fae5c, 0, 0, 0.9),
        blade(0x8cc46a, 0.22, 0.1, 0.65),
        blade(0x5a9a55, -0.2, 0.12, 0.7),
        blade(0x7dba62, 0.05, -0.22, 0.55),
      ],
      spots(1400, free, 0.6, 1.3),
      windy,
    );
    [0xff9ac8, 0xffe27a, 0xf6eaff, 0xb58cff, 0xff8a6a].forEach((c) => {
      const bed = [];
      spots(26, free, 0.8, 1.2).forEach((q) => {
        for (let i = 0; i < 7; i++) {
          const x = q[0] + er() * 3 - 1.5,
            z = q[2] + er() * 3 - 1.5;
          if (free(x, z)) bed.push([x, hill(x, z), z, q[3], er() * 6]);
        }
      });
      scatter(
        [
          cyl(0x4f8a4a, 0.04, 0.05, 0.6, 0, 0.3, 0, 4),
          ball(c, 0.2, 0, 0.66, 0),
          ball(0xfff0a0, 0.08, 0, 0.84, 0),
        ],
        bed,
        windy,
      );
    });
    scatter(
      [
        ball(0x3f7f52, 0.8, 0, 0.5, 0),
        ball(0x55965a, 0.6, 0.6, 0.4, 0.2),
        ball(0x4a8a50, 0.55, -0.55, 0.38, 0.1),
        ball(0xff6f8f, 0.12, 0.2, 1.2, 0.45),
        ball(0xff6f8f, 0.12, -0.4, 0.8, 0.45),
      ],
      spots(170, free, 0.6, 1.25),
      toon,
      true,
    );
    scatter(
      [-1, 0, 1, 2, 3].map((i) => ({
        g: new V.ConeGeometry(0.22, 1.3, 3)
          .translate(0, 0.65, 0)
          .rotateZ(0.8)
          .rotateY(i * 1.256),
        c: i % 2 ? 0x3f8a62 : 0x52a06e,
      })),
      spots(200, free, 0.6, 1.2),
      windy,
    );
    scatter(
      [
        cyl(0x7a5240, 0.6, 0.75, 0.7, 0, 0.35, 0),
        cyl(0xd9b48c, 0.55, 0.55, 0.06, 0, 0.72, 0),
        cone(0xff7a6a, 0.2, 0.25, 0.7, 0.25, 0.2),
      ],
      spots(30, free, 0.7, 1.1),
      toon,
      true,
    );
    scatter(
      [
        {
          g: new V.CylinderGeometry(0.38, 0.42, 2.6, 7).rotateZ(Math.PI / 2).translate(0, 0.38, 0),
          c: 0x6b4636,
        },
        ball(0x6fae5c, 0.3, -0.5, 0.7, 0),
        cone(0xc46bff, 0.22, 0.25, 0.6, 0.85, 0),
      ],
      spots(22, free, 0.8, 1.2),
      toon,
      true,
    );
    scatter(
      [
        { g: new V.DodecahedronGeometry(0.45, 0).translate(0, 0.2, 0), c: 0x9a8cb0 },
        { g: new V.DodecahedronGeometry(0.25, 0).translate(0.55, 0.1, 0.2), c: 0xb6a9c4 },
      ],
      spots(160, free, 0.5, 1.3),
      toon,
      true,
    );

    /* waterside: reeds, cattails, lily pads with blossoms */
    scatter(
      [
        cyl(0x5f9a5a, 0.04, 0.06, 1.8, 0, 0.9, 0, 4),
        cyl(0x7a4a32, 0.12, 0.12, 0.45, 0, 1.75, 0, 5),
        cyl(0x74ad62, 0.03, 0.05, 1.3, 0.25, 0.65, 0.1, 4),
        cyl(0x74ad62, 0.03, 0.05, 1.5, -0.22, 0.75, -0.1, 4),
      ],
      spots(
        280,
        (x, z) => {
          const w = waterD(x, z);
          return w > -0.2 && w < 1.2 && pathD(x, z) > 3;
        },
        0.6,
        1.2,
      ),
      windy,
    );
    const pads = spots(70, (x, z) => waterD(x, z) < -1.6 && pathD(x, z) > 3.5, 0.6, 1.3);
    pads.forEach((q) => (q[1] = -0.74));
    scatter([cyl(0x4e9a5e, 0.75, 0.75, 0.07, 0, 0, 0, 9)], pads);
    scatter(
      [cone(0xffb6e6, 0.35, 0.35, 0, 0.22, 0, 6), ball(0xffe27a, 0.13, 0, 0.42, 0)],
      pads.filter((q, i) => !(i % 3)),
    );

    /* village props */
    const spotNear = (cx, cz, rad) => {
      for (let i = 0; i < 60; i++) {
        const x = cx + (er() * 2 - 1) * rad,
          z = cz + (er() * 2 - 1) * rad;
        if (clearOf(x, z, 1.2) && edge(x, z) < 0.9) return [x, z];
      }
      return null;
    };
    const prop = (parts, at, r, o) => {
      if (!at) return;
      model(parts, at[0], at[1], o);
      solid(at[0], at[1], r);
    };
    const hideProp = (parts, at, r, o) => {
      if (!at) return;
      prop(parts, at, r, o);
      woodSpots.push({ x: at[0], z: at[1], r: 2.4, name: 'thùng gỗ' });
    };
    const town = P(300, 440),
      shed = P(1130, 640),
      south = P(1040, 850),
      mid = P(620, 430);
    prop(
      [
        cyl(0x8579a6, 1.5, 1.7, 1.2, 0, 0.6, 0, 10),
        cyl(0x2c5c96, 1.2, 1.2, 0.1, 0, 1.22, 0, 10),
        box(0x6b4636, 0.2, 2.4, 0.2, -1.3, 2, 0),
        box(0x6b4636, 0.2, 2.4, 0.2, 1.3, 2, 0),
        cone(0x7d4f9e, 2.1, 1.1, 0, 3.7, 0, 4),
        cyl(0xb98560, 0.35, 0.3, 0.5, 0, 2.1, 0),
      ],
      spotNear(town[0], town[1], 16),
      1.8,
    );
    [
      [0xc8445c, shed],
      [0x50599f, mid],
      [0x7d4f9e, town],
    ].forEach(([c, a]) =>
      prop(
        [
          box(0x8a5c42, 3.2, 1, 1.6, 0, 0.5, 0),
          box(0x6b4636, 0.18, 3, 0.18, -1.5, 1.5, -0.7),
          box(0x6b4636, 0.18, 3, 0.18, 1.5, 1.5, -0.7),
          box(c, 3.6, 0.2, 2.2, 0, 3.05, 0),
          box(0xf6eaff, 0.6, 0.22, 2.22, -0.9, 3.06, 0),
          box(0xf6eaff, 0.6, 0.22, 2.22, 0.9, 3.06, 0),
          ball(0xff8a3d, 0.25, -0.9, 1.2, 0.2),
          ball(0xff8a3d, 0.25, -0.4, 1.2, 0.3),
          ball(0xc8445c, 0.22, 0.3, 1.2, 0.2),
          ball(0x8cc46a, 0.28, 1, 1.22, 0.1),
        ],
        ((at) => {
          if (at) SITES.stall.push(at);
          return at;
        })(spotNear(a[0], a[1], 14)),
        2,
      ),
    );
    [town, shed, south].forEach((a) => {
      for (let i = 0; i < 3; i++)
        hideProp(
          i % 2
            ? [
                cyl(0x8a5c42, 0.6, 0.6, 1.3, 0, 0.65, 0),
                cyl(0x4a3440, 0.64, 0.64, 0.12, 0, 0.4, 0),
                cyl(0x4a3440, 0.64, 0.64, 0.12, 0, 1, 0),
              ]
            : [box(0xb98560, 1.2, 1.2, 1.2, 0, 0.6, 0), box(0x8a5c42, 1.3, 0.15, 1.3, 0, 0.6, 0)],
          spotNear(a[0], a[1], 12),
          0.8,
          { r: er() * 6 },
        );
    });
    for (let i = 0; i < 6; i++) {
      const a = pick([town, south, shed]);
      prop(
        [
          cyl(0xe0b94f, 0.9, 0.9, 1.3, 0, 0.9, 0, 9),
          cone(0xf0d070, 1, 0.7, 0, 1.9, 0, 9),
          cyl(0xb98f3a, 0.93, 0.93, 0.14, 0, 0.9, 0, 9),
        ],
        ((at) => {
          if (at) SITES.hive.push(at);
          return at;
        })(spotNear(a[0], a[1], 18)),
        1,
        { r: er() * 6 },
      );
    }
    /* farm plots with crops and a scarecrow */
    [south, mid, P(560, 200)].forEach((a) => {
      const at = spotNear(a[0], a[1], 14);
      if (!at) return;
      SITES.field.push(at);
      const soil = [],
        crops = [];
      for (let i = -2; i <= 2; i++) {
        for (let j = -3; j <= 3; j++) {
          const x = at[0] + j * 1.1,
            z = at[1] + i * 1.4;
          if (!dry(x, z)) continue;
          soil.push([x, hill(x, z), z, 1, 0]);
          crops.push([x, hill(x, z) + 0.15, z, 0.7 + er() * 0.6, er() * 6]);
        }
      }
      /* dọn cây trên ruộng và phía trước ruộng */
      const onField = (x, z) => Math.abs(x - at[0]) < 6 && z - at[1] > -5.5 && z - at[1] < 9,
        none = new V.Matrix4().makeScale(0, 0, 0);
      treeMeshes.forEach(([list, a, o]) => {
        list.forEach((q, i) => {
          if (!onField(q[0], q[2])) return;
          a.setMatrixAt(i, none);
          o.setMatrixAt(i, none);
          const k = solids.findIndex((c) => c[0] === q[0] && c[1] === q[2]);
          if (k >= 0) solids.splice(k, 1);
        });
        a.instanceMatrix.needsUpdate = o.instanceMatrix.needsUpdate = true;
      });
      scatter([box(0x6e4a38, 1.1, 0.22, 0.9, 0, 0.08, 0)], soil);
      scatter(
        [cone(0x8cc46a, 0.3, 0.6, 0, 0.3, 0, 5), ball(pick([0xff8a3d, 0xc8445c, 0xffe27a]), 0.2, 0, 0.55, 0)],
        crops,
        windy,
      );
      prop(
        [
          box(0x6b4636, 0.2, 2.8, 0.2, 0, 1.4, 0),
          box(0x6b4636, 2, 0.16, 0.16, 0, 2.1, 0),
          box(0x7c58c9, 0.9, 1, 0.5, 0, 1.9, 0),
          ball(0xe8c98a, 0.45, 0, 2.75, 0),
          cone(0x6b4636, 0.8, 0.6, 0, 3.3, 0),
        ],
        spotNear(at[0], at[1], 6),
        0.6,
      );
    });
    /* festival bunting around the bell square */
    for (let n = 0; n < 8; n++) {
      const a = (n / 8) * 6.283 + 0.39,
        b = a + 6.283 / 8,
        A = [PLAZA[0] + Math.cos(a) * 13, PLAZA[1] + Math.sin(a) * 13],
        B = [PLAZA[0] + Math.cos(b) * 13, PLAZA[1] + Math.sin(b) * 13];
      if (pathD((A[0] + B[0]) / 2, (A[1] + B[1]) / 2) < 3) continue;
      const f = [];
      for (let i = 1; i < 10; i++) {
        const t = i / 10;
        f.push({
          g: new V.ConeGeometry(0.3, 0.7, 3)
            .rotateX(Math.PI)
            .translate(A[0] + (B[0] - A[0]) * t, 3.4 - Math.sin(t * Math.PI) * 0.8, A[1] + (B[1] - A[1]) * t),
          c: [0xc8445c, 0xffd34d, 0x56a0e0, 0x8cc46a][i % 4],
        });
      }
      S.add(new V.Mesh(merge(f), toon));
    }

    /* soft round sprite used by smoke, fireflies */
    const soft = (rgb) => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 64;
      const c = cv.getContext('2d'),
        g = c.createRadialGradient(32, 32, 1, 32, 32, 32);
      g.addColorStop(0, `rgba(${rgb},1)`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
      return new V.CanvasTexture(cv);
    };
    /* chimney smoke */
    const smoke = [],
      puff = soft('220,210,235');
    [
      [140, 385, 0.8, 0.3],
      [335, 385, 1.2, 0],
      [450, 375, 0.9, -0.2],
      [140, 490, 1, 0.2],
      [450, 450, 1, -0.3],
      [1055, 595, 0.8, 0.2],
      [1140, 605, 1.25, 0],
      [1225, 615, 0.9, -0.2],
      [1040, 825, 1, -0.4],
    ].forEach((h) => {
      const [x, z] = P(h[0], h[1]),
        s = h[2],
        r = h[3];
      for (let i = 0; i < 4; i++) {
        const m = new V.Sprite(new V.SpriteMaterial({ map: puff, transparent: true, depthWrite: false }));
        S.add(m);
        smoke.push({
          m,
          x: x + (Math.cos(r) * 1.9 - Math.sin(r)) * s,
          y: hill(x, z) + 7.6 * s,
          z: z - (Math.sin(r) * 1.9 + Math.cos(r)) * s,
          o: i / 4,
        });
      }
    });
    /* fireflies (night) */
    const flyN = 240,
      flyPos = new Float32Array(flyN * 3),
      flyBase = spots(flyN, (x, z) => pathD(x, z) > 1, 0, 1),
      flyGeo = new V.BufferGeometry();
    flyGeo.setAttribute('position', new V.BufferAttribute(flyPos, 3));
    const flyMat = new V.PointsMaterial({
      map: soft('230,255,140'),
      size: 1.1,
      transparent: true,
      depthWrite: false,
      blending: V.AdditiveBlending,
    });
    const flies = new V.Points(flyGeo, flyMat);
    flies.frustumCulled = false;
    S.add(flies);
    /* butterflies (day) and falling petals */
    const wing = (c) =>
      merge([
        { g: new V.CircleGeometry(0.3, 5).rotateX(-Math.PI / 2).translate(0.28, 0, 0), c },
        { g: new V.CircleGeometry(0.3, 5).rotateX(-Math.PI / 2).translate(-0.28, 0, 0), c },
      ]);
    const wingMat = new V.MeshBasicMaterial({ vertexColors: true, side: V.DoubleSide });
    const flyers = spots(36, free, 0, 1).map((q) => {
      const m = new V.Mesh(wing(pick([0xffd34d, 0xff9ac8, 0x8fe0ff, 0xf6eaff])), wingMat);
      S.add(m);
      return { m, x: q[0], y: q[1], z: q[2], o: er() * 9 };
    });
    const trees = (put.sakura || []).slice(0, 40),
      petals = [];
    if (trees.length)
      for (let i = 0; i < 140; i++) {
        const t = trees[i % trees.length],
          m = new V.Mesh(
            new V.PlaneGeometry(0.28, 0.2),
            new V.MeshBasicMaterial({ color: 0xffc4ea, side: V.DoubleSide }),
          );
        S.add(m);
        petals.push({ m, t, o: er(), a: er() * 6.283 });
      }
    /* wandering animals */
    const eyes = (y, z, w) => [
      box(0x241a30, 0.08, 0.1, 0.08, -w, y, z),
      box(0x241a30, 0.08, 0.1, 0.08, w, y, z),
    ];
    const KINDS = {
      rabbit: {
        n: 14,
        v: 3,
        hop: 0.5,
        land: true,
        parts: [
          ball(0xf6eaff, 0.4, 0, 0.42, 0),
          ball(0xf6eaff, 0.27, 0, 0.75, 0.32),
          box(0xf6eaff, 0.11, 0.55, 0.08, -0.12, 1.15, 0.25),
          box(0xf6eaff, 0.11, 0.55, 0.08, 0.12, 1.15, 0.25),
          ball(0xffffff, 0.16, 0, 0.45, -0.42),
          ...eyes(0.8, 0.57, 0.12),
        ],
      },
      deer: {
        n: 7,
        v: 2,
        hop: 0.08,
        land: true,
        parts: [
          box(0xb9825a, 0.8, 0.8, 1.6, 0, 1.45, 0),
          box(0xb9825a, 0.35, 1, 0.35, 0, 2, 0.75),
          box(0xc8946a, 0.55, 0.5, 0.75, 0, 2.55, 1),
          box(0x6b4636, 0.1, 0.7, 0.1, -0.22, 3.05, 0.85),
          box(0x6b4636, 0.1, 0.7, 0.1, 0.22, 3.05, 0.85),
          box(0x6b4636, 0.5, 0.1, 0.1, 0, 3.15, 0.85),
          ...[-0.28, 0.28].flatMap((x) => [-0.6, 0.6].map((z) => box(0x7a5240, 0.18, 1.1, 0.18, x, 0.55, z))),
          ball(0xf6eaff, 0.22, 0, 1.6, -0.85),
          ...eyes(2.65, 1.39, 0.17),
        ],
      },
      hen: {
        n: 10,
        v: 1.6,
        hop: 0.15,
        land: true,
        parts: [
          ball(0xfff3dc, 0.4, 0, 0.5, 0),
          ball(0xfff3dc, 0.23, 0, 0.92, 0.25),
          cone(0xc8445c, 0.1, 0.22, 0, 1.18, 0.25),
          box(0xffa53d, 0.12, 0.08, 0.2, 0, 0.9, 0.5),
          cone(0xd9b48c, 0.25, 0.5, 0, 0.75, -0.38),
          box(0xffa53d, 0.07, 0.25, 0.07, -0.14, 0.12, 0),
          box(0xffa53d, 0.07, 0.25, 0.07, 0.14, 0.12, 0),
          ...eyes(0.98, 0.45, 0.1),
        ],
      },
      duck: {
        n: 12,
        v: 1.2,
        hop: 0.04,
        land: false,
        parts: [
          ball(0xfff3dc, 0.5, 0, 0.2, 0),
          ball(0xfff3dc, 0.28, 0, 0.72, 0.38),
          box(0xffa53d, 0.2, 0.09, 0.3, 0, 0.68, 0.7),
          cone(0xfff3dc, 0.22, 0.5, 0, 0.45, -0.48),
          ...eyes(0.8, 0.6, 0.13),
        ],
      },
    };
    const beasts = [];
    for (const k in KINDS) {
      const K = KINDS[k],
        ok = K.land ? free : (x, z) => waterD(x, z) < -1.8;
      spots(K.n, ok, 0, 1).forEach((q) => {
        const m = new V.Mesh(merge(K.parts), toon);
        m.add(new V.Mesh(merge(K.parts, 0.1), line));
        m.castShadow = K.land;
        S.add(m);
        beasts.push({ m, K, ok, x: q[0], z: q[2], tx: q[0], tz: q[2], wait: er() * 3, o: er() * 6 });
      });
    }
    /* fish leaping from the lake */
    const fish = [0, 1, 2, 3, 4].map((i) => {
      const m = new V.Mesh(
        merge([
          { g: new V.IcosahedronGeometry(0.35, 0).scale(0.6, 0.7, 1.6), c: 0xffa066 },
          { g: new V.ConeGeometry(0.3, 0.45, 4).rotateX(Math.PI / 2).translate(0, 0, -0.7), c: 0xff7a4a },
        ]),
        toon,
      );
      S.add(m);
      return { m, x: LAKE.x + (er() - 0.5) * LAKE.a * 1.2, z: LAKE.z + (er() - 0.5) * LAKE.b, o: i * 1.3 };
    });
    /* a flock circling high up */
    const birds = [0, 1, 2, 3, 4, 5, 6].map((i) => {
      const m = new V.Mesh(wing(0x2a2140), wingMat);
      m.scale.setScalar(1.6);
      S.add(m);
      return { m, o: i };
    });

    return (t, dt, night, p) => {
      windT.value = t;
      smoke.forEach((q) => {
        const k = (t * 0.18 + q.o) % 1;
        q.m.position.set(q.x + Math.sin(t + q.o * 9) * 0.3 + k * 1.5, q.y + k * 4, q.z);
        q.m.scale.setScalar(0.7 + k * 2);
        q.m.material.opacity = 0.5 * Math.sin(k * Math.PI);
      });
      flyMat.opacity = night;
      flies.visible = night > 0.02;
      if (flies.visible) {
        flyBase.forEach((q, i) => {
          flyPos[i * 3] = q[0] + Math.sin(t * 0.7 + i) * 1.4;
          flyPos[i * 3 + 1] = q[1] + 1.4 + Math.sin(t * 1.3 + i * 2) * 0.8;
          flyPos[i * 3 + 2] = q[2] + Math.cos(t * 0.5 + i * 3) * 1.4;
        });
        flyGeo.attributes.position.needsUpdate = true;
      }
      flyers.forEach((b) => {
        b.m.visible = night < 0.5;
        b.m.position.set(
          b.x + Math.sin(t * 0.6 + b.o) * 2.5,
          b.y + 1.6 + Math.sin(t * 2.3 + b.o) * 0.5,
          b.z + Math.cos(t * 0.45 + b.o) * 2.5,
        );
        b.m.scale.x = 0.25 + Math.abs(Math.sin(t * 14 + b.o)) * 0.75;
        b.m.rotation.y = t * 0.6 + b.o;
      });
      petals.forEach((q) => {
        const k = (t * 0.12 + q.o) % 1;
        q.m.position.set(
          q.t[0] + Math.cos(q.a) * 2.2 * q.t[3] + k * 2 + Math.sin(t * 2 + q.a) * 0.4,
          q.t[1] + 4.5 * q.t[3] * (1 - k) + 0.1,
          q.t[2] + Math.sin(q.a) * 2.2 * q.t[3],
        );
        q.m.rotation.set(t * 2 + q.a, t + q.a, 0);
      });
      beasts.forEach((b) => {
        const K = b.K,
          dx = b.tx - b.x,
          dz = b.tz - b.z,
          d = Math.hypot(dx, dz),
          scared = K.land && Math.hypot(p.x - b.x, p.z - b.z) < 4;
        if (scared && b.wait > 0) {
          const a = Math.atan2(b.z - p.z, b.x - p.x),
            x = b.x + Math.cos(a) * 5,
            z = b.z + Math.sin(a) * 5;
          if (b.ok(x, z) && edge(x, z) < 0.92) {
            b.tx = x;
            b.tz = z;
            b.wait = 0;
          }
        }
        let moving = false;
        if (b.wait > 0) {
          b.wait -= dt;
          if (b.wait <= 0) {
            const x = b.x + Math.random() * 10 - 5,
              z = b.z + Math.random() * 10 - 5;
            if (b.ok(x, z) && edge(x, z) < 0.92) {
              b.tx = x;
              b.tz = z;
            } else b.wait = 0.5;
          }
        } else if (d < 0.2) b.wait = 1 + Math.random() * 4;
        else {
          const v = Math.min(d, K.v * (scared ? 2 : 1) * dt),
            x = b.x + (dx / d) * v,
            z = b.z + (dz / d) * v;
          if (b.ok(x, z)) {
            b.x = x;
            b.z = z;
            b.m.rotation.y = Math.atan2(dx, dz);
            moving = true;
          } else b.wait = 0.5;
        }
        b.m.position.set(
          b.x,
          (K.land ? hill(b.x, b.z) : -0.8 + Math.sin(t * 2 + b.o) * 0.06) +
            (moving ? Math.abs(Math.sin(t * 9 + b.o)) * K.hop : 0),
          b.z,
        );
      });
      fish.forEach((f) => {
        const k = (t * 0.45 + f.o) % 3;
        f.m.visible = k < 1;
        f.m.position.set(f.x + k * 2, -0.9 + Math.sin(k * Math.PI) * 2.2, f.z);
        f.m.rotation.set(-Math.cos(k * Math.PI) * 1.1, Math.PI / 2, 0, 'YXZ');
      });
      birds.forEach((b) => {
        const a = t * 0.12 + b.o * 0.09;
        b.m.position.set(
          Math.cos(a) * 55 + b.o * 1.5,
          20 + Math.sin(t + b.o),
          Math.sin(a) * 45 + (b.o % 3) * 2,
        );
        b.m.rotation.y = -a;
        b.m.scale.z = 1.6 * (0.5 + Math.abs(Math.sin(t * 5 + b.o)) * 0.5);
      });
    };
  })();

  /* ---------- richer interiors ---------- */
  {
    const wood = 0x5a3a35,
      wood2 = 0x8a5c42,
      gold = 0xf0c46a,
      red = 0xc8445c,
      cream = 0xf6eaff,
      stone = 0x8579a6,
      green = 0x55965a;
    const pool = new V.MeshBasicMaterial({
      map: halo.map,
      transparent: true,
      depthWrite: false,
      blending: V.AdditiveBlending,
      opacity: 0.45,
    });
    DOORS.forEach((d) => {
      const x = d.rx,
        z = d.rz,
        flat = [],
        deco = [],
        glows = [],
        blk = (ox, oz, r) => solid(x + ox, z + oz, r);
      const home = d.task === 'fire',
        store = d.task === 'crate',
        tower = d.task === 'beacon';
      /* floor: planks for wood rooms, tiles for stone rooms */
      if (home || store) {
        for (let i = 0; i < 12; i++) {
          flat.push(box(wood, 14, 0.02, 0.07, 0, -0.01, -5 + i));
          for (let j = 0; j < 3; j++)
            flat.push(box(wood, 0.07, 0.02, 1, -5 + j * 5 + (i % 3) * 1.3, -0.01, -4.5 + i));
        }
      } else
        for (let i = 0; i < 14; i++)
          for (let j = 0; j < 12; j++)
            if ((i + j) % 2)
              flat.push(box(tower ? 0x7d6f91 : 0x625780, 0.96, 0.02, 0.96, -6.5 + i, -0.012, -5 + j));
      /* rug under the work spot and doormat */
      const rug = home ? red : store ? 0x50599f : tower ? 0x7d4f9e : 0x6a4fa8;
      flat.push(
        cyl(gold, 2.5, 2.5, 0.02, 0, 0.01, -0.8, 24),
        cyl(rug, 2.25, 2.25, 0.02, 0, 0.025, -0.8, 24),
        cyl(gold, 1.2, 1.2, 0.02, 0, 0.04, -0.8, 8),
        cyl(rug, 1, 1, 0.02, 0, 0.052, -0.8, 8),
        box(wood2, 2.6, 0.03, 0.9, 0, 0.02, 4.2),
      );
      /* wall trim: skirting, posts, caps */
      flat.push(
        box(wood, 13.6, 0.4, 0.2, 0, 0.2, -5.28),
        box(wood, 0.6, 0.2, 12, -7, 2.5, 0.5),
        box(wood, 0.6, 0.2, 12, 7, 2.5, 0.5),
      );
      [-6.7, -2, 2, 6.7].forEach((o) => flat.push(box(wood, 0.3, 5, 0.2, o, 2.5, -5.28)));
      [-7, 7].forEach((o) =>
        [-5.3, -1, 3, 6.4].forEach((q) => flat.push(box(wood, 0.7, 2.6, 0.4, o, 1.3, q))),
      );
      /* window frames and curtains */
      [-3.5, 3.5].forEach((o) =>
        flat.push(
          box(wood, 2.1, 0.16, 0.14, o, 3.95, -5.2),
          box(wood, 2.3, 0.18, 0.35, o, 2.05, -5.12),
          box(wood, 0.1, 1.8, 0.08, o, 3, -5.2),
          box(wood, 1.8, 0.1, 0.08, o, 3, -5.2),
          box(rug, 0.45, 1.9, 0.2, o - 1.1, 3, -5.12),
          box(rug, 0.45, 1.9, 0.2, o + 1.1, 3, -5.12),
        ),
      );
      /* hanging lanterns on side walls */
      [-6.55, 6.55].forEach((o) =>
        [-2.5, 3.5].forEach((q) => {
          flat.push(box(wood, 0.4, 0.1, 0.1, o, 2.35, q));
          glows.push(box(0xffc861, 0.3, 0.42, 0.3, o, 2.05, q));
          const p = new V.Mesh(new V.PlaneGeometry(4, 4), pool);
          p.rotation.x = -Math.PI / 2;
          p.position.set(x + o * 0.82, 0.08, z + q);
          S.add(p);
        }),
      );
      /* potted plants by the door */
      [-5.9, 5.9].forEach((o) => {
        deco.push(
          cyl(0xb06a4a, 0.55, 0.4, 0.8, o, 0.4, 5.3),
          ball(green, 0.65, o, 1.25, 5.3),
          ball(0x6fae5c, 0.45, o + 0.3, 1.75, 5.2),
          ball(0xff9ac8, 0.15, o - 0.3, 1.75, 5.55),
        );
        blk(o, 5.3, 0.4);
      });
      const shelf = (ox, y, cols) => {
        flat.push(box(wood2, 2.4, 0.14, 0.55, ox, y, -5.05));
        cols.forEach((c, i) =>
          flat.push(
            i % 2
              ? cyl(c, 0.2, 0.24, 0.55, ox - 0.85 + i * 0.42, y + 0.34, -5.05)
              : box(c, 0.26, 0.65, 0.4, ox - 0.85 + i * 0.42, y + 0.4, -5.05),
          ),
        );
      };
      if (home) {
        /* fireplace mantel, painting, kitchen, dining, bed details */
        flat.push(
          box(wood2, 3.9, 0.25, 1.5, 0, 2.72, -4.55),
          box(gold, 2.2, 1.5, 0.1, 0, 4, -5.2),
          box(0x56a0e0, 1.9, 1.2, 0.1, 0, 4, -5.15),
          cone(green, 0.7, 0.8, -0.35, 3.8, -5.08, 4),
          ball(0xffe27a, 0.18, 0.5, 4.3, -5.08),
          box(cream, 1.8, 0.1, 1, -5, 0.76, -2.35),
          box(0x7c58c9, 2.65, 0.12, 2.6, -5, 0.74, -0.4),
          box(wood, 2.8, 1.4, 0.25, -5, 0.7, -3.1),
          cyl(cream, 0.35, 0.3, 0.08, 3.1, 1.06, -0.2, 10),
          cyl(cream, 0.35, 0.3, 0.08, 4, 1.06, 0.3, 10),
          ball(0xe0a060, 0.28, 3.1, 1.25, -0.2),
          cyl(0x56a0e0, 0.14, 0.14, 0.4, 4.4, 1.22, -0.4),
          cyl(red, 0.12, 0.12, 0.25, 3.6, 1.15, 0.45),
        );
        deco.push(
          cyl(wood2, 0.45, 0.45, 0.6, 2.4, 0.3, 1.3),
          cyl(wood2, 0.45, 0.45, 0.6, 4.7, 0.3, 1.3),
          box(wood2, 2.6, 1.2, 1, 5, 0.6, -4.6),
          cyl(0x4a3440, 0.45, 0.4, 0.5, 4.4, 1.45, -4.6, 10),
          cyl(0xb98560, 0.3, 0.3, 0.4, 5.6, 1.4, -4.6),
          box(wood, 1.4, 1, 1, -3.1, 0.5, -4.7),
          ball(0xffd9b8, 0.2, -3.4, 1.2, -4.7),
          ball(red, 0.25, -2.9, 1.22, -4.7),
        );
        for (let i = 0; i < 5; i++)
          deco.push({
            g: new V.CylinderGeometry(0.18, 0.18, 1, 6)
              .rotateZ(Math.PI / 2)
              .translate(2.55 + (i % 3) * 0.05, 0.2 + Math.floor(i / 3) * 0.34, -4.6 + (i % 3) * 0.4),
            c: 0x6b4636,
          });
        shelf(-5, 4.1, [red, cream, green, gold, 0x56a0e0]);
        shelf(5, 3, [gold, green, red, cream, 0x7c58c9]);
        /* sleeping cat */
        deco.push(
          ball(0xe8a45a, 0.45, 1.9, 0.35, 1),
          ball(0xe8a45a, 0.27, 2.3, 0.55, 1.15),
          cone(0xe8a45a, 0.1, 0.2, 2.18, 0.85, 1.15, 4),
          cone(0xe8a45a, 0.1, 0.2, 2.45, 0.85, 1.15, 4),
        );
        blk(3.5, 0, 1.1);
        blk(-5, -1, 1.4);
        blk(5, -4.4, 1.2);
      } else if (store) {
        shelf(-5, 3.6, [0xb98560, gold, green, red, cream]);
        shelf(5, 3.6, [red, cream, gold, 0xb98560, green]);
        shelf(0, 3.2, [cream, 0xb98560, gold, green, red]);
        shelf(0, 4.3, [green, red, cream, gold, 0xb98560]);
        [
          [-5.6, 0.3],
          [-4.6, 1],
          [-5.4, 1.8],
          [-5.1, 0.9],
        ].forEach(([a, b], i) =>
          deco.push(
            ball(0xd9c49a, 0.7, a, 0.55 + (i === 3 ? 0.8 : 0), b),
            cyl(wood, 0.14, 0.22, 0.2, a, 1.25 + (i === 3 ? 0.8 : 0), b),
          ),
        );
        deco.push(
          box(wood2, 2, 0.2, 1.1, 2.9, 1, 1.6),
          box(wood, 0.2, 1, 0.9, 2.1, 0.5, 1.6),
          box(wood, 0.2, 1, 0.9, 3.7, 0.5, 1.6),
          box(cream, 0.8, 0.05, 0.6, 2.7, 1.14, 1.6),
          cyl(gold, 0.25, 0.25, 0.35, 3.5, 1.28, 1.5),
          cyl(wood, 0.5, 0.5, 0.14, 5, 1.86, -0.5),
          cyl(wood, 0.5, 0.5, 0.14, 5, 1.86, 1.6),
          ball(0xffa53d, 0.3, -3, 1.85, -4.2),
          ball(red, 0.25, -2.6, 1.8, -4),
        );
        blk(-5, 1, 1.3);
        blk(5, 0.5, 1.3);
        blk(2.9, 1.6, 0.9);
      } else if (tower) {
        /* map table, weapon rack, banners, coiled rope */
        flat.push(
          box(gold, 2.4, 1.7, 0.08, 0, 3.6, -5.22),
          box(0xe8d3a8, 2.15, 1.45, 0.08, 0, 3.6, -5.18),
          box(0x56a0e0, 0.15, 1.3, 0.05, 0.3, 3.6, -5.13),
          ball(red, 0.13, -0.5, 3.9, -5.1),
          ball(green, 0.2, -0.3, 3.2, -5.12),
        );
        [-5.6, 5.6].forEach((o) =>
          flat.push(
            box(red, 1, 2.4, 0.1, o, 3.5, -5.2),
            { g: new V.ConeGeometry(0.5, 0.6, 3).rotateX(Math.PI).translate(o, 2, -5.2), c: red },
            ball(gold, 0.24, o, 3.9, -5.1),
          ),
        );
        deco.push(
          box(wood2, 2.4, 0.2, 1.5, -3.6, 1, 1),
          box(wood, 0.25, 1, 1.2, -4.5, 0.5, 1),
          box(wood, 0.25, 1, 1.2, -2.7, 0.5, 1),
          box(0xe8d3a8, 1.7, 0.04, 1, -3.6, 1.13, 1),
          cyl(gold, 0.1, 0.14, 0.8, -3.1, 1.3, 1.2),
          box(wood, 0.3, 1.6, 3, 6.3, 0.8, 0),
        );
        for (let i = 0; i < 5; i++)
          deco.push(
            cyl(wood2, 0.07, 0.07, 2.8, 5.9, 1.4, -1.2 + i * 0.6, 5),
            cone(0xb6a9c4, 0.18, 0.5, 5.9, 3, -1.2 + i * 0.6, 4),
          );
        [0, 0.22, 0.44].forEach((y) =>
          deco.push({
            g: new V.TorusGeometry(0.7, 0.13, 5, 12).rotateX(Math.PI / 2).translate(4.2, 0.15 + y, 2.8),
            c: 0xd9b48c,
          }),
        );
        blk(-3.6, 1, 1.2);
        blk(6, 0, 1);
        blk(4.2, 2.8, 0.8);
      } else {
        /* crystals, candles, glowing runes, roots */
        [
          [-6, 4],
          [6, 4],
          [-3, -4.6],
          [3, -4.6],
        ].forEach(([a, b]) => {
          glows.push(
            cone(0xc58bff, 0.4, 1.6, a, 0.8, b, 5),
            cone(0xe4c4ff, 0.25, 0.9, a + 0.5, 0.45, b + 0.2, 5),
            cone(0x9a4dff, 0.22, 0.7, a - 0.45, 0.35, b + 0.15, 5),
          );
          blk(a, b, 0.6);
        });
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * 6.283,
            cx = Math.cos(a) * 2.9,
            cz = -0.8 + Math.sin(a) * 2.9;
          glows.push(box(0xb58cff, 0.35, 0.03, 0.35, cx, 0.05, cz));
          if (!(i % 2)) {
            const k = Math.cos(a) * 3.6,
              l = -0.8 + Math.sin(a) * 3.4;
            if (l > -2.6) {
              flat.push(cyl(cream, 0.12, 0.14, 0.5, k, 0.25, l, 6));
              glows.push(cone(0xffb45a, 0.1, 0.28, k, 0.66, l, 5));
            }
          }
        }
        [-5, 0, 5].forEach((o, i) => {
          for (let j = 0; j < 4; j++)
            flat.push(
              cyl(
                0x6e4654,
                0.14,
                0.2,
                1.2,
                o + Math.sin(j * 2 + i) * 0.35,
                4.8 - j * 0.9,
                -5.15 + j * 0.02,
                5,
              ),
            );
        });
        [-1, 0, 1].forEach((o) => glows.push(box(0xc58bff, 0.18, 0.6, 0.05, o * 0.7, 0.7, -2.78)));
      }
      {
        const fm = new V.Mesh(merge(flat), toon);
        fm.position.set(x, hill(x, z), z);
        S.add(fm);
      }
      if (deco.length) model(deco, x, z);
      if (glows.length) lights(glows, x, z);
    });
  }

