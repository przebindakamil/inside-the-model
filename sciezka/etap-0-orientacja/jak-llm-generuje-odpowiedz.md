---
layout: material
title: "Jak LLM generuje odpowiedź?"
description: "Krok po kroku: prompt, tokeny, prawdopodobieństwa i wybór kolejnego fragmentu. Zrozum, dlaczego ta sama rozmowa może dać różne odpowiedzi."
permalink: /sciezka/etap-0-orientacja/jak-llm-generuje-odpowiedz/
etap: 0
kolejnosc: 2
poziom: Start
czas_min: 6
prerekwizyty: "Czym jest AI, a czym model językowy?"
quiz:
  - pytanie: "Co model językowy przewiduje w jednym kroku generowania?"
    odpowiedzi: ["Całą odpowiedź naraz, jak gotowy dokument", "Kolejny token, czyli fragment tekstu", "Zawsze całe zdanie z bazy odpowiedzi"]
    poprawna: 1
    wyjasnienie: "Odpowiedź powstaje token po tokenie. Każdy wybrany token staje się częścią kontekstu dla następnego kroku."
  - pytanie: "Czym jest token?"
    odpowiedzi: ["Zawsze jednym słowem", "Zawsze jedną literą", "Fragmentem tekstu, który może być częścią słowa, słowem lub znakiem"]
    poprawna: 2
    wyjasnienie: "Tokenizacja dzieli tekst na kawałki z ustalonego słownika modelu. Granice nie muszą pokrywać się ze słowami."
  - pytanie: "Dlaczego ta sama prośba może dać dwie różne odpowiedzi?"
    odpowiedzi: ["Bo wybór kolejnych tokenów może uwzględniać losowość", "Bo model zawsze zapomina pytanie", "Bo odpowiedź losuje pracownik obsługi"]
    poprawna: 0
    wyjasnienie: "Model ocenia wiele możliwych kontynuacji. Ustawienia generowania mogą czasem wybierać nie tylko najprawdopodobniejszą."
  - pytanie: "Co znajduje się w kontekście modelu podczas rozmowy?"
    odpowiedzi: ["Cały internet na żywo", "Między innymi instrukcje, historia rozmowy i dołączone materiały", "Wszystkie rozmowy innych użytkowników"]
    poprawna: 1
    wyjasnienie: "Kontekst to materiał przekazany modelowi w danym zadaniu. Nie jest to automatyczny dostęp do internetu ani cudzych rozmów."
---

## Po co to wiedzieć

Gdy czat odpowiada płynnie, łatwo wyobrazić sobie, że w środku siedzi mały bibliotekarz, który znajduje gotową odpowiedź. Ten obraz prowadzi do złych oczekiwań. Jeśli zrozumiesz, że odpowiedź powstaje fragment po fragmencie, łatwiej wyjaśnisz powtórki, urwane zdania, różne odpowiedzi na to samo pytanie i wpływ długiej rozmowy na wynik.

## Krótka odpowiedź

Duży model językowy (ang. *large language model*, LLM) otrzymuje kontekst: instrukcje, Twoją wiadomość, historię rozmowy i ewentualne załączniki. Tekst jest dzielony na tokeny, czyli mniejsze fragmenty. Model ocenia, jakie tokeny mogą pojawić się dalej, a system wybiera jeden z nich według reguł generowania. Wybrany token dopisuje do kontekstu i powtarza proces, aż powstanie cała odpowiedź albo osiągnie limit.

## Intuicja

Pomyśl o bardzo zaawansowanej podpowiedzi w telefonie. Gdy piszesz „Spotkajmy się jutro o…”, telefon proponuje godzinę, „rano” albo „wieczorem”. LLM robi coś podobnego, ale na znacznie większą skalę, z dłuższym kontekstem i znacznie bogatszymi wzorcami języka oraz wiedzy zapisanej w parametrach.

