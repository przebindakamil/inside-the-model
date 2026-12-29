---
layout: post
title: "Speculative decoding: mały model zgaduje, duży weryfikuje — i nic się nie zmienia"
date: 2026-12-29
categories: [Wnioskowanie i generowanie]
lekcja_nr: 12
---

Po co to rozumieć: bo to główny trik, dzięki któremu duże modele odpowiadają szybciej, niż wynikałoby z ich rozmiaru — i to bez żadnej utraty jakości, co w AI zdarza się rzadko.

## Jak to działa pod spodem

Wiesz już z lekcji o KV cache (22.12), że generowanie jest sekwencyjne: jeden przebieg modelu = jeden token. Mniej oczywiste jest, *co* w tym przebiegu kosztuje czas. Przy dekodowaniu pojedynczej odpowiedzi GPU nie jest ograniczone obliczeniami, tylko przepustowością pamięci: żeby wygenerować jeden token, trzeba przeczytać z pamięci HBM praktycznie wszystkie wagi modelu, a jednostka obliczeniowa przez większość tego czasu czeka. Jeden token czy pięć tokenów naraz — wagi czyta się raz, więc koszt jest podobny.

Speculative decoding ([Leviathan, Kalman i Matias, 2023](https://arxiv.org/abs/2211.17192)) wykorzystuje dokładnie tę asymetrię. Pracują dwa modele o tym samym tokenizerze: mały i tani **draft** (rozkład `q`) oraz duży **target** (rozkład `p`), czyli ten, którego odpowiedzi naprawdę chcesz.

1. Draft generuje zachłannie/autoregresyjnie γ tokenów pod rząd (np. γ = 4). Jest mały, więc to tanie.
2. Target robi **jeden** przebieg na prefiksie wydłużonym o te γ zgadnięć. Dzięki masce przyczynowej ten jeden przebieg daje rozkłady `p` na wszystkich γ+1 pozycjach naraz — tak jakby target sam generował te tokeny krok po kroku.
3. Zgadywane tokeny przegląda się od lewej. Token `x` zaproponowany przez draft akceptuje się z prawdopodobieństwem `min(1, p(x)/q(x))`. Przy pierwszym odrzuceniu losuje się token zastępczy z rozkładu resztkowego `norm(max(0, p − q))` i kończy rundę. Jeśli wszystkie γ tokenów przejdzie, dokłada się jeszcze jeden „bonusowy" token wylosowany z `p` na ostatniej pozycji.

Każda runda daje więc od 1 do γ+1 tokenów za jeden przebieg targetu. Kluczowe jest to, że reguła akceptacji nie jest heurystyką „zgadza się / nie zgadza się", tylko zmodyfikowanym próbkowaniem odrzucającym (rejection sampling), które **dokładnie zachowuje rozkład targetu**. Widać to w jednym rachunku: token `x` wychodzi albo przez akceptację, z prawdopodobieństwem `q(x) · min(1, p(x)/q(x)) = min(p(x), q(x))`, albo przez poprawkę po odrzuceniu, która dokłada dokładnie `max(0, p(x) − q(x))`. Suma to `p(x)` — co do joty tyle, ile dałby sam duży model. Przy temperaturze 0 sprowadza się to do prostej reguły: draft przechodzi tylko, gdy zgadł argmax targetu, więc wyjście jest identyczne token w token.

Ile to daje? Jeśli draft jest akceptowany ze średnim prawdopodobieństwem α na token, jedna runda daje średnio `(1 − α^(γ+1)) / (1 − α)` tokenów. Samo α ma ładną interpretację: `α = Σ min(p, q)`, czyli jeden minus odległość total variation między rozkładami draftu i targetu — im bardziej mały model „myśli" jak duży, tym wyższe α. W oryginalnej pracy T5-XXL przyspieszył 2–3× przy identycznych wyjściach. Dwie granice warto znać: za duże γ marnuje pracę draftu, bo po pierwszym odrzuceniu reszta zgadnięć ląduje w koszu, a przy dużym batchu w serwowaniu GPU jest już nasycone obliczeniami i zysk topnieje — speculative decoding to głównie lek na latencję pojedynczego użytkownika, nie na przepustowość.

## Przykład: sprawdź regułę akceptacji sam

Poniższy eksperyment w TypeScript symuluje jedną pozycję: słownik ma 4 tokeny, target ma rozkład `p`, draft `q`. Jeśli reguła działa, empiryczny rozkład wyjścia musi wyjść równy `p`, mimo że większość tokenów proponuje gorszy model.

```ts
// p = duży model (target), q = mały model (draft); 4 tokeny w słowniku
const p = [0.5, 0.3, 0.15, 0.05];
const q = [0.4, 0.4, 0.1, 0.1];

function losuj(rozklad: number[]): number {
  let r = Math.random();
  for (let i = 0; i < rozklad.length; i++) {
    r -= rozklad[i];
    if (r < 0) return i;
  }
  return rozklad.length - 1;
}

// rozkład resztkowy: norm(max(0, p - q))
const reszta = p.map((pi, i) => Math.max(0, pi - q[i]));
const sumaReszty = reszta.reduce((a, b) => a + b, 0);
const pResztkowe = reszta.map((x) => x / sumaReszty);

const N = 200_000;
const liczniki = [0, 0, 0, 0];
let akceptacje = 0;

for (let n = 0; n < N; n++) {
  const x = losuj(q);                       // draft zgaduje token
  if (Math.random() < Math.min(1, p[x] / q[x])) {
    liczniki[x]++; akceptacje++;            // akceptacja
  } else {
    liczniki[losuj(pResztkowe)]++;          // odrzucenie -> poprawka z reszty
  }
}

console.log("p (target):      ", p);
console.log("wynik empiryczny:", liczniki.map((c) => +(c / N).toFixed(3)));
console.log("akceptacja alfa: ", +(akceptacje / N).toFixed(3),
            " teoria sum(min(p,q)) =", p.reduce((s, pi, i) => s + Math.min(pi, q[i]), 0));

const alfa = 0.85, gamma = 4;
console.log("tokenow na przebieg targetu (gamma=4):",
            +((1 - alfa ** (gamma + 1)) / (1 - alfa)).toFixed(2));
```

Wynik uruchomienia:

```text
p (target):       [ 0.5, 0.3, 0.15, 0.05 ]
wynik empiryczny: [ 0.501, 0.3, 0.149, 0.05 ]
akceptacja alfa:  0.85  teoria sum(min(p,q)) = 0.85
tokenow na przebieg targetu (gamma=4): 3.71
```

Draft myli się zauważalnie (np. token 2 proponuje z prawdopodobieństwem 0,4 zamiast 0,3), a mimo to wyjście odtwarza `p` co do trzeciego miejsca po przecinku. Przy α = 0,85 i γ = 4 jeden przebieg targetu daje średnio 3,71 tokenu zamiast jednego.

## Zadanie na dziś (15 minut)

Zmień draft na zupełnie naiwny: `q = [0.25, 0.25, 0.25, 0.25]`. Najpierw policz na kartce α = Σ min(p, q) oraz średnią liczbę tokenów na rundę dla γ = 4, potem uruchom kod i sprawdź, czy empiryczny rozkład nadal równa się `p`. (Powinieneś dostać α = 0,70 i ok. 2,77 tokenu na rundę — a rozkład wyjścia bez zmian.) Na koniec ustaw `q = p` i zobacz, co dzieje się z α: to granica, w której draft jest „idealny", bo jest kopią targetu.

## Pułapka

„Mały model pisze odpowiedź, a duży tylko ją poprawia, więc jakość musi spaść" — nie. Draft nigdy nie decyduje o treści; decyduje reguła akceptacji, która matematycznie gwarantuje rozkład targetu. Zły draft nie psuje jakości, tylko spowalnia: częściej odrzucasz i wracasz do tempa jednego tokenu na przebieg. Druga, subtelniejsza pułapka: akceptacja to nie „draft zgadł najpewniejszy token". Przy temperaturze powyżej zera token może zostać odrzucony, nawet jeśli target też by go czasem wybrał — liczy się stosunek `p(x)/q(x)`, nie zgodność argmaxów.
