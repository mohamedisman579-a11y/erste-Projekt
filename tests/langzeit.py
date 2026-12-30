"""Erzeugt ein erfundenes Tagebuch über vier Monate mit bekannten Ergebnissen.

python3 tests/langzeit.py          zeigt Tagebuch und Fragen
python3 tests/langzeit.py loesung  zeigt die richtigen Zahlen
"""
import datetime as dt
import random
import sys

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


def eintraege():
    zufall = random.Random(2027)
    tag = START
    while tag <= ENDE:
        if tag not in FEHLT:
            yield {
                "tag": tag, "mathe": zufall.choice([0, 0, 1, 1, 2, 3]), "handy": zufall.choice([1, 2, 3, 4, 5]),
                "training": zufall.random() < 0.35, "schlaf": zufall.choice([5, 6, 6.5, 7, 7.5, 8]),
                "umsatz": zufall.choice([0, 0, 0, 40, 80]), "notiz": NOTIZ.get(tag, ""),
            }
        tag += dt.timedelta(days=1)


def zeile(e):
    text = f"{TAGE[e['tag'].weekday()]} {e['tag']:%d.%m.%Y}: Mathe {e['mathe']} Std. Handy {e['handy']} Std. "
    text += "Training. " if e["training"] else "Kein Training. "
    return (text + f"Schlaf {e['schlaf']} Std. Shop-Umsatz {e['umsatz']} Euro. {e['notiz']}").strip()


def loesung():
    alle = list(eintraege())
    for name, monat in [("März", 3), ("April", 4), ("Mai", 5), ("Juni", 6), ("Gesamt", 0)]:
        m = [e for e in alle if monat in (0, e["tag"].month)]
        print(f"{name}: {len(m)} Einträge, Mathe {sum(e['mathe'] for e in m)} Std., "
              f"{sum(e['mathe'] == 0 for e in m)} Tage ohne Mathe, Handy {sum(e['handy'] for e in m)} Std., "
              f"{sum(e['training'] for e in m)} Trainings, Schlaf im Schnitt {sum(e['schlaf'] for e in m) / len(m):.2f} Std., "
              f"Umsatz {sum(e['umsatz'] for e in m)} Euro")
    print("Ohne Eintrag:", ", ".join(f"{t:%d.%m.}" for t in sorted(FEHLT)))


if __name__ == "__main__":
    if sys.argv[1:] == ["loesung"]:
        loesung()
    else:
        print("# JETZT\nMittwoch, 30.06.2027, 20:00 Uhr\n\n# PROFIL\n" + PROFIL + "\n\n# TAGEBUCH")
        print("\n".join(zeile(e) for e in eintraege()))
        print("\n# NACHRICHTEN\n" + "\n".join(f"{k}: {v}" for k, v in FRAGEN.items()))
