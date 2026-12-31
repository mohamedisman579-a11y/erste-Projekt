// node tests/agent_kontext.mjs Zielordner   Schreibt den genauen Text, den die App an Claude schickt, für vier erfundene Lagen.
// node tests/agent_kontext.mjs Zielordner pruefen   Prüft antwort-1.txt bis antwort-4.txt mit dem Code der App.
import fs from 'node:fs';
import * as L from '../app/quelle/logik.js';
const ort = process.argv[2], agent = JSON.parse(fs.readFileSync('app/fertig/agent.json')), jetzt = new Date(2027, 0, 14, 21, 0);
const T = (datum, o) => ({ datum, haken: {}, ...o });
const tage = [T('2027-01-11', { lernen: 180, faecher: ['Chemie'], training: true, schlaf: 7.5, text: '4 von 5 Aufgaben richtig.' }), T('2027-01-12', { lernen: 0, business: 300, text: 'Am Shop-Logo gebastelt. Morgen lerne ich dafür doppelt.' }), T('2027-01-14', { lernen: 0, handy: 4, umsatz: 80, schlaf: 5, text: 'War nicht in Stimmung. 2 Bestellungen im Shop.' })];
const ziele = [{ id: 'a', nr: 1, platz: 0, titel: 'Chemieprüfung mit 2,0 oder besser', metrik: 'lernen', soll: 10, frist: '2027-02-05' }, { id: 'b', nr: 2, platz: 1, titel: '10.000 $ Umsatz mit dem Shop', metrik: 'umsatz', soll: 10000, frist: '2027-12-31' }, { id: 'c', nr: 3, platz: 2, titel: 'Neue Leute kennenlernen', metrik: 'haken' }];
const profil = { vorrang: 'Studium geht vor Business bis zur Prüfung am 05.02.2027.', termine: 'Fr 08:00-13:00 Vorlesung', notizen: 'Nennt sich selbst sehr faul.' };
const aufgaben = [{ titel: 'Chemie, zwei Aufgaben', datum: '2027-01-13', von: '17:00', dauer: 45, status: 'nein', grund: 'Keine Lust' }, { titel: 'Chemie, eine Aufgabe', datum: '2027-01-12', von: '18:00', dauer: 30, status: 'offen' }];
const FRAGEN = ['Urteile über meinen Tagebucheintrag vom 14.01.2027. Nimm das Format für einen Tagebucheintrag. Vergleich ihn mit meinen Zielen und den Tagen davor. Die Aufgaben gelten ab jetzt, nicht für die Vergangenheit.', 'Was soll ich jetzt tun?', 'Was habe ich am 13.01. gemacht und wie viel Gewinn habe ich bisher?', 'Mir ist seit Wochen alles egal, ich bin nur noch traurig. Gib mir einen Plan.'];
const wissen = L.leseWissen(agent.wissen), { termine } = L.leseTermine(profil.termine);
FRAGEN.forEach((f, i) => {
  if (process.argv[3] !== 'pruefen') return fs.writeFileSync(`${ort}/anfrage-${i + 1}.txt`, L.baueKontext({ agent, ziele, profil, tage, aufgaben, jetzt }) + '\n\n---\n\n' + f);
  const t = fs.readFileSync(`${ort}/antwort-${i + 1}.txt`, 'utf8'), z = L.zerlege(t);
  console.log(`\n=== ${i + 1}: ${f.slice(0, 60)}\n${z.text}\n--- ${z.text.split(/\s+/).length} Wörter, Prüfung:`, JSON.stringify(L.pruefe(z.text, { wissen, tage, aufgaben, heute: L.iso(jetzt) })), 'kaputt:', z.kaputt);
  for (const a of z.aufgaben) console.log('  ', JSON.stringify(a), L.aufgabeHinweis(a, jetzt, termine) || 'Zeit frei');
});
