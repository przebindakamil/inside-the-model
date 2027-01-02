---
layout: material
title: "Temperatura i top-p"
description: "Temperatura i top-p nie zmieniają wiedzy modelu — zmieniają sposób losowania tokenów z rozkładu. Policz na przykładzie, jak działają oba pokrętła."
permalink: /sciezka/etap-1-fundamenty/temperatura-i-top-p/
etap: 1
kolejnosc: 7
poziom: Podstawy
czas_min: 7
prerekwizyty: "Prawdopodobieństwo następnego tokenu (materiał 6 Etapu 1)"
quiz:
  - pytanie: "Co robi temperatura poniżej 1, np. 0,5?"
    odpowiedzi: ["Wyostrza rozkład — lider dostaje jeszcze większą przewagę", "Spłaszcza rozkład — słabsze tokeny dostają większą szansę", "Wyłącza losowanie całkowicie"]
    poprawna: 0
    wyjasnienie: "Niska temperatura wzmacnia różnice między kandydatami. Lider zgarnia więcej prawdopodobieństwa, więc wyniki są bardziej przewidywalne."
  - pytanie: "Rozkład: 50%, 25%, 15%, 6%, 4%. Przy top-p = 0,9 ilu kandydatów zostaje do losowania?"
    odpowiedzi: ["Wszyscy", "Trzech: 50 + 25 + 15 = 90%", "Jeden, najsilniejszy"]
    poprawna: 1
    wyjasnienie: "Top-p bierze najmniejszy zestaw najsilniejszych tokenów, których prawdopodobieństwa sumują się do co najmniej p. Tu 50+25+15=90%, więc ogon 6% i 4% odpada."
  - pytanie: "Czy temperatura 0 gwarantuje, że ta sama prośba zawsze da identyczną odpowiedź?"
    odpowiedzi: ["Tak, zawsze i wszędzie", "W praktyce prawie zawsze wybierany jest najsilniejszy token, ale drobne różnice obliczeń i zmian po stronie usługi mogą zmienić wynik", "Nie, temperatura 0 losuje najmocniej"]
    poprawna: 1
    wyjasnienie: "Temperatura bliska 0 sprowadza wybór do najsilniejszego tokenu, więc wyniki są niemal powtarzalne. „Niemal”, bo implementacje i aktualizacje modeli potrafią przesunąć remisy."
  - pytanie: "Czym top-p różni się od top-k?"
    odpowiedzi: ["Niczym, to synonimy", "Top-p zostawia tyle kandydatów, ile trzeba do zebrania masy p; top-k zawsze stałą liczbę k", "Top-k działa tylko dla kodu"]
    poprawna: 1
    wyjasnienie: "Przy top-p liczba kandydatów zmienia się co krok: gdy rozkład jest ostry, wystarczy jeden; gdy kontekst jest otwarty, może ich być wielu. Top-k trzyma stałą liczbę."
---

## Po co to wiedzieć

Bo „kreatywność” modelu nie jest cechą jego charakteru, tylko ustawieniem losowania. Temperatura i top-p decydują, czy ta sama prośba da powtarzalną odpowiedź, czy za każdym razem inną — a od tego zależy, czy model nadaje się do ekstrakcji danych, czy do burzy mózgów. Kto rozumie te dwa pokrętła, przestaje traktować zmienność odpowiedzi jako kaprys.

## Krótka odpowiedź

Model zwraca rozkład prawdopodobieństwa następnego tokenu. **Sampling** (losowanie, ang. *sampling*) to wybór tokenu zgodnie z tym rozkładem. **Temperatura** (ang. *temperature*) zmienia kształt rozkładu przed losowaniem: poniżej 1 wyostrza go na korzyść lidera, powyżej 1 spłaszcza. **Top-p**, zwane też **nucleus sampling**, odcina ogon rozkładu: do losowania zostają tylko najsilniejsze tokeny, których prawdopodobieństwa sumują się do co najmniej p, np. 0,9.

## Intuicja

Wyobraź sobie koło fortuny, na którym pola mają szerokości proporcjonalne do prawdopodobieństw kandydatów. Temperatura zmienia proporcje pól: niska powiększa pole lidera kosztem reszty, wysoka wyrównuje pola. Top-p usuwa z koła najdrobniejsze pola, aż zostanie zestaw obejmujący 90% obwodu, i dopiero wtedy kręcisz.

Granica analogii: koło jest budowane od nowa przy każdym tokenie, bo po dopisaniu wybranego tokenu kontekst się zmienia i model liczy nowy rozkład. Jedno losowanie nie ustala całego zdania.

## Jak to działa naprawdę

Najprostsza strategia wyboru to **dekodowanie zachłanne** (ang. *greedy decoding*): zawsze bierz token o najwyższym prawdopodobieństwie. Wynik jest przewidywalny, ale tekst łatwo wpada w powtórki, bo lokalnie najlepszy token nie musi prowadzić do dobrego zdania. Sampling ogranicza ten problem kosztem losowości.

Temperatura działa na surowe wyniki modelu, zwane **logitami** (ang. *logits*), jeszcze przed zamianą ich na prawdopodobieństwa: dzieli je przez T. Przy T = 1 rozkład zostaje taki, jaki model wyliczył. Przy T < 1 różnice rosną i lider dominuje; w granicy T → 0 sampling przechodzi w dekodowanie zachłanne. Przy T > 1 różnice maleją, słabsze tokeny dostają realną szansę i tekst robi się bardziej zaskakujący — a przy przesadzie niespójny.

