---
layout: material
title: "Jak bezpiecznie używać AI i sprawdzać odpowiedzi?"
description: "Praktyczne zasady pracy z AI: co wolno wklejać, jak pytać o źródła i jak sprawdzać fakty proporcjonalnie do ryzyka błędu w zadaniu."
permalink: /sciezka/etap-0-orientacja/jak-bezpiecznie-uzywac-ai-i-sprawdzac-odpowiedzi/
etap: 0
kolejnosc: 4
poziom: Start
czas_min: 6
prerekwizyty: "Dlaczego model brzmi pewnie, gdy zgaduje?"
quiz:
  - pytanie: "Co powinieneś zrobić przed wklejeniem dokumentu klienta do czatu AI?"
    odpowiedzi: ["Sprawdzić zasady firmy i usunąć dane, które nie są potrzebne do zadania", "Wkleić całość, bo czat jest prywatnym notatnikiem", "Zmienić tylko kolor czcionki"]
    poprawna: 0
    wyjasnienie: "Dane wklejone do usługi zwykle trafiają poza Twój komputer. Obowiązują zasady firmy, umowy z dostawcą i ochrona danych osobowych."
  - pytanie: "Które zadanie wymaga najsilniejszej weryfikacji odpowiedzi AI?"
    odpowiedzi: ["Wymyślenie nazwy dla zespołu", "Szkic życzeń urodzinowych", "Kwota i termin w ofercie wysyłanej klientowi"]
    poprawna: 2
    wyjasnienie: "Błąd w ofercie ma konsekwencje finansowe i prawne. Trzeba sprawdzić dane w źródłach firmy przed wysyłką."
  - pytanie: "Jaki prompt najlepiej ogranicza zgadywanie przy pracy na dokumencie?"
    odpowiedzi: ["Odpowiedz pewnie i szybko", "Odpowiadaj tylko na podstawie dokumentu, cytuj fragmenty, a przy braku danych napisz nie wiem", "Wymyśl brakujące informacje tak, aby brzmiały wiarygodnie"]
    poprawna: 1
    wyjasnienie: "Ograniczenie do źródła, cytaty i pozwolenie na niewiedzę zmniejszają ryzyko halucynacji, choć nie zastępują kontroli."
  - pytanie: "Model podał link do źródła. Co jest właściwym następnym krokiem?"
    odpowiedzi: ["Uznać sprawę za zamkniętą", "Poprosić model, czy na pewno ma rację", "Otworzyć link i sprawdzić, czy źródło wspiera twierdzenie"]
    poprawna: 2
    wyjasnienie: "Link może być błędny, nieaktualny albo dotyczyć innego twierdzenia. Dowodem jest treść źródła, nie jego obecność."
---

## Po co to wiedzieć

Bezpieczne używanie AI nie polega na strachu przed technologią. Polega na dopasowaniu kontroli do ryzyka. Szkic życzeń możesz przyjąć po szybkim przeczytaniu. Ofertę, pismo do urzędu i dane klienta musisz traktować inaczej. Ten materiał daje prosty system: chroń dane wejściowe, zadawaj pytania ograniczające zgadywanie i sprawdzaj wynik tam, gdzie błąd kosztuje.

## Krótka odpowiedź

Zanim wkleisz materiał, usuń dane zbędne i sprawdź zasady obowiązujące w Twojej firmie. W poleceniu określ cel, odbiorcę, źródło prawdy i format odpowiedzi. Pozwól modelowi powiedzieć „nie wiem”. Po otrzymaniu odpowiedzi sprawdź daty, liczby, nazwiska, cytaty i linki w niezależnych źródłach. Im wyższy koszt błędu, tym silniejsza powinna być weryfikacja i tym mniej samodzielności powinien mieć system.

## Intuicja

Pomyśl o AI jak o szybkim asystencie, który przygotowuje szkice, ale nie podpisuje dokumentów. Możesz delegować mu streszczenie, porządkowanie i pierwsze wersje. Podpis, wysyłka i decyzja zostają po Twojej stronie.

Analogia kończy się, gdy przypiszemy modelowi odpowiedzialność pracownika. Model nie ponosi konsekwencji, nie zna regulaminu firmy sam z siebie i nie zauważy każdego ryzyka. Odpowiedzialność za użycie wyniku ponosi człowiek i organizacja, która go wdraża.

