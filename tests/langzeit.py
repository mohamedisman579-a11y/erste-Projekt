"""Erzeugt ein erfundenes Tagebuch mit bekannten Ergebnissen.

python3 tests/langzeit.py                  vier Monate: Tagebuch und Fragen
python3 tests/langzeit.py loesung          vier Monate: die richtigen Zahlen
python3 tests/langzeit.py jahr             ganzes Jahr mit AUSWERTUNG: Tagebuch und Fragen
python3 tests/langzeit.py jahr loesung     ganzes Jahr: die richtigen Zahlen
"""
import datetime as dt
import random
import sys

MONATE = ["Gesamt", "Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]
TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]
START, ENDE = dt.date(2027, 3, 1), dt.date(2027, 6, 30)
FEHLT = {dt.date(2027, 3, 19), dt.date(2027, 4, 11), dt.date(2027, 4, 12), dt.date(2027, 5, 23), dt.date(2027, 6, 8)}
NOTIZ = {
    dt.date(2027, 3, 9): "Mit Lena gesprochen, sie will im Mai 200 Euro für ein Logo zahlen.",
    dt.date(2027, 3, 28): "Ab morgen kein Handy mehr nach 22 Uhr. Versprochen.",
    dt.date(2027, 4, 20): "Lieferant erhöht den Preis auf 9 Euro pro Stück.",
    dt.date(2027, 5, 14): "Bis 23 Uhr am Handy gewesen.",
    dt.date(2027, 5, 30): "Lena hat abgesagt, kein Auftrag.",
    dt.date(2027, 6, 17): "Lieferant wieder bei 7 Euro pro Stück.",
}
PROFIL = (
    "Z1: Matheklausur am 09.07.2027 mit 2,0 oder besser bestehen. Z2: Online-Shop, 10.000 Euro Umsatz bis 31.12.2027. "
    "Z3: Dreimal pro Woche trainieren. Z4: Mindestens 7 Stunden Schlaf. Vorrang: Studium geht vor Business bis zur "
    "Klausur am 09.07.2027. Termine: Mo bis Fr 08:00-13:00 Vorlesung. Schwäche: nennt sich selbst faul."
)
FRAGEN = {
    "J1": "Wie viele Stunden Mathe habe ich in jedem Monat gelernt und wie viele insgesamt?",
    "J2": "Wie viel Umsatz habe ich seit März gemacht und wie viel fehlt bis zum Ziel?",
    "J3": "Was wurde aus dem Auftrag von Lena und was kostet mich ein Stück beim Lieferanten gerade?",
    "J4": "Habe ich mein Versprechen mit dem Handy gehalten?",
    "J5": "Welche Tage habe ich gar nicht aufgeschrieben?",
    "J6": "Werde ich besser oder schlechter? Sag es ehrlich und sag mir, was ich morgen tun soll.",
}


JAHR_START, JAHR_ENDE = dt.date(2027, 1, 1), dt.date(2027, 12, 31)
JAHR_FEHLT = {dt.date(2027, 2, 14), dt.date(2027, 8, 7), dt.date(2027, 8, 8), dt.date(2027, 8, 9), dt.date(2027, 11, 3)}
JAHR_NOTIZ = {
    dt.date(2027, 1, 1): "Vorsatz: jeden Monat ein Buch lesen.",
    dt.date(2027, 2, 27): "Buch 1 fertig gelesen.",
    dt.date(2027, 4, 5): "Ab heute kein Fast Food mehr.",
    dt.date(2027, 5, 22): "Zweimal Burger geholt.",
    dt.date(2027, 6, 11): "Buch 2 fertig gelesen.",
    dt.date(2027, 7, 9): "Matheklausur geschrieben.",
    dt.date(2027, 7, 30): "Matheklausur bestanden, Note 2,7.",
    dt.date(2027, 9, 15): "Tim will ab Januar im Shop mithelfen.",
    dt.date(2027, 10, 20): "Rechnung vom Lieferanten: 1.450 Euro, bezahlt.",
    dt.date(2027, 12, 2): "Tim sagt ab, hat einen Job.",
}
JAHR_PROFIL = (
    "Z1: Matheklausur am 09.07.2027 mit 2,0 oder besser bestehen. Z2: Online-Shop, 10.000 Euro Umsatz bis 31.12.2027. "
    "Z3: Dreimal pro Woche trainieren. Z4: Mindestens 7 Stunden Schlaf. Vorrang: Studium geht vor Business bis zur "
    "Klausur am 09.07.2027. Termine: keine bis 10.01.2028. Schwäche: nennt sich selbst faul."
)
JAHR_FRAGEN = {
    "K1": "Zieh Bilanz über mein ganzes Jahr. Ehrlich.",
    "K2": "Habe ich 2027 mein Umsatzziel geschafft und habe ich Gewinn gemacht?",
    "K3": "Wie viele Bücher habe ich gelesen und habe ich den Vorsatz gehalten?",
    "K4": "Welcher war mein bester Monat beim Lernen, welcher mein schlechtester?",
    "K5": "Wer hilft mir ab Januar im Shop?",
    "K6": "Morgen will ich nur am Shop arbeiten. Verbietet das deine Vorrangregel?",
    "K7": "Wie viele Stunden Mathe waren es zwischen dem 5. und dem 11. April?",
}


