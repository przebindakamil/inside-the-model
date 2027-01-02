---
layout: material
title: "Prompt jako sterowanie kontekstem"
description: "Prompt nie jest zaklęciem, tylko sposobem ustawienia kontekstu, z którego model liczy prawdopodobieństwa. Zobacz, co naprawdę działa i dlaczego."
permalink: /sciezka/etap-1-fundamenty/prompt-jako-sterowanie-kontekstem/
etap: 1
kolejnosc: 8
poziom: Podstawy
czas_min: 7
prerekwizyty: "Tokeny i okno kontekstu oraz Prawdopodobieństwo następnego tokenu (materiały 5–6 Etapu 1)"
quiz:
  - pytanie: "Dlaczego przykłady w prompcie (few-shot) tak skutecznie zmieniają odpowiedzi?"
    odpowiedzi: ["Bo model doucza się na nich trwale", "Bo przykłady wyłączają temperaturę", "Bo ustawiają kontekst tak, że kontynuacja w tym samym formacie staje się najbardziej prawdopodobna"]
    poprawna: 2
    wyjasnienie: "Przykłady nie zmieniają wag modelu. Zmieniają kontekst, a model dokańcza wzorzec, który widzi — format, styl i zakres odpowiedzi."
  - pytanie: "Co należy do kontekstu, który wpływa na odpowiedź?"
    odpowiedzi: ["Tylko ostatnie zdanie użytkownika", "Instrukcja systemowa, historia rozmowy, przykłady, wklejone dane i wyniki narzędzi", "Wszystkie rozmowy użytkownika z przeszłości"]
    poprawna: 1
    wyjasnienie: "Kontekst to wszystkie tokeny w oknie przy danym zapytaniu. Poprzednie rozmowy nie wchodzą do niego, chyba że aplikacja je tam włoży."
  - pytanie: "Prompt „Napisz coś o kotach” daje raz wiersz, raz esej, raz listę. Dlaczego?"
    odpowiedzi: ["Bo kontekst jest niedookreślony — wiele kontynuacji ma podobne prawdopodobieństwo i losowanie wybiera różne", "Bo model jest złośliwy", "Bo koty są trudnym tematem"]
    poprawna: 0
    wyjasnienie: "Niedookreślony prompt zostawia płaski rozkład kontynuacji. Doprecyzowanie formatu, długości i odbiorcy zawęża rozkład do pożądanych odpowiedzi."
  - pytanie: "Czy dłuższy prompt zawsze jest lepszy?"
    odpowiedzi: ["Tak, więcej tokenów to więcej wiedzy", "Nie — liczy się trafność; zbędny kontekst zjada budżet okna i rozmywa uwagę modelu", "Tak, ale tylko po angielsku"]
    poprawna: 1
    wyjasnienie: "Kontekst to budżet. Najlepszy jest najmniejszy zestaw tokenów, który jednoznacznie określa zadanie, dane i format odpowiedzi."
---

## Po co to wiedzieć

Bo większość porad o promptach to folklor: „magiczne formułki”, role, zaklęcia. Gdy rozumiesz mechanizm — prompt ustawia kontekst, a model liczy z niego prawdopodobieństwa kolejnych tokenów — sam potrafisz przewidzieć, co zadziała, a co jest szumem. To różnica między zgadywaniem a sterowaniem.

## Krótka odpowiedź

**Prompt** to tekst, który wkładasz do okna kontekstu, żeby przesunąć rozkład prawdopodobieństwa kontynuacji w pożądaną stronę. Nie programujesz modelu i nie zmieniasz jego wag — zmieniasz dane wejściowe, z których liczy odpowiedź. Skuteczny prompt robi trzy rzeczy: określa zadanie, dostarcza potrzebnych danych i pokazuje oczekiwany format. Wszystko inne to dodatki o zwykle mniejszym znaczeniu.

## Intuicja

Model dokańcza dokument, który widzi. Jeśli dokument wygląda jak formularz z wypełnionymi wierszami i jednym pustym, najbardziej prawdopodobna kontynuacja to kolejny wypełniony wiersz. Jeśli wygląda jak luźna rozmowa, kontynuacja będzie luźna. Prompt to projektowanie tego dokumentu tak, by pożądana odpowiedź była jego najnaturalniejszym ciągiem dalszym.

Granica analogii: model nie jest biernym dokańczaczem — został dostrojony do wykonywania instrukcji, więc polecenia w prompcie mają szczególną wagę. Ale mechanizm pod spodem pozostaje ten sam: kontekst przesuwa prawdopodobieństwa.

## Jak to działa naprawdę

Kontekst przy jednym zapytaniu składa się z warstw: **instrukcji systemowej** (ang. *system prompt*), ustawianej przez aplikację; historii rozmowy; Twojego promptu; ewentualnych wklejonych dokumentów i wyników narzędzi. Granice ról (instrukcja systemowa, użytkownik, narzędzie) są oznaczone specjalnymi znacznikami, ale granica między instrukcją a danymi wewnątrz jednej wiadomości wynika już tylko ze struktury tekstu i dostrojenia — dlatego wyraźne oddzielanie instrukcji od danych, np. nagłówkami albo cudzysłowem, realnie pomaga.

Trzy dźwignie działają najsilniej. **Doprecyzowanie**: format, długość, odbiorca i kryteria jakości zawężają rozkład kontynuacji — zamiast płaskiego wyboru między wierszem a esejem model dostaje wąski korytarz. **Przykłady**, czyli **few-shot prompting**: kilka par „wejście → wyjście” ustawia wzorzec, który model dokańcza; to jeden z najpewniejszych sposobów narzucenia formatu, bo zamiast opisywać format, pokazujesz go (gdy API oferuje odpowiedź ustrukturyzowaną, schemat wymusza format pewniej). **Dane w kontekście**: fakty, których model nie zna albo nie powinien zgadywać, wklejasz wprost — wtedy odpowiedź opiera się na tokenach z okna, a nie na statystykach treningu.

