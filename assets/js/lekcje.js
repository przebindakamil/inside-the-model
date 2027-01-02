/* Inside the Model — filtrowanie codziennych lekcji: tekst, kategoria, poziom.
   Polskie znaki normalizowane, numer lekcji dopasowywany dokładnie. */
(function () {
  'use strict';
  var q = document.getElementById('szukaj-lekcji');
  var c = document.getElementById('kategoria');
  var p = document.getElementById('poziom');
  var rows = [].slice.call(document.querySelectorAll('#lista-lekcji .file-row'));
  var st = document.getElementById('filter-status');
  var empty = document.getElementById('brak-wynikow');
  if (!q || !rows.length) return;
  var chips = [].slice.call(document.querySelectorAll('.chip[data-filter]'));
  var timer = null;

  function norm(s) {
    s = (s || '').toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/ł/g, 'l');
  }

  rows.forEach(function (r) {
    r._hay = norm((r.dataset.title || '') + ' ' + (r.dataset.category || '') + ' ' +
      (r.dataset.poziom || '') + ' etap ' + (r.dataset.etap || ''));
    r._nr = parseInt(r.dataset.nr, 10);
  });

  function syncChips() {
    chips.forEach(function (ch) {
      ch.setAttribute('aria-pressed', ch.dataset.filter === c.value ? 'true' : 'false');
    });
  }

  function filtruj() {
    var tokens = norm(q.value).split(/\s+/).filter(function (t) { return t; });
    var k = c ? c.value : '';
    var poz = p ? norm(p.value) : '';
    var n = 0;
    rows.forEach(function (r) {
      var ok = tokens.every(function (t) {
        return r._hay.indexOf(t) > -1 || (/^\d+$/.test(t) && parseInt(t, 10) === r._nr);
      }) && (!k || (r.dataset.category || '').indexOf(k) > -1)
        && (!poz || norm(r.dataset.poziom || '') === poz);
      r.style.display = ok ? '' : 'none';
      if (ok) n++;
    });
    if (empty) empty.hidden = n !== 0;
    var msg = (tokens.length || k || poz) ? ('Znaleziono lekcji: ' + n) : '';
    clearTimeout(timer);
    timer = setTimeout(function () { if (st) st.textContent = msg; }, 300);
    syncChips();
  }

  q.addEventListener('input', filtruj);
  if (c) c.addEventListener('change', filtruj);
  if (p) p.addEventListener('change', filtruj);
  chips.forEach(function (el) {
    el.addEventListener('click', function () {
      if (c) c.value = el.dataset.filter;
      filtruj();
    });
  });
  filtruj();

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    rows.forEach(function (r) {
      r.classList.add('reveal-init');
      io.observe(r);
    });
  }
})();
