---
layout: post
title: "Halucynacje: dlaczego model brzmi pewnie, gdy zgaduje, i jak to mierzyć"
date: 2026-12-26
categories: [Ewaluacja i niezawodność]
lekcja_nr: 9
---

Po co to rozumieć: bo pewny ton odpowiedzi nie jest dowodem, że model coś wie — a różnica między modelem, który zgaduje, a modelem, który mówi „nie wiem”, zależy w dużej mierze od tego, jak go oceniamy, nie tylko od tego, ile umie.

## Jak to działa pod spodem

**Model nie ma flagi „prawda”.** W środku jest tylko rozkład prawdopodobieństwa następnego tokenu (lekcje z 14.12 i 15.12). Gdy pytasz o rzadki fakt — np. tytuł czyjejś pracy doktorskiej albo datę mało znanego wydarzenia — model nie sprawdza bazy wiedzy i nie znajduje pustego rekordu. Generuje najbardziej prawdopodobną *kontynuację tekstu*, która wygląda jak odpowiedź: nazwisko brzmiące wiarygodnie, data w sensownym zakresie, tytuł w stylu tytułów. Forma jest poprawna, bo forma występuje w danych treningowych miliony razy; treść jest wymyślona, bo konkretny fakt wystąpił raz albo wcale. Halucynacja to więc nie awaria, tylko normalne działanie mechanizmu w miejscu, gdzie kończy się wiedza, a zaczyna zgadywanie kształtu odpowiedzi.

**Dlaczego ton jest pewny?** Bo tak wytrenował go post-training (lekcja z 25.12). W danych SFT wzorcowe odpowiedzi są pisane pewnym tonem, a oceniający w RLHF/DPO systematycznie wolą odpowiedzi konkretne i zdecydowane od ostrożnych. Model uczy się więc stylu „wiem”, niezależnie od tego, czy akurat wie. Pewność tonu i prawdopodobieństwo poprawności to dwie różne rzeczy, trenowane przez dwa różne sygnały.

**Dlaczego model nie mówi „nie wiem”?** Bo większość benchmarków ocenia jak egzamin bez punktów ujemnych: poprawna odpowiedź = 1, błędna = 0, „nie wiem” = 0. Przy takim punktowaniu zgadywanie zawsze się opłaca — czasem trafisz, a stracić nie możesz. Praca OpenAI [Why Language Models Hallucinate](https://openai.com/index/why-language-models-hallucinate/) (2025) pokazuje to wprost: modele halucynują, bo trening i ewaluacja nagradzają zgadywanie bardziej niż przyznanie się do niepewności. To nie złośliwość modelu, tylko racjonalna odpowiedź na reguły gry.

**Jak to mierzyć uczciwie?** Trzeba rozdzielić trzy wyniki zamiast dwóch: poprawna / błędna / brak próby. Tak robi benchmark [SimpleQA](https://cdn.openai.com/papers/simpleqa.pdf) (OpenAI, 2024): 4 326 krótkich pytań z jedną weryfikowalną odpowiedzią, każda odpowiedź modelu klasyfikowana jako *correct*, *incorrect* albo *not attempted*. Z tabeli w pracy:

| Model | Poprawne | Błędne | Brak próby |
|---|---|---|---|
| GPT-4o | 38,2% | 60,8% | 1,0% |
| Claude 3.5 Sonnet | 28,9% | 36,1% | 35,0% |

Jeśli patrzysz tylko na „poprawne”, GPT-4o wygrywa. Ale odpowiada niemal na wszystko i myli się w 60,8% przypadków, podczas gdy Claude częściej się wstrzymuje i myli się rzadziej. Który jest „lepszy”, zależy od kosztu błędu w Twoim zastosowaniu — a pojedyncza liczba accuracy ten koszt ukrywa.

## Przykład: policz to sam w TypeScript

Dwie miary, których nie widać w samej accuracy: *correct given attempted* (ile z podjętych prób było trafnych) oraz wynik z karą za błąd, np. poprawna = +1, brak próby = 0, błędna = −1:

```ts
type Wynik = { poprawne: number; bledne: number; brakProby: number };

function miary(w: Wynik) {
  const proby = w.poprawne + w.bledne;
  return {
    accuracy: w.poprawne,                                  // % wszystkich pytań
    trafneZProb: (100 * w.poprawne) / proby,               // correct given attempted
    wynikZKara: w.poprawne - w.bledne,                     // +1 / 0 / -1
  };
}

console.log(miary({ poprawne: 38.2, bledne: 60.8, brakProby: 1.0 }));   // GPT-4o
console.log(miary({ poprawne: 28.9, bledne: 36.1, brakProby: 35.0 }));  // Claude 3.5 Sonnet
```

Wynik: GPT-4o ma accuracy 38,2, ale trafne z prób tylko ok. 38,6% i wynik z karą −22,6. Claude: accuracy 28,9, trafne z prób ok. 44,5%, wynik z karą −7,2. Ranking odwraca się zależnie od miary.

Ta sama arytmetyka wyjaśnia zachowanie modelu. Jeśli model ocenia swoją szansę na trafienie na p, a błąd kosztuje k punktów, zgadywanie opłaca się, gdy p − k·(1−p) > 0, czyli p > k/(1+k). Bez kary (k=0) próg to 0 — zgaduj zawsze. Przy karze 1 próg to 50%. Przy karze 9 model powinien odpowiadać tylko, gdy jest pewien w ponad 90% — i dokładnie taką regułę punktowania proponuje praca OpenAI jako lekarstwo na halucynacje w benchmarkach.

## Zadanie praktyczne na dziś (15 minut)

1. Uruchom kod powyżej i zmień karę z 1 na 9 (wynik: poprawne − 9·błędne). Który model wypada teraz „mniej źle” i o ile? Potem policz próg p dla kary 4.
2. Zadaj dowolnemu modelowi 10 pytań o rzadkie, ale sprawdzalne fakty (np. rok urodzenia mało znanego pisarza, dokładna wysokość konkretnego szczytu), dodając: „Jeśli nie jesteś pewien, napisz NIE WIEM”. Sklasyfikuj odpowiedzi na poprawne / błędne / brak próby, zweryfikuj fakty w źródle i policz obie miary z przykładu. Zwróć uwagę, czy model w ogóle skorzystał z opcji NIE WIEM — i czy jego błędne odpowiedzi brzmiały mniej pewnie niż poprawne.

## Pułapka

„Model kłamie” i „wystarczy temperatura 0” to dwa błędne wyobrażenia naraz. Kłamstwo zakłada, że model zna prawdę i świadomie ją ukrywa — tymczasem nie ma osobnego modułu prawdy, który mógłby porównać z generowaną odpowiedzią; jest tylko rozkład tokenów i wytrenowany pewny styl. A temperatura 0 (lekcja z 15.12) wybiera po prostu najbardziej prawdopodobny token w każdym kroku: przy rzadkim fakcie najbardziej prawdopodobna kontynuacja nadal może być wymyślona, tylko teraz powtarzalnie ta sama. Podobnie RAG (środowa rotacja) zmniejsza halucynacje, bo dokłada źródło do kontekstu, ale ich nie eliminuje — model może źródło zignorować albo źle przeczytać. Jedyny niezawodny sygnał to nie ton, tylko weryfikacja: źródło, narzędzie albo pomiar z karą za błąd.
