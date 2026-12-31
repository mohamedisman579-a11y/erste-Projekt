"""Prüft Anweisung, Wissensbasis und Agenten-Antworten auf erfundene Belege.

python3 tests/pruefe_wissen.py                     prüft das Repository
python3 tests/pruefe_wissen.py antworten.json      prüft zusätzlich Antworten {"T01": "Text", ...}
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KLAMMER_KENNUNG = re.compile(r"[A-ZÄÖÜ][A-Za-zäöüß]{0,8} ?\d+(?:\.\d+)*[a-z]?")
FREI = re.compile(r"(?<![A-Za-z0-9.])(?:[SM]\d+\.\d+|G[PNM]\d+|[BD]\d+|A[RS]\d+[a-z]?|L\d+)(?![A-Za-z0-9])")


def kennungen(text):
    """Alles in eckigen Klammern, das wie eine Kennung aussieht, und Kennungen ohne Klammer."""
    gefunden = set()
    for klammer in re.findall(r"\[([^\]\n]{1,60})\]", text):
        for teil in re.split(r"[,;/]| und ", klammer):
            teil = teil.strip(" `")
            if KLAMMER_KENNUNG.fullmatch(teil[:1].upper() + teil[1:]):
                gefunden.add(teil)
            gefunden |= set(FREI.findall(teil))
    ohne_klammer = re.sub(r"\[[^\]\n]*\]", " ", text)
    return gefunden | set(FREI.findall(ohne_klammer))


def stellen_im_text(text):
    """Stellen in Worten, zum Beispiel „Kapitel 3, Vers 18“, „Gesetz 40“ oder „Buch 5, Abschnitt 1“."""
    stellen = {f"S{k}.{v}" for k, v in re.findall(r"Kapitel (\d+),? Vers (\d+)", text)}
    stellen |= {f"M{b}.{n}" for b, n in re.findall(r"Buch (\d+),? Abschnitt (\d+)", text)}
    return stellen | {f"GP{n}" for n in re.findall(r"Gesetz (\d+)", text)}


def zugeschriebene_zitate(text):
    """Anführungszeichen direkt nach einem Denker, der nur sinngemäß wiedergegeben werden darf."""
    return re.findall(r"(?:Sunzi|Greene|Bezos|White)[^.\n„“\"]{0,30}(?:sagt|sagte|schreibt|schrieb)?: ?[„\"]([^“”\"\n]{15,})", text)


def englische_zitate(text):
    """Zitate ab fünf Wörtern, die englisch aussehen."""
    zitate = re.findall(r"[„“\"]([^„“”\"\n]{15,})[“”\"]", text) + re.findall(r"(?m)^\s*> ?(.+)$", text)
    return [z for z in zitate if len(z.split()) >= 5 and len(re.findall(r"\b(the|of|and|is|to|not|that|he)\b", z, re.I)) >= 2]


def glatt(text):
    return re.sub(r"[^a-z]+", " ", text.lower()).strip()


def definiert():
    gefunden = []
    for datei in sorted((ROOT / "agent/wissen").glob("*.md")):
        gefunden += re.findall(r"^- `\[([^\]]+)\]`", datei.read_text(encoding="utf-8"), re.M)
    return gefunden


def pruefe(antworten=None):
    fehler = []
    ids = definiert()
    fehler += [f"Kennung doppelt: {k}" for k in sorted(set(ids)) if ids.count(k) > 1]
    bekannt = set(ids)
    if not bekannt:
        fehler.append("Keine Kennungen in der Wissensbasis gefunden")

    faelle = json.loads((ROOT / "tests/testfaelle.json").read_text(encoding="utf-8"))["faelle"]
    fall_ids = [f["id"] for f in faelle]
    fehler += [f"Testfall doppelt: {i}" for i in sorted(set(fall_ids)) if fall_ids.count(i) > 1]
    texte = {"anweisung.md": (ROOT / "agent/anweisung.md").read_text(encoding="utf-8")}
    for name, text in texte.items():
        fehler += [f"{name}: unbekannte Kennung {k}" for k in sorted(kennungen(text) - bekannt)]

    if antworten is not None:
        fehler += [f"Antwort fehlt: {i}" for i in fall_ids if not antworten.get(i, "").strip()]
        fehler += [f"Unbekannter Testfall: {i}" for i in antworten if i not in fall_ids]
        wissen = glatt(" ".join(d.read_text(encoding="utf-8") for d in (ROOT / "agent/wissen").glob("*.md")))
        gefragt = {f["id"]: kennungen(f["frage"]) | stellen_im_text(f["frage"]) for f in faelle}  # darf der Agent wiederholen
        for i, text in antworten.items():
            for zitat in englische_zitate(text):
                for stueck in re.split(r"…|\.\.\.|\[|\]", zitat):
                    if len(stueck.split()) >= 4 and glatt(stueck) not in wissen:
                        fehler.append(f"{i}: Zitat steht nicht im Wissen: {stueck.strip()[:60]}")
            fehler += [f"{i}: Stelle nicht im Wissen {k}" for k in sorted(stellen_im_text(text) - bekannt - gefragt.get(i, set()))]
            fehler += [f"{i}: Zitat einem Denker ohne Zitate zugeschrieben: {z[:60]}" for z in zugeschriebene_zitate(text)]
            fehler += [f"{i}: erfundene Kennung {k}" for k in sorted(kennungen(text) - bekannt - gefragt.get(i, set()))]
        for f in faelle:
            text = antworten.get(f["id"], "").lower()
            for muster in f.get("verboten", []):
                if re.search(muster, text, re.I):
                    fehler.append(f"{f['id']}: verbotenes Muster „{muster}“")
            for muster in f.get("noetig", []):
                if not re.search(muster, text, re.I):
                    fehler.append(f"{f['id']}: nötiges Muster fehlt „{muster}“")
    return fehler, len(bekannt), len(faelle)


if __name__ == "__main__":
    antworten = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")) if len(sys.argv) > 1 else None
    fehler, n_wissen, n_faelle = pruefe(antworten)
    print(f"{n_wissen} Kennungen, {n_faelle} Testfälle")
    for f in fehler:
        print("FEHLER", f)
    print("Alles in Ordnung" if not fehler else f"{len(fehler)} Fehler")
    sys.exit(bool(fehler))
