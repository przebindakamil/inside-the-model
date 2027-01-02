/* Inside the Model — filtrowanie słowniczka po terminie i definicji (polskie znaki). */
(function () {
  'use strict';
  var pole = document.getElementById('szukaj-slowniczek');
  var wpisy = [].slice.call(document.querySelectorAll('.slowniczek-wpis'));
  var status = document.getElementById('slowniczek-status');
  var pusty = document.getElementById('slowniczek-pusto');
  if (!pole || !wpisy.length) return;
  var timer = null;

  function norm(s) {
    s = (s || '').toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/ł/g, 'l');
  }

  wpisy.forEach(function (w) { w._hay = norm(w.textContent); });

  function filtruj() {
    var tokens = norm(pole.value).split(/\s+/).filter(function (t) { return t; });
    var n = 0;
    wpisy.forEach(function (w) {
      var ok = tokens.every(function (t) { return w._hay.indexOf(t) > -1; });
      w.hidden = !ok;
      if (ok) n++;
    });
    if (pusty) pusty.hidden = n !== 0;
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (status) status.textContent = tokens.length ? ('Znaleziono pojęć: ' + n) : '';
    }, 300);
  }

  pole.addEventListener('input', filtruj);
  filtruj();
})();
