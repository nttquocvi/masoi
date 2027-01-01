  /* ---------- model kit ---------- */
  function merge(parts, grow) {
    const pos = [],
      nor = [],
      col = [];
    parts.forEach((q) => {
      const g = q.g.index ? q.g.toNonIndexed() : q.g.clone();
      g.computeVertexNormals();
      if (grow) {
        g.computeBoundingBox();
        const c = g.boundingBox.getCenter(new V.Vector3()),
          s = g.boundingBox.getSize(new V.Vector3());
        g.translate(-c.x, -c.y, -c.z);
        g.scale(1 + grow / (s.x || 1), 1 + grow / (s.y || 1), 1 + grow / (s.z || 1));
        g.translate(c.x, c.y, c.z);
      }
      const k = new V.Color(q.c),
        a = g.attributes;
      pos.push(...a.position.array);
      nor.push(...a.normal.array);
      for (let i = 0; i < a.position.count; i++) col.push(k.r, k.g, k.b);
    });
    const o = new V.BufferGeometry();
    [
      ['position', pos],
      ['normal', nor],
      ['color', col],
    ].forEach((e) => o.setAttribute(e[0], new V.Float32BufferAttribute(e[1], 3)));
    return o;
  }
  const box = (c, w, h, d, x, y, z) => ({ g: new V.BoxGeometry(w, h, d).translate(x, y, z), c });
  const cyl = (c, a, b, h, x, y, z, n) => ({
    g: new V.CylinderGeometry(a, b, h, n || 7).translate(x, y, z),
    c,
  });
  const cone = (c, r, h, x, y, z, n) => ({ g: new V.ConeGeometry(r, h, n || 7).translate(x, y, z), c });
  const ball = (c, r, x, y, z) => ({ g: new V.IcosahedronGeometry(r, 0).translate(x, y, z), c });
  function model(parts, x, z, o) {
    o = o || {};
    const m = new V.Mesh(merge(parts), toon);
    m.add(new V.Mesh(merge(parts, 0.16), line));
    m.castShadow = true;
    m.position.set(x, o.y !== undefined ? o.y : hill(x, z), z);
    m.rotation.y = o.r || 0;
    S.add(m);
    return m;
  }
  function lights(parts, x, z, r) {
    const m = new V.Mesh(merge(parts), glow);
    m.position.set(x, hill(x, z), z);
    m.rotation.y = r || 0;
    S.add(m);
    return m;
  }
  const solids = [];
  const solid = (x, z, r) => solids.push([x, z, r]);

  /* ---------- landmarks ---------- */
  const prism = (c, w, h, d, y) => {
    const sh = new V.Shape();
    sh.moveTo(-w / 2, 0);
    sh.lineTo(w / 2, 0);
    sh.lineTo(0, h);
    return { g: new V.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }).translate(0, y, -d / 2), c };
  };
  let houseNo = 0;
  const houseSpots = [];
  function house(px, py, s, r) {
    const [x, z] = P(px, py),
      k = houseNo++,
      roof = [0x6a4fa8, 0x7d4f9e, 0x50599f][k % 3],
      tile = [0x58408f, 0x673f85, 0x414a86][k % 3],
      wood = 0x5a3a35,
      wall = [0xe3c39a, 0xd9b48c, 0xcdb3a0][k % 3];
    const parts = [
      box(0x8d81a8, 6.4, 0.7, 5.4, 0, 0.35, 0),
      box(wall, 6, 3.4, 5, 0, 2.4, 0),
      prism(wall, 6, 2.7, 5, 4.1),
      box(wood, 6.3, 0.3, 5.3, 0, 4.1, 0),
      box(wood, 1.9, 2.8, 0.2, 0, 2.1, 2.55),
      box(0x9a6444, 1.4, 2.45, 0.3, 0, 1.95, 2.58),
      box(0xf0c46a, 0.18, 0.18, 0.12, 0.45, 1.9, 2.78),
      box(0xa99cc0, 2.4, 0.35, 1, 0, 0.5, 3.1),
      box(wood, 0.3, 2.4, 0.3, 0, 5.3, 2.55),
      box(0x8579a6, 1, 2.6, 1, 1.9, 6, -1),
      box(wood, 1.3, 0.3, 1.3, 1.9, 7.4, -1),
    ];
    [-3, 3].forEach((ox) => [-2.5, 2.5].forEach((oz) => parts.push(box(wood, 0.35, 3.5, 0.35, ox, 2.4, oz))));
    [-1, 1].forEach((n) => {
      const slab = (c, len, th, depth, along, up) => ({
        g: new V.BoxGeometry(len, th, depth)
          .translate(along, up, 0)
          .rotateZ(-n * 0.733)
          .translate(n * 1.85, 5.4, 0),
        c,
      });
      parts.push(slab(roof, 5, 0.35, 6, 0, 0));
      [-1.5, -0.1, 1.3].forEach((a) => parts.push(slab(tile, 0.3, 0.15, 6.1, n * a, 0.24)));
      parts.push(
        box(wood, 1.5, 0.2, 0.45, n * 1.9, 1.75, 2.7),
        ball(0xff9ac8, 0.22, n * 1.5, 2, 2.75),
        ball(0xffe27a, 0.22, n * 1.95, 2, 2.75),
        ball(0x6fae5c, 0.25, n * 2.35, 1.95, 2.72),
      );
    });
    parts.push(
      box(wood, 0.4, 0.4, 6.2, 0, 7.1, 0),
      cyl(0x8a5c42, 0.55, 0.55, 1.1, 3.7, 0.55, 1.8),
      cyl(wood, 0.6, 0.6, 0.14, 3.7, 0.8, 1.8),
    );
    const m = model(parts, x, z, { r });
    const glows = [box(0xffd98a, 0.7, 0.7, 0.1, 0, 5, 2.56)];
    const frames = [];
    [-1.9, 1.9].forEach((ox) => {
      glows.push(box(0xffc861, 1.2, 1.2, 0.1, ox, 2.7, 2.55));
      frames.push(
        box(wood, 0.1, 1.3, 0.08, ox, 2.7, 2.63),
        box(wood, 1.3, 0.1, 0.08, ox, 2.7, 2.63),
        box(wood, 1.5, 0.18, 0.2, ox, 3.4, 2.62),
      );
    });
    const w = lights(glows, x, z, r);
    w.add(new V.Mesh(merge(frames), toon));
    m.scale.setScalar(s);
    w.scale.setScalar(s);
    solid(x, z, 3.5 * s);
    houseSpots.push({ x, z, r: 3.5 * s + 2, name: 'căn nhà' });
  }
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
  ].forEach((h) => house(...h));
  /* watch tower */
  {
    const [x, z] = P(260, 240);
    model(
      [
        box(0x6b4636, 0.6, 9, 0.6, -2, 4.5, -2),
        box(0x6b4636, 0.6, 9, 0.6, 2, 4.5, -2),
        box(0x6b4636, 0.6, 9, 0.6, -2, 4.5, 2),
        box(0x6b4636, 0.6, 9, 0.6, 2, 4.5, 2),
        box(0x8d81a8, 5.8, 1.2, 5.8, 0, 0.6, 0),
        box(0x9a6a4a, 3.8, 8, 3.8, 0, 5, 0),
        box(0x6b4636, 4.2, 0.4, 4.2, 0, 4.5, 0),
        box(0x3a2a30, 1.4, 2.4, 0.1, 0, 2.3, 1.93),
        box(0x8a5c42, 6, 0.6, 6, 0, 9, 0),
        box(0xb98560, 4, 3, 4, 0, 10.8, 0),
        cone(0x55408a, 4.6, 3, 0, 13.8, 0, 4),
      ],
      x,
      z,
    );
    lights([box(0xffc861, 1.4, 1.4, 4.1, 0, 10.8, 0)], x, z);
    solid(x, z, 3.4);
  }
  /* memory tree */
  {
    const [x, z] = P(780, 195);
    const t = [
      cyl(0x6e4654, 1.6, 3.2, 10, 0, 5, 0),
      cyl(0x6e4654, 0.6, 1.2, 7, -3, 11, 0),
      cyl(0x6e4654, 0.6, 1.2, 7, 3, 11, 0),
    ];
    [
      [0, 17, 0, 6],
      [-6, 14, 1, 4.5],
      [6, 14, 0, 4.5],
      [-3, 18, -2, 4],
      [4, 18, 1, 4],
      [0, 13, 3, 3.5],
      [-9, 12, 0, 2.8],
      [9, 12, 0, 2.8],
    ].forEach((b, i) => t.push(ball(i % 2 ? 0xffc4ea : 0xeda0e6, b[3], b[0], b[1], b[2])));
    model(t, x, z);
    lights([cone(0xd27bff, 1.1, 3.5, 0, 1.8, 3.4, 5)], x, z);
    solid(x, z, 4.5);
    [
      [-13, 2],
      [-9, -6],
      [9, -6],
      [13, 2],
    ].forEach((o) => {
      model([box(0xa99cc0, 2, 6, 1.4, 0, 3, 0)], x + o[0], z + o[1]);
      lights([box(0xc58bff, 0.5, 2, 0.1, 0, 3.3, 0.8)], x + o[0], z + o[1]);
      solid(x + o[0], z + o[1], 1.3);
    });
    const l = new V.PointLight(0xd28bff, 1.2, 30);
    l.position.set(x, hill(x, z) + 5, z + 6);
    S.add(l);
  }
  /* temple */
  {
    const [x, z] = P(1215, 195);
    model(
      [
        box(0x8f83ad, 3, 11, 3, -4.5, 5.5, 0),
        box(0x8f83ad, 3, 11, 3, 4.5, 5.5, 0),
        box(0x8f83ad, 13, 3, 3.5, 0, 12, 0),
        cone(0x7a6c9c, 6, 3, 0, 15, 0, 4),
      ],
      x,
      z,
    );
    lights([box(0x9a4dff, 6, 9, 0.3, 0, 4.5, -1), cone(0xf0c8ff, 1, 3, 0, 2, 0.5, 5)], x, z);
    solid(x - 4.5, z, 2);
    solid(x + 4.5, z, 2);
    solid(x, z - 1.5, 3);
  }
  /* bell square */

  /* warehouse crane & graves */
  {
    const [x, z] = P(1290, 590);
    model(
      [
        box(0x6b4636, 0.7, 9, 0.7, 0, 4.5, 0),
        box(0x6b4636, 5, 0.6, 0.6, -2, 9, 0),
        box(0x3a2a30, 0.15, 4, 0.15, -4, 7, 0),
        box(0xb98560, 1.6, 1.6, 1.6, -4, 0.8, 0),
        box(0xb98560, 2, 2, 2, 2, 1, 1),
      ],
      x,
      z,
    );
    solid(x, z, 1.5);
  }

  /* ---------- bridges ---------- */
  PATHS.forEach((l) => {
    for (let i = 1; i < l.length; i++) {
      const a = l[i - 1],
        b = l[i],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        len = Math.hypot(dx, dz),
        r = Math.atan2(dx, dz);
      for (let t = 0; t < len; t += 1.1) {
        const x = a[0] + (dx * t) / len,
          z = a[1] + (dz * t) / len;
        if (waterD(x, z) < 1 && planks.push([x, z, r]))
          model(
            [
              box(0xa9714c, 5, 0.3, 1, 0, -0.1, 0),
              box(0x6b4636, 0.35, 1.3, 0.35, -2.4, 0.6, 0),
              box(0x6b4636, 0.35, 1.3, 0.35, 2.4, 0.6, 0),
            ],
            x,
            z,
            { r, y: 0 },
          );
      }
    }
  });

  /* ---------- cliffs for the waterfalls ---------- */
  const cliff = (px, py, top, w) => {
    const [x, z] = P(px, py),
      parts = [];
    for (let n = -3; n <= 3; n++) {
      const h = Math.abs(n) < 2 ? top : top * (1.1 - Math.abs(n) * 0.18),
        ox = n * 2.6;
      parts.push({
        g: new V.CylinderGeometry(1.7, 2.4, h + 1, 6).translate(ox, h / 2 - 0.6, -2.6 - Math.abs(n) * 0.25),
        c: n % 2 ? 0x8579a6 : 0x7a6d99,
      });
      if (Math.abs(n) > 1) parts.push(cone(0x2a6e55, 1.3, 3, ox, h + 1.3, -2.8));
      else parts.push(box(0x4fa8e8, 2.7, 0.25, 3, ox, top - 0.1, -1.6));
    }
    model(parts, x, z, { y: 0 });
    for (let n = -3; n <= 3; n++) solid(x + n * 2.6, z - 2.5, 2.4);
    solid(x, z, w / 2);
  };
  cliff(490, 290, 10, 6);
  cliff(1305, 300, 8, 5);
  flat(new V.PlaneGeometry(5, 11), P(1305, 300)[0], -0.78, P(1305, 300)[1] + 5);
  {
    const skirt = [];
    for (let a = 0; a < 6.28; a += 0.045)
      skirt.push({
        g: new V.DodecahedronGeometry(3.4, 0)
          .scale(1, 2.2, 1)
          .rotateY(a * 7)
          .translate(Math.cos(a) * 93.5, -9, Math.sin(a) * 79.6),
        c: a % 0.09 < 0.045 ? 0x6f618f : 0x65578a,
      });
    S.add(new V.Mesh(merge(skirt), toon));
  }

  const SITES = { field: [], hive: [], stall: [], rock: [] };
