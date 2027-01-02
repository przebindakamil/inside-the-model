---
layout: material
title: "Tokeny i okno kontekstu"
description: "Model przetwarza tekst jako tokeny, a nie jako litery ani słowa. Poznaj tokenizację, okno kontekstu i powód, dla którego długie rozmowy „zapominają” początek."
permalink: /sciezka/etap-1-fundamenty/tokeny-i-okno-kontekstu/
etap: 1
kolejnosc: 5
poziom: Podstawy
czas_min: 7
prerekwizyty: "Brak — to pierwszy materiał o mechanice modelu językowego; pomocny Etap 0"
quiz:
  - pytanie: "Czym jest token?"
    odpowiedzi: ["Kawałkiem tekstu ze słownika modelu — czasem całym słowem, czasem jego częścią", "Zawsze jednym słowem", "Zawsze jedną literą"]
    poprawna: 0
    wyjasnienie: "Token to jednostka ze skończonego słownika tokenizera. Częste słowa bywają jednym tokenem, rzadsze rozpadają się na kilka."
  - pytanie: "Co mieści się w oknie kontekstu?"
    odpowiedzi: ["Tylko ostatnie pytanie użytkownika", "Instrukcje, historia rozmowy, wklejone dane i generowana odpowiedź — razem", "Cała wiedza modelu z treningu"]
    poprawna: 1
    wyjasnienie: "Okno to budżet tokenów na jedno zapytanie: wejście plus odpowiedź. Wiedza z treningu siedzi w wagach, nie w oknie."
  - pytanie: "Dlaczego polski tekst zwykle zużywa więcej tokenów niż angielski o tej samej treści?"
    odpowiedzi: ["Bo polski ma dłuższe zdania", "Bo tokenizery buduje się głównie na danych, w których angielski dominuje, więc polskie formy rzadziej mają własne tokeny", "Bo model tłumaczy polski na angielski przed przetworzeniem"]
    poprawna: 1
    wyjasnienie: "Słownik tokenów powstaje ze statystyk korpusu. Formy częste w korpusie dostają długie tokeny, rzadsze — w tym wiele polskich odmian — rozpadają się na mniejsze kawałki."
  - pytanie: "Model w długiej rozmowie przestał pamiętać ustalenie z początku. Najprostsze wyjaśnienie?"
    odpowiedzi: ["Model się obraził", "Ustalenie wypadło z okna kontekstu albo zostało streszczone przez aplikację", "Model celowo ukrywa pamięć"]
    poprawna: 1
    wyjasnienie: "Model widzi tylko to, co aplikacja włoży do okna. Gdy rozmowa rośnie, najstarsze fragmenty są usuwane lub streszczane."
---

## Po co to wiedzieć

Bo większość codziennych niespodzianek z modelem językowym — koszt, limit długości, „zapominanie”, dziwne błędy przy liczeniu liter — wynika z dwóch prostych faktów: model czyta tokeny, a nie tekst, i widzi tylko tyle, ile zmieści się w oknie kontekstu. Kto to rozumie, przestaje zgadywać i zaczyna projektować zapytania świadomie.

## Krótka odpowiedź

**Token** to kawałek tekstu z ustalonego słownika: czasem całe słowo, czasem jego część, czasem znak interpunkcyjny razem ze spacją. Program, który tnie tekst na tokeny, nazywa się **tokenizerem** (ang. *tokenizer*), a sam proces to **tokenizacja** (ang. *tokenization*). **Okno kontekstu** (ang. *context window*) to maksymalna liczba tokenów, jaką model przetwarza w jednym zapytaniu — łącznie z instrukcjami, historią rozmowy i generowaną odpowiedzią. Sam model nie ma pamięci o rozmowie poza tym oknem.

## Intuicja

Wyobraź sobie, że tekst przed wysłaniem do modelu przechodzi przez maszynę, która tnie go na klocki z gotowego zestawu. Zestaw ma skończoną liczbę klocków, więc maszyna składa tekst z tego, co ma: częste fragmenty mają własne, długie klocki, rzadkie trzeba budować z drobnych. Okno kontekstu to z kolei rozmiar stołu, na którym te klocki leżą podczas pracy. Gdy klocków przybywa, najstarsze spadają ze stołu.

Granica analogii: klocki nie mają znaczenia same w sobie — znaczenie powstaje dopiero z ich układu i z tego, czego model nauczył się w treningu. I stół nie jest fizyczny: to limit obliczeń i pamięci, który producent modelu ustawia dla każdego zapytania.

## Jak to działa naprawdę

Wiele współczesnych tokenizerów działa metodą **BPE** (ang. *byte pair encoding*, kodowanie par bajtów) lub jej odmianą. Upraszczając: zaczyna się od pojedynczych bajtów, a potem wielokrotnie łączy pary symboli, które w dużym korpusie treningowym występują obok siebie najczęściej. Każde połączenie staje się nowym tokenem, aż słownik osiągnie zaplanowany rozmiar. Efekt: to, co w korpusie częste, dostaje długie tokeny; to, co rzadkie, rozpada się na drobiazgi.