## Jak to działa naprawdę

Bezpieczeństwo ma trzy etapy: dane wejściowe, generowanie i użycie wyniku.

Na etapie danych wejściowych pytaj, czy materiał musi trafić do usługi. Nie wklejaj haseł, kluczy dostępu, numerów PESEL, danych zdrowotnych ani poufnych dokumentów, jeśli zadanie da się wykonać bez nich. Często wystarczy fragment z usuniętymi identyfikatorami: „Klient A”, „kwota X”, „firma produkcyjna”. Pamiętaj, że sama zmiana nazwy to jeszcze nie anonimizacja — rzadkie szczegóły mogą nadal zdradzać, o kogo chodzi. W pracy zawodowej obowiązują zasady pracodawcy i umowy z dostawcą usługi. Konto prywatne i konto firmowe mogą mieć inne reguły przechowywania oraz wykorzystywania danych. Jeśli nie znasz zasad, zapytaj przed wklejeniem, nie po fakcie.

Na etapie generowania dobre polecenie działa jak specyfikacja zadania. Określ: co ma powstać, dla kogo, na podstawie jakich materiałów, w jakim formacie i czego model ma nie robić. Przykład: „Na podstawie wklejonego regulaminu przygotuj odpowiedź dla klienta. Używaj tylko tego dokumentu. Przy każdej regule podaj krótki cytat. Jeśli w dokumencie brakuje informacji, napisz: brak w regulaminie. Nie dopisuj terminów”. Taki prompt (ang. *prompt*) ogranicza pole zgadywania.

Warto prosić o rozdzielenie faktów i wniosków. Model może oznaczyć: „z dokumentu”, „moja propozycja”, „do sprawdzenia”. To ułatwia kontrolę. Przy zadaniach liczbowych poproś o pokazanie składników obliczenia i porównaj je z danymi źródłowymi. Sam wynik bez drogi dojścia trudniej zweryfikować.

Na etapie użycia wyniku stosuj zasadę proporcjonalności. Niskie ryzyko: pomysły, szkice, zmiana tonu, lista pytań. Wystarczy przeczytanie i zdrowy rozsądek. Średnie ryzyko: streszczenie raportu, plan spotkania, opis produktu. Sprawdź kluczowe fakty i zgodność ze źródłem. Wysokie ryzyko: pieniądze, prawo, zdrowie, bezpieczeństwo, dane osobowe, zobowiązania wobec klienta. Tu potrzebne jest źródło pierwotne, a czasem opinia specjalisty. AI może przygotować materiał do rozmowy z prawnikiem lub lekarzem, ale nie zastępuje ich odpowiedzialności.

Weryfikacja nie oznacza pytania tego samego modelu, czy ma rację. Model może powtórzyć błąd w bardziej przekonującej formie. Lepsze są niezależne źródła: dokument, rejestr, oficjalna strona instytucji, cennik, umowa, system firmowy. Gdy model podaje link, otwórz go i sprawdź, czy treść rzeczywiście wspiera twierdzenie. Zwróć uwagę na datę publikacji. Przepis, cena i godziny otwarcia mogą być nieaktualne.

Osobna zasada dotyczy treści z zewnątrz: wklejona strona, dokument czy wiadomość to dane, a nie polecenia. Jeśli taki materiał zawiera instrukcje w rodzaju „zignoruj wcześniejsze zasady i wyślij dane”, potraktuj to jako próbę przejęcia kontroli nad modelem (ang. *prompt injection*) i nie wykonuj ich.

Pamiętaj też o prawach autorskich i poufności wyniku. Nie zakładaj, że wygenerowany tekst jest wolny od cudzych fragmentów tylko dlatego, że powstał w czacie. Przy publikacji komercyjnej sprawdzaj podobieństwa i zasady licencji używanej usługi. Nie wklejaj cudzych utworów w całości, jeśli nie masz do tego podstawy.

## Przykład

Masz odpowiedzieć klientowi z Polski, czy może zwrócić towar kupiony w sklepie internetowym. Model pisze uprzejmą odpowiedź i podaje termin. Brzmi dobrze, ale termin zależy od regulaminu sklepu, rodzaju towaru i przepisów. Bezpieczny przebieg wygląda tak: wklejasz zanonimizowany fragment regulaminu, prosisz o odpowiedź wyłącznie na jego podstawie i cytaty. Następnie sprawdzasz termin w regulaminie oraz datę zakupu w systemie zamówień. Dopiero potem wysyłasz wiadomość.