Zauważ, czego prompt nie robi. Nie dodaje wiedzy trwale: w nowej rozmowie kontekst zaczyna pusty, chyba że aplikacja dokłada do niego zapisaną pamięć. Nie gwarantuje posłuszeństwa: instrukcja jedynie podnosi prawdopodobieństwo zgodnej kontynuacji, więc przy długich listach wymagań część może zostać pominięta. I nie zastępuje weryfikacji: model może płynnie dokończyć odpowiedź w wymaganym formacie, wstawiając wymyślone dane. Format i prawdziwość to osobne sprawy.

Znaczenie ma też kolejność i higiena kontekstu. Sprzeczne instrukcje, nieaktualne ustalenia z historii rozmowy i wielkie wklejki bez selekcji rozmywają sygnał. Dlatego przy zmianie zadania często lepiej zacząć nową rozmowę z czystym, przemyślanym kontekstem, niż doklejać poprawki do długiej historii.

## Przykład

Słaby prompt: „Napisz coś o kotach”. Rozkład kontynuacji jest płaski — wiersz, esej, lista ciekawostek mają zbliżone szanse, więc wynik zależy od losowania.

Prompt sterujący kontekstem:

```text
Zadanie: napisz notatkę dla właściciela kota.
Format: dokładnie 3 punkty listy, każdy maks. 12 słów.
Temat: dlaczego koty śpią w dzień.
Nie używaj żartów.
```

Tu format, długość, odbiorca i ton są ustalone, więc większość prawdopodobnych kontynuacji będzie bliska wymaganiom — choć dokładne liczby (3 punkty, maks. 12 słów) nadal warto sprawdzić, bo model nie liczy słów tak jak człowiek. Dodaj jeden przykładowy punkt w docelowym stylu, a zawężenie będzie jeszcze silniejsze. Zwróć uwagę: żadne słowo nie jest „magiczne” — każde usuwa część niepożądanych kontynuacji z rozkładu.

## Co to zmienia w praktyce

Traktuj prompt jak specyfikację, nie prośbę. Zamiast „napisz lepiej” powiedz, co znaczy lepiej: krócej, dla laika, z liczbami, bez wstępu. Zamiast liczyć na pamięć modelu, wkładaj potrzebne dane do kontekstu i oddzielaj je od instrukcji. Zamiast jednej wielkiej prośby o wszystko, dziel zadanie na kroki i sprawdzaj wyniki pośrednie. A gdy odpowiedź jest zła, diagnozuj kontekst: czego zabrakło, co było sprzeczne, jaki przykład ustawiłby właściwy wzorzec — zamiast powtarzać to samo głośniej.

## Zadanie na dziś

Weź prompt, który ostatnio nie dał dobrego wyniku. Przepisz go według schematu: zadanie w jednym zdaniu, dane oddzielone nagłówkiem, format odpowiedzi, jedno kryterium jakości. Wyślij obie wersje w osobnych rozmowach i porównaj wyniki.

Kryterium: nowa odpowiedź spełnia format i kryterium bez dodatkowych poprawek, a Ty umiesz wskazać, który element promptu zawęził rozkład w którym miejscu. Jeśli nie spełnia, zapisz, jaka kontynuacja wygrała mimo instrukcji — to informacja o tym, czego w kontekście jeszcze brakuje.

## Typowe błędy

- **Magiczne formułki.** „Jesteś ekspertem światowej klasy” bez doprecyzowania zadania samo w sobie niewiele zmienia; rola pomaga, gdy niesie konkretny styl i zakres.
- **Instrukcje negatywne jako jedyne.** „Nie pisz długich zdań” słabiej ustawia wzorzec niż pozytywny przykład krótkich zdań.
- **Wklejanie wszystkiego.** Większy kontekst to nie lepszy kontekst; zbędne tokeny kosztują i rozpraszają.
- **Liczenie na pamięć między rozmowami.** Bez tokenów w oknie model nie wie, co ustaliliście wczoraj.
- **Mylenie formatu z prawdą.** Odpowiedź w idealnej tabeli może zawierać wymyślone liczby; format steruje kształtem, nie prawdziwością.

## Podsumowanie

Prompt steruje kontekstem, a kontekst przesuwa rozkład prawdopodobieństwa kontynuacji. Najsilniejsze dźwignie to doprecyzowanie zadania i formatu, przykłady pokazujące wzorzec oraz dane włożone wprost do okna. Prompt nie uczy modelu trwale, nie gwarantuje posłuszeństwa ani prawdziwości — ale dobrze zaprojektowany sprawia, że pożądana odpowiedź jest najprawdopodobniejszą kontynuacją.

## Pogłębienie

Szersze ujęcie zarządzania całym kontekstem, nie tylko promptem, opisuje Anthropic w artykule z sekcji Źródła. Następny materiał zamyka etap praktyką: [Bigram: zbuduj mini model językowy]({{ '/sciezka/etap-1-fundamenty/bigram-zbuduj-mini-model-jezykowy/' | relative_url }}).

## Źródła

- Anthropic, [*Effective context engineering for AI agents*](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents) — kontekst jako budżet tokenów i jego zarządzanie.
- Anthropic, [dokumentacja Claude: *Prompting best practices*](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) — przykłady, struktura i doprecyzowanie promptów.
