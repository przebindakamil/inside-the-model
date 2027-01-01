---
layout: post
title: "LoRA: zamrożony model i mały adapter, który zmienia jego zachowanie"
date: 2027-01-01
categories: [Trening i dostrajanie]
lekcja_nr: 15
---

Po co to rozumieć: bo LoRA wyjaśnia, jak można dostroić duży model na jednej karcie graficznej i trzymać dziesiątki wersji zachowania jako pliki po kilka megabajtów — bez kopiowania miliardów wag, których nikt nie rusza.

## Jak to działa pod spodem

W pełnym fine-tuningu (full fine-tuning) aktualizowana jest każda waga modelu: zmiana ΔW ma dokładnie ten sam rozmiar co sama macierz W. Dla modelu 8B oznacza to nie tylko 8 miliardów trenowanych parametrów, ale też gradient dla każdego z nich i dwa stany optymalizatora Adam na parametr — przy fp32 same momenty Adama to ok. 64 GB, zanim policzysz wagi i aktywacje. A każdy dostrojony wariant to osobna kopia całego modelu na dysku.

LoRA (Low-Rank Adaptation) wychodzi z hipotezy, którą autorzy potwierdzili eksperymentalnie: **zmiana wag potrzebna do adaptacji ma niski rząd wewnętrzny** — da się ją dobrze przybliżyć macierzą o rzędzie r znacznie mniejszym niż wymiary W. Dlatego oryginalna macierz W₀ zostaje zamrożona, a trenowana jest tylko poprawka rozłożona na dwa cienkie czynniki:

`h = W₀x + (α/r) · B·A·x`, gdzie A ma kształt r×k, B ma kształt d×r, a r ≪ min(d, k).

Czytaj to jako wąskie gardło: A ściska wejście x (k liczb) do zaledwie r liczb, B rozwija je z powrotem do d wymiarów. Poprawka ΔW = (α/r)BA ma rząd co najwyżej r, czyli jej wyjścia żyją w r-wymiarowej podprzestrzeni — adapter może przesuwać zachowanie warstwy tylko wzdłuż r kierunków, ale okazuje się, że do zmiany stylu, formatu czy specjalizacji to zwykle wystarcza. Liczba trenowanych parametrów w jednej macierzy spada z d·k do r·(d+k).

Trzy szczegóły decydują o tym, że to działa w praktyce:

- **Inicjalizacja:** A startuje z małych wartości losowych (rozkład Gaussa), B od samych zer, więc ΔW = 0 na starcie — trening zaczyna dokładnie od modelu bazowego, bez losowego zaburzenia.
- **Skala α/r:** α to stała (często α = 2r, czyli skala 2). Dzielenie przez r sprawia, że przy zmianie r wielkość poprawki nie rośnie automatycznie, więc nie trzeba od nowa stroić learning rate'a.
- **Miejsce wpięcia:** oryginalna praca dokładała LoRA tylko do macierzy uwagi Wq i Wv; dziś często obejmuje się nią wszystkie warstwy liniowe (q, k, v, o oraz MLP). Embeddingi i głowica wyjściowa zwykle zostają zamrożone — są ogromne (słownik × wymiar), więc adapter słabo uczy nowych tokenów.