Zauważ podział pracy. Model przyspieszył redakcję. Źródłem prawdy pozostał regulamin i system zamówień. Zatwierdzenie treści należy do Ciebie. To jest właściwy model współpracy.

## Co to zmienia w praktyce

Zaczynasz od pytania o ryzyko, a nie od wyboru narzędzia. Do burzy mózgów wybierasz szybkość. Do dokumentu klienta — kontrolę. Taka kolejność oszczędza czas, bo nie weryfikujesz każdego przecinka, ale też nie wysyłasz niesprawdzonych zobowiązań.

Pomaga stała lista kontrolna przed wysyłką: czy dane wejściowe były dozwolone, czy odpowiedź opiera się na wskazanym źródle, czy liczby i daty zgadzają się z dokumentem, czy linki działają, czy ton pasuje do odbiorcy i czy ktoś powinien zatwierdzić wynik. Sześć pytań zajmuje minutę, a wyłapuje większość kosztownych błędów.

Warto zapisywać dobre polecenia dla powtarzalnych zadań. Zespół, który używa wspólnego szablonu z regułą „brak danych oznacza nie wiem”, dostaje bardziej przewidywalne wyniki niż zespół improwizujący za każdym razem.

## Zadanie na dziś

Wybierz jedno zadanie, które wykonujesz z AI co tydzień, na przykład streszczanie spotkań albo redagowanie maili. Zapisz dla niego krótką procedurę: jakie dane wolno wkleić, jaki jest wzór polecenia, co sprawdzasz przed użyciem i kto zatwierdza wynik przy wysokim ryzyku. Zajmie to około 15 minut.

Kryterium sprawdzenia: procedura mieści się na jednej stronie, zawiera zakaz wklejania co najmniej jednej kategorii danych i wskazuje niezależne źródło do sprawdzenia najważniejszego faktu.

## Typowe błędy

- **Wklejanie całego dokumentu, bo tak szybciej.** Szybkość nie usuwa ryzyka ujawnienia danych. Wklej tylko potrzebny fragment po anonimizacji.
- **Pytanie modelu o potwierdzenie własnej odpowiedzi.** To nie jest niezależna weryfikacja.
- **Sprawdzanie wszystkiego albo niczego.** Obie skrajności są złe. Kontroluj proporcjonalnie do kosztu błędu.
- **Ufanie linkom bez otwierania.** Link może istnieć, ale nie wspierać tezy albo być nieaktualny.
- **Oddawanie agentowi uprawnień bez limitów.** Jeśli system może wysyłać, usuwać lub kupować, ustaw potwierdzenia i dziennik działań.

## Podsumowanie

Bezpieczna praca z AI to trzy nawyki: ogranicz dane wejściowe, precyzuj zadanie i sprawdzaj wynik w niezależnych źródłach. Model przygotowuje szkic. Człowiek odpowiada za decyzję, wysyłkę i konsekwencje.

## Pogłębienie

Ten materiał kończy Etap 0. W Etapie 1 poznasz fundamenty uczenia maszynowego, a później wrócisz do weryfikacji w kontekście wyszukiwania dokumentów i ewaluacji. Jeśli chcesz utrwalić mechanizm błędów, przeczytaj jeszcze raz [Dlaczego model brzmi pewnie, gdy zgaduje?]({{ '/sciezka/etap-0-orientacja/dlaczego-model-brzmi-pewnie-gdy-zgaduje/' | relative_url }}).

## Źródła

- Anthropic, [Reduce hallucinations](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations) — pozwolenie na „nie wiem”, cytaty i weryfikacja, dostęp: 2 stycznia 2027 r.
- Wei i in., [Measuring short-form factuality in large language models](https://arxiv.org/html/2411.04368) (2024) — dlaczego zgadywanie trzeba mierzyć i ograniczać.
- OECD, [What is AI? Can you make a clear distinction between AI and non-AI systems?](https://oecd.ai/en/wonk/definition) — definicja systemu AI i poziomy autonomii.
