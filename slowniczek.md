---
layout: default
title: "Słowniczek pojęć AI"
description: "Słowniczek Inside the Model: najważniejsze pojęcia AI wyjaśnione po ludzku po polsku — token, embedding, RAG, agent, ewaluacja i inne, z linkami do pogłębień w ścieżce i laboratorium."
permalink: /slowniczek/
---

<section class="hero hero-maly">
  <div class="hero-aurora" aria-hidden="true"></div>
  <p class="eyebrow">// Pojęcia po ludzku</p>
  <h1>Słowniczek</h1>
  <p class="lead">Krótkie definicje bez żargonu. Każde pojęcie ma własną kotwicę, więc możesz linkować prosto do niego, a przy większości znajdziesz link do pogłębienia.</p>
</section>

<section aria-labelledby="pojecia-naglowek">
  <h2 id="pojecia-naglowek" class="sr-only">Pojęcia</h2>
  <div class="toolbar" role="search">
    <div class="search-box">
      <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
      <input id="szukaj-slowniczek" type="search" placeholder="Filtruj pojęcia: np. token, wektor, agent…" autocomplete="off" aria-label="Filtruj pojęcia słowniczka">
    </div>
  </div>
  <p class="filter-status" id="slowniczek-status" aria-live="polite"></p>
  {% if site.data.slowniczek %}
  <div class="slowniczek-lista">
  {% for pojecie in site.data.slowniczek %}
    <article class="slowniczek-wpis" id="{{ pojecie.slug | escape }}">
      <h3><a class="slowniczek-kotwica" href="#{{ pojecie.slug | escape }}" aria-label="Link do pojęcia {{ pojecie.termin | escape }}">#</a> {{ pojecie.termin | escape }}</h3>
      <p>{{ pojecie.definicja | escape }}</p>
      {% if pojecie.link %}<p class="slowniczek-link">{% if pojecie.link contains '://' %}<a href="{{ pojecie.link | escape }}" rel="noopener">{{ pojecie.link_tekst | default: "Pogłębienie" | escape }} →</a>{% else %}<a href="{{ pojecie.link | relative_url }}">{{ pojecie.link_tekst | default: "Pogłębienie" | escape }} →</a>{% endif %}</p>{% endif %}
    </article>
  {% endfor %}
  </div>
  <p class="empty-msg" id="slowniczek-pusto" hidden>Brak pojęć pasujących do filtra. Zmień zapytanie albo <a href="{{ '/szukaj/' | relative_url }}">poszukaj w całej platformie</a>.</p>
  {% else %}
  <p class="empty-msg">Słowniczek jest w przygotowaniu. Tymczasem zajrzyj do <a href="{{ '/sciezka/' | relative_url }}">ścieżki nauki</a>.</p>
  {% endif %}
</section>
<script src="{{ '/assets/js/slowniczek.js' | relative_url | append: '?v=20270102b' }}" defer></script>
