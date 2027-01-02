---
layout: material
title: "Prawdopodobieństwo następnego tokenu"
description: "Model językowy nie pisze zdań — w każdym kroku szacuje prawdopodobieństwa kolejnych tokenów. Zobacz, co z tego wynika dla pewności i błędów."
permalink: /sciezka/etap-1-fundamenty/prawdopodobienstwo-nastepnego-tokenu/
etap: 1
kolejnosc: 6
poziom: Podstawy
czas_min: 7
prerekwizyty: "Tokeny i okno kontekstu (materiał 5 Etapu 1)"
quiz:
  - pytanie: "Co model językowy produkuje w jednym kroku generowania?"
    odpowiedzi: ["Gotowe zdanie", "Rozkład prawdopodobieństwa następnego tokenu dla całego słownika", "Jedną literę"]
    poprawna: 1
    wyjasnienie: "W każdym kroku model zwraca prawdopodobieństwa wszystkich tokenów ze słownika. Dopiero wybór jednego z nich — losowanie albo wzięcie najwyższego — posuwa tekst o jeden token."
  - pytanie: "Rozkład po zdaniu „Stolicą Polski jest…” daje: Warszawa 92%, Kraków 3%, Gdańsk 2%, reszta słownika 3%. Co to znaczy?"
    odpowiedzi: ["Model jest w 92% pewien faktu i w 8% się myli", "Warszawa jest stolicą w 92% przypadków", "Gdyby losować z tego rozkładu wiele razy, około 92 na 100 wyborów padłoby na „Warszawa”"]
    poprawna: 2
    wyjasnienie: "Prawdopodobieństwo opisuje zachowanie generatora tekstu, nie stopień prawdziwości faktu. To miara tego, jak bardzo kontekst zawęża kontynuację."
  - pytanie: "Dlaczego odpowiedź modelu może brzmieć pewnie, a mimo to być fałszywa?"
    odpowiedzi: ["Bo prawdopodobna kontynuacja tekstu to nie to samo co prawdziwa informacja", "Bo model celowo kłamie", "Bo temperatura zawsze jest za wysoka"]
    poprawna: 0
    wyjasnienie: "Model optymalizuje prawdopodobieństwo tekstu podobnego do treningowego. Płynne, typowo brzmiące zdanie może zawierać wymyśloną datę czy nazwisko."
  - pytanie: "Suma prawdopodobieństw w rozkładzie następnego tokenu wynosi zawsze:"
    odpowiedzi: ["100%, bo obejmuje cały słownik", "Tyle, ile tokenów ma słownik", "Zależy od długości kontekstu"]
    poprawna: 0
    wyjasnienie: "Rozkład obejmuje wszystkie tokeny słownika i sumuje się do 1, czyli 100%. Nawet absurdalne kontynuacje mają w surowym rozkładzie jakieś, zwykle znikome, prawdopodobieństwo."
---

## Po co to wiedzieć

Bo to jest centralny mechanizm każdego generatywnego modelu językowego. Jeśli rozumiesz, że model w każdym kroku szacuje prawdopodobieństwa kolejnych tokenów, to rozumiesz też, dlaczego jego odpowiedzi są płynne, dlaczego bywają różne przy tym samym pytaniu i dlaczego pewny ton nie jest dowodem prawdziwości. Reszta tej ścieżki — temperatura, prompt, bigram — to konsekwencje tego jednego faktu.

## Krótka odpowiedź

Generatywny model językowy (ang. *language model*) robi w podstawowym mechanizmie jedną rzecz: dla danego kontekstu, czyli tokenów, które już są w oknie, szacuje **rozkład prawdopodobieństwa następnego tokenu** (ang. *next-token probability distribution*) — po jednej liczbie dla każdego tokenu ze słownika, sumujące się do 100%. Z tego rozkładu wybiera się jeden token, dopisuje go do kontekstu i cały proces powtarza. Zdanie powstaje token po tokenie, a nie w jednym akcie „pisania”.

## Intuicja

Pomyśl o grze w dokańczanie zdania. Słyszysz „Stolicą Polski jest…” i od razu wiesz, co padnie dalej. Słyszysz „Wczoraj na obiad jadłem…” i możliwości jest wiele. Model robi to samo, tylko zamiast jednej propozycji zwraca pełną listę kandydatów z wagami: co pasuje bardzo, co trochę, a co prawie wcale.

Granica analogii: człowiek dokańczając zdanie rozumie, o czym mówi. Model szacuje, jakie tokeny w tekstach podobnych do treningowych występowały po takim kontekście. Zwykle te dwie rzeczy się pokrywają — i właśnie dlatego różnice bywają zaskakujące.

## Jak to działa naprawdę

W treningu model ogląda ogromne ilości tekstu i uczy się przewidywać kolejny token na podstawie poprzednich. Za każdym razem, gdy przypisze prawdziwemu następnemu tokenowi niskie prawdopodobieństwo, ponosi „karę” — formalnie jest to **funkcja straty** (ang. *loss function*, zwykle entropia krzyżowa) — i koryguje swoje parametry tak, by następnym razem trafić lepiej. Po ogromnej liczbie takich przykładów rozkłady modelu stają się dobrym przybliżeniem statystyk języka: gramatyki, stylu, typowych faktów i typowych sposobów formułowania odpowiedzi.

