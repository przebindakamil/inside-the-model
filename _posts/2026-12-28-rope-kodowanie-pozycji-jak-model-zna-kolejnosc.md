---
layout: post
title: "RoPE: jak model wie, który token jest pierwszy, skoro uwaga nie widzi kolejności"
date: 2026-12-28
categories: [Architektura modeli]
lekcja_nr: 11
---

Po co to rozumieć: bo z tego mechanizmu wynika, dlaczego modele gubią się w bardzo długim kontekście i dlaczego „okno 128k" w specyfikacji to nie to samo co umiejętność użycia 128k tokenów.

## Jak to działa pod spodem

Sama uwaga (lekcja z 21.12) jest ślepa na kolejność. Wynik uwagi dla tokenu to ważona suma wektorów V innych tokenów, a wagi zależą tylko od iloczynów skalarnych Q·K. Gdybyś przestawił tokeny w zdaniu, każdy token dostałby dokładnie ten sam zestaw wag, tylko w innej kolejności — „pies gryzie człowieka" i „człowiek gryzie psa" wyglądałyby dla gołej uwagi identycznie. Kolejność trzeba więc wstrzyknąć osobno.

Starsze podejścia doklejały do embeddingu tokenu wektor pozycji: w oryginalnym transformerze sinusoidy o różnych częstotliwościach, w GPT-2 wektory wyuczone, po jednym na każdą pozycję. Wyuczona tabela pozycji ma twardą granicę: pozycja 1025 nie istnieje, jeśli tabela ma 1024 wiersze.

RoPE (Rotary Position Embedding, [Su i in., 2021](https://arxiv.org/abs/2104.09864)) robi to inaczej: nic nie dokleja do embeddingu. Zamiast tego obraca wektory Q i K każdego tokenu o kąt proporcjonalny do jego pozycji, zanim policzy się iloczyn Q·K. Wektory V zostają nietknięte — pozycja wpływa tylko na to, *na co* token patrzy, nie na to, *co* przekazuje dalej.

Obrót działa na parach współrzędnych. Głowa uwagi o wymiarze np. 128 to 64 pary liczb; każda para jest traktowana jak punkt na płaszczyźnie i obracana o kąt `pozycja × θᵢ`, gdzie każda para ma własną prędkość obrotu `θᵢ = baza^(−2i/d)`. Pierwsza para obraca się o 1 radian na token (pełny obrót co ~6 tokenów) — rozróżnia sąsiadów. Ostatnie pary obracają się tak wolno, że pełny obrót zajmuje miliony tokenów — rozróżniają „początek dokumentu" od „końca". Baza decyduje, jak bardzo rozciągnięte jest to spektrum: oryginalnie 10 000, w Llama 3 podniesiono ją do 500 000 właśnie po to, żeby wolne pary nie „przekręciły się" w długim kontekście.

Kluczowa własność: iloczyn skalarny obróconych Q i K zależy tylko od *różnicy* pozycji, nie od pozycji bezwzględnych. Obrót obu wektorów o ten sam dodatkowy kąt nie zmienia kąta między nimi, więc wynik uwagi dla pary tokenów odległych o 3 jest taki sam na początku i na końcu dokumentu. Model uczy się więc relacji „3 tokeny wcześniej", a nie „token nr 417" — i dlatego w ogóle ma szansę działać na pozycjach dłuższych niż te z treningu. Szansę, nie gwarancję: kąty spoza zakresu treningowego to nadal ekstrapolacja, stąd techniki rozciągania kontekstu (position interpolation, YaRN) i stąd degradacja jakości przy bardzo długich promptach.

## Przykład: policz to sam w TypeScript

Jedna para współrzędnych, jeden obrót, jeden iloczyn skalarny:

```typescript
type Vec = [number, number];

const rot = ([x, y]: Vec, angle: number): Vec => [
  x * Math.cos(angle) - y * Math.sin(angle),
  x * Math.sin(angle) + y * Math.cos(angle),
];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1];

const q: Vec = [1, 0.5];    // zapytanie tokenu na pozycji m
const k: Vec = [0.3, -0.8]; // klucz tokenu na pozycji n
const theta = 0.1;          // prędkość obrotu tej pary (rad/token)

for (const [m, n] of [[5, 2], [105, 102], [1005, 1002], [5, 5], [8, 2]]) {
  console.log(`m=${m} n=${n}  Q·K = ${dot(rot(q, m * theta), rot(k, n * theta)).toFixed(6)}`);
}
```

Wynik (zweryfikowany uruchomieniem):

```
m=5 n=2  Q·K = -0.376278
m=105 n=102  Q·K = -0.376278
m=1005 n=1002  Q·K = -0.376278
m=5 n=5  Q·K = -0.100000
m=8 n=2  Q·K = -0.618944
```

Trzy pierwsze wiersze to ta sama odległość (3 tokeny) na trzech różnych głębokościach dokumentu — identyczny wynik co do szóstego miejsca po przecinku. Zmienia się dopiero odległość. To jest cała sztuczka RoPE w jednym eksperymencie.

## Zadanie na dziś (15 minut)

Rozbuduj kod do pełnej głowy: wektor 128-wymiarowy, 64 pary, `θᵢ = 500000^(−2i/128)`. Dla losowych Q i K policz Q·K przy odległościach 0, 1, 10, 100, 1000 i 10000 (pozycje `m = odległość`, `n = 0`). Potem zmień bazę na 10 000 i porównaj, przy jakiej odległości wynik zaczyna się zachowywać „losowo" względem bazy 500 000. To dokładnie powód, dla którego podniesiono bazę w modelach długokontekstowych.

## Pułapka

„Model ma okno 128k, więc przeczyta cały mój dokument" — okno to limit mechaniczny (tyle pozycji da się zakodować i zmieścić w KV cache z lekcji z 22.12), a nie obietnica jakości. Pozycje dalekie od treningowych to ekstrapolacja kątów RoPE, a uwaga rozmywa się na tysiące tokenów. Model może formalnie „widzieć" token nr 100 000 i jednocześnie praktycznie go ignorować — stąd znany efekt gubienia informacji ze środka długiego kontekstu.
