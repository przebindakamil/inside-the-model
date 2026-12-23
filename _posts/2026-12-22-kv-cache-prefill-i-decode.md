---
layout: post
title: "KV cache: dlaczego generowanie jest sekwencyjne, a długi kontekst kosztuje pamięć"
date: 2026-12-22
categories: [Wnioskowanie i generowanie]
lekcja_nr: 5
---

# KV cache: dlaczego generowanie jest sekwencyjne, a długi kontekst kosztuje pamięć

Po co to rozumieć: bo KV cache łączy wczorajszą uwagę z praktyką — wyjaśnia, dlaczego pierwszy token czasem przychodzi późno, potem tekst „leci” w streamingu, a długi kontekst i wielu użytkowników naraz zjadają pamięć GPU.

## Jak to działa pod spodem

Generowanie ma dwie fazy.

**Prefill** to przetworzenie całego promptu. Wszystkie jego tokeny są znane z góry, więc model liczy je równolegle w jednym przebiegu przez warstwy. Przy okazji dla każdego tokenu promptu, w każdej warstwie, powstają wektory K i V z wczorajszej lekcji. Prefill kończy się logitami dla pierwszego tokenu odpowiedzi, więc to on w dużej mierze decyduje o czasie do pierwszego tokenu (TTFT, *time to first token*).

**Decode** to generowanie kolejnych tokenów, po jednym. Krok nie może ruszyć, dopóki poprzedni nie wybierze tokenu — to jest zasadnicza sekwencyjność generowania, nie ograniczenie interfejsu. Streaming tylko pokazuje tokeny od razu po każdym kroku decode.

Kluczowa obserwacja: dzięki masce przyczynowej reprezentacja tokenu zależy wyłącznie od niego i tokenów wcześniejszych. Gdy dopisujemy nowy token na końcu, K i V wszystkich wcześniejszych tokenów **nie zmieniają się**. Przeliczanie ich od zera w każdym kroku byłoby czystym marnotrawstwem, więc serwer trzyma je w pamięci — to jest właśnie **KV cache**. W kroku decode model liczy Q, K i V tylko dla jednego nowego tokenu, dopisuje jego K i V do cache'u i liczy uwagę: nowe Q przeciwko wszystkim zapisanym K, mieszając zapisane V. Q nie jest cache'owane, bo w kolejnym kroku potrzebne jest tylko Q nowego tokenu.

Zamiana jest prosta: mniej obliczeń, więcej pamięci. Cache rośnie liniowo z długością kontekstu i liczbą równoległych sekwencji. A ponieważ każdy krok decode czyta cały cache, długi kontekst spowalnia też każdy kolejny token, nie tylko start.

To również tłumaczy **prompt caching** u dostawców API: jeśli dwa zapytania mają identyczny początek (np. ten sam system prompt i definicje narzędzi), ich KV dla tego prefiksu są identyczne, więc można je wykorzystać ponownie i pominąć prefill tej części. Ale uwaga: zmiana jednego tokenu na początku zmienia reprezentacje wszystkiego po nim, więc cache dalszej części przestaje pasować. Prefiks musi zgadzać się co do tokenu.

## Przykład: policz rozmiar cache'u

Dla jednego tokenu, w każdej warstwie, cache trzyma K i V każdej głowicy KV:

```
bajty/token = 2 (K i V) × warstwy × głowice KV × wymiar głowicy × bajty na liczbę
```

Weźmy Llama 3 8B: 32 warstwy, 32 głowice zapytań, ale tylko **8 głowic KV** (to jest grouped-query attention, GQA: 4 głowice Q dzielą jedną głowicę K/V), wymiar głowicy 128, liczby bf16 po 2 bajty.

`2 × 32 × 8 × 128 × 2 = 131 072 bajty = 128 KiB na token`

Czyli kontekst 8192 tokenów to 1 GiB cache'u dla jednej rozmowy, 32 768 tokenów to 4 GiB, a 16 równoległych rozmów po 8192 tokenów to 16 GiB — tyle, ile ważą same wagi tego modelu w bf16 (ok. 8 mld parametrów × 2 bajty). Gdyby model miał 32 głowice KV jak w klasycznej uwadze wielogłowicowej, cache byłby 4× większy: 512 KiB/token. GQA istnieje głównie po to, żeby ten cache był mniejszy i szybszy w odczycie.

