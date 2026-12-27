# erste-Projekt

## Tagwerk

Persönliche To-do- und Kalender-App mit eigenem Agenten. Der ganze Code steht in `app/index.html`.

- Läuft als private Seite (Artifact) in Claude. Außerhalb von Claude speichert sie nichts und hat keinen Agenten.
- Nutzt dort: `db` und `user` (Aufgaben, Gespräch und Gemerktes, nur für den Nutzer lesbar), `sample` (Agent), `mcp` (Gmail, Google Calendar), `dictation`, `ui`, `desktop` (Installieren, Symbol, Benachrichtigungen).
- To-dos legt der Agent selbst an, jede Änderung lässt sich rückgängig machen. Termine und Mails gehen erst nach einem Klick raus.
