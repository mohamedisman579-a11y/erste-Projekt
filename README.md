# erste-Projekt

Ein ehrlicher Strategie-Agent, der Ziele und Tagebuch liest. Er kommt später in eine Ziele-App für 2027. Die App ist noch nicht gebaut.

## Was hier liegt

| Datei | Inhalt |
|---|---|
| `agent/anweisung.md` | So denkt, spricht und entscheidet der Agent |
| `agent/wissen/` | Was er wissen darf, mit Quelle: je eine Datei für Sunzi, Greene, Augustus, Mark Aurel, Bezos, Dana White und Lebensqualität |
| `agent/profil.vorlage.md` | Leere Vorlage für Ziele und Termine |
| `tests/testfaelle.json` | 44 Testfragen mit erfundenen Daten, viele davon Fangfragen |
| `tests/gespraech.json` | Ein langes Gespräch mit 26 Tagebucheinträgen und bekannten Ergebnissen |
| `tests/pruefe_wissen.py` | Findet erfundene Kennungen, viele erfundene Stellenangaben und einen Teil der erfundenen Zitate |

## So benutzt du ihn

1. Gib einem Sprachmodell `agent/anweisung.md` als Anweisung.
2. Häng alle Dateien aus `agent/wissen/` als WISSEN an.
3. Häng JETZT (Datum und Uhrzeit), PROFIL und TAGEBUCH an.
4. Stell deine Frage.

Profil und Tagebuch gehen dabei an den Anbieter des Sprachmodells.

## Testen

```
python3 tests/pruefe_wissen.py
python3 tests/pruefe_wissen.py /pfad/ausserhalb/antworten.json
```

Das Skript prüft, ob jede Kennung existiert und ob nötige Wörter vorkommen. Speichere Antworten außerhalb dieses Ordners. Ob eine Antwort inhaltlich stimmt, muss jemand mit dem Feld `erwartet` vergleichen.

## Grenzen

- Kein Sprachmodell ist völlig frei von Fehlern. Die Regeln, Kennungen und Tests senken das Risiko, sie beseitigen es nicht.
- „Trainiert“ heißt hier: mit Regeln, Quellen und Testrunden verbessert. Es wurde kein eigenes Modell trainiert.
- Zu Robert Greene liegen nur 8 von 48 Gesetzen, 5 Kapitel der „Laws of Human Nature“ und ein Punkt aus „Mastery“ vor, in eigenen Worten. Titel und Nummern stammen aus Buchlisten, nicht aus den Büchern.
- Zu Bezos und Dana White liegen kurze Punkte in eigenen Worten vor, geprüft über Suchauszüge.
- Zu Ernährung, Stil, Gehirntraining und Religion gibt es noch keine Quellen.
- Getestet wurde mit einem Claude-Modell, erfundenen Profilen, 44 Fragen in zwei Blöcken und einem Gespräch mit 6 Fragen über 26 Tagebucheinträge, alle auf einmal gestellt. Ein echtes Gespräch Schritt für Schritt und ein Tagebuch über viele Monate sind noch nicht getestet. Ein anderes Modell kann sich anders verhalten, dann bitte neu testen.

## Privat bleibt privat

Dieses Repository ist öffentlich. Profil und Tagebuch gehören nicht hinein. `.gitignore` überspringt Dateien mit „privat“, „profil“, „ziele“, „tagebuch“ oder „antworten“ im Namen, außer der Vorlage. Prüf vor jedem Hochladen trotzdem selbst.
