---
layout: post
title: "Tool use: jak model „wywołuje funkcje”, choć sam niczego nie wykonuje"
date: 2026-12-24
categories: [Agenci i narzędzia]
lekcja_nr: 7
---

Po co to rozumieć: bo tool use (function calling) to mechanizm, który zamienia model tekstowy w agenta — a jednocześnie miejsce, gdzie kończy się „inteligencja modelu”, a zaczyna odpowiedzialność Twojego kodu za walidację, uprawnienia i skutki uboczne.

## Jak to działa pod spodem

Model językowy nadal robi tylko jedno: generuje tokeny (lekcje z 14.12 i 15.12). Nie ma rąk, nie otwiera plików, nie wysyła zapytań HTTP. Tool use to **protokół** wokół modelu, a nie nowa zdolność w środku sieci:

1. Wraz z promptem wysyłasz do API listę definicji narzędzi. Każde narzędzie to trzy rzeczy: `name`, `description` (opis po ludzku, kiedy go używać) oraz `input_schema` — JSON Schema opisująca argumenty (typy, pola wymagane, enumy).
2. Model, generując odpowiedź, może zamiast tekstu wygenerować ustrukturyzowany blok wywołania: nazwę narzędzia i obiekt JSON z argumentami, np. `{ "name": "pobierz_pogode", "input": { "miasto": "Kraków" } }`. Odpowiedź API kończy się wtedy powodem zatrzymania `tool_use` zamiast `end_turn`.
3. **Twój kod** odczytuje ten blok, waliduje argumenty, wykonuje prawdziwą operację (zapytanie do bazy, HTTP, zapis pliku) i odsyła wynik jako blok `tool_result` powiązany z wywołaniem przez `tool_use_id`.
4. Model dostaje historię rozmowy powiększoną o wywołanie i jego wynik — i generuje dalej: albo kolejną odpowiedź tekstową, albo następne wywołanie narzędzia.

Ta pętla „model prosi → kod wykonuje → model kontynuuje” to właśnie pętla agenta. Agent nie jest osobnym rodzajem modelu; to model + narzędzia + pętla w Twoim programie, która kręci się, aż model przestanie prosić o narzędzia. Dokumentacja Anthropic ujmuje to wprost: model nigdy sam niczego nie uruchamia, emituje tylko ustrukturyzowane żądanie, a operację wykonuje Twoja aplikacja (albo serwery dostawcy, dla narzędzi serwerowych jak wyszukiwanie w sieci): [How tool use works](https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works).

Skąd model „wie”, które narzędzie wybrać i jakie argumenty wpisać? Z tych samych wag, co reszta: definicje narzędzi trafiają do okna kontekstu jako tekst, a model był dostrajany na przykładach, w których poprawną kontynuacją było wygenerowanie bloku wywołania o określonej strukturze. Dlatego **opis narzędzia jest częścią promptu, a nie dokumentacją dla człowieka** — nieprecyzyjny opis („pobiera dane”) daje gorsze wybory niż opis z warunkami użycia („używaj tylko dla miast w Polsce; dla innych zwróć błąd”). Z tego samego powodu argumenty są wyjściem modelu, czyli danymi niezaufanymi: model potrafi wpisać miasto, którego nie ma, datę w złym formacie albo — przy złośliwym tekście w kontekście — argument, o który użytkownik nie prosił. JSON Schema ogranicza kształt, ale nie prawdziwość ani intencję.

Warto też wiedzieć, ile to kosztuje: każde wywołanie narzędzia to kolejna runda zapytania do API z całą historią rozmowy w kontekście. Agent, który wykona 10 kroków, płaci za 10 przetworzeń rosnącego kontekstu — stąd znaczenie KV cache (lekcja z 22.12) i limitów liczby kroków w pętli.

## Przykład: pętla agenta bez prawdziwego modelu

