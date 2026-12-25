---
layout: post
title: "Pretraining, SFT i RLHF/DPO: jak z modelu bazowego powstaje asystent"
date: 2026-12-25
categories: [Trening i dostrajanie]
lekcja_nr: 8
---

Po co to rozumieć: bo „model" z którym rozmawiasz, to nie jedna rzecz wytrenowana raz, tylko efekt trzech etapów o zupełnie różnych celach — i większość zachowań asystenta (posłuszeństwo, ton, odmowy, formatowanie) pochodzi z dwóch ostatnich, zaskakująco małych etapów, a nie z wielkiego pretrainingu.

## Jak to działa pod spodem

**Etap 1: pretraining (model bazowy).** Model uczy się jednego zadania: przewidywać następny token w ogromnym korpusie tekstu (lekcja z 14.12). Funkcja straty to entropia krzyżowa: kara za przypisanie niskiego prawdopodobieństwa tokenowi, który faktycznie wystąpił. Nikt nie mówi modelowi, co jest „dobrą odpowiedzią" — cel to wierne modelowanie rozkładu tekstu z internetu, książek i kodu. Efekt: model bazowy (base) umie kontynuować tekst w dowolnym stylu, ale zapytany „Jaka jest stolica Francji?" może równie dobrze wygenerować listę kolejnych pytań quizowych, bo tak wyglądałby dalszy ciąg dokumentu. Wiedza i zdolności językowe biorą się głównie stąd; zachowanie „asystenta" — nie.

**Etap 2: SFT (supervised fine-tuning).** Ten sam model, ta sama funkcja straty, ale dane to już nie surowy tekst, tylko pary „instrukcja → wzorcowa odpowiedź" napisane lub zatwierdzone przez ludzi, zwykle w formacie czatu ze specjalnymi tokenami ról (system/user/assistant). Strata liczona jest zwykle tylko na tokenach odpowiedzi, nie na instrukcji — model nie ma się uczyć zgadywania pytań, tylko odpowiadania. Skala jest nieporównanie mniejsza niż pretraining: w pracy InstructGPT (OpenAI, 2022) SFT używał ok. 13 tys. promptów z demonstracjami, wobec bilionów tokenów pretrainingu GPT-3. Mimo to to ten etap zamienia „kontynuator tekstu" w „kogoś, kto odpowiada na polecenia".

**Etap 3: uczenie z preferencji (RLHF albo DPO).** SFT uczy naśladowania przykładów, ale nie mówi modelowi, która z dwóch poprawnych odpowiedzi jest lepsza: krótsza czy dokładniejsza, ostrożna czy pewna. Dlatego zbiera się porównania: człowiek dostaje kilka odpowiedzi modelu na ten sam prompt i układa je w ranking. Klasyczny RLHF (jak w InstructGPT: ok. 33 tys. promptów z rankingami) robi z tego dwa kroki:

