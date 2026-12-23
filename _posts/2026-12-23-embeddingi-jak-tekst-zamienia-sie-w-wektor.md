---
layout: post
title: "Embeddingi: jak tekst zamienia się w wektor i co znaczy „podobne znaczenie”"
date: 2026-12-23
categories: [Embeddingi i wyszukiwanie]
lekcja_nr: 6
---

# Embeddingi: jak tekst zamienia się w wektor i co znaczy „podobne znaczenie”

Po co to rozumieć: bo embeddingi to fundament wyszukiwania semantycznego i RAG — a ich zrozumienie wyjaśnia, dlaczego system czasem znajduje dokument o tym samym znaczeniu innymi słowami, a czasem zwraca coś „podobnego”, ale bezużytecznego.

## Jak to działa pod spodem

Model embeddingowy to nie model generujący tekst. To encoder: bierze tekst na wejściu i zwraca **jeden wektor o stałej długości**, niezależnie od tego, czy wejściem jest jedno słowo, czy kilka akapitów. Na przykład `text-embedding-3-small` OpenAI zwraca domyślnie 1536 liczb, a `text-embedding-3-large` — 3072. Te liczby nie mają pojedynczych, czytelnych etykiet typu „wymiar 412 = zwierzęta”. Znaczenie jest rozproszone po całym wektorze, a użyteczna jest dopiero geometria: teksty o podobnym znaczeniu lądują blisko siebie, różne — daleko.

Skąd model wie, co jest „podobne”? Z treningu kontrastowego. W uproszczeniu: podczas treningu pokazuje mu się pary, które powinny być blisko (pytanie i pasująca odpowiedź, dwa zdania o tym samym, tytuł i treść), oraz pary, które powinny być daleko (losowe, niepasujące teksty). Funkcja straty nagradza zbliżanie właściwych par i oddalanie pozostałych. Po milionach takich przykładów model uczy się odwzorowania, w którym bliskość w przestrzeni wektorów odpowiada bliskości znaczeniowej — przynajmniej takiej, jaką zdefiniowały dane treningowe. To ważne zastrzeżenie: embedding nie rozumie znaczenia „obiektywnie”, tylko odtwarza podobieństwo, jakiego go nauczono.

Technicznie: tekst jest tokenizowany (lekcja z 14.12), transformer przetwarza tokeny z uwagą (lekcja z 21.12), a potem reprezentacje tokenów są łączone w jeden wektor (np. przez pooling — uśrednianie albo wzięcie reprezentacji specjalnego tokenu) i rzutowane do docelowej liczby wymiarów. Wynik często jest normalizowany do długości 1.

Podobieństwo mierzymy zwykle **podobieństwem cosinusowym**: cosinusem kąta między wektorami.

```
cos(a, b) = (a · b) / (|a| × |b|)
```

Wynik 1 oznacza ten sam kierunek, 0 — wektory prostopadłe (brak związku), wartości ujemne — kierunki przeciwne. Dla wektorów znormalizowanych do długości 1 mianownik wynosi 1, więc podobieństwo cosinusowe to po prostu iloczyn skalarny — dlatego tak często widzi się go w kodzie wyszukiwania.

Dwa praktyczne następstwa:

- **Porównywać wolno tylko wektory z tego samego modelu** (i tej samej liczby wymiarów). Wektory z innego modelu żyją w innej przestrzeni; ich cosinus nie znaczy nic. Zmiana modelu embeddingowego = przeliczenie wszystkich zapisanych wektorów od zera.
- **Koszt przechowywania da się policzyć.** Jeden wektor 1536 wymiarów w float32 to 1536 × 4 = 6144 bajty. Sto tysięcy fragmentów dokumentów to ok. 586 MiB samych wektorów, bez indeksu i metadanych. Dlatego istnieją parametry skracania wymiarów i kwantyzacja wektorów — mniejszy wektor to tańsze przechowywanie i szybsze przeszukiwanie, kosztem części jakości.

To jest też pierwszy krok RAG: dokumenty dzieli się na fragmenty (chunki), każdy zamienia na wektor i zapisuje; pytanie użytkownika zamienia się tym samym modelem na wektor i szuka najbliższych fragmentów, które potem trafiają do promptu modelu generującego. Jakość RAG zaczyna się więc tutaj — jeśli embedding nie znajdzie właściwego fragmentu, model generujący nie ma z czego odpowiedzieć.

