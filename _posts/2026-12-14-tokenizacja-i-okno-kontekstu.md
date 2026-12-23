---
layout: post
title: "Tokenizacja i okno kontekstu, czyli dlaczego model „zapomina”"
date: 2026-12-14
categories: [Architektura modeli]
lekcja_nr: 1
---

# Tokenizacja i okno kontekstu, czyli dlaczego model „zapomina”

Model nie widzi liter ani słów, tylko tokeny: kawałki tekstu z ustalonego słownika, zwykle 3–4 znaki angielskiego tekstu na token. Polski tekst zużywa więcej tokenów niż angielski o tej samej treści, bo słownik jest budowany głównie na angielszczyźnie, więc polskie słowa częściej rozpadają się na mniejsze kawałki. Z tego wynika koszt i limit.

Okno kontekstu to maksymalna liczba tokenów, którą model przetwarza naraz: Twój prompt, historia rozmowy, wyniki narzędzi i generowana odpowiedź muszą się w nim zmieścić razem. Model nie ma pamięci poza tym oknem. Gdy rozmowa rośnie, najstarsze fragmenty wypadają albo są streszczane, i dlatego model „zapomina” początek długiej rozmowy. To nie jest zapominanie jak u człowieka, tylko fizyczny brak miejsca w macierzy obliczeń. Koszt uwagi rośnie kwadratowo z długością kontekstu, dlatego dłuższe okna są drogie, a modele gorzej wykorzystują środek bardzo długiego kontekstu niż jego początek i koniec.

## Sprawdź sam (10 minut)

Wklej ten sam akapit po polsku i po angielsku do dowolnego tokenizera online, np. [tiktokenizer](https://tiktokenizer.vercel.app/), i porównaj liczbę tokenów. Potem sprawdź, jak tokenizuje się kod TypeScript w porównaniu z prozą.

## Pułapka

„Model pamięta naszą rozmowę” to złudzenie. Pamięta tylko to, co zmieściło się w oknie albo zostało zapisane poza modelem. Sam model po każdej odpowiedzi zaczyna od zera.
