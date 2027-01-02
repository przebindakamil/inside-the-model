/* Inside the Model — wspólne ulepszenia strony lekcji i materiału:
   spis treści, callouty, kopiowanie kodu, tabele, pasek postępu czytania. */
(function () {
  'use strict';
  var heads = [].slice.call(document.querySelectorAll('.lesson h2'));
  var toc = document.getElementById('toc');
  var tocMobile = document.getElementById('toc-mobile');
  if (heads.length > 1 && toc && tocMobile) {
    heads.forEach(function (h, i) { if (!h.id) h.id = 'sekcja-' + (i + 1); });
    document.querySelectorAll('.toc-list').forEach(function (ul) {
      heads.forEach(function (h) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + h.id;
        a.textContent = h.textContent;
        li.appendChild(a);
        ul.appendChild(li);
      });
    });
    toc.hidden = false;
    tocMobile.hidden = false;
  }

  heads.forEach(function (h) {
    var kind = null;
    if (h.textContent.indexOf('Zadanie') > -1 || h.textContent.indexOf('Sprawdź sam') > -1) kind = 'callout-task';
    else if (h.textContent.indexOf('Pułapka') > -1) kind = 'callout-trap';
    if (!kind) return;
    var box = document.createElement('div');
    box.className = 'callout ' + kind;
    h.parentNode.insertBefore(box, h);
    var node = h;
    while (node && !(node !== h && node.nodeType === 1 && node.tagName === 'H2')) {
      var next = node.nextSibling;
      box.appendChild(node);
      node = next;
    }
  });

  document.querySelectorAll('.lesson pre').forEach(function (pre) {
    pre.tabIndex = 0;
    var b = document.createElement('button');
    b.className = 'copy-btn';
    b.type = 'button';
    b.textContent = 'Kopiuj kod';
    b.setAttribute('aria-live', 'polite');
    var timer = null;
    function feedback(msg, ms) {
      b.textContent = msg;
      clearTimeout(timer);
      timer = setTimeout(function () { b.textContent = 'Kopiuj kod'; }, ms);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = pre.innerText;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      b.focus();
      if (ok) feedback('Skopiowano', 1500);
      else feedback('Nie udało się skopiować — zaznacz kod ręcznie', 3000);
    }
    b.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(pre.innerText).then(function () { feedback('Skopiowano', 1500); }, fallback);
      } else {
        fallback();
      }
    });
    var target = (pre.parentNode && pre.parentNode.classList && pre.parentNode.classList.contains('highlight'))
      ? pre.parentNode : pre;
    var wrap = document.createElement('div');
    wrap.className = 'code-wrap';
    target.parentNode.insertBefore(wrap, target);
    wrap.appendChild(target);
    wrap.appendChild(b);
  });

  var wraps = [];
  document.querySelectorAll('.lesson table').forEach(function (t) {
    t.querySelectorAll('thead th').forEach(function (th) { th.scope = 'col'; });
    var w = document.createElement('div');
    w.className = 'table-wrap';
    t.parentNode.insertBefore(w, t);
    w.appendChild(t);
    wraps.push(w);
  });
  function markScrollable() {
    wraps.forEach(function (w) {
      if (w.scrollWidth > w.clientWidth) w.tabIndex = 0;
      else w.removeAttribute('tabindex');
    });
  }
  markScrollable();
  window.addEventListener('resize', markScrollable);

  var bar = document.getElementById('reading-progress');
  if (bar) {
    var ticking = false;
    function progress() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      bar.style.width = pct + '%';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(progress);
      }
    }, { passive: true });
    progress();
  }
})();
