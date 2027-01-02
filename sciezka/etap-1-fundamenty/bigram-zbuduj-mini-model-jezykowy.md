---
layout: material
title: "Bigram: zbuduj mini model językowy"
description: "Zbuduj działający model językowy w kilkudziesięciu linijkach JavaScriptu i zobacz, czym duży model różni się od niego skalą, a nie magią."
permalink: /sciezka/etap-1-fundamenty/bigram-zbuduj-mini-model-jezykowy/
etap: 1
kolejnosc: 9
poziom: Podstawy
czas_min: 10
prerekwizyty: "Poprzednie materiały Etapu 1; podstawy JavaScriptu pomocne, ale niewymagane — kod wyjaśniony krok po kroku"
quiz:
  - pytanie: "W korpusie po słowie „kot” występuje: śpi ×2, patrzy ×2, je ×1. Ile wynosi P(śpi | kot)?"
    odpowiedzi: ["20%", "40%", "66,7%"]
    poprawna: 1
    wyjasnienie: "Razem po „kot” jest 5 wystąpień, z czego 2 to „śpi”, więc 2/5 = 40%."
  - pytanie: "Czym jest „trening” modelu bigramowego?"
    odpowiedzi: ["Zliczaniem, co w korpusie występowało po czym, i zamianą zliczeń na prawdopodobieństwa", "Ustawianiem temperatury", "Pisaniem reguł gramatycznych ręcznie"]
    poprawna: 0
    wyjasnienie: "Bigram nie ma sieci neuronowej ani reguł. Trening to tabela zliczeń par tokenów, normalizowana do rozkładów prawdopodobieństwa."
  - pytanie: "Dlaczego bigram generuje lokalnie sensowne pary, ale globalnie brednie?"
    odpowiedzi: ["Bo ma za małą temperaturę", "Bo jego kontekst to tylko jeden poprzedni token — nie pamięta, o czym było zdanie", "Bo korpus jest po polsku"]
    poprawna: 1
    wyjasnienie: "Każdy krok zależy wyłącznie od poprzedniego tokenu, więc zdanie może dryfować bez planu i bez pamięci tematu."
  - pytanie: "Para „kot → drzemie” nie wystąpiła w korpusie, choć pasuje idealnie. Jakie prawdopodobieństwo przypisze jej bigram?"
    odpowiedzi: ["Małe, ale dodatnie", "Dokładnie zero — bigram nie generalizuje na niewidziane pary", "Takie samo jak „kot → śpi”, bo słowa są podobne"]
    poprawna: 1
    wyjasnienie: "Ten prosty bigram, bez wygładzania, zna tylko zliczone pary. Brak generalizacji to jedna z przyczyn, dla których wymyślono embeddingi i sieci neuronowe."
---

## Po co to wiedzieć

Bo po tokenach, prawdopodobieństwie i samplingu masz wszystkie klocki, żeby zbudować działający — choć prymitywny — model językowy. Gdy uruchomisz go samodzielnie, zobaczysz, że duży model różni się od niego skalą, kontekstem i generalizacją, a nie rodzajem magii. To najlepszy sposób, żeby przestać traktować LLM jak czarną skrzynkę.

## Krótka odpowiedź

**Bigram** to model językowy, w którym kontekst oznacza dokładnie jeden poprzedni token, a prawdopodobieństwa pochodzą ze zliczania. Przeglądasz **korpus** (ang. *corpus*), czyli zbiór tekstów treningowych, liczysz, co po czym występowało, i dzielisz przez sumę: jeśli po „kot” dwa razy było „śpi”, dwa razy „patrzy” i raz „je”, to rozkład wynosi 40% / 40% / 20%. Generowanie to sampling z poprzednich materiałów: losujesz następny token, dopisujesz go i powtarzasz.

## Intuicja

Bigram to gracz w dokańczanie zdania z pamięcią jednej sekundy. Słyszy tylko ostatnie słowo i odpowiada tym, co po takim słowie najczęściej padało w tekstach, które widział. Każda para brzmi sensownie, ale całość dryfuje, bo gracz nie pamięta tematu rozmowy.

