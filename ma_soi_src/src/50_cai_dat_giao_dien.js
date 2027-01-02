(function () {
  const IC = {
      gfx: '@@A:a133.png@@',
      pad: '@@A:a134.png@@',
      bell: '@@A:a135.png@@',
      gear: '@@A:a136.png@@',
      back: '@@A:a137.png@@',
      mon: '@@A:a138.png@@',
      spark: '@@A:a139.png@@',
      cube: '@@A:a140.png@@',
      leaf: '@@A:a141.png@@',
      grass: '@@A:a142.png@@',
      eye: '@@A:a143.png@@',
      speed: '@@A:a144.png@@',
      wifi: '@@A:a145.png@@',
    },
    R = ['mon', 'spark', 'cube', 'leaf', 'grass', 'eye', 'speed'],
    img = (k) => '<img alt="" src="' + IC[k] + '">';
  window.msTabs = () => [img('bell') + 'Âm Thanh', img('pad') + 'Điều Khiển', img('gfx') + 'Đồ Họa'];
  window.msSkin = (mm) => {
    const c = mm.querySelector('.scr');
    if (!c) return;
    c.classList.add('st');
    c.querySelector('.back').innerHTML = img('back');
    c.querySelector('h2').innerHTML = img('leaf') + img('gear') + '<span>Cài Đặt</span>' + img('leaf');
  };
  {
    const T = '#mm#mm .scr.st',
      w = 'min(440px,calc(100% - 16px))',
      y = document.createElement('style');
    y.textContent =
      T +
      '{position:absolute!important;inset:0!important;display:block!important;padding:0!important;margin:0!important;background:#35154f!important}' +
      T +
      ' .main{display:contents!important}' +
      T +
      ' .tabs{position:absolute!important;top:42px!important;left:calc(50% - ' +
      w +
      ' / 2)!important;width:' +
      w +
      '!important;height:30px!important;display:flex!important;flex-direction:row!important;gap:8px!important;margin:0!important;padding:0!important}' +
      T +
      ' .tabs button{flex:1!important;width:auto!important;min-width:0!important;height:30px!important;margin:0!important;padding:0 4px!important;display:flex!important;align-items:center;justify-content:center;gap:6px;font-size:12px!important;white-space:nowrap}' +
      T +
      ' .tabs button:nth-child(1){order:1}' +
      T +
      ' .tabs button:nth-child(3){order:-1}' +
      T +
      ' .tabs img{height:18px}' +
      T +
      ' .back{position:absolute!important;top:6px!important;left:auto!important;right:calc(50% - ' +
      w +
      ' / 2)!important;width:40px!important;height:36px!important;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important}' +
      T +
      ' .back img{height:36px}' +
      T +
      ' h2{position:absolute!important;z-index:3;top:4px!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;margin:0!important;padding:0 6px!important;height:28px!important;width:auto!important;display:flex!important;align-items:center;gap:6px;background:#54217a!important;border:2px solid #d9a9d8!important;border-radius:12px!important;color:#fff!important;font-size:15px!important;white-space:nowrap;box-shadow:none!important}' +
      T +
      ' h2 img{height:24px}' +
      T +
      ' h2 img:first-child{margin-left:-22px;height:32px;transform:scaleX(-1)}' +
      T +
      ' h2 img:last-child{margin-right:-22px;height:32px}' +
      T +
      ' .paper{position:absolute!important;top:78px!important;bottom:6px!important;left:calc(50% - ' +
      w +
      ' / 2)!important;width:' +
      w +
      '!important;height:auto!important;max-height:none!important;box-sizing:border-box!important;margin:0!important;padding:6px 10px!important;background:#fdeedd!important;border:2px solid #c9a0d0!important;border-radius:18px!important;overflow-y:auto!important}' +
      T +
      ' .gxr{gap:0}' +
      T +
      ' .gxl{min-height:33px;border-bottom:1px solid #ecc9bd;gap:8px}' +
      T +
      ' .gxl>b{width:122px;display:flex;align-items:center;gap:7px;font:800 13px system-ui;color:#2d0f45}' +
      T +
      ' .gxl>b img{width:24px;height:24px;object-fit:contain}' +
      T +
      ' .gxr .seg{background:none;padding:0;gap:6px}' +
      T +
      ' .gxr .seg button{height:27px!important;background:#ecd8cb!important;color:#35104d!important;border:2px solid transparent!important;font-weight:800!important}' +
      T +
      ' .gxr .seg button.on{background:#4a1d70!important;border-color:#ffc63a!important;color:#fff!important}' +
      T +
      ' .paper #rv{height:27px!important;margin:4px 0 0!important;padding:0!important}';
    document.head.append(y);
  }
  const Q = [
    [
      'preset',
      'Mức chung',
      [
        ['auto', 'Auto'],
        ['0', 'Thấp'],
        ['1', 'Vừa'],
        ['2', 'Cao'],
      ],
    ],
    [
      'res',
      'Độ nét',
      [
        [null, 'Auto'],
        [0.6, 'Thấp'],
        [1, 'Vừa'],
        [1.5, 'Cao'],
      ],
    ],
    [
      'sh',
      'Bóng đổ',
      [
        [null, 'Auto'],
        [false, 'Tắt'],
        [true, 'Bật'],
      ],
    ],
    [
      'line',
      'Viền cây',
      [
        [null, 'Auto'],
        [false, 'Tắt'],
        [true, 'Bật'],
      ],
    ],
    [
      'veg',
      'Cây cỏ',
      [
        [null, 'Auto'],
        [0, 'Ít'],
        [1, 'Vừa'],
        [2, 'Nhiều'],
      ],
    ],
    [
      'far',
      'Tầm nhìn',
      [
        [null, 'Auto'],
        [0, 'Gần'],
        [1, 'Vừa'],
        [2, 'Xa'],
      ],
    ],
    [
      'fps',
      'Giới hạn FPS',
      [
        [30, '30'],
        [60, '60'],
        [null, 'Không'],
      ],
    ],
  ];
  const s = document.createElement('style');
  const P = '#mm#mm .gxr ';
  s.textContent =
    '#mm#mm .paper{overflow-y:auto!important;padding:8px 10px!important}#mm#mm .gxr{width:100%;display:flex;flex-direction:column;gap:4px;color:#3d2a3f}' +
    P +
    '.gxl{display:flex;align-items:center;gap:8px}' +
    P +
    '.gxl>b{width:84px;flex:none;font:600 12.5px system-ui;text-align:left;white-space:nowrap}' +
    P +
    '.seg{flex:1;display:flex;gap:2px;padding:2px;border-radius:10px;background:#ecdfc8}' +
    P +
    '.seg>span{display:contents!important}' +
    P +
    'button{flex:1 1 0!important;width:auto!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;height:29px!important;font:600 12.5px system-ui!important;border:0!important;border-radius:8px!important;background:transparent!important;color:#5a4a66!important;box-shadow:none!important;text-shadow:none!important;white-space:nowrap}' +
    P +
    'button.on{background:#4a3a62!important;color:#ffe08a!important}#mm#mm .paper #rv{display:block!important;width:100%!important;margin:6px 0 0!important;padding:5px!important;min-height:0!important;font-size:12.5px!important}';
  document.head.append(s);
  const cur = (k) => (k === 'preset' ? window.msGfx() : (window.msC[k] ?? null));
  const html = () =>
    '<div class="gxr">' +
    Q.map(
      (q, i) =>
        '<div class="gxl"><b>' +
        img(R[i]) +
        q[1] +
        '</b><div class="seg">' +
        q[2]
          .map(
            (o, j) =>
              '<button data-x="' +
              i +
              ',' +
              j +
              '" class="' +
              (cur(q[0]) === o[0] ? 'on' : '') +
              '">' +
              o[1] +
              '</button>',
          )
          .join('') +
        '</div></div>',
    ).join('') +
    '<div class="gxl"><b>' +
    img('wifi') +
    'Kiểm tra</b><div class="seg">' +
    window.msDbgBtns() +
    '</div></div></div>';
  window.msGfxRows = html;
  addEventListener(
    'click',
    (e) => {
      const b = e.target.closest && e.target.closest('.gxr [data-x]');
      if (!b) return;
      e.stopImmediatePropagation();
      const box = b.closest('.gxr'),
        [i, j] = b.dataset.x.split(','),
        k = Q[i][0],
        v = Q[i][2][j][0],
        C = window.msC;
      if (k === 'preset') {
        for (const n of ['res', 'sh', 'line', 'veg', 'far']) delete C[n];
      } else if (v === null) delete C[k];
      else C[k] = v;
      try {
        localStorage.setItem('msGfxC', JSON.stringify(C));
      } catch (e) {}
      if (k !== 'fps') window.msGfx(k === 'preset' ? v : window.msGfx());
      box.outerHTML = window.msGfxRows();
    },
    true,
  );
})();