Analogia kończy się, gdy uznamy, że model tylko zgaduje pojedyncze słowa z krótkiej listy. W rzeczywistości uwzględnia długi kontekst, strukturę zadania i zależności między odległymi fragmentami tekstu. Nadal jednak podstawowy krok to przewidywanie kolejnego tokenu, a nie wyjmowanie gotowej odpowiedzi z szuflady.

## Jak to działa naprawdę

Zacznijmy od wejścia. Twoja wiadomość to główna część promptu (ang. *prompt*), czyli polecenia i materiału przekazanego modelowi. Aplikacja zwykle dokłada instrukcje systemowe, na przykład o stylu, bezpieczeństwie i roli asystenta. Dokłada też wcześniejsze wiadomości, aby rozmowa miała ciągłość. Wszystko to tworzy kontekst.

Następnie tekst przechodzi tokenizację (ang. *tokenization*). Token może być krótkim słowem, częścią długiego słowa, znakiem interpunkcyjnym albo fragmentem liczby. Polskie słowo „przedsiębiorstwo” może zostać podzielone na kilka części. Podział zależy od modelu. Dlatego liczba tokenów nie jest równa liczbie słów, a polski tekst bywa dzielony inaczej niż angielski.

Model przetwarza tokeny przez sieć neuronową opartą zwykle na architekturze Transformer. W uproszczeniu mechanizm uwagi (ang. *attention*) pozwala każdemu fragmentowi „zwracać uwagę” na wcześniejsze fragmenty kontekstu. Gdy w pytaniu pojawia się „on”, model może powiązać ten zaimek z osobą wymienioną wcześniej. To nie jest świadome czytanie. To obliczenia, które wzmacniają istotne powiązania.

Na końcu kroku model ma listę możliwych kolejnych tokenów wraz z ocenami prawdopodobieństwa. Jeśli kontekst brzmi „Stolicą Polski jest”, token „Warszawa” powinien mieć bardzo wysoką ocenę. Jeśli kontekst brzmi „Na obiad zjem”, możliwości jest wiele: „zupę”, „makaron”, „kanapkę”. System wybiera token według reguł generowania. Czasem wybiera najprawdopodobniejszy. Czasem dopuszcza losowość, aby odpowiedzi były bardziej różnorodne. Parametr sterujący tą losowością nazywa się temperaturą (ang. *temperature*), choć w wielu aplikacjach użytkownik go nie widzi.

Po wyborze token trafia do rosnącej odpowiedzi. Model powtarza obliczenia dla kolejnego tokenu. Dlatego tekst w czacie często pojawia się stopniowo. To nie tylko efekt wizualny. Odzwierciedla sposób generowania.

Ważne są też granice. Okno kontekstu (ang. *context window*) to maksymalna ilość materiału, którą model może uwzględnić w jednym zadaniu — łącznie z generowaną odpowiedzią. Gdy rozmowa rośnie, starsze fragmenty mogą zostać skrócone lub pominięte przez aplikację. Model nie ma automatycznie dostępu do internetu, Twoich plików ani bieżących wydarzeń. Jeśli aplikacja taki dostęp zapewnia, dzieje się to przez osobne narzędzia, a wyniki trafiają do kontekstu.

## Przykład

Wpiszesz: „Napisz krótkie zaproszenie na spotkanie zespołu w Krakowie w piątek o 10:00. Ton ma być uprzejmy”.

Model nie szuka w bazie gotowego zaproszenia z Krakowem i piątkiem. Na podstawie kontekstu przewiduje kolejne tokeny, na przykład odpowiadające słowom „Dzień”, „dobry”, „zapraszam” i tak dalej. Słowa „Krakowie”, „piątek” i „10:00” silnie wpływają na dalszy ciąg, bo pojawiły się w promptcie. Jeśli w kolejnej wiadomości dodasz „zmień godzinę na 11:30”, aplikacja przekaże historię rozmowy, więc model może uwzględnić poprawkę.

