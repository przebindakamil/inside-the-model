---
layout: post
title: "Sampling: temperatura i top-p, czyli kto naprawdę wybiera następny token"
date: 2026-12-15
categories: [Wnioskowanie i generowanie]
lekcja_nr: 2
---

# Sampling: temperatura i top-p, czyli kto naprawdę wybiera następny token

Po co to rozumieć: bo „kreatywność" modelu nie jest cechą jego charakteru, tylko ustawieniem losowania — a od tego ustawienia zależy, czy ta sama prośba da powtarzalną odpowiedź, czy za każdym razem inną.

## Jak to działa pod spodem

Model językowy w jednym kroku nie pisze zdania. Liczy **logity** — surowe wyniki dla każdego tokenu ze słownika — a potem zamienia je w prawdopodobieństwa funkcją softmax. Dopiero z tego rozkładu ktoś musi wybrać jeden token, dopisać go do kontekstu i powtórzyć cały proces. Ten wybór to **dekodowanie**, i to tu, a nie w „inteligencji" modelu, zapadają decyzje o losowości.

Najprostsza strategia to **greedy decoding**: zawsze bierz token o najwyższym prawdopodobieństwie. Wynik jest deterministyczny, ale tekst łatwo wpada w powtórki, bo lokalnie najlepszy token nie musi prowadzić do dobrego zdania.

**Sampling** to losowanie z rozkładu: token o prawdopodobieństwie 30% wypada mniej więcej w 3 na 10 prób. Dwa pokrętła sterują tym losowaniem:

1. **Temperatura (T)** dzieli logity przed softmaxem: `p_i = exp(z_i / T) / Σ exp(z_j / T)`. T < 1 wyostrza rozkład (lider zgarnia jeszcze więcej), T > 1 go spłaszcza (słabsze tokeny dostają realną szansę). T = 1 to rozkład „taki, jaki model wyliczył". W granicy T → 0 sampling przechodzi w greedy decoding.
2. **Top-p (nucleus sampling)** odcina ogon rozkładu: sortujesz tokeny malejąco, dodajesz prawdopodobieństwa, aż suma osiągnie p (np. 0,9), resztę zerujesz, a ocalałe prawdopodobieństwa renormalizujesz do sumy 1. Liczba kandydatów zmienia się co krok: gdy model jest pewny, nucleus to 1–2 tokeny; gdy kontekst jest otwarty, mogą to być setki. To różnica wobec top-k, które zawsze zostawia stałą liczbę kandydatów.

Kolejność ma znaczenie: typowy potok to logity → temperatura → top-p/top-k → losowanie. Dlatego temperatura i top-p nie są niezależne: wysoka temperatura spłaszcza rozkład, więc przy tym samym top-p nucleus robi się większy.

## Przykład do policzenia

Załóżmy, że po zdaniu „Na dachu siedzi…" model daje logity: `kot` = 3, `pies` = 2, `dom` = 1, `rakieta` = 0 (przykład wymyślony, liczby policzone ze wzoru powyżej):

| token | T = 0,5 | T = 1 | T = 2 |
|---|---|---|---|
| kot | 86,5% | 64,4% | 45,5% |
| pies | 11,7% | 23,7% | 27,6% |
| dom | 1,6% | 8,7% | 16,7% |
| rakieta | 0,2% | 3,2% | 10,2% |

Zwróć uwagę: kolejność tokenów nigdy się nie zmienia — temperatura zmienia tylko **odstępy** między nimi. Przy T = 2 nawet „rakieta" ma ponad 10% szans, więc zdanie może skręcić w absurd nie dlatego, że model „zwariował", tylko dlatego, że tak ustawiono losowanie.

Teraz top-p. Rozkład: 0,50 / 0,25 / 0,12 / 0,07 / 0,04 / 0,02. Przy p = 0,9 sumy narastająco: 0,50 → 0,75 → 0,87 → 0,94. Nucleus to pierwsze cztery tokeny (suma 0,94 ≥ 0,9), dwa ostatnie wypadają całkowicie, a po renormalizacji prawdopodobieństwa wynoszą 53,2% / 26,6% / 12,8% / 7,4%.

## Zadanie praktyczne (15 minut)

Napisz w TypeScripcie funkcję `softmax(logits, T)` i `topP(probs, p)`, potem:

1. Odtwórz tabelę powyżej dla logitów `[3, 2, 1, 0]` i T ∈ {0,5; 1; 2}.
2. Dodaj losowanie z rozkładu i wykonaj 1000 losowań dla każdego T — sprawdź, czy częstości zgadzają się z tabelą.
3. Sprawdź, ile tokenów zostaje w nucleus przy p = 0,9 dla T = 0,5 i T = 2. To jest interakcja temperatura × top-p w praktyce.

```ts
function softmax(logits: number[], T: number): number[] {
  const exps = logits.map(z => Math.exp(z / T));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map(e => e / sum);
}

function topP(probs: number[], p: number): number[] {
  const sorted = [...probs].sort((a, b) => b - a);
  let cum = 0;
  const kept: number[] = [];
  for (const prob of sorted) {
    kept.push(prob);
    cum += prob;
    if (cum >= p) break;
  }
  return kept.map(prob => prob / cum); // renormalizacja
}
```

## Pułapka

„Temperatura 0 = model mówi prawdę". Nie. Niska temperatura tylko wybiera najbardziej prawdopodobny token według modelu — a najbardziej prawdopodobna kontynuacja tekstu to nie to samo co prawdziwa odpowiedź. Greedy decoding potrafi pewnie i powtarzalnie generować bzdury; losowość i poprawność to dwie różne osie. Druga pułapka: ta sama wartość temperatury w różnych API nie musi znaczyć tego samego — zakresy i domyślne ustawienia zależą od dostawcy, a część modeli w ogóle nie udostępnia tych parametrów.

Źródła: [dokumentacja Hugging Face — GenerationConfig](https://huggingface.co/docs/transformers/v5.1.0/en/main_classes/text_generation) (definicje `temperature` i `top_p`); Holtzman i in., „The Curious Case of Neural Text Degeneration" (ICLR 2020) — praca wprowadzająca nucleus sampling.