## Przykład: policz podobieństwo ręcznie

Weźmy celowo małe, wymyślone wektory 3-wymiarowe (prawdziwe mają ich ponad tysiąc, ale matematyka jest ta sama). Pytanie: „jak zresetować hasło”.

```ts
function cosine(a: number[], b: number[]): number {
  const dot = a.reduce((sum, x, i) => sum + x * b[i], 0);
  const normA = Math.sqrt(a.reduce((sum, x) => sum + x * x, 0));
  const normB = Math.sqrt(b.reduce((sum, x) => sum + x * x, 0));
  return dot / (normA * normB);
}

const query = [0.9, 0.1, 0.0]; // „jak zresetować hasło”

const docs = [
  { title: "Reset hasła krok po kroku", vec: [0.85, 0.15, 0.05] },
  { title: "Zmiana adresu e-mail konta", vec: [0.6, 0.4, 0.1] },
  { title: "Prognoza pogody na weekend", vec: [0.0, 0.1, 0.95] },
];

for (const doc of docs) {
  console.log(doc.title, cosine(query, doc.vec).toFixed(3));
}
```

Wyjście:

```
Reset hasła krok po kroku 0.996
Zmiana adresu e-mail konta 0.880
Prognoza pogody na weekend 0.012
```

Zwróć uwagę na drugi wynik: 0,880 to „wysoko”, choć dokument o zmianie e-maila nie odpowiada na pytanie. W prawdziwych systemach to normalne — tematy pokrewne (konto, logowanie, e-mail) są blisko siebie w przestrzeni, więc samo podobieństwo nie rozstrzyga, czy fragment faktycznie odpowiada na pytanie. Dlatego w RAG pobiera się kilka najbliższych fragmentów, a czasem dokłada reranking, zamiast ufać jednemu wynikowi.

Źródła: [dokumentacja embeddingów Qdrant/OpenAI — wymiary, normalizacja, cosinus](https://qdrant.tech/documentation/embeddings/openai/), [wyjaśnienie embeddingów i podobieństwa cosinusowego](https://learn.larely.com/ai/what-are-embeddings/).

## Zadanie praktyczne (15 minut)

1. Uruchom kod (`npx tsx embeddingi.ts`) i potwierdź wyniki. Potem zmień wektor zapytania na `[0.0, 0.1, 0.9]` („jaka będzie pogoda”) i sprawdź, czy ranking się odwraca.
2. Pomnóż wektor zapytania przez 10 (`[9, 1, 0]`) i zobacz, że wyniki się nie zmieniają — cosinus mierzy kierunek, nie długość. To właśnie dlatego normalizacja do długości 1 niczego nie psuje.
3. Policz koszt: ile MiB zajmą wektory dla miliona fragmentów przy 1536 wymiarach float32, a ile przy skróceniu do 512 wymiarów? (Wyjdzie ok. 5859 MiB i ok. 1953 MiB.) Zastanów się, co tracisz przy skracaniu.
4. Obserwacja: wyszukaj w dowolnym czacie AI / wyszukiwarce semantycznej to samo pytanie dwoma sformułowaniami bez wspólnych słów kluczowych, np. „jak zresetować hasło” i „nie mogę się zalogować, zapomniałem danych”. Jeśli wyniki są podobne, to właśnie embeddingi — wyszukiwanie po słowach kluczowych by tego nie połączyło.

## Pułapka

„Wysokie podobieństwo cosinusowe znaczy, że dokument odpowiada na pytanie”. Nie — znaczy tylko, że teksty są blisko w przestrzeni znaczeń, jakiej nauczono model. Dokument może być blisko tematycznie, ale zawierać odpowiedź przeciwną („reset hasła jest niemożliwy”), nieaktualną albo dotyczącą innego produktu. Druga pułapka: „0,8 to dobry próg dla każdego systemu”. Nie ma uniwersalnego progu — rozkład wyników zależy od modelu i danych, więc próg trzeba dobrać na własnych przykładach, a nie przepisywać z tutoriala. I trzecia: embedding nie jest streszczeniem ani „zrozumieniem” tekstu — to punkt w przestrzeni; z samego wektora nie odzyskasz oryginalnej treści, dlatego w bazie wektorowej zawsze trzyma się też sam fragment tekstu.