Granica analogii: duży model też dokańcza tekst token po tokenie, ale jego „pamięć” to całe okno kontekstu, a prawdopodobieństwa liczy sieć neuronowa, która generalizuje między podobnymi słowami. Bigram nie robi ani jednego, ani drugiego — i właśnie te braki są pouczające.

## Jak to działa naprawdę

Model bigramowy należy do rodziny modeli **n-gramowych** (ang. *n-gram models*): n-gram to ciąg n tokenów, więc bigram patrzy na pary, trigram na trójki. Trening to zbudowanie tabeli: dla każdego tokenu wiersz zliczający jego następców. Wiersz po podzieleniu przez sumę staje się rozkładem prawdopodobieństwa następnego tokenu — dokładnie tym obiektem z materiału 6, tylko policzonym wprost ze statystyk zamiast siecią neuronową.

Trzy ograniczenia bigramu pokazują, po co wymyślono resztę architektury. Po pierwsze, **kontekst o długości 1**: model nie wie, o czym było zdanie trzy słowa temu. Duże modele rozwiązują to oknem kontekstu i mechanizmem uwagi, który waży wszystkie wcześniejsze tokeny naraz. Po drugie, **brak generalizacji**: w tym prostym modelu, bez wygładzania (ang. *smoothing*), para niewidziana w korpusie ma prawdopodobieństwo dokładnie zero, choćby pasowała idealnie. Klasyczne modele n-gramowe łagodziły to wygładzaniem i cofaniem się do krótszego kontekstu, ale nadal nie uogólniały między podobnymi słowami. Sieć neuronowa uogólnia, bo podobne tokeny mają podobne reprezentacje wewnętrzne. Po trzecie, **tabela rośnie z danymi**: każdy nowy kontekst to nowy wiersz, a pełna tabela trigramu miałaby wiersz dla każdej możliwej pary słów. Sieć kompresuje te zależności w parametry o stałym rozmiarze.

Zauważ też, co bigram robi dobrze: uczy się stylu korpusu bez żadnej reguły gramatycznej. Daj mu teksty kuchenne, a będzie generował kuchenne pary słów. Ta sama zasada, w skali miliardów tokenów, stoi za płynnością dużych modeli.

## Przykład

Kod poniżej działa bez żadnych zależności: wklej go do konsoli przeglądarki albo zapisz jako `bigram.js` i uruchom poleceniem `node bigram.js`. Losowanie ma ustawiony **seed** (ziarno generatora liczb pseudolosowych), więc wynik jest powtarzalny co do znaku.

```js
// Bigram: model językowy zliczający, co występuje po czym.
const korpus = `kot śpi na kanapie . kot je rybę . pies śpi na dywanie .
kot śpi na dywanie . pies je kość . kot patrzy na ptaka .
ptak siedzi na dachu . kot patrzy na dach . pies patrzy na kota .`;

const tokeny = korpus.split(/\s+/).filter(Boolean);

// Trening = zliczanie par (poprzedni -> następny)
const liczniki = new Map();
for (let i = 0; i < tokeny.length - 1; i++) {
  const a = tokeny[i], b = tokeny[i + 1];
  if (!liczniki.has(a)) liczniki.set(a, new Map());
  const wiersz = liczniki.get(a);
  wiersz.set(b, (wiersz.get(b) || 0) + 1);
}

// Rozkład prawdopodobieństwa po danym słowie
function rozklad(slowo) {
  const wiersz = liczniki.get(slowo);
  if (!wiersz) return [];
  const suma = [...wiersz.values()].reduce((x, y) => x + y, 0);
  return [...wiersz.entries()]
    .map(([token, n]) => ({ token, p: n / suma }))
    .sort((x, y) => y.p - x.p);
}

console.log("Po słowie 'kot':");
for (const { token, p } of rozklad("kot")) {
  console.log(`  ${token}: ${(p * 100).toFixed(1)}%`);
}

// Generator liczb pseudolosowych z seedem (powtarzalny wynik)
let seed = 42;
function losuj() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}

function następny(slowo) {
  const opcje = rozklad(slowo);
  if (opcje.length === 0) return null;
  let r = losuj();
  for (const { token, p } of opcje) {
    r -= p;
    if (r <= 0) return token;
  }
  return opcje[opcje.length - 1].token;
}

// Generowanie: losuj, dopisz, powtórz
let bieżące = "kot";
const wynik = [bieżące];
for (let i = 0; i < 12; i++) {
  bieżące = następny(bieżące);
  if (!bieżące) break;
  wynik.push(bieżące);
}
console.log("Wygenerowane:", wynik.join(" "));
```

