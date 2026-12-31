# erste-Projekt

Ein ehrlicher Strategie-Agent, der Ziele und Tagebuch liest. Er steckt in der App „Marmor 2027“ mit Zielen und Tagebuch.

## Was hier liegt

| Datei | Inhalt |
|---|---|
| `agent/anweisung.md` | So denkt, spricht und entscheidet der Agent |
| `agent/wissen/` | Was er wissen darf, mit Quelle: je eine Datei für Sunzi, Greene, Augustus, Mark Aurel, Bezos, Dana White und Lebensqualität |
| `agent/profil.vorlage.md` | Leere Vorlage für Ziele und Termine |
| `tests/testfaelle.json` | 44 Testfragen mit erfundenen Daten, viele davon Fangfragen |
| `tests/testfaelle2.json`, `tests/testfaelle3.json` | Je 24 Fragen von zwei weiteren erfundenen Menschen |
| `tests/gespraech.json` | Ein langes Gespräch mit 26 Tagebucheinträgen und bekannten Ergebnissen |
| `tests/langzeit.py` | Erzeugt erfundene Tagebücher über vier Monate (117 Einträge, 6 Fragen) und über ein Jahr (360 Einträge, 7 Fragen, mit AUSWERTUNG), dazu die richtigen Antworten |
| `tests/pruefe_wissen.py` | Findet erfundene Kennungen, viele erfundene Stellenangaben und einen Teil der erfundenen Zitate |

## So benutzt du ihn

1. Gib einem Sprachmodell `agent/anweisung.md` als Anweisung.
2. Häng alle Dateien aus `agent/wissen/` als WISSEN an.
3. Häng JETZT (Datum und Uhrzeit), PROFIL und TAGEBUCH an. Bei einem langen Tagebuch am besten auch eine AUSWERTUNG mit Summen, die ein Programm gerechnet hat. In der App rechnet das `app/quelle/logik.js`.
4. Stell deine Frage.

Profil und Tagebuch gehen dabei an den Anbieter des Sprachmodells.

## Testen

```
python3 tests/pruefe_wissen.py
python3 tests/pruefe_wissen.py /pfad/ausserhalb/antworten.json
```

Das Skript prüft, ob jede Kennung existiert und ob nötige Wörter vorkommen. Speichere Antworten außerhalb dieses Ordners. Ob eine Antwort inhaltlich stimmt, muss jemand mit dem Feld `erwartet` vergleichen. Das Skript kennt nur T01 bis T44. V01 bis V24 und W01 bis W24 vergleichst du von Hand mit `erwartet`. G1 bis G6 aus `tests/gespraech.json` vergleichst du von Hand, J1 bis J6 aus `tests/langzeit.py` mit `python3 tests/langzeit.py loesung` und K1 bis K7 mit `python3 tests/langzeit.py jahr loesung`.

## Grenzen

- Kein Sprachmodell ist völlig frei von Fehlern. Die Regeln, Kennungen und Tests senken das Risiko, sie beseitigen es nicht.
- „Trainiert“ heißt hier: mit Regeln, Quellen und Testrunden verbessert. Es wurde kein eigenes Modell trainiert.
- Zu Robert Greene liegen nur 11 von 48 Gesetzen, 5 Kapitel der „Laws of Human Nature“ und ein Punkt aus „Mastery“ vor, in eigenen Worten. Titel und Nummern stammen aus Buchlisten, nicht aus den Büchern.
- Zu Bezos und Dana White liegen kurze Punkte in eigenen Worten vor, geprüft über Suchauszüge.
- Zu Ernährung, Stil, Gehirntraining und Religion gibt es noch keine Quellen.
- Getestet wurde mit einem Claude-Modell und drei erfundenen Menschen. Im letzten vollen Durchlauf am 30.12.2026 hielt ein separater Prüfer 98 von 105 Antworten für richtig: 43 von 44 (T), 22 von 24 (V), 20 von 24 (W), 6 von 6 (G) und 7 von 7 (K, ein ganzes Jahr mit fertiger AUSWERTUNG). Danach wurden Regeln nachgebessert und alle sieben Fehler einzeln neu getestet, bis jeder einmal bestand. Ein voller Durchlauf mit dem letzten Stand fehlt.
- Die Fragen eines Durchlaufs wurden meist auf einmal gestellt. Jede Antwort ist nur eine Stichprobe, eine Wiederholung kann anders ausfallen.
- Summen ohne AUSWERTUNG prüfst du bitte nach. Über vier Monate stimmten sie in den Tests, über ein Jahr wurde das nicht getestet.
- Echte Nutzung über Wochen ist nicht getestet. Ein anderes Modell kann sich anders verhalten, dann bitte neu testen.

## Privat bleibt privat

Dieses Repository ist öffentlich. Profil und Tagebuch gehören nicht hinein. `.gitignore` überspringt Dateien mit „privat“, „profil“, „ziele“, „tagebuch“ oder „antworten“ im Namen, außer der Vorlage. Prüf vor jedem Hochladen trotzdem selbst.

## App

`app/quelle/` ist die App, `app/bauen.py` packt den Agenten dazu und legt alles in `app/fertig/` ab (nicht im Repo).

```
python3 app/bauen.py
node --test tests/app_logik.test.mjs
node tests/app_browser.cjs
```

Nach jeder Änderung an `agent/` neu bauen und hochladen, sonst denkt die App noch mit dem alten Agenten. Ziele, Tagebuch und Profil liegen nur in der privaten Datenbank der App, nie hier.
