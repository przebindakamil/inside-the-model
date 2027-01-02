---
layout: material
title: "Dlaczego model brzmi pewnie, gdy zgaduje?"
description: "Płynny styl nie jest dowodem prawdy. Poznaj mechanizm halucynacji i sygnały ostrzegawcze, które pomagają wyłapać zgadywanie modelu."
permalink: /sciezka/etap-0-orientacja/dlaczego-model-brzmi-pewnie-gdy-zgaduje/
etap: 0
kolejnosc: 3
poziom: Start
czas_min: 6
prerekwizyty: "Jak LLM generuje odpowiedź?"
quiz:
  - pytanie: "Dlaczego błędna odpowiedź modelu może brzmieć bardzo pewnie?"
    odpowiedzi: ["Bo pewny styl jest prawdopodobną kontynuacją tekstu, niezależnie od prawdy", "Bo model zawsze wie, że kłamie", "Bo pewność oznacza dostęp do tajnej bazy faktów"]
    poprawna: 0
    wyjasnienie: "Model przewiduje prawdopodobny tekst. Styl eksperta jest częstym wzorcem, więc może pojawić się także przy błędnej treści."
  - pytanie: "Która odpowiedź wymaga najpilniejszej weryfikacji?"
    odpowiedzi: ["Propozycja trzech tytułów prezentacji", "Dokładna data, kwota i cytat bez podanego źródła", "Szkic uprzejmego powitania"]
    poprawna: 1
    wyjasnienie: "Szczegółowe fakty łatwo pomylić lub wygenerować pozornie wiarygodnie. Trzeba je sprawdzić w źródle."
  - pytanie: "Czy polecenie modelowi, aby się nie mylił, usuwa halucynacje?"
    odpowiedzi: ["Tak, zawsze", "Tak, jeśli napisze się je wielkimi literami", "Nie, może pomóc, ale nie daje gwarancji"]
    poprawna: 2
    wyjasnienie: "Instrukcje i pozwolenie na odpowiedź nie wiem zmniejszają ryzyko, lecz nie zamieniają generowania w pewny pomiar faktów."
  - pytanie: "Co najlepiej zrobić, gdy model podaje źródło, którego nie możesz otworzyć?"
    odpowiedzi: ["Uznać twierdzenie za niesprawdzone i szukać niezależnego potwierdzenia", "Założyć, że źródło na pewno istnieje", "Poprosić model o jeszcze pewniejszy ton"]
    poprawna: 0
    wyjasnienie: "Nieotwieralne lub nieistniejące źródło nie jest dowodem. Twierdzenie pozostaje niesprawdzone."
---

## Po co to wiedzieć

Najgroźniejszy błąd AI rzadko wygląda jak błąd. Zwykle jest napisany dobrą polszczyzną, ma nagłówki, liczby i spokojny ton eksperta. Jeśli utożsamisz płynność z prawdą, możesz wysłać do klienta zmyśloną datę, przepis lub cytat. Ten materiał pokazuje, dlaczego pewny styl powstaje niezależnie od tego, czy treść jest prawdziwa.

## Krótka odpowiedź

Model językowy przewiduje prawdopodobne kolejne fragmenty tekstu. Teksty, na których model się uczył, oraz odpowiedzi, do których go dostrajano, zwykle brzmią pewnie i konkretnie, więc taki styl jest prawdopodobną kontynuacją także wtedy, gdy model nie zna faktu. Zjawisko generowania fałszywej lub niepopartej treści nazywa się halucynacją (ang. *hallucination*). Nie jest to kłamstwo w ludzkim sensie, bo model nie ma intencji. To skutek mechanizmu przewidywania tekstu bez gwarancji zgodności ze światem.

## Intuicja

Wyobraź sobie ucznia, który na egzaminie nie zna odpowiedzi, ale świetnie naśladuje styl podręcznika. Pisze: „Zgodnie z badaniami z 2019 roku…” i dodaje dokładną liczbę. Forma wygląda naukowo, więc czytelnik obniża czujność.