```ts
function kvCacheGiB(opts: {
  layers: number;
  kvHeads: number;
  headDim: number;
  bytesPerElement: number;
  contextTokens: number;
  sequences: number;
}): number {
  const bytesPerToken =
    2 * opts.layers * opts.kvHeads * opts.headDim * opts.bytesPerElement;
  const totalBytes = bytesPerToken * opts.contextTokens * opts.sequences;
  return totalBytes / 1024 ** 3;
}

const llama3_8b = {
  layers: 32,
  kvHeads: 8,
  headDim: 128,
  bytesPerElement: 2,
};

for (const contextTokens of [4096, 8192, 32768, 131072]) {
  console.log(
    `kontekst ${contextTokens}: ` +
    `${kvCacheGiB({ ...llama3_8b, contextTokens, sequences: 1 }).toFixed(2)} GiB / rozmowę, ` +
    `${kvCacheGiB({ ...llama3_8b, contextTokens, sequences: 16 }).toFixed(2)} GiB / 16 rozmów`
  );
}

console.log(
  "bez GQA (32 głowice KV), kontekst 8192:",
  kvCacheGiB({ ...llama3_8b, kvHeads: 32, contextTokens: 8192, sequences: 1 }).toFixed(2),
  "GiB / rozmowę"
);
```

Wyjście:

```
kontekst 4096: 0.50 GiB / rozmowę, 8.00 GiB / 16 rozmów
kontekst 8192: 1.00 GiB / rozmowę, 16.00 GiB / 16 rozmów
kontekst 32768: 4.00 GiB / rozmowę, 64.00 GiB / 16 rozmów
kontekst 131072: 16.00 GiB / rozmowę, 256.00 GiB / 16 rozmów
bez GQA (32 głowice KV), kontekst 8192: 4.00 GiB / rozmowę
```

Źródła konfiguracji i wzoru: [architektura Llama 3 8B](https://llmanatomy.com/model/llama-3-8b/), [prefill, decode i KV cache](https://katkat.com/resources/ai-prefill-decode).

## Zadanie praktyczne (15 minut)

1. Uruchom kod (`npx tsx kv-cache.ts`) i potwierdź liczby powyżej.
2. Zmień `bytesPerElement` na 1 (cache w fp8) i zobacz, ile pamięci to oszczędza. Potem zastanów się: co tracisz? (Precyzję zapisanych K i V — przy długich kontekstach błąd może zacząć wpływać na wyniki.)
3. Policz, ile równoległych rozmów po 8192 tokenów zmieści karta z 24 GiB, jeśli wagi modelu zajmują ok. 16 GiB, a resztę pomijamy. Wyjdzie ok. 8 rozmów — i to jest powód, dla którego „model 8B na karcie 24 GB” nie znaczy „dowolnie wielu użytkowników”.
4. Obserwacja z życia: wyślij do czatu bardzo długi prompt i zwróć uwagę na dwie rzeczy osobno — jak długo czekasz na pierwszy token (prefill) i jak szybko lecą następne (decode). Potem wyślij krótki prompt w tej samej rozmowie: historia i tak jest przetwarzana jako część kontekstu, chyba że dostawca trafi w prompt cache.

## Pułapka

„KV cache to pamięć modelu o naszej rozmowie”. Nie. To pamięć robocza jednego przebiegu generowania — zapisane K i V bieżącego kontekstu, żeby nie liczyć ich ponownie. Wagi modelu się nie zmieniają, a po zakończeniu zapytania cache zwykle znika (albo zostaje tylko jako możliwy do ponownego użycia prefiks). Druga pułapka: „skoro jest cache, długi kontekst jest darmowy”. Przeciwnie — cache zamienia koszt obliczeń na koszt pamięci i odczytu: każdy krok decode czyta go w całości, więc im dłuższy kontekst, tym wolniejszy każdy kolejny token i tym mniej rozmów zmieści się na jednej karcie.
