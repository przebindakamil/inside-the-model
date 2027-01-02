---
layout: default
title: "Szukaj"
description: "Wyszukiwarka Inside the Model: przeszukaj materiały ścieżki nauki, codzienne lekcje laboratorium i słowniczek pojęć AI — po polsku i po angielsku, z synonimami."
permalink: /szukaj/
---

<section class="hero hero-maly">
  <div class="hero-aurora" aria-hidden="true"></div>
  <p class="eyebrow">// Wyszukiwarka globalna</p>
  <h1>Szukaj</h1>
  <p class="lead">Materiały ścieżki, codzienne lekcje i słowniczek w jednym miejscu. Działa po polsku i po angielsku, rozumie synonimy (np. „uwaga” znajdzie attention), a skrót <kbd>/</kbd> działa na każdej stronie.</p>
</section>

<div id="szukaj-app" data-search-url="{{ '/search.json' | relative_url }}" data-baseurl="{{ site.baseurl }}">
  <div class="toolbar" role="search">
    <div class="search-box">
      <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>
      <input id="szukaj-globalne" type="search" placeholder="Szukaj: np. RAG, temperatura, agent, ewaluacja…" autocomplete="off" aria-label="Szukaj w całej platformie">
      <kbd class="search-kbd" aria-hidden="true">/</kbd>
    </div>
  </div>
  <p class="filter-status" id="szukaj-status" aria-live="polite"></p>
  <div id="szukaj-start" class="szukaj-start">
    <h2>Popularne tematy</h2>
    <ul class="chips">
      <li><a class="chip chip-link" href="{{ '/szukaj/?q=tokeny' | relative_url }}">tokeny</a></li>
      <li><a class="chip chip-link" href="{{ '/szukaj/?q=temperatura' | relative_url }}">temperatura</a></li>
      <li><a class="chip chip-link" href="{{ '/szukaj/?q=RAG' | relative_url }}">RAG</a></li>
      <li><a class="chip chip-link" href="{{ '/szukaj/?q=agent' | relative_url }}">agent</a></li>
      <li><a class="chip chip-link" href="{{ '/szukaj/?q=ewaluacja' | relative_url }}">ewaluacja</a></li>
      <li><a class="chip chip-link" href="{{ '/szukaj/?q=halucynacje' | relative_url }}">halucynacje</a></li>
    </ul>
    <p>Albo zacznij od <a href="{{ '/sciezka/etap-0-orientacja/' | relative_url }}">Etapu 0</a> i idź krok po kroku.</p>
  </div>
  <div id="wyniki-szukania"></div>
  <p class="empty-msg" id="szukaj-pusto" hidden>Nic tu nie ma pod tą nazwą. Spróbuj innego słowa — po polsku lub po angielsku — albo przejrzyj <a href="{{ '/sciezka/' | relative_url }}">mapę ścieżki</a> i <a href="{{ '/slowniczek/' | relative_url }}">słowniczek</a>.</p>
  <noscript><p class="empty-msg">Wyszukiwarka potrzebuje JavaScriptu. Bez niego przejrzyj <a href="{{ '/sciezka/' | relative_url }}">ścieżkę nauki</a>, <a href="{{ '/codzienne-lekcje/' | relative_url }}">codzienne lekcje</a> i <a href="{{ '/slowniczek/' | relative_url }}">słowniczek</a>.</p></noscript>
</div>
<script src="{{ '/assets/js/szukaj.js' | relative_url | append: '?v=20270102b' }}" defer></script>
