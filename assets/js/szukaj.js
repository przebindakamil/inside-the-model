/* Inside the Model — wyszukiwarka globalna: ścieżka, codzienne lekcje, słowniczek.
   Indeks: search.json generowany przez Jekylla. Synonimy PL/EN poniżej. */
(function () {
  'use strict';

  var SYNONYMY = {
    rag: ['retrieval', 'pobieranie', 'wyszukiwanie'],
    retrieval: ['rag'],
    embedding: ['embeddingi', 'wektor', 'wektory'],
    embeddingi: ['embedding', 'wektor', 'wektory'],
    wektor: ['embeddingi'],
    agent: ['agenci', 'automatyzacja'],
    agenci: ['agent'],
    prompt: ['polecenie', 'instrukcja'],
    polecenie: ['prompt'],
    uwaga: ['attention'],
    attention: ['uwaga'],
    temperatura: ['sampling', 'losowanie'],
    sampling: ['temperatura', 'top-p'],
    ewaluacja: ['eval', 'ocena', 'jakosc'],
    eval: ['ewaluacja'],
    dostrajanie: ['fine-tuning', 'lora', 'trening'],
    'fine-tuning': ['dostrajanie', 'lora'],
    lora: ['dostrajanie', 'adapter'],
    halucynacje: ['halucynacja', 'zgadywanie'],
    kontekst: ['okno', 'pamiec'],
    token: ['tokeny', 'tokenizacja'],
    tokeny: ['token', 'tokenizacja'],
    narzedzia: ['tools', 'tool', 'mcp'],
    tools: ['narzedzia', 'tool'],
    mcp: ['narzedzia', 'protokol'],
    trening: ['pretraining', 'uczenie'],
    inferencja: ['wnioskowanie', 'generowanie'],
    wnioskowanie: ['inferencja'],
    bezpieczenstwo: ['injection', 'wyciek'],
    injection: ['bezpieczenstwo', 'prompt'],
    model: ['llm'],
    llm: ['model', 'jezykowy']
  };

  function norm(s) {
    s = (s || '').toLowerCase();
    if (s.normalize) s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.replace(/ł/g, 'l');
  }

  function tokeny(zapytanie) {
    return norm(zapytanie).split(/\s+/).filter(function (t) { return t; });
  }

  function rozszerz(token) {
    var grupa = [token].concat(SYNONYMY[token] || []);
    return grupa.map(norm);
  }

  /* czysta funkcja wyszukiwania — testowalna w Node */
  function szukaj(indeks, zapytanie) {
    var tokens = tokeny(zapytanie);
    if (!tokens.length) return [];
    var wyniki = [];
    (indeks || []).forEach(function (wpis) {
      var tytul = norm(wpis.tytul);
      var slowa = norm(wpis.slowa || '');
      var opis = norm(wpis.opis || '');
      var punkty = 0;
      var pasuje = tokens.every(function (token) {
        var grupa = rozszerz(token);
        var najlepszy = 0;
        grupa.forEach(function (wariant) {
          if (tytul.indexOf(wariant) > -1) najlepszy = Math.max(najlepszy, wariant === token ? 10 : 6);
          else if (slowa.indexOf(wariant) > -1) najlepszy = Math.max(najlepszy, wariant === token ? 5 : 3);
          else if (opis.indexOf(wariant) > -1) najlepszy = Math.max(najlepszy, wariant === token ? 2 : 1);
        });
        punkty += najlepszy;
        return najlepszy > 0;
      });
      if (pasuje) wyniki.push({ wpis: wpis, punkty: punkty });
    });
    wyniki.sort(function (a, b) { return b.punkty - a.punkty; });
    return wyniki.map(function (w) { return w.wpis; });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { szukaj: szukaj, norm: norm, SYNONYMY: SYNONYMY };
  }
  if (typeof document === 'undefined') return;

  var kontener = document.getElementById('szukaj-app');
  var pole = document.getElementById('szukaj-globalne');
  var wynikiEl = document.getElementById('wyniki-szukania');
  var statusEl = document.getElementById('szukaj-status');
  var pustyEl = document.getElementById('szukaj-pusto');
  var startEl = document.getElementById('szukaj-start');
  if (!kontener || !pole || !wynikiEl) return;

  var indeksUrl = kontener.getAttribute('data-search-url') || 'search.json';
  var baseurl = kontener.getAttribute('data-baseurl') || '';
  var indeks = null;

  var GRUPY = [
    { typ: 'material', nazwa: 'Materiały ścieżki nauki' },
    { typ: 'etap', nazwa: 'Etapy' },
    { typ: 'lekcja', nazwa: 'Codzienne lekcje (laboratorium)' },
    { typ: 'pojecie', nazwa: 'Słowniczek' }
  ];

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function renderuj(zapytanie) {
    var q = (zapytanie || '').trim();
    if (!indeks) return;
    if (!q) {
      wynikiEl.innerHTML = '';
      if (pustyEl) pustyEl.hidden = true;
      if (startEl) startEl.hidden = false;
      if (statusEl) statusEl.textContent = '';
      return;
    }
    if (startEl) startEl.hidden = true;
    var wyniki = szukaj(indeks, q);
    if (statusEl) statusEl.textContent = wyniki.length
      ? 'Znaleziono wyników: ' + wyniki.length
      : 'Brak wyników dla „' + q + '”.';
    if (pustyEl) pustyEl.hidden = wyniki.length !== 0;
    var html = '';
    GRUPY.forEach(function (grupa) {
      var wGrupie = wyniki.filter(function (w) { return w.typ === grupa.typ; });
      if (!wGrupie.length) return;
      html += '<section class="szukaj-grupa"><h2>' + esc(grupa.nazwa) + '</h2><ul class="szukaj-lista">';
      wGrupie.forEach(function (w) {
        var meta = [];
        if (w.etap !== null && w.etap !== undefined && w.etap !== '') meta.push('Etap ' + w.etap);
        if (w.poziom) meta.push(w.poziom);
        html += '<li><a class="szukaj-wynik" href="' + esc(baseurl + w.url) + '">' +
          '<span class="szukaj-tytul">' + esc(w.tytul) + '</span>' +
          (w.opis ? '<span class="szukaj-opis">' + esc(w.opis) + '</span>' : '') +
          (meta.length ? '<span class="szukaj-meta">' + esc(meta.join(' · ')) + '</span>' : '') +
          '</a></li>';
      });
      html += '</ul></section>';
    });
    wynikiEl.innerHTML = html;
  }

  var timer = null;
  pole.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      renderuj(pole.value);
      var url = pole.value.trim()
        ? window.location.pathname + '?q=' + encodeURIComponent(pole.value.trim())
        : window.location.pathname;
      try { window.history.replaceState(null, '', url); } catch (e) {}
    }, 150);
  });

  var startowe = '';
  try {
    startowe = new URLSearchParams(window.location.search).get('q') || '';
  } catch (e) { startowe = ''; }
  if (startowe) pole.value = startowe;

  fetch(indeksUrl)
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (dane) {
      indeks = Array.isArray(dane) ? dane : [];
      renderuj(pole.value);
    })
    .catch(function () {
      if (statusEl) statusEl.textContent = 'Nie udało się wczytać indeksu wyszukiwarki. Spróbuj odświeżyć stronę.';
    });
})();