Z tego mechanizmu wynika, dlaczego polski tekst zwykle zużywa więcej tokenów niż angielski o tej samej treści. Korpusy, na których buduje się tokenizery, są zdominowane przez angielski, więc angielskie słowa i końcówki częściej mają własne tokeny. Polski dokłada odmianę przez przypadki i osoby — ta sama treść występuje w wielu formach, z których każda jest osobno rzadsza — oraz znaki diakrytyczne. Nie ma jednej uczciwej liczby procentowej: zależy od tokenizera i tekstu, a nowsze słowniki radzą sobie z polskim lepiej niż starsze. Mechanizm jest jednak stały i możesz go sam zmierzyć w zadaniu poniżej.

Okno kontekstu liczy się w tokenach i obejmuje wszystko naraz: instrukcję systemową, historię rozmowy, wklejone dokumenty, wyniki narzędzi oraz odpowiedź, którą model właśnie generuje. Gdy suma zbliża się do limitu, aplikacja musi coś zrobić: odrzucić najstarsze wiadomości, streścić je albo odmówić. Dlatego model w długiej rozmowie „zapomina” początek — nie dlatego, że ma słabą pamięć, tylko dlatego, że tych tokenów fizycznie nie ma już w zapytaniu. Sam model nie przechowuje rozmowy między zapytaniami; to aplikacja wysyła historię od nowa przy kolejnym pytaniu (albo usługa trzyma ją po swojej stronie i dokłada do kontekstu).

## Przykład

Załóżmy czysto rachunkowo, że okno ma 100 tokenów. Instrukcja zajmuje 20, historia rozmowy 60, nowe pytanie 10. Zostaje 10 tokenów na odpowiedź — model urwie ją w pół zdania albo aplikacja wcześniej przytnie historię. W prawdziwych modelach liczby są o rzędy wielkości większe, ale arytmetyka jest ta sama: wejście i wyjście dzielą jeden budżet.

Drugi przykład: poproś model o policzenie liter w słowie. Model nie widzi liter — widzi tokeny, w których granice liter są ukryte. Dlatego takie zadania, proste dla człowieka, bywają dla modelu zawodne. To nie brak inteligencji, tylko konsekwencja reprezentacji tekstu.

## Co to zmienia w praktyce

Po pierwsze, koszt i czas odpowiedzi zwykle rosną z liczbą tokenów, a nie znaków — długie wklejki i rozbudowana historia kosztują przy każdym kolejnym pytaniu, bo są wysyłane ponownie. Po drugie, ważne ustalenia warto powtarzać lub zapisywać poza rozmową, zamiast liczyć, że model „pamięta”. Po trzecie, przy długich dokumentach liczy się selekcja: wklejenie wszystkiego nie tylko zjada budżet, ale też rozmywa uwagę modelu. Mniejszy, trafny kontekst zwykle działa lepiej niż maksymalny.

## Zadanie na dziś

Weź dowolny tokenizer online (np. [narzędzie OpenAI](https://platform.openai.com/tokenizer), oparte o tiktoken) i wklej ten sam akapit — raz po polsku, raz w angielskim tłumaczeniu. Zapisz liczbę tokenów i znaków dla obu wersji oraz policz tokeny na 100 znaków.

Kryterium: masz dwie liczby, z których widać, która wersja zużywa więcej tokenów na tę samą treść, i umiesz wyjaśnić różnicę mechanizmem BPE, a nie „bo polski jest trudniejszy”. Jeśli wynik wyjdzie odwrotny, sprawdź, czy tłumaczenie nie jest wyraźnie dłuższe — to też jest wniosek.

## Typowe błędy

- **„Token to słowo”.** Nie: częste słowo bywa jednym tokenem, rzadkie rozpada się na kilka, a spacja często należy do następnego tokenu.
- **„Model pamięta naszą rozmowę”.** Pamięta aplikacja, wysyłając historię w oknie. Nowa rozmowa zaczyna z pustym oknem, chyba że aplikacja ma funkcję pamięci i dokłada zapisane wcześniej fakty do kontekstu.
- **„Większe okno = lepsze odpowiedzi”.** Większe okno to większy budżet, nie gwarancja, że model dobrze wykorzysta środek bardzo długiego kontekstu.
- **Liczenie kosztu w znakach.** Rozliczane i limitowane są tokeny; ten sam tekst w dwóch językach może kosztować inaczej.

## Podsumowanie

Model czyta tokeny z skończonego słownika zbudowanego metodą BPE, a polskie formy częściej rozpadają się na mniejsze kawałki, bo w korpusach tokenizera dominuje angielski. Okno kontekstu to wspólny budżet tokenów na instrukcje, historię, dane i odpowiedź. „Zapominanie” to wypadanie tokenów z tego budżetu, nie cecha charakteru modelu.

## Pogłębienie

Codzienna lekcja: [Tokenizacja i okno kontekstu, czyli dlaczego model „zapomina”]({{ '/tokenizacja-i-okno-kontekstu/' | relative_url }}). Następny materiał ścieżki: [Prawdopodobieństwo następnego tokenu]({{ '/sciezka/etap-1-fundamenty/prawdopodobienstwo-nastepnego-tokenu/' | relative_url }}).

## Źródła

- OpenAI, [tiktoken](https://github.com/openai/tiktoken) — tokenizer BPE używany przez modele OpenAI.
- OpenAI, [dokumentacja API: stan rozmowy i okno kontekstu](https://developers.openai.com/api/docs/guides/conversation-state?api-mode=chat&site_locale=en) — jak historia trafia do kontekstu.
- Anthropic, [*Effective context engineering for AI agents*](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) — zarządzanie kontekstem i jego ograniczenia.