Analogia kończy się, gdy przypiszemy modelowi wstyd, strach przed oceną albo świadome oszustwo. Model nie postanawia ukryć niewiedzy. Po prostu kontynuuje tekst w sposób zgodny z wyuczonymi wzorcami i otrzymanym kontekstem.

## Jak to działa naprawdę

W poprzednim materiale było o generowaniu token po tokenie. Model ocenia, co prawdopodobnie powinno pojawić się dalej. Jeśli pytanie dotyczy znanego faktu, poprawna odpowiedź często jest jednocześnie najbardziej prawdopodobna. Problem zaczyna się przy faktach rzadkich, nowych, lokalnych albo bardzo szczegółowych.

Zapytaj o dokładną liczbę mieszkańców małej polskiej gminy w konkretnym roku, treść mało znanego regulaminu albo autora cytatu krążącego w internecie. Model może nie mieć tych informacji w parametrach ani w kontekście. Mimo to wzorzec odpowiedzi nadal istnieje: zdanie oznajmujące, liczba, data, uzasadnienie. Mechanizm generowania uzupełnia luki najbardziej prawdopodobnymi elementami. Powstaje tekst, który wygląda jak wiedza.

Kilka czynników zwiększa ryzyko. Po pierwsze, pytanie zakłada fałszywą przesłankę, na przykład: „Ile wynosi polski podatek od posiadania kota?” Model może przyjąć założenie i dopisać szczegóły zamiast je zakwestionować. Po drugie, prosisz o bardzo szczegółowe dane: nazwiska, sygnatury, strony książki, dokładne kwoty. Po trzecie, temat jest aktualny, a model nie ma dostępu do świeżych źródeł. Po czwarte, kontekst zawiera błędne informacje, które model powtarza i rozwija.

Znaczenie ma także trening do bycia pomocnym. Modele są dostrajane, aby odpowiadać użytecznie i zgodnie z instrukcjami. To poprawia jakość, ale może wzmacniać skłonność do udzielania odpowiedzi zamiast przyznania niewiedzy, jeśli użytkownik nie zostawi na nią miejsca. Dokumentacja Anthropic zaleca wprost, aby pozwalać modelowi powiedzieć „nie wiem”, wymagać cytatów z dostarczonych dokumentów i weryfikować ważne informacje. Te techniki zmniejszają halucynacje, ale ich nie eliminują.

Badanie SimpleQA pokazuje skalę problemu w kontrolowanych warunkach. Zespół OpenAI przygotował 4326 krótkich pytań z jedną sprawdzalną odpowiedzią i oceniał, czy model odpowiada poprawnie, błędnie, czy rezygnuje. Nawet silne modele potrafiły zgadywać zamiast się powstrzymać. Wniosek nie brzmi „AI zawsze kłamie”. Wniosek brzmi: umiejętność płynnego odpowiadania i umiejętność rozpoznawania granic własnej wiedzy to dwie różne rzeczy.

Zwróć uwagę na sygnały ostrzegawcze: bardzo dokładne liczby bez źródła, cytaty bez możliwości sprawdzenia, linki prowadzące donikąd, sprzeczności w tej samej odpowiedzi oraz nagła zmiana odpowiedzi po ponownym zapytaniu. Żaden z nich nie dowodzi błędu samodzielnie. Każdy podnosi potrzebę weryfikacji.

## Przykład

Poproś model: „Podaj dokładną datę otwarcia biblioteki w mojej miejscowości i nazwisko pierwszego dyrektora”. Jeśli miejscowość jest mała, a dane rzadko pojawiają się w internecie, model może wygenerować wiarygodną datę i nazwisko. Odpowiedź będzie miała poprawną składnię i pewny ton.

Lepsza prośba brzmi: „Jeśli nie masz pewnych danych, napisz, że nie wiesz. Nie zgaduj dat ani nazwisk. Wskaż, gdzie mogę to sprawdzić”. Model może wtedy przyznać brak danych albo zaproponować archiwum gminy, bibliotekę powiatową i lokalną prasę. Nadal musisz sprawdzić wynik, ale ryzyko zmyślenia maleje.

