"""Baut die App nach app/fertig/ und packt den aktuellen Agenten hinein.

python3 app/bauen.py

Wird agent/ verbessert, reicht dieser Befehl und ein neues Hochladen.
"""
import json
import pathlib
import re
import shutil
import subprocess

WURZEL = pathlib.Path(__file__).resolve().parent.parent
ZIEL = WURZEL / "app" / "fertig"


def main():
    shutil.rmtree(ZIEL, ignore_errors=True)
    shutil.copytree(WURZEL / "app" / "quelle", ZIEL)
    dateien = sorted((WURZEL / "agent" / "wissen").glob("*.md"))
    stand = subprocess.run(["git", "log", "-1", "--format=%cd", "--date=format:%d.%m.%Y %H:%M", "--", "agent"],
                           cwd=WURZEL, capture_output=True, text=True).stdout.strip() or "unbekannt"
    agent = {
        "stand": stand,
        "anweisung": (WURZEL / "agent" / "anweisung.md").read_text(encoding="utf-8"),
        "wissen": {d.name: d.read_text(encoding="utf-8") for d in dateien},
    }
    if not dateien or not re.search(r"\[[A-Z]+\d", "".join(agent["wissen"].values())):
        raise SystemExit("Kein Wissen gefunden, Bau abgebrochen.")
    (ZIEL / "agent.json").write_text(json.dumps(agent, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Fertig: {ZIEL} (Agent vom {stand}, {len(dateien)} Wissensdateien)")


if __name__ == "__main__":
    main()
