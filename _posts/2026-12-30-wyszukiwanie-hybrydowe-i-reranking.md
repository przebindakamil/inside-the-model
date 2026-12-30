---
layout: post
title: "Wyszukiwanie hybrydowe i reranking: dlaczego sam cosinus nie wystarcza w RAG"
date: 2026-12-30
categories: [Embeddingi i wyszukiwanie]
lekcja_nr: 13
---

Po co to rozumieć: bo gdy RAG zwraca zły fragment, winny rzadko jest model generujący — zwykle fragment w ogóle nie trafił do kontekstu, a to, czy trafi, rozstrzyga się w wyszukiwaniu, nie w generowaniu.

## Jak to działa pod spodem

W lekcji o embeddingach (23.12) tekst zamieniał się w wektor, a w mini-RAG-u (27.12) szukałeś najbliższych wektorów cosinusem. To jest **wyszukiwanie gęste (dense)** i ma strukturalną słabość: embedding to kompresja całego fragmentu do jednego wektora, więc rzadkie, dokładne ciągi — kod błędu `29F5`, numer części, nazwisko, SKU — rozmywają się w „ogólnym znaczeniu”. Zapytanie o konkretny identyfikator może zwrócić fragmenty o podobnym temacie, ale bez tego identyfikatora.

Dlatego produkcyjny RAG dokłada drugi, starszy mechanizm: **BM25**, funkcję rankingową z lat 90. opartą na indeksie odwróconym (dla każdego terminu lista dokumentów, które go zawierają). Wynik dokumentu dla zapytania to suma po terminach: częstość terminu w dokumencie (z nasyceniem — dziesiąte wystąpienie dodaje mniej niż drugie, parametr `k1`), pomnożona przez rzadkość terminu w korpusie (IDF — termin występujący wszędzie waży prawie zero), z korektą na długość dokumentu (parametr `b` — długie dokumenty nie wygrywają samym rozmiarem). BM25 nie rozumie synonimów: „auto” nie znajdzie „samochodu”. Dense nie widzi dokładnych ciągów. Błędy są przeciwne, więc oba retrievery puszcza się równolegle — to jest **wyszukiwanie hybrydowe**.

Zostaje problem połączenia dwóch list. Wyników nie da się dodać: BM25 daje nieograniczone liczby zależne od korpusu, cosinus mieści się w [−1, 1]. Rozwiązanie, które przetrwało od 2009 roku, to **Reciprocal Rank Fusion (RRF)** ([Cormack, Clarke i Büttcher, SIGIR 2009](https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf)): wyrzuć wyniki, zostaw tylko pozycje. Dokument `d` dostaje `Σ 1/(k + rank_i(d))` po listach, na których występuje, ze stałą `k = 60` z oryginalnej pracy. Stała nie jest magiczna — spłaszcza krzywą tak, żeby różnica między 1. a 2. miejscem nie przytłaczała obecności na obu listach. Dokument trzeci na obu listach wygrywa z dokumentem pierwszym na jednej i nieobecnym na drugiej, co policzysz sam poniżej.

Ostatni etap to **reranking**. Retriever dense to **bi-encoder**: zapytanie i dokument koduje osobno, dzięki czemu wektory dokumentów da się policzyć raz i przeszukiwać miliony w milisekundach — ale model nigdy nie widzi zapytania i dokumentu razem, więc nie zauważy np. negacji ani tego, że dokument odpowiada na inne pytanie o tym samym temacie. **Cross-encoder** bierze parę (zapytanie, dokument) jako jeden input i puszcza przez pełną uwagę, więc ocenia trafność znacznie dokładniej — ale kosztuje jeden przebieg modelu na kandydata, więc nie da się nim przeszukać korpusu. Stąd architektura dwuetapowa: tani etap pierwszy (BM25 + dense + RRF) maksymalizuje **recall** — właściwy fragment ma być wśród ~50 kandydatów — a cross-encoder sortuje tych 50 i do promptu trafia top 5. Reranker nie naprawi fragmentu, którego etap pierwszy nie znalazł; on tylko porządkuje to, co już jest.

## Przykład: RRF policzony ręcznie

Dwie listy rankingowe dla tego samego zapytania. Dokument A jest pierwszy u BM25 (dokładny termin), ale dense go nie widzi. Dokument B jest trzeci na obu listach. Kto wygrywa po fuzji — i co zmienia stała `k`?

```ts
function rrf(lists: string[][], k: number): [string, number][] {
  const scores = new Map<string, number>();
  for (const list of lists)
    list.forEach((doc, i) =>
      scores.set(doc, (scores.get(doc) ?? 0) + 1 / (k + i + 1)));
  return [...scores.entries()].sort((a, b) => b[1] - a[1]);
}

const bm25  = ["A", "C", "B", "D"];
const dense = ["E", "F", "B", "G"];

for (const k of [0, 60]) {
  console.log(`k=${k}`);
  for (const [doc, s] of rrf([bm25, dense], k))
    console.log(`  ${doc}: ${s.toFixed(5)}`);
}
```

Wynik: przy `k=0` na czele są A i E (`1.00000` przeciw `0.66667` dla B) — czysta odwrotność pozycji premiuje pojedyncze pierwsze miejsce. Przy `k=60` B dostaje `2/63 ≈ 0.03175`, a A tylko `1/61 ≈ 0.01639`, więc wygrywa B: zgodność dwóch niezależnych retrieverów waży więcej niż jedno pierwsze miejsce. To jest cała filozofia RRF w jednym rachunku — i powód, dla którego `k=60` jest domyślne m.in. w Elasticsearchu i Qdrancie, mimo że nikt nie stroi go pod konkretny korpus.

## Zadanie na dziś (15 minut)

Uruchom powyższy kod (`node plik.ts` — Node 24 zdejmuje typy sam), potem zmień listy tak, żeby B był drugi na jednej liście i nieobecny na drugiej, a A pierwszy na obu. Sprawdź, przy jakim `k` kolejność się odwraca. Na koniec dopisz trzecią listę (np. wyniki z zapytania przeformułowanego przez LLM — to też jest standardowy trik) i zobacz, jak dokument obecny na wszystkich trzech, choćby nisko, wspina się w rankingu.

## Pułapka

„Mamy RAG, więc model odpowiada z naszych dokumentów” — nie. Model odpowiada z tych fragmentów, które retriever mu podał, a retriever to osobny system z własnymi błędami: chunking, który przeciął odpowiedź na pół, embedding, który rozmył identyfikator, top-k ustawione na 3 przy pytaniu wymagającym pięciu fragmentów. Gdy odpowiedź jest zła, pierwszy odruch „zmieńmy model” zwykle leczy nie ten etap. Najpierw zaloguj, co retriever zwrócił — w większości wdrożeń to tam znika prawda, a model tylko płynnie opowiada o tym, co dostał.
