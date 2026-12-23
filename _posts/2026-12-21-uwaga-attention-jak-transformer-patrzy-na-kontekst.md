---
layout: post
title: "Uwaga (attention): jak transformer patrzy na cały kontekst naraz"
date: 2026-12-21
categories: [Architektura modeli]
lekcja_nr: 4
---

# Uwaga (attention): jak transformer patrzy na cały kontekst naraz

Po co to rozumieć: bo uwaga to mechanizm, który rozwiązał główny problem wczorajszego bigramu — kontekst ograniczony do jednego poprzedniego tokenu — i to ona stoi za transformatorami, czyli architekturą praktycznie wszystkich dzisiejszych LLM-ów.

## Jak to działa pod spodem

W bigramie prawdopodobieństwo następnego tokenu zależało tylko od jednego poprzednika. Transformer zamiast tego buduje dla każdego tokenu reprezentację (wektor liczb), która jest mieszanką informacji ze wszystkich wcześniejszych tokenów w oknie kontekstu. Mieszanie odbywa się warstwami: model ma ich zwykle kilkadziesiąt, a każda warstwa aktualizuje wektor każdego tokenu na podstawie pozostałych. Na końcu ostatnia warstwa dla ostatniego tokenu trafia do warstwy wyjściowej, która produkuje logity — i dalej działa sampling z lekcji z 15.12. Czyli: bigram liczył P(następny | jeden poprzednik) z tabeli, transformer liczy P(następny | całe okno) z sieci, a uwaga jest tym, co pozwala oknu wpływać na wynik.

Jedna głowica uwagi działa tak. Każdy token ma wektor (embedding plus informacja o pozycji w sekwencji — bez niej model nie odróżniłby kolejności słów). Z tego wektora trzy różne macierze wag, wyuczone w treningu, robią trzy różne rzuty:

- **Query (Q)** — „czego ten token szuka w kontekście",
- **Key (K)** — „co ten token oferuje innym, pod jakim hasłem da się go znaleźć",
- **Value (V)** — „jaką informację ten token faktycznie przekaże, jeśli ktoś na niego zwróci uwagę".

Potem dla pary tokenów liczy się iloczyn skalarny Q jednego z K drugiego: im większy, tym bardziej ten drugi pasuje do zapytania pierwszego. Wyniki dzieli się przez pierwiastek z wymiaru wektorów (skalowanie — bez niego przy dużych wymiarach iloczyny rosną, softmax się wysyca i gradienty w treningu zanikają), przepuszcza przez softmax, żeby dostać wagi sumujące się do 1, i buduje nowy wektor tokenu jako średnią ważoną wektorów V wszystkich tokenów, na które patrzy. W modelu generującym tekst obowiązuje **maska przyczynowa (causal mask)**: token może patrzeć tylko na siebie i wcześniejsze, nigdy na przyszłe — inaczej w treningu podglądałby odpowiedź, którą ma przewidzieć.

Dwie rzeczy, które łatwo przeoczyć. Po pierwsze, głowic jest wiele równolegle (multi-head attention): każda ma własne macierze Q/K/V, więc jedna może śledzić zależności składniowe, inna zgodność podmiotu z orzeczeniem, jeszcze inna powtarzające się nazwy — a ich wyniki są łączone. Po drugie, uwaga to tylko połowa warstwy transformera; drugą jest sieć feed-forward, która przetwarza każdy token z osobna. Uwaga miesza informację między tokenami, feed-forward ją przekształca. I koszt: uwaga porównuje każdy token z każdym, więc liczba par rośnie kwadratowo z długością kontekstu — to dokładnie ten koszt, o którym była mowa przy oknie kontekstu.

## Przykład: policz uwagę ręcznie, potem w kodzie

Uproszczenie na potrzeby eksperymentu: pomijamy macierze Q/K/V i zakładamy, że Q = K = V = embedding tokenu. W prawdziwym modelu to trzy różne rzuty, ale arytmetyka wag jest identyczna.

Tokeny „kot", „śpi", „kanapa" z wymyślonymi embeddingami 2D: kot = [1, 0], śpi = [0, 1], kanapa = [1, 1]. Dla tokenu „kanapa" iloczyny skalarne z kluczami: z „kot" 1, ze „śpi" 1, ze sobą 2. Po podzieleniu przez √2: 0,71 / 0,71 / 1,41. Softmax daje wagi ok. 0,25 / 0,25 / 0,50, więc nowy wektor „kanapy" to 0,25·[1,0] + 0,25·[0,1] + 0,50·[1,1] = [0,75, 0,75]. Token „kanapa" po tej warstwie niesie już w sobie domieszkę „kota" i „śpi" — to jest cała idea: reprezentacja tokenu przestaje znaczyć samo słowo, a zaczyna znaczyć słowo w tym konkretnym kontekście.

