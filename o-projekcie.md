---
layout: default
title: "O projekcie"
description: "Inside the Model to projekt codziennych lekcji o AI: jeden mechanizm dziennie wyjaśniony od środka, z eksperymentem do samodzielnego wykonania i pułapką pojęciową."
permalink: /o-projekcie/
---

<section class="prose">
  <p class="eyebrow">// Inference Lab</p>
  <h1>O projekcie</h1>
  <p><b>Inside the Model</b> to codzienne lekcje o technicznym działaniu AI: architektura modeli, wnioskowanie, embeddingi, agenci, trening i ewaluacja.</p>
  <p>Każda lekcja wyjaśnia jeden mechanizm od środka, z eksperymentem do wykonania samemu i pułapką, czyli częstym błędnym wyobrażeniem na końcu. Nowa lekcja pojawia się codziennie.</p>
  <p>Aktualnie w laboratorium: <b>{{ site.posts.size }} lekcji</b> w {{ site.categories.size }} kategoriach.</p>
  <div class="btn-row">
    <a class="btn btn-primary" href="{{ '/#lekcje' | relative_url }}">Przeglądaj lekcje</a>
    <a class="btn" href="{{ '/feed.xml' | relative_url }}">RSS</a>
    <a class="btn" href="https://github.com/przebindakamil/inside-the-model" rel="noopener">GitHub</a>
  </div>
</section>