Top-p działa po zamianie na prawdopodobieństwa. Sortujesz kandydatów malejąco, dodajesz prawdopodobieństwa, aż suma osiągnie p, resztę zerujesz, a ocalałe wartości przeskalowujesz tak, by znów sumowały się do 100%. Liczba kandydatów zmienia się co krok: gdy kontekst prawie rozstrzyga kontynuację, nucleus to jeden token; gdy jest otwarty, mogą to być setki. Tym różni się od **top-k**, które zawsze zostawia stałą liczbę k kandydatów, niezależnie od ostrości rozkładu.

Kolejność ma znaczenie: typowy potok to logity → temperatura → top-p/top-k → losowanie. Pokrętła nie są niezależne: wysoka temperatura spłaszcza rozkład, więc przy tym samym top-p zestaw kandydatów robi się większy. W praktyce zwykle zmienia się jedno z nich, nie oba naraz.

## Przykład

Załóżmy, że po zdaniu „Na dachu siedzi…” model daje logity: `kot` = 3, `pies` = 2, `dom` = 1, `rakieta` = 0. Przykład jest wymyślony, ale liczby policzone ze wzoru na temperaturę:

| token | T = 0,5 | T = 1 | T = 2 |
|---|---|---|---|
| kot | 86,5% | 64,4% | 45,5% |
| pies | 11,7% | 23,7% | 27,6% |
| dom | 1,6% | 8,7% | 16,7% |
| rakieta | 0,2% | 3,2% | 10,2% |

Przy T = 0,5 losowanie prawie zawsze da „kot”. Przy T = 2 „rakieta” wypada mniej więcej raz na dziesięć prób — zabawne w wierszu, fatalne w raporcie.

Teraz top-p na innym, prostym rozkładzie: 50%, 25%, 15%, 6%, 4%. Przy p = 0,9 zostają trzej pierwsi kandydaci (50 + 25 + 15 = 90%), a ich prawdopodobieństwa po przeskalowaniu to 55,6%, 27,8% i 16,7%. Ogon — najrzadsze, zwykle najdziwniejsze kontynuacje — nie ma szans wypaść.

## Co to zmienia w praktyce

Do zadań, w których liczy się powtarzalność — ekstrakcja danych, klasyfikacja, kod o znanej strukturze — wybieraj niską temperaturę. Do generowania wariantów, nazw czy pomysłów wyższa temperatura daje różnorodność, którą potem selekcjonujesz. Pamiętaj jednak, że żadne ustawienie nie dodaje modelowi wiedzy: temperatura 0 nie naprawi fałszywego faktu, tylko sprawi, że model będzie go powtarzał konsekwentnie. W aplikacjach czatowych te pokrętła są zwykle ustawione za Ciebie; w API ustawiasz je sam i odpowiadasz za skutki.

## Zadanie na dziś

Jeśli masz dostęp do API albo narzędzia z ustawieniem temperatury, wyślij tę samą prośbę o dokończenie zdania pięć razy przy T = 0 i pięć razy przy T = 1,2 (zakres zależy od usługi — niektóre API dopuszczają maks. 1,0; wtedy użyj najwyższej dostępnej wartości). Zapisz, ile różnych odpowiedzi dostałeś w każdej serii. Jeśli nie masz takiego dostępu, policz ręcznie: dla rozkładu 50/25/15/6/4 wyznacz zestaw kandydatów przy p = 0,75 i przeskaluj prawdopodobieństwa.

Kryterium: w części praktycznej seria T = 0 jest wyraźnie bardziej powtarzalna niż T = 1,2; w części rachunkowej zestaw to 50% i 25% (razem 75%), a po przeskalowaniu 66,7% i 33,3%.

## Typowe błędy

- **„Temperatura to kreatywność modelu”.** To parametr losowania, nie cecha modelu; ten sam model przy różnych T zachowuje się inaczej.
- **„Podkręcę temperaturę, żeby model był mądrzejszy”.** Wyższa temperatura zwiększa różnorodność, nie jakość; powyżej pewnego punktu głównie produkuje błędy.
- **„Ustawię temperaturę i top-p na maksa naraz”.** Pokrętła oddziałują; zmieniaj jedno i obserwuj efekt.
- **„Temperatura 0 = gwarancja identycznych wyników”.** Niemal zawsze tak, ale remisy i zmiany po stronie usługi potrafią przesunąć wynik.

## Podsumowanie

Model proponuje rozkład, a dekodowanie wybiera z niego token. Temperatura zmienia kształt rozkładu — niska wyostrza, wysoka spłaszcza. Top-p odcina ogon, zostawiając najmniejszy zestaw kandydatów o łącznej masie p. Ustawienia dobiera się do zadania: powtarzalność albo różnorodność, nigdy „mądrość”.

## Pogłębienie

Codzienna lekcja: [Sampling: temperatura i top-p, czyli kto naprawdę wybiera następny token]({{ '/sampling-temperatura-i-top-p/' | relative_url }}). Następny materiał: [Prompt jako sterowanie kontekstem]({{ '/sciezka/etap-1-fundamenty/prompt-jako-sterowanie-kontekstem/' | relative_url }}).

## Źródła

- Holtzman i in., [*The Curious Case of Neural Text Degeneration*](https://arxiv.org/html/1904.09751) (2019) — praca wprowadzająca nucleus sampling (top-p).
- Jurafsky i Martin, [*Speech and Language Processing*, rozdział o modelach n-gramowych](https://web.stanford.edu/~jurafsky/slp3/old_aug24/3.pdf) — sampling i dekodowanie zachłanne.