Oczekiwany wynik (zweryfikowany w Node):

```text
Po słowie 'kot':
  śpi: 40.0%
  patrzy: 40.0%
  je: 20.0%
Wygenerowane: kot patrzy na kota . pies patrzy na dywanie . kot śpi na
```

Przeczytaj wygenerowany tekst uważnie: każda para jest lokalnie poprawna („pies patrzy”, „patrzy na”, „śpi na”), ale zdania jako całość nie mają sensu — pies patrzy na dywanie, a ostatnie zdanie urywa się, bo generowanie zatrzymało się po 12 tokenach, nie na kropce. To dokładnie zachowanie, którego należy się spodziewać po kontekście o długości 1.

## Co to zmienia w praktyce

Masz teraz model mentalny całego Etapu 1 w jednym programie: tokeny (tu: słowa i kropki), rozkład prawdopodobieństwa następnego tokenu, sampling i kontekst. Duży model robi to samo, tylko kontekst ma długość okna, rozkład liczy sieć neuronowa wytrenowana na ogromnym korpusie, a tokeny pochodzą z tokenizera BPE zamiast podziału po spacjach. Gdy następnym razem model wygeneruje płynną bzdurę, łatwiej wskazać, który element mechanizmu za to odpowiada.

## Zadanie na dziś

Uruchom kod i potwierdź oczekiwany wynik. Potem wykonaj dwie modyfikacje: zmień seed z 42 na inną liczbę i wygeneruj tekst jeszcze raz; następnie dopisz do korpusu trzy własne zdania w tym samym stylu i sprawdź, jak zmienił się rozkład po słowie „kot”.

Kryterium: przy seedzie 42 wynik zgadza się co do znaku z oczekiwanym; po zmianie seeda tekst jest inny, ale nadal zbudowany wyłącznie z par występujących w korpusie; po dopisaniu zdań umiesz ręcznie policzyć nowy rozkład i zgadza się on z wypisanym przez program.

## Typowe błędy

- **„Bigram rozumie zdania”.** Rozumie tylko statystyki par; sens zdań jest pozorny i lokalny.
- **„Większy korpus naprawi wszystko”.** Większy korpus poprawi statystyki, ale kontekst o długości 1 nadal nie pamięta tematu, a niewidziane pary nadal mają zero.
- **„Losowość psuje model”.** Bez losowania bigram mógłby wpaść w najczęstsze pary i powtórki; sampling to cecha, nie błąd.
- **Mylenie tokenu ze słowem.** Tu tokenami są słowa, bo tak napisaliśmy kod; w prawdziwych modelach tokeny tnie tokenizer BPE.

## Podsumowanie

Bigram to kompletny model językowy w miniaturze: trening jako zliczanie par, rozkład prawdopodobieństwa następnego tokenu i generowanie przez sampling. Jego ograniczenia — kontekst długości 1, brak generalizacji, rosnąca tabela — wskazują dokładnie, po co istnieją okno kontekstu, uwaga i sieci neuronowe. Tym materiałem zamykasz fundamenty mechaniki modelu językowego.

## Pogłębienie

Codzienna lekcja: [Mini-eksperyment: zbuduj własny model językowy (bigram) w 30 linijkach]({{ '/mini-eksperyment-wlasny-model-jezykowy-bigram/' | relative_url }}) — tam znajdziesz m.in. temperaturę nałożoną na zliczenia bigramu.

## Źródła

- Jurafsky i Martin, [*Speech and Language Processing*, rozdział 3: *N-gram Language Models*](https://web.stanford.edu/~jurafsky/slp3/old_aug24/3.pdf) — modele n-gramowe, wygładzanie i generowanie.
- Holtzman i in., [*The Curious Case of Neural Text Degeneration*](https://arxiv.org/html/1904.09751) (2019) — sampling z rozkładu.