Poniższy TypeScript pokazuje szkielet pętli. „Model” zastępuje funkcja zwracająca gotowe bloki — w prawdziwym systemie jej miejsce zajmuje wywołanie API, ale reszta (walidacja, wykonanie, odesłanie wyniku, limit kroków) wygląda identycznie:

```ts
type ToolCall = { id: string; name: string; input: Record<string, unknown> };
type Block = { type: "text"; text: string } | { type: "tool_use" } & ToolCall;

// Narzędzia: prawdziwy kod, który wykonuje operacje
const tools: Record<string, (input: any) => string> = {
  pobierz_pogode: ({ miasto }) => {
    if (typeof miasto !== "string") throw new Error("miasto musi być stringiem");
    return miasto === "Kraków" ? "2°C, śnieg" : "brak danych";
  },
};

// Udawany model: najpierw prosi o narzędzie, potem odpowiada tekstem
let krok = 0;
function model(historia: string[]): { stop: string; content: Block[] } {
  krok++;
  if (krok === 1)
    return { stop: "tool_use", content: [
      { type: "tool_use", id: "call_1", name: "pobierz_pogode", input: { miasto: "Kraków" } },
    ]};
  return { stop: "end_turn", content: [
    { type: "text", text: `Na podstawie wyniku narzędzia: ${historia.at(-1)}` },
  ]};
}

// Pętla agenta: to jest cały „agent”
const historia: string[] = ["Użytkownik: Jaka pogoda w Krakowie?"];
for (let i = 0; i < 5; i++) {           // twardy limit kroków
  const odpowiedz = model(historia);
  if (odpowiedz.stop !== "tool_use") {
    console.log(odpowiedz.content);
    break;
  }
  for (const blok of odpowiedz.content) {
    if (blok.type !== "tool_use") continue;
    try {
      const wynik = tools[blok.name](blok.input);   // wykonuje TWÓJ kod
      historia.push(`tool_result(${blok.id}): ${wynik}`);
    } catch (e) {
      historia.push(`tool_result(${blok.id}, is_error): ${(e as Error).message}`);
    }
  }
}
```

Zwróć uwagę na trzy rzeczy: błąd narzędzia wraca do modelu jako `tool_result` z flagą błędu (model może wtedy spróbować inaczej, zamiast się wysypać), limit kroków chroni przed nieskończoną pętlą i rachunkiem, a walidacja argumentów dzieje się po Twojej stronie — model jej nie gwarantuje.

## Zadanie praktyczne na dziś (15 minut)

Uruchom powyższy kod (`npx tsx` albo wklej do dowolnego playgroundu TypeScript) i zepsuj go na trzy sposoby, obserwując, co trafia do historii:

1. Zmień argument na `{ miasto: 123 }` — zobacz ścieżkę błędu i to, że model mimo to „odpowiada”.
2. Zmień nazwę narzędzia na nieistniejącą (`pobierz_pogodee`) i dodaj obsługę tego przypadku tak, żeby pętla się nie wysypała.
3. Usuń limit kroków i spraw, by udawany model zawsze prosił o narzędzie — policz, ile rund wykona w 5 sekund, i wyobraź sobie tę liczbę jako rachunek za API.

## Pułapka

„Model wywołał funkcję i pobrał dane” to skrót myślowy, który ukrywa sedno: model wygenerował **tekst w kształcie wywołania**, a funkcję wywołał Twój kod. Z tego wynikają dwie konsekwencje, o których łatwo zapomnieć. Po pierwsze, model może wygenerować wywołanie narzędzia, które nie istnieje, z argumentami, które nie mają sensu — schema to ogranicza, ale nie eliminuje. Po drugie, skoro wynik narzędzia wraca do kontekstu jako tekst, to tekst z zewnątrz (strona WWW, e-mail, plik) może zawierać instrukcje podszywające się pod polecenia użytkownika — to jest prompt injection, i broni przed nią nie model, tylko projekt Twojej pętli: walidacja, uprawnienia narzędzi i zgoda człowieka przed operacjami nieodwracalnymi.