Kod poniżej liczy to dla wszystkich trzech tokenów (z maską przyczynową, więc „kot" widzi tylko siebie):

```ts
const tokens = ["kot", "śpi", "kanapa"];
const emb: Record<string, number[]> = {
  "kot":    [1, 0],
  "śpi":    [0, 1],
  "kanapa": [1, 1],
};

const dot = (a: number[], b: number[]) =>
  a.reduce((s, x, i) => s + x * b[i], 0);

function softmax(xs: number[]): number[] {
  const m = Math.max(...xs);
  const exps = xs.map(x => Math.exp(x - m));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map(e => e / sum);
}

const d = 2; // wymiar wektorów
for (let i = 0; i < tokens.length; i++) {
  const q = emb[tokens[i]];
  // maska przyczynowa: tylko tokeny do pozycji i włącznie
  const scores = tokens.slice(0, i + 1)
    .map(t => dot(q, emb[t]) / Math.sqrt(d));
  const weights = softmax(scores);
  const out = [0, 0];
  weights.forEach((w, j) => {
    out[0] += w * emb[tokens[j]][0];
    out[1] += w * emb[tokens[j]][1];
  });
  console.log(tokens[i],
    "wagi:", weights.map(w => w.toFixed(3)).join(", "),
    "=> wektor:", out.map(x => x.toFixed(3)).join(", "));
}
```

Wyjście:

```
kot wagi: 1.000 => wektor: 1.000, 0.000
śpi wagi: 0.330, 0.670 => wektor: 0.330, 0.670
kanapa wagi: 0.248, 0.248, 0.503 => wektor: 0.752, 0.752
```

Zwróć uwagę na „śpi": 33% jego nowej reprezentacji pochodzi od „kota", choć embeddingi były prostopadłe (iloczyn 0). Softmax nigdy nie daje dokładnego zera — każdy token w oknie ma jakiś, choćby śladowy, wpływ na każdy późniejszy. To różnica względem bigramu, gdzie wpływ tokenu sprzed dwóch pozycji wynosił dokładnie zero.

## Zadanie praktyczne (15 minut)

1. Uruchom kod (`npx tsx attention.ts` albo usuń typy i odpal jako JS) i sprawdź, czy wyjście zgadza się z powyższym.
2. Zmień embedding „kanapy" na [2, 0] — czyli bardzo podobny do „kota". Zanim uruchomisz, przewidź: która waga urośnie najbardziej? Potem sprawdź.
3. Usuń dzielenie przez `Math.sqrt(d)` i zobacz, jak wagi robią się ostrzejsze (większa waga wygrywa mocniej). To jest rola skalowania — a przy okazji zobaczysz, że działa podobnie do obniżenia temperatury w samplingu, bo softmax to ten sam mechanizm.
4. Jeśli starczy czasu: usuń maskę przyczynową (zamień `tokens.slice(0, i + 1)` na `tokens`) i zobacz, że „kot" zaczyna patrzeć w przyszłość. W treningu modelu generującego to byłaby ściąga: model uczyłby się kopiować następny token zamiast go przewidywać.

## Pułapka

„Wagi uwagi pokazują, na co model patrzył i dlaczego tak odpowiedział". Tylko częściowo. Waga mówi, ile informacji przepłynęło daną głowicą w danej warstwie, ale głowic i warstw są setki, informacja miesza się po drodze, a duża waga nie dowodzi, że ten token zdecydował o odpowiedzi — token może mieć dużą wagę, a przekazywać wektor V o małej normie, albo jego wpływ może zostać nadpisany w kolejnych warstwach. Traktowanie map uwagi jak wyjaśnienia decyzji modelu to częsty błąd, także w artykułach popularnonaukowych. Druga pułapka: wyobrażenie, że model „czyta" kontekst od początku do końca jak człowiek. Nie czyta — wszystkie pozycje są przetwarzane równolegle jako operacje na macierzach; kolejność słów wchodzi do obliczeń tylko przez informację pozycyjną dodaną do embeddingów.
