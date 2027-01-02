/* Inside the Model — lokalny postęp nauki, quizy, nawigacja mobilna, skrót „/”.
   Dane wyłącznie w localStorage przeglądarki (klucz it-postep-v1). Bez śledzenia. */
(function () {
  'use strict';

  var KLUCZ = 'it-postep-v1';

  /* ---------- czyste funkcje (testowalne w Node) ---------- */

  function parsujPostep(tekst) {
    if (!tekst) return {};
    try {
      var dane = JSON.parse(tekst);
      if (!dane || typeof dane !== 'object' || Array.isArray(dane)) return {};
      var wynik = {};
      Object.keys(dane).forEach(function (k) {
        if (dane[k] === true && typeof k === 'string' && k.charAt(0) === '/') wynik[k] = true;
      });
      return wynik;
    } catch (e) {
      return {};
    }
  }

  function procent(ukonczone, razem) {
    if (!razem || razem <= 0) return 0;
    var p = Math.round((ukonczone / razem) * 100);
    return Math.max(0, Math.min(100, p));
  }

  function materialyEtapu(materialy, etap) {
    return (materialy || []).filter(function (m) { return Number(m.etap) === Number(etap); });
  }

  function postepEtapu(materialy, postep, etap) {
    var lista = materialyEtapu(materialy, etap);
    var done = lista.filter(function (m) { return postep[m.url] === true; }).length;
    return { ukonczone: done, razem: lista.length, procent: procent(done, lista.length) };
  }

  function postepCalkowity(materialy, postep) {
    var lista = materialy || [];
    var done = lista.filter(function (m) { return postep[m.url] === true; }).length;
    return { ukonczone: done, razem: lista.length, procent: procent(done, lista.length) };
  }

  function nastepnyMaterial(materialy, postep) {
    var lista = (materialy || []).slice().sort(function (a, b) {
      return (Number(a.kolejnosc) || 0) - (Number(b.kolejnosc) || 0);
    });
    for (var i = 0; i < lista.length; i++) {
      if (postep[lista[i].url] !== true) return lista[i];
    }
    return null;
  }

  function maPostep(postep) {
    return Object.keys(postep || {}).length > 0;
  }

  function przelaczPostep(postep, url) {
    var kopia = {};
    Object.keys(postep || {}).forEach(function (k) { kopia[k] = postep[k]; });
    if (kopia[url] === true) delete kopia[url];
    else kopia[url] = true;
    return kopia;
  }

  /* odpowiedzi: tablica wybranych indeksów (null = brak), poprawne: tablica indeksów */
  function wynikQuizu(odpowiedzi, poprawne) {
    var razem = (poprawne || []).length;
    var dobre = 0;
    var brak = 0;
    for (var i = 0; i < razem; i++) {
      if (odpowiedzi[i] === null || odpowiedzi[i] === undefined) brak++;
      else if (Number(odpowiedzi[i]) === Number(poprawne[i])) dobre++;
    }
    return {
      dobre: dobre,
      razem: razem,
      brak: brak,
      procent: procent(dobre, razem),
      komplet: razem > 0 && brak === 0,
      zaliczony: razem > 0 && dobre === razem
    };
  }

  var api = {
    KLUCZ: KLUCZ,
    parsujPostep: parsujPostep,
    procent: procent,
    materialyEtapu: materialyEtapu,
    postepEtapu: postepEtapu,
    postepCalkowity: postepCalkowity,
    nastepnyMaterial: nastepnyMaterial,
    maPostep: maPostep,
    przelaczPostep: przelaczPostep,
    wynikQuizu: wynikQuizu
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (typeof document === 'undefined') return;

  /* ---------- warstwa przeglądarkowa ---------- */

  var scriptEl = document.currentScript;
  var szukajUrl = (scriptEl && scriptEl.getAttribute('data-szukaj-url')) || '/szukaj/';
  var baseurl = (scriptEl && scriptEl.getAttribute('data-baseurl')) || '';

  function wczytaj() {
    try { return parsujPostep(window.localStorage.getItem(KLUCZ)); }
    catch (e) { return {}; }
  }

  function zapisz(postep) {
    try { window.localStorage.setItem(KLUCZ, JSON.stringify(postep)); }
    catch (e) { /* tryb prywatny / brak miejsca — postęp po prostu się nie zapisze */ }
  }

  function materialyZeStrony() {
    var el = document.getElementById('materialy-json');
    if (el) {
      try {
        var dane = JSON.parse(el.textContent || '[]');
        if (Array.isArray(dane)) return dane;
      } catch (e) { /* spadamy do DOM poniżej */ }
    }
    var widziane = {};
    var lista = [];
    document.querySelectorAll('[data-material-id]').forEach(function (el2) {
      var url = el2.getAttribute('data-material-id');
      if (url && !widziane[url]) {
        widziane[url] = true;
        lista.push({
          url: url,
          etap: el2.getAttribute('data-material-etap'),
          kolejnosc: el2.getAttribute('data-material-kolejnosc'),
          tytul: el2.getAttribute('data-material-tytul') || ''
        });
      }
    });
    return lista;
  }

  function ustawPasek(kontener, wynik, etykietaPusta) {
    var pasek = kontener.querySelector('[data-postep-pasek]');
    var tekst = kontener.querySelector('[data-postep-tekst]');
    var tor = kontener.querySelector('[data-postep-tor]');
    if (pasek) pasek.style.width = wynik.procent + '%';
    if (tor) {
      tor.setAttribute('aria-valuenow', String(wynik.procent));
      tor.setAttribute('aria-valuetext', wynik.razem
        ? 'Ukończono ' + wynik.ukonczone + ' z ' + wynik.razem + ' materiałów (' + wynik.procent + '%)'
        : (etykietaPusta || 'Brak materiałów'));
    }
    if (tekst) {
      tekst.textContent = wynik.razem
        ? wynik.ukonczone + '/' + wynik.razem + ' · ' + wynik.procent + '%'
        : (etykietaPusta || 'w przygotowaniu');
    }
    kontener.classList.toggle('postep-pelny', wynik.razem > 0 && wynik.ukonczone === wynik.razem);
  }

  function odswiez() {
    var postep = wczytaj();
    var materialy = materialyZeStrony();

    document.querySelectorAll('[data-material-id]').forEach(function (el) {
      var url = el.getAttribute('data-material-id');
      var done = postep[url] === true;
      if (el.tagName === 'INPUT' && el.type === 'checkbox') {
        el.checked = done;
      }
      if (el.hasAttribute('data-material-toggle')) {
        el.setAttribute('aria-pressed', done ? 'true' : 'false');
        el.textContent = done ? '✓ Ukończone — kliknij, aby cofnąć' : 'Oznacz jako ukończone';
        el.classList.toggle('btn-primary', !done);
      }
      var wiersz = el.closest ? el.closest('[data-material-row]') : null;
      if (wiersz) wiersz.classList.toggle('material-done', done);
    });

    document.querySelectorAll('[data-etap-postep]').forEach(function (el) {
      ustawPasek(el, postepEtapu(materialy, postep, el.getAttribute('data-etap-postep')));
    });
    document.querySelectorAll('[data-postep-calkowity]').forEach(function (el) {
      ustawPasek(el, postepCalkowity(materialy, postep), 'materiały w przygotowaniu');
    });

    var kont = document.getElementById('kontynuuj');
    if (kont) {
      var nastepny = nastepnyMaterial(materialy, postep);
      var calosc = postepCalkowity(materialy, postep);
      if (maPostep(postep) && materialy.length) {
        kont.hidden = false;
        var link = kont.querySelector('[data-kontynuuj-link]');
        var tytul = kont.querySelector('[data-kontynuuj-tytul]');
        var info = kont.querySelector('[data-kontynuuj-info]');
        if (nastepny) {
          if (link) { link.href = baseurl + nastepny.url; link.hidden = false; }
          if (tytul) tytul.textContent = nastepny.tytul || 'Następny materiał';
          if (info) info.textContent = 'Ukończono ' + calosc.ukonczone + ' z ' + calosc.razem +
            ' materiałów (' + calosc.procent + '%). Następny krok czeka tam, gdzie skończyłeś.';
        } else {
          if (link) link.hidden = true;
          if (tytul) tytul.textContent = 'Wszystkie dostępne materiały ukończone';
          if (info) info.textContent = 'Świetna robota — ' + calosc.ukonczone + '/' + calosc.razem +
            '. Kolejne etapy są w przygotowaniu; zajrzyj do laboratorium codziennych lekcji.';
        }
      } else {
        kont.hidden = true;
      }
    }
  }

  function ustawUkonczone(url, done) {
    var postep = wczytaj();
    if (done) postep[url] = true;
    else delete postep[url];
    zapisz(postep);
    odswiez();
  }

  /* oznaczanie ukończenia: przyciski i checkboxy */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-material-toggle]') : null;
    if (btn) {
      var url = btn.getAttribute('data-material-id');
      ustawUkonczone(url, wczytaj()[url] !== true);
    }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el && el.tagName === 'INPUT' && el.type === 'checkbox' && el.hasAttribute('data-material-id')) {
      ustawUkonczone(el.getAttribute('data-material-id'), el.checked);
    }
  });

  /* reset / eksport / import postępu */
  document.addEventListener('click', function (e) {
    var reset = e.target.closest ? e.target.closest('[data-reset-postep]') : null;
    if (reset) {
      if (window.confirm('Usunąć cały lokalny postęp nauki zapisany w tej przeglądarce?')) {
        try { window.localStorage.removeItem(KLUCZ); } catch (err) {}
        odswiez();
        var status = document.querySelector('[data-postep-status]');
        if (status) status.textContent = 'Postęp wyczyszczony.';
      }
      return;
    }
    var eksport = e.target.closest ? e.target.closest('[data-eksport-postep]') : null;
    if (eksport) {
      var blob = new Blob([JSON.stringify(wczytaj(), null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'inside-the-model-postep.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    }
  });
  document.addEventListener('change', function (e) {
    var input = e.target;
    if (!input || !input.hasAttribute || !input.hasAttribute('data-import-postep')) return;
    var plik = input.files && input.files[0];
    if (!plik) return;
    var status = document.querySelector('[data-postep-status]');
    var reader = new FileReader();
    reader.onload = function () {
      var dane = parsujPostep(String(reader.result || ''));
      if (!Object.keys(dane).length) {
        if (status) status.textContent = 'Nie udało się wczytać postępu z tego pliku.';
        return;
      }
      zapisz(dane);
      odswiez();
      if (status) status.textContent = 'Zaimportowano postęp: ' + Object.keys(dane).length + ' ukończonych materiałów.';
    };
    reader.readAsText(plik);
    input.value = '';
  });

  /* quiz w materiale */
  document.querySelectorAll('[data-quiz]').forEach(function (quiz) {
    var pytania = [].slice.call(quiz.querySelectorAll('[data-quiz-pytanie]'));
    var przycisk = quiz.querySelector('[data-quiz-sprawdz]');
    var wynikEl = quiz.querySelector('[data-quiz-wynik]');
    if (!przycisk || !pytania.length) return;
    przycisk.addEventListener('click', function () {
      var odpowiedzi = [];
      var poprawne = [];
      pytania.forEach(function (pyt, i) {
        poprawne.push(parseInt(pyt.getAttribute('data-poprawna'), 10));
        var zaznaczona = pyt.querySelector('input[type="radio"]:checked');
        odpowiedzi.push(zaznaczona ? parseInt(zaznaczona.value, 10) : null);
      });
      var wynik = wynikQuizu(odpowiedzi, poprawne);
      if (!wynik.komplet) {
        if (wynikEl) {
          wynikEl.hidden = false;
          wynikEl.textContent = 'Odpowiedz na wszystkie pytania (' + (wynik.razem - wynik.brak) +
            '/' + wynik.razem + '), a potem sprawdź jeszcze raz.';
        }
        return;
      }
      pytania.forEach(function (pyt, i) {
        var dobra = odpowiedzi[i] === poprawne[i];
        pyt.classList.toggle('quiz-dobra', dobra);
        pyt.classList.toggle('quiz-zla', !dobra);
        pyt.querySelectorAll('.quiz-odpowiedz').forEach(function (opcja, j) {
          opcja.classList.toggle('quiz-odpowiedz-poprawna', j === poprawne[i]);
          opcja.classList.toggle('quiz-odpowiedz-wybrana-zla', j === odpowiedzi[i] && !dobra);
        });
        var wyjasnienie = pyt.querySelector('[data-quiz-wyjasnienie]');
        if (wyjasnienie) wyjasnienie.hidden = false;
        var status = pyt.querySelector('[data-quiz-status]');
        if (status) status.textContent = dobra ? '✓ Dobrze.' : '✗ Nie tym razem — poprawna odpowiedź jest zaznaczona.';
      });
      if (wynikEl) {
        wynikEl.hidden = false;
        wynikEl.textContent = wynik.zaliczony
          ? 'Wynik: ' + wynik.dobre + '/' + wynik.razem + ' — komplet. Materiał oznaczony jako ukończony.'
          : 'Wynik: ' + wynik.dobre + '/' + wynik.razem + ' (' + wynik.procent +
            '%). Przeczytaj wyjaśnienia i spróbuj jeszcze raz — przy komplecie materiał oznaczy się sam.';
      }
      przycisk.textContent = 'Sprawdź jeszcze raz';
      if (wynik.zaliczony) {
        var url = quiz.getAttribute('data-quiz-material');
        if (url) ustawUkonczone(url, true);
      }
    });
  });

  /* globalny skrót „/” → wyszukiwarka (nie przechwytuj w polach formularza) */
  document.addEventListener('keydown', function (e) {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    e.preventDefault();
    var pole = document.getElementById('szukaj-globalne');
    if (pole) {
      pole.focus();
      pole.select();
    } else {
      window.location.href = szukajUrl;
    }
  });

  /* pole wyszukiwarki na stronie /szukaj/ ma dostać fokus po wejściu skrótem */
  if (document.getElementById('szukaj-globalne') && !/[?&]q=/.test(window.location.search)) {
    document.getElementById('szukaj-globalne').focus({ preventScroll: true });
  }

  odswiez();
})();
