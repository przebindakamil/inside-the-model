---
layout: post
title: "Mini-eksperyment: RAG na własnych notatkach, czyli wyszukiwanie + prompt"
date: 2026-12-27
categories: [Mini-eksperyment]
lekcja_nr: 10
---

Po co to rozumieć: bo RAG to nie magia ani „model, który czyta Twoje dokumenty”, tylko zwykły pipeline — pocięcie tekstu na fragmenty, wyszukanie kilku podobnych do pytania i wklejenie ich do promptu; a większość awarii RAG-a dzieje się w wyszukiwaniu, nie w modelu.

## Jak to działa pod spodem

RAG (Retrieval-Augmented Generation, [Lewis i in., 2020](https://arxiv.org/abs/2005.11401)) ma dwie fazy. **Indeksowanie** (raz, offline): dokumenty dzielisz na fragmenty (chunks, zwykle kilkaset tokenów, często z zakładką — overlap), każdy fragment zamieniasz modelem embeddingów na wektor (lekcja z 23.12) i zapisujesz w bazie wektorowej. **Zapytanie** (przy każdym pytaniu): pytanie też zamieniasz na wektor tym samym modelem, baza zwraca k fragmentów o najmniejszym kącie do pytania (top-k), a Twój kod składa prompt: instrukcja + fragmenty + pytanie. Model widzi tylko to, co zmieściło się w oknie kontekstu (lekcja z 14.12) — nie ma dostępu do bazy ani do reszty dokumentów.

Trzy decyzje projektowe decydują o jakości bardziej niż wybór modelu generującego. **Rozmiar fragmentu**: za duży miesza kilka tematów w jednym wektorze i marnuje okno kontekstu, za mały gubi kontekst potrzebny do odpowiedzi (np. definicja bez nazwy pojęcia). **Top-k**: za małe k gubi właściwy fragment, za duże dokłada szum, który model może potraktować jak odpowiedź. **Próg podobieństwa**: bez niego system zawsze coś zwróci, nawet gdy w dokumentach nie ma odpowiedzi — i model, zamiast „nie wiem” (lekcja z 26.12), wygeneruje odpowiedź z przypadkowych fragmentów.

W eksperymencie poniżej nie ma modelu embeddingów ani API. Wektor to po prostu licznik słów (bag-of-words), a podobieństwo to cosinus z lekcji o embeddingach. To celowe uproszczenie: cała reszta pipeline'u — ranking, top-k, składanie promptu — działa identycznie jak w prawdziwym RAG-u, a różnica między licznikiem słów a embeddingiem wyjdzie w zadaniu.

## Przykład: zbuduj to sam w TypeScript

```ts
// Mini-RAG bez API: retrieval na wektorach słów (bag-of-words + cosinus).
// W prawdziwym RAG funkcję wektor() zastępuje model embeddingów (lekcja z 23.12).
const notatki = [
  "KV cache przechowuje klucze i wartości uwagi dla tokenów już przetworzonych, dzięki czemu dekodowanie nie liczy kontekstu od nowa.",
  "Temperatura skaluje logity przed softmaxem: niska wyostrza rozkład, wysoka go spłaszcza.",
  "Embedding to wektor liczb, w którym podobne znaczenie oznacza mały kąt między wektorami.",
  "Tool use: model zwraca strukturę z nazwą funkcji i argumentami, a wykonuje ją Twój kod.",
];

const slowa = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, "").split(/\s+/).filter(Boolean);

function wektor(tekst: string, slownik: string[]): number[] {
  const licznik = new Map<string, number>();
  for (const s of slowa(tekst)) licznik.set(s, (licznik.get(s) ?? 0) + 1);
  return slownik.map((s) => licznik.get(s) ?? 0);
}

function cosinus(a: number[], b: number[]): number {
  const iloczyn = a.reduce((sum, x, i) => sum + x * b[i], 0);
  const norma = (v: number[]) => Math.sqrt(v.reduce((sum, x) => sum + x * x, 0));
  return iloczyn / (norma(a) * norma(b) || 1);
}

const pytanie = "Co przechowuje KV cache i dlaczego dekodowanie jest szybsze?";
const slownik = [...new Set([...notatki, pytanie].flatMap(slowa))];
const q = wektor(pytanie, slownik);

const ranking = notatki
  .map((n, i) => ({ i, wynik: cosinus(q, wektor(n, slownik)) }))
  .sort((a, b) => b.wynik - a.wynik);

console.log(ranking.map((r) => `notatka ${r.i}: ${r.wynik.toFixed(3)}`).join("\n"));

// Złożenie promptu z top-2 fragmentami — to jest całe „G" w RAG:
// model dostaje pytanie + znalezione fragmenty w oknie kontekstu.
const kontekst = ranking.slice(0, 2).map((r) => notatki[r.i]).join("\n");
console.log(`\nPROMPT:\nOdpowiedz wyłącznie na podstawie fragmentów. Jeśli nie ma w nich odpowiedzi, napisz NIE WIEM.\n\n${kontekst}\n\nPytanie: ${pytanie}`);
```

Wynik rankingu: notatka 0 (KV cache) wygrywa z 0,382, ale drugie miejsce zajmuje notatka 3 o tool use z 0,086 — wyłącznie za wspólne pospolite słowa („i”, „co”/„kod” się nie liczą, liczy się każde wspólne słowo). Przy top-2 ten szum trafia do promptu. W prawdziwym systemie bronią przed tym trzy rzeczy: embeddingi zamiast licznika słów (pospolite słowa mają mały wpływ na kierunek wektora), próg podobieństwa odcinający słabe trafienia oraz reranker — drugi, dokładniejszy model porządkujący kandydatów z pierwszego wyszukiwania.

## Zadanie praktyczne na dziś (15 minut)

1. Uruchom kod, potem zmień pytanie na parafrazę bez wspólnych słów, np. „Czemu generowanie kolejnych tokenów nie przelicza wszystkiego od zera?”. Ranking powinien się zawalić (same zera albo przypadkowe trafienia), bo bag-of-words nie zna synonimów ani odmiany — „kontekst” i „kontekstu” to dla niego dwa różne słowa. To dokładnie problem, który rozwiązują embeddingi z lekcji 23.12.
2. Dodaj próg: odrzuć fragmenty z wynikiem poniżej 0,15 i sprawdź, że przy pytaniu spoza notatek (np. o pogodę) prompt składa się z pustego kontekstu — wtedy instrukcja „napisz NIE WIEM” ma szansę zadziałać.
3. Podmień `notatki` na 5–10 własnych zdań z dowolnego projektu i zadaj 3 pytania. Dla każdego zapisz, czy właściwy fragment był w top-2. Ta lista „pytanie → oczekiwany fragment” to najprostszy zestaw ewaluacyjny retrievala — bez niego zmiany w chunkingu czy top-k oceniasz na wyczucie.

## Pułapka

„RAG eliminuje halucynacje, bo model odpowiada z dokumentów” — nie. Model nadal generuje tokeny z rozkładu prawdopodobieństwa (lekcja z 26.12); fragmenty w prompcie tylko przesuwają ten rozkład. Jeśli retrieval zwróci zły fragment, model może pewnie odpowiedzieć na jego podstawie; jeśli zwróci dobry, może go zignorować albo źle przeczytać; a jeśli w dokumentach jest sprzeczna albo nieaktualna informacja, RAG wiernie ją zacytuje. Dlatego jakość RAG-a mierzy się w dwóch miejscach osobno: czy właściwy fragment znalazł się w top-k (retrieval) i czy odpowiedź wynika z fragmentów (groundedness). Jedna liczba „accuracy czatu” ukrywa, która połowa pipeline'u zawodzi.
