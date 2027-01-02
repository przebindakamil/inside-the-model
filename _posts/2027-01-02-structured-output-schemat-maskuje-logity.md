---
layout: post
title: "Structured output: schemat nie prosi modelu o JSON — maskuje mu logity"
date: 2027-01-02
categories: [Ewaluacja i niezawodność]
lekcja_nr: 16
---

Po co to rozumieć: bo „model zwraca JSON zgodny ze schematem" to nie lepszy prompt, tylko ingerencja w samo dekodowanie — a gwarancja, którą daje, dotyczy składni, nie prawdziwości, i ta różnica decyduje o tym, gdzie w systemie nadal musisz walidować.

## Jak to działa pod spodem

Są trzy poziomy wymuszania formatu i warto je rozróżniać, bo tylko trzeci daje twardą gwarancję:

1. **Prompt i nadzieja** — prosisz w instrukcji o JSON. Model zwykle się stosuje, bo tak go dostrojono, ale żaden mechanizm nie stoi na straży: raz na kilkaset odpowiedzi dostaniesz tekst przed klamrą albo przecinek za dużo.
2. **JSON mode** — API gwarantuje, że wyjście jest poprawnym składniowo JSON-em. Klucze mogą jednak zniknąć, zmienić nazwę albo mieć zły typ — gwarancja obejmuje nawiasy, nie Twój schemat.
3. **Structured output (strict schema)** — podajesz JSON Schema, a silnik inferencji gwarantuje zgodność z nią: wymagane pola, typy, enumy. To ten poziom działa przez maskowanie logitów.

Mechanizm jest zaskakująco prosty. Przypomnij sobie lekcję o samplingu: w każdym kroku model produkuje wektor logitów — jedną liczbę na każdy token słownika (dziś zwykle 100–200 tys. tokenów) — a sampler wybiera następny token z rozkładu po softmaxie. Constrained decoding wstawia w tę pętlę jedną operację: **przed softmaxem logity wszystkich tokenów, które w tym miejscu złamałyby schemat, ustawiane są na −∞**. Po softmaxie mają prawdopodobieństwo dokładnie 0, przy każdej temperaturze. Model nadal wybiera sam, ale tylko spośród legalnych kontynuacji; jego ranking preferencji wewnątrz dozwolonego zbioru zostaje zachowany, bo maska niczego nie przeskalowuje — tylko usuwa opcje i renormalizuje resztę.

Skąd silnik wie, które tokeny są legalne? Schemat jest wcześniej **kompilowany do automatu**. Wyrażenie regularne albo schemat bez rekurencji kompiluje się do automatu skończonego (FSM): stany w rodzaju „oczekuję klucza", „oczekuję wartości liczbowej", „jestem w środku stringa", a dla każdego stanu da się z góry wyliczyć zbiór dozwolonych tokenów. Schematy zagnieżdżone i rekurencyjne (komentarz, którego odpowiedzi też są komentarzami) potrzebują automatu ze stosem (PDA), bo trzeba pamiętać, ile poziomów jest jeszcze otwartych. Tak działają m.in. Outlines (FSM, praca Willarda i Loufa, [arXiv:2307.09702](https://arxiv.org/abs/2307.09702)) oraz XGrammar i llguidance (gramatyki bezkontekstowe, używane m.in. w vLLM i SGLang).

Dwa szczegóły inżynierskie, które widać w praktyce:

- **Granulacja tokenów.** Automat myśli znakami, model tokenami. Token może zawierać kilka znaków naraz (np. `", "` albo cały fragment klucza), więc silnik musi z góry wiedzieć, które tokeny przesuwają automat do jakiego stanu — stąd indeks budowany raz dla pary (schemat, tokenizer) i koszt kompilacji przy pierwszym użyciu schematu. Dlatego dostawcy cache'ują skompilowane schematy i dlatego „ten sam" schemat z enumem w innej kolejności bywa nowym schematem.
- **Fast-forward.** Fragmenty w pełni wyznaczone przez schemat — klamry, nazwy kluczy, cudzysłowy — nie wymagają decyzji modelu. Silniki potrafią dopisać je bez wywoływania modelu (albo jednym wywołaniem na wiele tokenów), więc constrained decoding bywa szybszy od swobodnego generowania, mimo kosztu maski.