Ważne są trzy konsekwencje. Po pierwsze, rozkład obejmuje **cały słownik** — także tokeny absurdalne w danym miejscu, z prawdopodobieństwem bliskim zeru. Po drugie, prawdopodobieństwo zależy wyłącznie od kontekstu w oknie: zmień jedno słowo w prompcie, a rozkład się przesunie. Po trzecie, w podstawowym mechanizmie generowania model nie ma osobnego modułu „sprawdź, czy to prawda”. Prawdziwość wchodzi do gry tylko o tyle, o ile prawdziwe kontynuacje były w treningu i dostrajaniu częstsze lub wyżej oceniane niż fałszywe.

Sam wybór tokenu z rozkładu to osobny krok, zwany **dekodowaniem** (ang. *decoding*). Można zawsze brać token o najwyższym prawdopodobieństwie albo losować zgodnie z wagami. Tym wyborem sterują temperatura i top-p z następnego materiału.

## Przykład

Rozważ wymyślony, ale realistyczny rozkład po zdaniu „Stolicą Polski jest”:

| kandydat | prawdopodobieństwo |
|---|---|
| Warszawa | 92% |
| Kraków | 3% |
| Gdańsk | 2% |
| wszystkie pozostałe tokeny | 3% |

Suma: 100%. Kontekst prawie rozstrzyga kontynuację, więc rozkład jest „ostry”. Porównaj z początkiem „Moim ulubionym kolorem jest” — tam żaden kandydat nie zdominuje, rozkład będzie płaski i odpowiedź zależy głównie od losowania. Zwróć uwagę: 92% nie znaczy „model jest w 92% pewien faktu”. Znaczy: przy losowaniu z tego rozkładu około 92 na 100 wyborów dałoby „Warszawa”. To opis generatora, nie miara prawdy.

## Co to zmienia w praktyce

Po pierwsze, płynność i pewny ton są produktem ubocznym mechanizmu, nie sygnałem weryfikacji. Model dokańcza tekst tak, jak dokańczano podobne teksty — z datą, nazwiskiem czy cytatem włącznie, nawet jeśli akurat ta kontynuacja jest wymyślona. Po drugie, to samo pytanie może dać różne odpowiedzi, bo losowanie z rozkładu bywa częścią procesu. Po trzecie, masz realny wpływ na rozkład: kontekst, który podajesz w prompcie, przesuwa prawdopodobieństwa. Dlatego przykłady, format i doprecyzowanie zadania działają — o tym jest materiał o prompcie jako sterowaniu kontekstem.

## Zadanie na dziś

Weź dowolny czat z modelem i zadaj to samo otwarte pytanie trzy razy w osobnych rozmowach, np. „Wymień jeden kolor i uzasadnij w jednym zdaniu”. Zapisz odpowiedzi. Potem zadaj pytanie z ostrym rozkładem, np. „Stolicą Polski jest… dokończ jednym słowem”, też trzy razy.

Kryterium: umiesz wskazać, które pytanie miało ostry, a które płaski rozkład, i wyjaśnić różnicę w powtarzalności odpowiedzi bez odwoływania się do „nastroju” modelu. Jeśli odpowiedzi na otwarte pytanie też są identyczne, to wniosek o ustawieniach dekodowania w tej aplikacji — zapisz go jako hipotezę, nie pewnik.

## Typowe błędy

- **„Model najpierw wymyśla odpowiedź, potem ją pisze”.** Nie ma etapu planu oddzielonego od generowania tokenów w podstawowym mechanizmie; tekst powstaje krok po kroku, choć modele rozumujące generują wcześniej tokeny robocze.
- **„Wysokie prawdopodobieństwo = prawda”.** Prawdopodobna kontynuacja bywa fałszywa, zwłaszcza przy rzadkich faktach, datach i liczbach.
- **„Model wybiera najlepsze zdanie”.** Model wybiera kolejne tokeny; lokalnie najlepszy token nie gwarantuje najlepszego zdania.
- **„Skoro suma to 100%, model zawsze coś sensownego wybierze”.** Rozkład zawsze istnieje, nawet gdy kontekst jest bezsensowny — model dokończy i taki tekst.

## Podsumowanie

Model językowy to maszyna do szacowania rozkładu prawdopodobieństwa następnego tokenu na podstawie kontekstu. Trening uczy go statystyk tekstu, a generowanie to wielokrotny wybór z rozkładu i dopisywanie tokenu. Z tego wynikają płynność, zmienność odpowiedzi i brak gwarancji prawdziwości.

## Pogłębienie

Dlaczego pewny ton myli: codzienna lekcja [Halucynacje: dlaczego model brzmi pewnie, gdy zgaduje]({{ '/halucynacje-dlaczego-model-brzmi-pewnie-gdy-zgaduje/' | relative_url }}). Następny materiał: [Temperatura i top-p]({{ '/sciezka/etap-1-fundamenty/temperatura-i-top-p/' | relative_url }}) — czyli kto i jak wybiera token z rozkładu.

## Źródła

- Bengio i in., [*A Neural Probabilistic Language Model*](https://www.jmlr.org/papers/v3/bengio03a.html) (2003) — klasyczna praca o neuronowym modelu językowym przewidującym kolejny token.
- Jurafsky i Martin, [*Speech and Language Processing*, rozdział o modelach językowych n-gramowych](https://web.stanford.edu/~jurafsky/slp3/old_aug24/3.pdf) — rozkłady prawdopodobieństwa w modelach językowych.
- Holtzman i in., [*The Curious Case of Neural Text Degeneration*](https://arxiv.org/html/1904.09751) (2019) — dekodowanie z rozkładu następnego tokenu.