Podobnie działa fałszywe źródło. Model może podać tytuł artykułu, autorów i rok w formacie bibliograficznym. Format jest łatwy do naśladowania. Istnienie publikacji trzeba potwierdzić poza odpowiedzią modelu.

## Co to zmienia w praktyce

Traktuj odpowiedź AI jak szkic, którego wiarygodność zależy od zadania. Przy burzy mózgów błąd w jednym pomyśle kosztuje niewiele. Przy piśmie urzędowym, ofercie handlowej, poradzie zdrowotnej lub informacji dla klienta koszt rośnie. Tam sprawdzaj fakty w źródłach pierwotnych: dokumentach, rejestrach, cennikach, przepisach i oficjalnych stronach.

Pomaga rozdzielenie twierdzeń. Zaznacz w odpowiedzi daty, liczby, nazwiska i cytaty. Sprawdź najpierw te, od których zależy decyzja. Nie musisz weryfikować każdego zdania z równą siłą. Musisz wiedzieć, które zdania niosą ryzyko.

Warto też dostarczać materiał źródłowy. Jeśli wkleisz regulamin i poprosisz o odpowiedź wyłącznie na jego podstawie, model ma mniej miejsca na zgadywanie. Poproś o cytat wspierający każdą ważną tezę. Cytat też sprawdź, bo może być przekształcony.

## Zadanie na dziś

Weź jedną z ostatnich odpowiedzi AI. Wypisz z niej pięć sprawdzalnych twierdzeń: datę, liczbę, nazwę, cytat lub regułę. Sprawdź dwa najważniejsze w niezależnych źródłach i oznacz je jako potwierdzone, błędne albo niesprawdzone. Zajmie to około 15 minut.

Kryterium sprawdzenia: przy każdym z dwóch twierdzeń masz link lub nazwę dokumentu spoza czatu, a nie tylko zapewnienie modelu, że ma rację.

## Typowe błędy

- **„Brzmi pewnie, więc wie”.** Pewność stylu jest cechą tekstu, nie pomiarem prawdy.
- **„Poprosiłem o źródła, więc odpowiedź jest sprawdzona”.** Źródła mogą być zmyślone, nieaktualne albo nie wspierać tezy. Trzeba je otworzyć.
- **„Model przyznał błąd, więc nowa odpowiedź jest prawdziwa”.** Przeprosiny też są generowanym tekstem. Sprawdź poprawkę tak samo jak oryginał.
- **„Halucynacje dotyczą tylko słabych modeli”.** Silniejsze modele mylą się rzadziej w wielu zadaniach, ale mechanizm ryzyka nie znika.

## Podsumowanie

Model brzmi pewnie, bo pewny styl jest prawdopodobną formą odpowiedzi. Gdy brakuje faktów, generowanie może wypełnić luki wiarygodnie wyglądającymi szczegółami. Dlatego oddzielaj płynność od dowodu i sprawdzaj twierdzenia proporcjonalnie do kosztu błędu.

## Pogłębienie

Techniczne pogłębienie tego mechanizmu znajdziesz w codziennej lekcji [Halucynacje: dlaczego model brzmi pewnie, gdy zgaduje]({{ '/halucynacje-dlaczego-model-brzmi-pewnie-gdy-zgaduje/' | relative_url }}). Następny materiał zamienia tę wiedzę w praktyczne zasady bezpiecznej pracy.

## Źródła

- Wei i in., [Measuring short-form factuality in large language models](https://arxiv.org/html/2411.04368) (2024) — badanie SimpleQA nad zgadywaniem i powstrzymywaniem się od odpowiedzi.
- Anthropic, [Reduce hallucinations](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations) — techniki ograniczania halucynacji, dostęp: 2 stycznia 2027 r.
- OpenAI, [Advanced usage](https://developers.openai.com/api/docs/guides/advanced-usage) — generowanie tekstu przez modele językowe, dostęp: 2 stycznia 2027 r.
