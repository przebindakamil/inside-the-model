---
layout: material
title: "Czym jest AI, a czym model językowy?"
description: "Mapa pojęć AI, uczenia maszynowego i LLM. Dowiedz się, czym model różni się od aplikacji i gdzie kończy się chatbot, a zaczyna agent."
permalink: /sciezka/etap-0-orientacja/czym-jest-ai-a-czym-model-jezykowy/
etap: 0
kolejnosc: 1
poziom: Start
czas_min: 6
prerekwizyty: "Brak"
quiz:
  - pytanie: "Które zdanie najlepiej opisuje relację między AI a modelem językowym?"
    odpowiedzi: ["Model językowy to jedna z technik w szerokiej dziedzinie AI", "AI i model językowy to dokładnie to samo", "Model językowy jest szerszy niż AI"]
    poprawna: 0
    wyjasnienie: "AI to szeroka dziedzina. Model językowy to konkretny rodzaj modelu, który pracuje głównie na tekście."
  - pytanie: "Czym różni się model od aplikacji, w której go używasz?"
    odpowiedzi: ["Niczym, to synonimy", "Aplikacja dodaje interfejs, konta, narzędzia i reguły wokół modelu", "Model to tylko nazwa handlowa aplikacji"]
    poprawna: 1
    wyjasnienie: "Ten sam model może działać w czacie, edytorze tekstu i systemie firmowym. Różnią się otoczeniem, uprawnieniami i danymi."
  - pytanie: "System poleca filmy na podstawie historii oglądania. Czy musi być modelem językowym?"
    odpowiedzi: ["Tak, każdy system AI jest modelem językowym", "Tak, jeśli działa w internecie", "Nie, może być innym modelem uczenia maszynowego"]
    poprawna: 2
    wyjasnienie: "Rekomendacje zwykle przewidują oceny lub wybory, a nie generują tekst. To AI, ale niekoniecznie LLM."
  - pytanie: "Co najbardziej odróżnia agenta od zwykłego chatbota?"
    odpowiedzi: ["Agent może wykonywać kroki i używać narzędzi, by osiągnąć cel", "Agent zawsze mówi dłuższymi zdaniami", "Agent nie potrzebuje żadnego modelu"]
    poprawna: 0
    wyjasnienie: "Chatbot głównie odpowiada. Agent planuje kolejne kroki, wywołuje narzędzia i sprawdza efekty, zwykle w granicach nadanych uprawnień."
---

## Po co to wiedzieć

Słowo „AI” jest dziś na pudełkach, w reklamach i w nazwach funkcji, które jeszcze niedawno nazywano po prostu programem. Bez mapy pojęć łatwo pomylić model z aplikacją, a chatbota z systemem, który może coś wykonać w naszym imieniu. Ta mapa pomoże Ci zadawać lepsze pytania: co tu właściwie działa, na jakich danych i co może pójść nie tak?

## Krótka odpowiedź

Sztuczna inteligencja (ang. *artificial intelligence*, AI) to szeroka dziedzina tworzenia systemów, które wykonują zadania wymagające zwykle ludzkich zdolności poznawczych, na przykład rozpoznawania obrazów, przewidywania lub prowadzenia rozmowy. Uczenie maszynowe (ang. *machine learning*, ML) to część AI, w której system uczy się wzorców z danych. Duży model językowy (ang. *large language model*, LLM) to rodzaj modelu uczenia maszynowego wyspecjalizowanego w tekście. Chatbot to aplikacja do rozmowy — dziś zwykle zbudowana wokół modelu językowego, choć istnieją też proste chatboty regułowe — a agent to system, który dodatkowo może wykonywać kroki i używać narzędzi.

## Intuicja

Wyobraź sobie mapę miasta. AI to całe miasto. Uczenie maszynowe to jedna duża dzielnica. Modele językowe to kilka ulic w tej dzielnicy. Konkretny chatbot to jeden budynek przy takiej ulicy, z recepcją, regulaminem i drzwiami do innych usług.

Analogia kończy się, gdy potraktujemy granice jako sztywne. W praktyce systemy łączą techniki: chatbot może korzystać z modelu językowego, wyszukiwarki, kalkulatora i bazy dokumentów jednocześnie. Mapa porządkuje nazwy, ale nie opisuje każdego budynku.

## Jak to działa naprawdę

Zacznijmy od najszerszego pojęcia. OECD opisuje system AI jako system maszynowy, który na podstawie danych wejściowych wnioskuje, jak wytworzyć prognozy, treści, rekomendacje lub decyzje. Ważne jest słowo „system”. AI to nie tylko model. To także dane, interfejs, reguły bezpieczeństwa i sposób wdrożenia.

W uczeniu maszynowym programista nie opisuje ręcznie każdej reguły. Zamiast tego dostarcza przykłady, a algorytm uczy się zależności. System wykrywający spam uczy się na wiadomościach oznaczonych jako spam i nie-spam. System polecający muzykę uczy się na historii słuchania. Po treningu powstaje model, czyli zapis wyuczonych wzorców, który dla nowych danych wytwarza wynik.

Głębokie uczenie (ang. *deep learning*) to odmiana uczenia maszynowego oparta na sieciach neuronowych o wielu warstwach. Sieć neuronowa to program złożony z wielu prostych obliczeń połączonych w warstwy. Nazwa nawiązuje luźno do mózgu, ale to metafora historyczna, nie opis działania człowieka.