I konsekwencja, która wynika wprost z mechaniki: **kolejność pól w schemacie to kolejność generowania**. Model pisze od lewej do prawej, więc jeśli pole `decyzja` stoi przed polem `uzasadnienie`, decyzja zapada przed „myśleniem" i uzasadnienie może ją już tylko racjonalizować. Dlatego w schematach klasyfikacyjnych pole na swobodne rozumowanie stawia się przed polem odpowiedzi — to nie styl, to przyczynowość dekodowania.

## Przykład: maska w 20 linijkach

Poniższy kod odtwarza rdzeń mechanizmu: model stoi w miejscu, gdzie schemat wymaga wartości pola `status` z enuma `["ok", "blad"]`, ale jego logity mówią co innego.

```ts
// Słownik tokenów i logity modelu w miejscu, gdzie schemat
// wymaga wartości pola "status" z enuma ["ok", "blad"].
const tokeny = ["ok", "blad", "moze", "{", "}", '"status"'];
const logity = [1.2, 0.4, 2.5, -1.0, -2.0, 0.0];

function softmax(xs: number[]): number[] {
  const m = Math.max(...xs);
  const e = xs.map((x) => Math.exp(x - m));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
}

const przed = softmax(logity);
// Maska gramatyki: dozwolone tylko tokeny zgodne ze schematem.
const dozwolone = new Set(["ok", "blad"]);
const zamaskowane = logity.map((l, i) =>
  dozwolone.has(tokeny[i]) ? l : -Infinity,
);
const po = softmax(zamaskowane);

tokeny.forEach((t, i) =>
  console.log(
    `${t.padEnd(9)} przed: ${(przed[i] * 100).toFixed(1).padStart(5)}%` +
      `  po masce: ${(po[i] * 100).toFixed(1).padStart(5)}%`,
  ),
);
```

Wynik uruchomienia:

```text
ok        przed:  17.9%  po masce:  69.0%
blad      przed:   8.1%  po masce:  31.0%
moze      przed:  65.9%  po masce:   0.0%
{         przed:   2.0%  po masce:   0.0%
}         przed:   0.7%  po masce:   0.0%
"status"  przed:   5.4%  po masce:   0.0%
```

Zwróć uwagę na dwie rzeczy. Po pierwsze, proporcja `ok` do `blad` (17,9 : 8,1) jest po masce zachowana (69 : 31) — maska nie zmienia zdania modelu, tylko zawęża przestrzeń wyboru. Po drugie, i ważniejsze: model chciał powiedzieć „moze" z prawdopodobieństwem 66%, czyli był niepewny, a schemat nie przewidział wyjścia awaryjnego. Po renormalizacji dostajesz `ok` z pozorną pewnością 69% — niepewność zniknęła z wyjścia, ale nie z rzeczywistości. To jest mechanizm wymuszonej fabrykacji: wymagane pole bez opcji `null`/`"nie_wiem"` zamienia „nie wiem" w zgadywanie, które wygląda jak decyzja.

## Zadanie na dziś (15 minut)

Uruchom powyższy kod (`node plik.ts`), a potem zrób trzy modyfikacje i zapisz, co się zmienia: (a) dodaj do enuma `"nie_wiem"` z logitem 2,5 zamiast `moze` i sprawdź, jak rozkłada się masa; (b) podnieś logit `blad` tak, żeby po masce wygrywał, i policz, przy jakiej różnicy logitów następuje przełamanie; (c) zasymuluj temperaturę 0,5 i 2,0 (dziel logity przed softmaxem) i sprawdź, czy maska nadal daje dokładnie 0% tokenom niedozwolonym. Na koniec zaprojektuj na papierze schemat ekstrakcji danych z faktury z co najmniej jednym polem, w którym celowo dopuszczasz `null`, i uzasadnij jednym zdaniem, dlaczego akurat tam.

## Pułapka

„Skoro wyjście zawsze przechodzi walidację schematu, to jest poprawne." Nie: gwarancja dotyczy kształtu, nie treści. W polu tekstowym model może wpisać zmyślony numer faktury, z enuma wybrać złą opcję, a w polu liczbowym podać datę, która nie istnieje — wszystko w idealnie poprawnym JSON-ie. Structured output usuwa całą klasę awarii parsera i to jest realna wartość, ale walidacja semantyczna (czy wartość ma sens, czy zgadza się ze źródłem, czy suma się bilansuje) nadal należy do Twojego kodu. Druga połowa pułapki: schemat bez wyjścia awaryjnego nie podnosi jakości odpowiedzi, tylko ukrywa niepewność modelu — jak w przykładzie powyżej, gdzie 66% „moze" zamieniło się w 69% „ok".