Po treningu masz wybór. Możesz **scalić** adapter z bazą: W = W₀ + (α/r)BA to zwykła macierz o pierwotnym kształcie, więc inferencja nie płaci nic ekstra — zero dodatkowej latencji. Albo trzymać adapter osobno i podmieniać go na żądanie: jedna kopia modelu bazowego w pamięci GPU obsługuje wiele zadań, każde ze swoim plikiem adaptera, kosztem dwóch małych mnożeń macierzy na warstwę. Wariant QLoRA idzie krok dalej: baza jest dodatkowo skwantowana do 4 bitów i zamrożona, a LoRA trenuje się w wyższej precyzji — o kwantyzacji będzie osobna lekcja. Źródło: [oryginalna praca Hu i in., arXiv:2106.09685](https://arxiv.org/abs/2106.09685).

## Przykład: policz, ile naprawdę waży adapter

```ts
// 1) Ile parametrów trenuje LoRA w jednej macierzy 4096x4096?
const d = 4096, k = 4096;
console.log(`pełny fine-tuning jednej macierzy: ${d * k} parametrów`);
for (const r of [4, 8, 16, 64]) {
  const lora = r * (d + k); // A: r x k, B: d x r
  console.log(`r=${r}: LoRA=${lora} parametrów, ${Math.round(d * k / lora)}x mniej`);
}

// 2) Cały adapter: 32 warstwy, LoRA na q_proj i v_proj, r=8
const adapter = 32 * 2 * 8 * (d + k);
console.log(`adapter (32 warstwy x q,v, r=8): ${adapter} parametrów = ${(adapter * 2 / 1024 / 1024).toFixed(0)} MiB w fp16`);

// 3) Mały przykład: h = W0 x + (alfa/r) B A x
type Vec = number[]; type Mat = number[][];
const matVec = (M: Mat, x: Vec): Vec => M.map(row => row.reduce((s, v, i) => s + v * x[i], 0));
const add = (a: Vec, b: Vec): Vec => a.map((v, i) => v + b[i]);
const W0: Mat = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];      // zamrożona baza (tu: identyczność)
const A: Mat = [[0.5, -1, 2]];                            // r=1: ściska x do jednej liczby
const B: Mat = [[2], [0], [-1]];                          // r=1: rozwija z powrotem do 3 wymiarów
const x: Vec = [1, 2, -1];
const scale = 2;                                          // alfa/r, np. alfa=2, r=1
const bottleneck = matVec(A, x);
const h = add(matVec(W0, x), matVec(B, bottleneck).map(v => v * scale));
console.log(`A x (wąskie gardło, r=1) = ${JSON.stringify(bottleneck)}`);
console.log(`h = W0 x + (alfa/r) B A x = ${JSON.stringify(h)}`);
```

Wynik uruchomienia: jedna macierz 4096×4096 to 16 777 216 parametrów w pełnym fine-tuningu, a LoRA przy r=8 trenuje 65 536 — 256× mniej. Cały adapter dla hipotetycznego modelu 32-warstwowego (LoRA na q i v, r=8) to 4 194 304 parametry, czyli 8 MiB w fp16 — tyle co jedno zdjęcie z telefonu, przy bazie ważącej w fp16 ok. 16 GB. W małym przykładzie widać wąskie gardło wprost: przy r=1 całe wejście x jest ściskane do jednej liczby (−3,5), a B rozwija ją w poprawkę proporcjonalną do jednego ustalonego kierunku [2, 0, −1]. Adapter o rzędzie 1 potrafi więc tylko wzmacniać albo osłabiać jeden kierunek zmiany; r=8 daje osiem niezależnych kierunków na macierz.

## Zadanie na dziś (15 minut)

Uruchom powyższy kod (`node plik.ts`), a potem policz dwa warianty: adapter przy r=16 obejmujący 7 macierzy na warstwę (przyjmij dla uproszczenia, że wszystkie mają 4096×4096 — w prawdziwych modelach macierze MLP są większe, a v przy GQA mniejsza) oraz rozmiar momentów Adama (8 bajtów na parametr w fp32) dla tego adaptera kontra pełny fine-tuning modelu 8B. Na koniec zdecyduj dla dwóch scenariuszy, co byś wybrał — LoRA, RAG czy pełny fine-tuning: (a) model ma odpowiadać w sztywnym formacie JSON zgodnym z Waszym schematem zgłoszeń, (b) model ma znać treść dokumentacji aktualizowanej co tydzień. Granica między „zmienić zachowanie” a „dodać wiedzę” to najważniejsza decyzja przy wyborze metody.

## Pułapka

„LoRA zmniejsza model, więc zmieści się na słabszym sprzęcie.” Nie: adapter to tylko poprawka, a zamrożona baza nadal w całości siedzi w pamięci GPU — i przy treningu, i przy inferencji. Oszczędność dotyczy gradientów, stanów optymalizatora i checkpointów, a nie rozmiaru modelu ani kosztu forward/backward passu, który nadal przechodzi przez całą sieć. Druga część pułapki: adapter nie dokłada wiedzy, tylko steruje zachowaniem w granicach wyznaczonych przez r i wybrane macierze. Uczenie modelu nowych faktów przez LoRA na małej próbce zwykle kończy się zapamiętaniem przykładów i gorszą generalizacją; do faktów służy RAG albo dalszy pretraining, do formatu i stylu — właśnie LoRA.