Generatywna AI (ang. *generative AI*) tworzy nowe treści: tekst, obraz, dźwięk lub kod. LLM należy do tej grupy. Uczy się na ogromnych zbiorach tekstu przewidywać kolejny fragment tekstu. Dzięki temu potrafi streszczać, tłumaczyć, pisać szkice i odpowiadać na pytania. Nie oznacza to, że przechowuje bibliotekę gotowych odpowiedzi. Generuje odpowiedź na bieżąco, na podstawie kontekstu rozmowy i wzorców zapisanych w swoich parametrach.

Warto odróżnić cztery warstwy:

- **Model** — wyuczony silnik, na przykład LLM.
- **Aplikacja** — produkt wokół modelu: czat, edytor, pomoc w programie pocztowym.
- **Narzędzia** — wyszukiwarka, kalendarz, pliki, kalkulator, baza danych.
- **Agent** — układ, który używa modelu i narzędzi w pętli, aby wykonać zadanie wieloetapowe.

Ten sam model w dwóch aplikacjach może zachowywać się inaczej. Jedna aplikacja doda instrukcje, pamięć rozmowy i dostęp do internetu. Druga ograniczy odpowiedzi do dokumentów firmowych. Różnica nie musi wynikać z „inteligencji” modelu.

## Przykład

Pracujesz w polskiej firmie i prosisz asystenta: „Sprawdź, czy mamy wolny termin na spotkanie z klientem w czwartek, i przygotuj zaproszenie”.

Sam LLM napisze uprzejmy tekst zaproszenia. Nie wie jednak, co masz w kalendarzu, dopóki aplikacja nie przekaże mu tych danych albo nie da mu narzędzia do ich odczytu. Jeśli system sam sprawdzi kalendarz, zaproponuje godzinę, utworzy wydarzenie i wyśle zaproszenie, mówimy już o zachowaniu agenta. Kluczowe jest nie to, jak ładnie pisze, lecz czy działa w świecie poza oknem czatu i jakie ma uprawnienia.

Podobnie system rekomendacji w sklepie internetowym może być AI bez LLM. Przewiduje, co kupisz, ale nie musi umieć rozmawiać.

## Co to zmienia w praktyce

Po pierwsze, pytaj o warstwę, która zawiodła. Zła odpowiedź może wynikać z modelu, braku danych, złego narzędzia albo błędnej instrukcji aplikacji. Leczenie każdego problemu zmianą modelu bywa kosztowne i nieskuteczne.

Po drugie, oceniaj uprawnienia. Chatbot, który tylko pisze szkic, niesie inne ryzyko niż agent, który wysyła maile, zmienia pliki lub kupuje bilety. Im większa samodzielność, tym ważniejsze limity, potwierdzenia i dziennik działań.

Po trzecie, nie zakładaj, że funkcja z napisem AI jest lepsza od prostego programu. Do sortowania faktur po dacie wystarczy reguła. Model przyda się tam, gdzie dane są nieuporządkowane, a zadanie wymaga interpretacji języka.

## Zadanie na dziś

Wybierz trzy narzędzia, z których korzystasz: na przykład czat AI, rekomendacje w serwisie wideo i filtr spamu. Dla każdego zapisz w tabeli: co jest modelem, jaka to aplikacja, czy używa narzędzi i czy może coś wykonać samodzielnie. Zajmie Ci to około 10 minut.

Kryterium sprawdzenia: przy każdym narzędziu potrafisz wskazać co najmniej jedną rzecz, której sam model nie robi, na przykład logowania, dostępu do kalendarza albo wysyłki wiadomości.

## Typowe błędy

- **„AI” jako synonim chatbota.** Pomija to systemy wizyjne, rekomendacje, prognozy i automatyzacje bez rozmowy.
- **Przypisywanie aplikacji wiedzy modelu.** Jeśli czat nie ma dostępu do Twoich plików, model ich nie „widzi” tylko dlatego, że aplikacja ma ładny interfejs.
- **Wiara, że agent jest po prostu mądrzejszym chatbotem.** Różnica dotyczy działania i uprawnień, nie tylko jakości odpowiedzi.
- **Mówienie, że model „rozumie jak człowiek” bez zastrzeżeń.** To skrót myślowy. Bezpieczniej opisywać, co system robi: przewiduje, klasyfikuje, generuje.

## Podsumowanie

AI to dziedzina, uczenie maszynowe to sposób uczenia się z danych, a LLM to model wyspecjalizowany w języku. Chatbot jest aplikacją, agent systemem działającym przez narzędzia. Gdy rozróżnisz te warstwy, łatwiej ocenisz możliwości, ryzyko i przyczyny błędów.

## Pogłębienie

Następny materiał pokazuje mechanizm generowania odpowiedzi krok po kroku: [Jak LLM generuje odpowiedź?]({{ '/sciezka/etap-0-orientacja/jak-llm-generuje-odpowiedz/' | relative_url }}). Warto też wrócić do tej mapy po Etapie 1, gdy poznasz dane treningowe i przewidywanie dokładniej.

## Źródła

- OECD, [What is AI? Can you make a clear distinction between AI and non-AI systems?](https://oecd.ai/en/wonk/definition) — definicja systemu AI, zaktualizowana w 2023 r.
- Vaswani i in., [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (2017) — praca wprowadzająca architekturę Transformer, podstawę współczesnych LLM.
- OpenAI, [Advanced usage](https://developers.openai.com/api/docs/guides/advanced-usage) — dokumentacja o tokenach i pracy modeli językowych, dostęp: 2 stycznia 2027 r.