Gdy poprosisz o tę samą rzecz w nowej rozmowie, odpowiedź może brzmieć inaczej. Nie musi to oznaczać błędu. Przy wielu dobrych kontynuacjach losowy wybór prowadzi do różnych, równie poprawnych wersji.

## Co to zmienia w praktyce

Po pierwsze, kontekst jest częścią zadania. Jasne dane wejściowe, przykład oczekiwanego formatu i doprecyzowanie odbiorcy zmieniają prawdopodobne kontynuacje. Dobre polecenie nie jest magicznym zaklęciem. Jest lepszym materiałem startowym.

Po drugie, długa rozmowa może pomagać i szkodzić. Pomaga, gdy zawiera ustalenia. Szkodzi, gdy zawiera sprzeczne wersje, stare dane albo nieaktualne instrukcje. Przy nowym zadaniu często lepiej zacząć nową rozmowę i wkleić tylko potrzebne informacje.

Po trzecie, płynność nie dowodzi prawdziwości. Model wybiera prawdopodobny ciąg tekstu. Prawdopodobny nie znaczy zawsze zgodny z faktami. Do tego wrócimy w następnym materiale.

## Zadanie na dziś

Wybierz dowolny czat AI i zadaj trzy razy, w osobnych rozmowach, tę samą prośbę: „Wymyśl jedno zdanie powitania dla nowego pracownika w polskiej firmie”. Zapisz odpowiedzi i podkreśl różnice. Potem dodaj ograniczenie: „Maksymalnie osiem słów, bez słowa witamy” i powtórz raz. Całość zajmie około 10 minut.

Kryterium sprawdzenia: potrafisz wskazać, które różnice wynikają z wielu możliwych kontynuacji, a które z dodanego ograniczenia w kontekście.

## Typowe błędy

- **„Model znalazł odpowiedź w internecie”.** Czasem aplikacja rzeczywiście wyszukuje, ale sam LLM generuje tekst. Sprawdzaj, czy odpowiedź zawiera źródła i czy narzędzie wyszukiwania było włączone.
- **„Token to słowo”.** To tylko przybliżenie. Długie i rzadkie słowa często dzielą się na kilka tokenów.
- **„Inna odpowiedź oznacza, że model się popsuł”.** Przy zadaniach otwartych różnorodność jest normalna. Przy faktach różnice są sygnałem do weryfikacji.
- **„Model pamięta wszystko jak człowiek”.** Pamięć rozmowy zależy od aplikacji i okna kontekstu. Poza przekazanym kontekstem model nie ma dostępu do Twoich spraw.

## Podsumowanie

LLM generuje odpowiedź token po tokenie. Kontekst kieruje przewidywaniami, a reguły wyboru decydują, czy wynik będzie bardziej przewidywalny, czy różnorodny. Zrozumienie tego mechanizmu pomaga pisać lepsze polecenia i rozsądniej oceniać odpowiedzi.

## Pogłębienie

W Etapie 1 rozłożymy tokeny i okno kontekstu na czynniki pierwsze: [Tokeny i okno kontekstu]({{ '/sciezka/etap-1-fundamenty/tokeny-i-okno-kontekstu/' | relative_url }}). Teraz przejdź do pytania, dlaczego prawdopodobna kontynuacja może brzmieć pewnie nawet wtedy, gdy jest błędna.

## Źródła

- Vaswani i in., [Attention Is All You Need](https://arxiv.org/abs/1706.03762) (2017) — architektura Transformer i mechanizm uwagi.
- OpenAI, [Advanced usage](https://developers.openai.com/api/docs/guides/advanced-usage) — tokeny, kontekst i generowanie, dostęp: 2 stycznia 2027 r.
- Anthropic, [Reduce hallucinations](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations) — dokumentacja o ograniczeniach generowania, dostęp: 2 stycznia 2027 r.
