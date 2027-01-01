(function () {
  var mm = document.getElementById('mm');
  var st = document.createElement('style');
  st.textContent = '#mm.stillbg{background:#2f5d3a url(@@A:a146.webp@@) center/cover no-repeat}';
  document.head.appendChild(st);
  try {
    window.msStill = localStorage.getItem('msStill') !== '0';
  } catch (e) {
    window.msStill = true;
  }
  mm.classList.toggle('stillbg', window.msStill);
  mm.addEventListener(
    'click',
    function (e) {
      var b = e.target.closest('[data-m2="bgm"]');
      if (!b) return;
      e.stopImmediatePropagation();
      window.msStill = !window.msStill;
      try {
        localStorage.setItem('msStill', window.msStill ? '1' : '0');
      } catch (x) {}
      mm.classList.toggle('stillbg', window.msStill);
      b.classList.toggle('on', !window.msStill);
      b.textContent = window.msStill ? 'Tắt' : 'Bật';
    },
    true,
  );
})();
