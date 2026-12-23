---
layout: post
title: "Mini-eksperyment: zbuduj własny model językowy (bigram) w 30 linijkach"
date: 2026-12-20
categories: [Mini-eksperyment i powtórka]
lekcja_nr: 3
---

# Mini-eksperyment: zbuduj własny model językowy (bigram) w 30 linijkach

Po co to rozumieć: bo po tokenizacji i samplingu masz już wszystkie klocki, żeby zbudować działający — choć prymitywny — model językowy i zobaczyć na własne oczy, czym duży model różni się od niego tylko skalą i architekturą, a nie magią.

## Jak to działa pod spodem

Każdy model językowy, od tego eksperymentu po największe LLM-y, robi jedną rzecz: szacuje rozkład prawdopodobieństwa następnego tokenu przy danym kontekście, czyli P(następny | kontekst). Różnica leży w tym, co znaczy „kontekst" i jak liczone są prawdopodobieństwa.

**Bigram** to najprostszy wariant: kontekst to dokładnie jeden poprzedni token, a prawdopodobieństwa pochodzą z prostego zliczania. Przeglądasz korpus treningowy, liczysz, co po czym występowało, i normalizujesz: jeśli po „kot" trzy razy było „śpi", a raz „je", to P(śpi | kot) = 75%, P(je | kot) = 25%. To jest cały „trening" — żadnej sieci neuronowej, tylko tabela zliczeń. Generowanie to potem czysty sampling z poprzedniej lekcji: losujesz następny token z rozkładu, dopisujesz go i powtarzasz. Temperatura działa identycznie jak w LLM: podnosisz wagi do potęgi 1/T przed normalizacją, co jest równoważne dzieleniu logitów przez T (bo logarytm zliczeń gra tu rolę logitów).

Trzy ograniczenia bigramu pokazują, po co wymyślono resztę architektury:

1. **Kontekst o długości 1** — model nie pamięta, o czym było zdanie trzy słowa temu. Dlatego generuje lokalnie sensowne pary, ale globalnie brednie. LLM rozwiązuje to oknem kontekstu i uwagą (attention), która waży wszystkie wcześniejsze tokeny naraz.
2. **Brak generalizacji** — jeśli w korpusie nie było pary „kot → drzemie", prawdopodobieństwo wynosi dokładnie zero, choć „drzemie" pasuje idealnie. LLM uogólnia, bo tokeny mają embeddingi: podobne słowa mają podobne wektory, więc model przenosi wiedzę między nimi (o tym w środę).
3. **Tabela rośnie z danymi** — każdy nowy kontekst to nowy wiersz. Sieć neuronowa kompresuje te zależności w wagi o stałym rozmiarze.

## Przykład: policz i uruchom

Najpierw obliczenie. Korpus: „kot śpi. kot je. kot śpi." Po „kot": śpi ×2, je ×1, czyli 66,7% / 33,3%. Z temperaturą T = 0,5 wagi to 2² = 4 i 1² = 1, więc 80% / 20%. Z T = 2 wagi to √2 ≈ 1,41 i 1, więc 58,6% / 41,4%. Ta sama mechanika co w tabeli z lekcji o samplingu — tylko logity zastąpiły logarytmy zliczeń.

Teraz kod. Wklej do pliku `.ts` i uruchom (np. `npx tsx bigram.ts` albo usuń typy i odpal jako JS):

```ts
const corpus = `kot śpi na kanapie . kot je rybę . pies śpi na dywanie .
kot patrzy na psa . pies patrzy na kota . kot śpi i śni .`;

const tokens = corpus.toLowerCase().split(/\s+/).filter(Boolean);

// "Trening": zlicz, co występuje po czym
const counts = new Map<string, Map<string, number>>();
for (let i = 0; i < tokens.length - 1; i++) {
  const cur = tokens[i], next = tokens[i + 1];
  if (!counts.has(cur)) counts.set(cur, new Map());
  const m = counts.get(cur)!;
  m.set(next, (m.get(next) ?? 0) + 1);
}

// Sampling z temperaturą — dokładnie jak w lekcji z 15.12
function sampleNext(cur: string, T: number): string | null {
  const m = counts.get(cur);
  if (!m) return null;
  const entries = [...m.entries()];
  const weights = entries.map(([, c]) => Math.pow(c, 1 / T));
  const sum = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * sum;
  for (let i = 0; i < entries.length; i++) {
    r -= weights[i];
    if (r <= 0) return entries[i][0];
  }
  return entries[entries.length - 1][0];
}

function generate(start: string, T: number, n = 20): string {
  const out = [start];
  let cur = start;
  for (let i = 0; i < n; i++) {
    const next = sampleNext(cur, T);
    if (!next) break;
    out.push(next);
    cur = next;
  }
  return out.join(" ");
}

for (const T of [0.5, 1, 1.5]) {
  console.log(`T=${T}:`, generate("kot", T));
}
```

Przykładowe wyjście z tego korpusu: przy T = 1,5 model potrafi wygenerować „pies śpi i śni . kot je rybę ." — zdania, których nie było w korpusie, złożone z par, które w nim były. Przy T = 1 zdarza się „kot śpi na kota ." — lokalnie każda para jest poprawna, całość nie ma sensu. To jest dokładnie zachowanie, które w większej skali nazywamy halucynacją: płynność bez globalnej spójności.

## Zadanie praktyczne (15 minut)

1. Uruchom kod kilka razy i porównaj T = 0,5 z T = 1,5: przy niskiej temperaturze tekst szybciej wpada w powtarzalne pętle („kot śpi … kot śpi …"), przy wysokiej częściej skręca w dziwne kombinacje.
2. Podmień korpus na własny: wklej kilka akapitów dowolnego polskiego tekstu (np. z artykułu). Zwróć uwagę, że tokenizacja po spacjach traktuje „kot," i „kot" jako różne tokeny — to powtórka z lekcji o tokenizacji: prawdziwe tokenizery rozwiązują to, dzieląc tekst na kawałki ze słownika.
3. Opcjonalnie, jeśli starczy czasu: zmień klucz w `counts` z jednego tokenu na parę dwóch poprzednich (trigram). Tekst zrobi się wyraźnie sensowniejszy, ale częściej będzie się zacinał na kontekstach niewidzianych w korpusie. Ten kompromis — dłuższy kontekst kontra rzadsze dane — to jeden z powodów, dla których sieci neuronowe wygrały z tabelami zliczeń.

## Pułapka

„Skoro generuje nowe zdania, to rozumie język". Nie — bigram nie ma żadnej reprezentacji znaczenia, a mimo to produkuje zdania spoza korpusu, bo nowość bierze się z kombinatoryki losowania, nie ze zrozumienia. To samo ostrzeżenie działa w drugą stronę przy LLM-ach: płynny, nowy tekst sam w sobie nie dowodzi rozumienia ani prawdziwości. Druga pułapka: „więcej danych załatwi sprawę". Dla bigramu nie — kontekst o długości 1 nie zobaczy zależności dalekiego zasięgu niezależnie od rozmiaru korpusu. Ograniczenie jest architektoniczne, nie ilościowe, i właśnie dlatego historia modeli językowych to historia wydłużania efektywnego kontekstu: n-gramy → sieci rekurencyjne → transformery z uwagą.