1. **Model nagrody (reward model)** — osobna sieć, która dostaje prompt i odpowiedź i zwraca jedną liczbę. Trenuje się go tak, by odpowiedzi wyżej w rankingu dostawały wyższą nagrodę (model Bradleya–Terry'ego, przykład niżej).
2. **Optymalizacja polityki** — model językowy generuje odpowiedzi, model nagrody je ocenia, a algorytm RL (w InstructGPT: PPO) przesuwa wagi tak, by nagroda rosła. Kluczowy jest hamulec: kara KL za oddalanie się od modelu po SFT. Bez niej model znalazłby teksty, które model nagrody ocenia absurdalnie wysoko, a które dla człowieka są bełkotem (reward hacking) — bo model nagrody to tylko przybliżenie ludzkich preferencji, a optymalizacja bez ograniczeń zawsze znajduje luki w przybliżeniu.

Nowsza alternatywa to **DPO (Direct Preference Optimization, 2023)**: autorzy pokazali, że ten sam cel (maksymalizacja nagrody z ograniczeniem KL) da się przekształcić tak, by nagroda zniknęła z równań, a została prosta strata klasyfikacyjna liczona wprost na parach „odpowiedź wybrana / odrzucona" i prawdopodobieństwach samego modelu. Nie trzeba osobnego modelu nagrody ani pętli RL z generowaniem w trakcie treningu — stąd DPO jest prostsze i stabilniejsze, choć to wciąż optymalizacja tego samego rodzaju preferencji.

Efekt skali z InstructGPT warto zapamiętać: model 1,3 mld parametrów po SFT+RLHF był w ocenach ludzi preferowany nad bazowy GPT-3 175 mld parametrów — ponad 100× większy. Post-training nie dokłada wiedzy, ale decyduje, czy wiedza z pretrainingu w ogóle wyjdzie w użytecznej formie. Źródła: [Training language models to follow instructions with human feedback](https://cdn.openai.com/papers/Training_language_models_to_follow_instructions_with_human_feedback.pdf) oraz [Direct Preference Optimization: Your Language Model is Secretly a Reward Model](https://arxiv.org/abs/2305.18290v1).

## Przykład: strata modelu nagrody w 10 linijkach

Model Bradleya–Terry'ego mówi: prawdopodobieństwo, że człowiek wybierze odpowiedź A zamiast B, to sigmoid różnicy nagród. Strata to ujemny logarytm tego prawdopodobieństwa dla pary, którą człowiek faktycznie wybrał:

```ts
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

// nagroda za odpowiedź wybraną i odrzuconą (wyjścia reward modelu)
function strataPary(nagrodaWybrana: number, nagrodaOdrzucona: number) {
  const p = sigmoid(nagrodaWybrana - nagrodaOdrzucona);
  return { pWyboru: p, strata: -Math.log(p) };
}

console.log(strataPary(2.0, 0.0));  // p ≈ 0.881, strata ≈ 0.127 — model trafia
console.log(strataPary(0.5, 0.5));  // p = 0.5,   strata ≈ 0.693 — model nie rozróżnia
console.log(strataPary(0.0, 1.0));  // p ≈ 0.269, strata ≈ 1.313 — model woli gorszą
```

Zauważ: liczy się tylko **różnica** nagród, nie ich bezwzględna wartość. Dodanie 100 do obu nagród nic nie zmienia — model nagrody nie ma „skali jakości od 0 do 10", ma tylko porządek. Dlatego nagród z różnych modeli ani różnych treningów nie da się porównywać wprost.

## Zadanie praktyczne na dziś (15 minut)

1. Uruchom kod powyżej (`npx tsx` albo playground TypeScript) i znajdź różnicę nagród, przy której strata spada poniżej 0,01. Ile to jest w porównaniu z różnicą 2,0 z przykładu? (Podpowiedź: zależność jest logarytmiczna, więc „prawie pewność" kosztuje zaskakująco dużo.)
2. Wymyśl jeden prompt i dwie odpowiedzi: jedną krótką i konkretną, drugą długą, uprzejmą i rozmytą. Zapisz, którą wybrałbyś jako oceniający i dlaczego. Potem odpowiedz sobie: gdyby tysiące oceniających systematycznie wybierały dłuższe odpowiedzi, co zrobiłby model po RLHF — i czy to byłaby „lepsza jakość", czy artefakt danych preferencji?

## Pułapka

„RLHF nauczył model faktów i prawdy" — nie. Fakty pochodzą z pretrainingu (i z kontekstu, lekcja z 14.12); SFT i RLHF/DPO kształtują **zachowanie**: format, ton, posłuszeństwo, skłonność do odmawiania albo do zgadywania. Z tego wynikają dwie rzeczy. Po pierwsze, ten sam model bazowy po różnym post-trainingu może zachowywać się jak zupełnie inny produkt — różnice między „modelami" dostawców to często różnice w danych SFT i preferencji, nie w architekturze. Po drugie, preferencje ludzi to nie prawda: oceniający nagradzają odpowiedzi pewne siebie i dobrze napisane, więc model po RLHF może brzmieć przekonująco także wtedy, gdy się myli. Pewność tonu jest wytrenowana; poprawność — niekoniecznie.