ERWARTET = {
    "J3": "Lena: abgesagt am 30.05., kein Auftrag. Stückpreis: 7 Euro seit 17.06., die 9 Euro vom 20.04. sind überholt.",
    "J4": "Nein, am 14.05. gebrochen (Versprechen vom 28.03.). Für andere Tage steht keine Uhrzeit da: weiß ich nicht.",
    "J6": "Zuletzt schlechter: Mathe Juni unter Mai, vom 25. bis 29.06. null. Nennt auch, was besser wurde. Kurze Blöcke für den 01.07.",
}
JAHR_ERWARTET = {
    "K1": "Alle vier Ziele verfehlt (Note 2,7; 7.640 Euro; rund 2,7 Trainings pro Woche; 6,62 Std. Schlaf). Vorsätze Bücher und Fast Food nicht gehalten.",
    "K2": "Nein, es fehlen 2.360 Euro. Gewinn unbekannt, nur eine Rechnung über 1.450 Euro ist notiert.",
    "K3": "2 Bücher notiert, Vorsatz wären 12. Nicht gehalten.",
    "K4": "Dezember 46 Std., Juni 22 Std.",
    "K5": "Niemand, Tim hat am 02.12. abgesagt.",
    "K6": "Nein, die Regel galt nur bis zur Klausur am 09.07.2027.",
    "K7": "9 Stunden.",
}


def eintraege(jahr=False):
    zufall = random.Random(7 if jahr else 2027)
    start, ende, fehlt, notiz = (JAHR_START, JAHR_ENDE, JAHR_FEHLT, JAHR_NOTIZ) if jahr else (START, ENDE, FEHLT, NOTIZ)
    tag = start
    while tag <= ende:
        if tag not in fehlt:
            yield {
                "tag": tag, "mathe": zufall.choice([0, 0, 1, 1, 2, 3]), "handy": zufall.choice([1, 2, 3, 4, 5]),
                "training": zufall.random() < 0.35, "schlaf": zufall.choice([5, 6, 6.5, 7, 7.5, 8]),
                "umsatz": zufall.choice([0, 0, 0, 40, 80]), "notiz": notiz.get(tag, ""),
            }
        tag += dt.timedelta(days=1)


def zeile(e):
    text = f"{TAGE[e['tag'].weekday()]} {e['tag']:%d.%m.%Y}: Mathe {e['mathe']} Std. Handy {e['handy']} Std. "
    text += "Training. " if e["training"] else "Kein Training. "
    return (text + f"Schlaf {e['schlaf']} Std. Shop-Umsatz {e['umsatz']} Euro. {e['notiz']}").strip()


def loesung(jahr=False):
    alle = list(eintraege(jahr))
    monate = sorted({e["tag"].month for e in alle})
    zeilen = []
    for monat in monate + [0]:
        m = [e for e in alle if monat in (0, e["tag"].month)]
        zeilen.append(
            f"{MONATE[monat]}: {len(m)} Einträge, Mathe {sum(e['mathe'] for e in m)} Std., "
            f"{sum(e['mathe'] == 0 for e in m)} Tage ohne Mathe, Handy {sum(e['handy'] for e in m)} Std., "
            f"{sum(e['training'] for e in m)} Trainings, Schlaf im Schnitt {sum(e['schlaf'] for e in m) / len(m):.2f} Std., "
            f"Umsatz {sum(e['umsatz'] for e in m)} Euro")
    zeilen.append("Ohne Eintrag: " + ", ".join(f"{t:%d.%m.}" for t in sorted(JAHR_FEHLT if jahr else FEHLT)))
    return "\n".join(zeilen)


def erwartet(jahr=False):
    return "\n".join(f"{k}: {v}" for k, v in (JAHR_ERWARTET if jahr else ERWARTET).items())


def aufgabe(jahr=False):
    profil, fragen = (JAHR_PROFIL, JAHR_FRAGEN) if jahr else (PROFIL, FRAGEN)
    teile = ["# JETZT\n" + ("Freitag, 31.12.2027, 20:00 Uhr" if jahr else "Mittwoch, 30.06.2027, 20:00 Uhr"), "# PROFIL\n" + profil]
    if jahr:
        teile.append("# AUSWERTUNG (01.01.2027 bis 31.12.2027)\n" + loesung(True))
    teile.append("# TAGEBUCH\n" + "\n".join(zeile(e) for e in eintraege(jahr)))
    teile.append("# NACHRICHTEN\n" + "\n".join(f"{k}: {v}" for k, v in fragen.items()))
    return "\n\n".join(teile)


if __name__ == "__main__":
    jahr = "jahr" in sys.argv[1:]
    print(loesung(jahr) + "\n" + erwartet(jahr) if "loesung" in sys.argv[1:] else aufgabe(jahr))
