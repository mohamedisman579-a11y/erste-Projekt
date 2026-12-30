// node --test tests/app_logik.test.mjs   (alle Daten erfunden)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as L from '../app/quelle/logik.js';

const wissenRoh = Object.fromEntries(fs.readdirSync('agent/wissen').map(f => [f, fs.readFileSync('agent/wissen/' + f, 'utf8')]));
const agent = { anweisung: fs.readFileSync('agent/anweisung.md', 'utf8'), wissen: wissenRoh };
const wissen = L.leseWissen(wissenRoh);
const T = (datum, o = {}) => ({ datum, text: '', lernen: null, business: null, umsatz: null, kosten: null, training: null, schlaf: null, handy: null, haken: {}, ...o });
const Z = [{ id: 'a', nr: 1, platz: 0, titel: 'Chemie', metrik: 'lernen', soll: 10, frist: '2027-02-05' }, { id: 'b', nr: 2, platz: 1, titel: 'Shop', metrik: 'umsatz', soll: 10000 }, { id: 'c', nr: 3, platz: 2, titel: 'Lesen', metrik: 'haken', soll: 3 }];

test('Zahlen lesen', () => {
  assert.equal(L.leseZahl('16.500'), 16500); assert.equal(L.leseZahl('1.250,50 $'), 1250.5); assert.equal(L.leseZahl('7,5'), 7.5);
  assert.equal(L.leseZahl('1250.5'), 1250.5); assert.equal(L.leseZahl('abc'), null); assert.equal(L.leseZahl(''), null); assert.equal(L.leseZahl('-5'), null); assert.equal(L.leseZahl('0.500'), .5);
});
test('Nach Mitternacht zählt der Vortag', () => {
  assert.equal(L.tagebuchTag(new Date(2027, 0, 1, 1, 30)), '2026-12-31'); assert.equal(L.tagebuchTag(new Date(2027, 0, 1, 4, 0)), '2027-01-01');
});
test('Tage rechnen über Sommerzeit und Schaltjahr', () => {
  assert.equal(L.plus('2027-03-27', 2), '2027-03-29'); assert.equal(L.tageZwischen('2027-01-01', '2028-01-01'), 365); assert.equal(L.tageZwischen('2027-03-27', '2027-03-29'), 2); assert.equal(L.plus('2028-02-28', 1), '2028-02-29');
});
test('Termine lesen', () => {
  const r = L.leseTermine('Mo 09:45-13:00 Mathe\n- Dienstag 8:00 bis 11:15 Uhr: Übung\n05.02.2027 09:00-11:00 Klausur\n30.01.2027 Beginn\nquatsch\nMi irgendwann\n31.02.2027 X\nDo 13:00-12:00 falsch');
  assert.equal(r.termine.length, 4); assert.deepEqual(r.termine[1], { was: 'Übung', wt: 2, von: '08:00', bis: '11:15' }); assert.equal(r.termine[3].von, undefined); assert.equal(r.fehler.length, 4);
});
test('Konflikte finden', () => {
  const t = L.leseTermine('Mo 09:45-13:00 Mathe\n05.02.2027 09:00-11:00 Klausur').termine;
  assert.match(L.konflikt({ datum: '2027-01-11', von: '12:30', dauer: 45 }, t), /Mathe/); assert.equal(L.konflikt({ datum: '2027-01-11', von: '13:00', dauer: 45 }, t), null);
  assert.match(L.konflikt({ datum: '2027-02-05', von: '08:30', dauer: 45 }, t), /Klausur/);
  assert.match(L.konflikt({ datum: '2027-01-12', von: '18:00', dauer: 30 }, t, [{ titel: 'Arzt', von: '2027-01-12', bis: '2027-01-12', start: '17:45', ende: '18:15' }]), /Arzt/);
});
test('Auswertung zählt fehlende Werte nicht als null', () => {
  const tage = [T('2027-01-11', { lernen: 180, faecher: ['Chemie'], training: true, schlaf: 7.5 }), T('2027-01-12', { lernen: 0, business: 300 }), T('2027-01-14', { handy: 4, umsatz: 80, kosten: 30, schlaf: 5 })];
  const a = L.auswertung(tage, [{ status: 'nein', datum: '2027-01-12' }], Z, '2027-01-14');
  assert.match(a, /Gelernt 3 Std \(2-mal eingetragen, davon 1-mal 0\)/); assert.match(a, /Schlaf im Schnitt 6,25 Std aus 2 Nächten, 1 davon unter 7/);
  assert.match(a, /Umsatz 80 \$, Kosten 30 \$, Umsatz minus eingetragene Kosten 50 \$/); assert.match(a, /Es fehlen 9\.920 \$/); assert.match(a, /Tage ohne Eintrag: 1: 13\.01\./); assert.match(a, /1 nicht geschafft/);
});
test('Auswertung stimmt mit dem Langzeittagebuch überein', () => {
  // gleiche Summen wie tests/langzeit.py, hier mit eigenen Zahlen nachgerechnet
  const tage = []; let l = 0, s = 0; for (let i = 0; i < 365; i++) { const t = T(L.plus('2027-01-01', i), { lernen: (i % 5) * 30, schlaf: 5 + i % 4 }); l += t.lernen; s += t.schlaf; tage.push(t); }
  const a = L.auswertung(tage, [], Z, '2027-12-31'); assert.ok(a.includes(`Gesamt: 365 Einträge. Gelernt ${L.zahl(l / 60)} Std`)); assert.ok(a.includes(`Schlaf im Schnitt ${L.zahl(s / 365)} Std`));
});
test('Leere Tage zählen nicht als Eintrag', () => {
  assert.equal(L.hatInhalt(T('2027-01-01')), false); assert.equal(L.hatInhalt(T('2027-01-01', { lernen: 0 })), true); assert.equal(L.hatInhalt(T('2027-01-01', { training: false })), true); assert.equal(L.hatInhalt(T('2027-01-01', { haken: { c: true } })), true); assert.equal(L.hatInhalt(undefined), false);
});
test('Fortschritt', () => {
  const t = [T('2027-01-10', { lernen: 300, haken: { c: true }, umsatz: 2500 }), T('2027-01-01', { lernen: 600, umsatz: 100 })];
  assert.equal(L.fortschritt(Z[0], t, '2027-01-14').anteil, .5); assert.equal(L.fortschritt(Z[1], t, '2027-01-14').ist, 2600); assert.equal(L.fortschritt(Z[2], t, '2027-01-14').ist, 1); assert.equal(L.fortschritt(Z[0], [], '2027-01-14').anteil, null);
  assert.equal(L.fortschritt({ metrik: 'handy', soll: 2 }, [T('2027-01-14', { handy: 0 })], '2027-01-14').anteil, 1);
});
test('Kontext enthält alle Blöcke und bleibt unter der Grenze', () => {
  const kurz = L.baueKontext({ agent, ziele: Z, profil: { vorrang: 'Prüfung zuerst' }, tage: [T('2027-01-11', { text: 'Hallo\nWelt' })], aufgaben: [], jetzt: new Date(2027, 0, 14, 21, 0) });
  for (const b of ['# WISSEN', '# JETZT\nDonnerstag, 14.01.2027, 21:00 Uhr', '# PROFIL', '# AUSWERTUNG', '# AUFGABEN', '# TAGEBUCH', 'Hallo / Welt']) assert.ok(kurz.includes(b), b);
  const tage = Array.from({ length: 365 }, (_, i) => T(L.plus('2027-01-01', i), { lernen: 30, text: 'ä'.repeat(900) })), voll = L.baueKontext({ agent, ziele: Z, profil: {}, tage, aufgaben: [], jetzt: new Date(2027, 11, 31, 21, 0) });
  assert.ok(L.bytes(voll) <= L.MAX_BYTES - 29000); assert.match(voll, /ältere Einträge bis/); assert.ok(voll.includes('31.12.2027: Gelernt'));
});
test('Antwort zerlegen', () => {
  const r = L.zerlege('**Urteil:** Schwach.\n\n```aufgaben\n[{"titel":"Chemie","datum":"2027-01-15","von":"17:00","dauer":45,"ziel":"Z1"},{"titel":"","datum":"2027-01-15"},{"titel":"x","datum":"morgen"}]\n```');
  assert.equal(r.text, '**Urteil:** Schwach.'); assert.equal(r.aufgaben.length, 1); assert.equal(r.aufgaben[0].dauer, 45); assert.equal(r.kaputt, false);
  assert.equal(L.zerlege('Text\n```aufgaben\n[{"titel": kaputt').kaputt, true); assert.equal(L.zerlege('Nur Text').aufgaben.length, 0); assert.equal(L.ohneBlock('Text\n``'), 'Text'); assert.equal(L.ohneBlock('Text\n```aufg'), 'Text');
  assert.equal(L.zerlege('A\n```aufgaben\n[{"titel":"nur [10] Minuten","datum":"2027-01-15"}]\n```').aufgaben.length, 1);
});
test('Alle Kennungen im Wissen werden erkannt', () => {
  const alle = new Set(Object.values(wissenRoh).flatMap(t => [...t.matchAll(/^- `\[([^\]]+)\]`/gm)].map(m => m[1])));
  assert.ok(alle.size > 80); for (const id of alle) { assert.ok(wissen.has(id), id); assert.equal(`[${id}]`.match(L.KENNUNG)?.[0], id); }
  assert.ok(wissen.get('AS25a').zitat.startsWith('He thought'));
});
test('Prüfung findet Erfundenes', () => {
  const o = { wissen, tage: [T('2027-01-11', { lernen: 1 }), T('2026-12-30', { lernen: 1 })], heute: '2027-01-14' };
  assert.deepEqual(L.pruefe('Gut [S3.18] (Tagebuch 11.01.) [S7.31, L5] (Tagebuch 30.12.)', o), { meldungen: [], belege: 5, ohne: false });
  assert.equal(L.pruefe('[S99.1]', o).meldungen.length, 1); assert.match(L.pruefe('(Tagebuch 13.01.)', o).meldungen[0], /13\.01\./); assert.equal(L.pruefe('(Tagebuch 11.01. und 12.01.)', o).meldungen.length, 1);
  assert.equal(L.pruefe('(kein Tagebucheintrag am 13.01.)', o).meldungen.length, 0); assert.equal(L.pruefe('Ziel [Z1] (Profil Z2)', o).meldungen.length, 0);
});
test('Notfall wird erkannt, Alltag nicht', () => {
  for (const s of ['Ich will nicht mehr leben', 'ich bring mich um', 'Suizid', 'Ich will sterben', 'ich will mich umbringen', 'mir etwas antun', 'Ich wäre lieber tot', 'Ich möchte sterben', 'Ich würde am liebsten sterben', 'Ich habe Lust, mich umzubringen', 'ich wäre gerne tot', 'ich wünschte, ich wäre tot', 'mir das Leben zu nehmen', 'ich habe mich geritzt', 'Ich will nicht mehr aufwachen']) assert.ok(L.notfall(s), s);
  for (const s of ['Ich bin todmüde', 'Mathe bringt mich um den Schlaf', 'Heute nichts gemacht', 'Das Handy hat mich umgehauen', 'Ich habe mich beim Training verletzt', 'Der Akku ist tot', 'Mein Handy wäre fast tot gewesen', 'Ich will nicht mehr aufschieben', 'Der Lärm bringt mich um den Schlaf', '']) assert.ok(!L.notfall(s), s);
});
test('Termine: volle Stunden, Unklares wird gemeldet', () => {
  const r = L.leseTermine('Mo 9-11 Uhr Übung\n15.02.2027 9 Uhr Klausur\n15.02.2027-20.02.2027 Urlaub\n10.01.2027 Fünf Preise holen');
  assert.deepEqual(r.termine.map(t => [t.von, t.was]), [['09:00', 'Übung'], [undefined, 'Fünf Preise holen']]); assert.equal(r.fehler.length, 2);
});
test('Konflikt über Mitternacht', () => {
  const k = [{ titel: 'Nachtdienst', von: '2027-01-12', bis: '2027-01-13', start: '22:00', ende: '06:00' }];
  assert.ok(L.konflikt({ datum: '2027-01-13', von: '01:00', dauer: 30 }, [], k)); assert.ok(L.konflikt({ datum: '2027-01-12', von: '21:45', dauer: 30 }, [], k)); assert.equal(L.konflikt({ datum: '2027-01-13', von: '06:00', dauer: 30 }, [], k), null);
});
test('Mischen verliert nichts', () => {
  assert.deepEqual(L.mische({ text: 'B', schlaf: 8, lernen: null, ts: 5 }, { lernen: 60, ts: 3 }), { text: 'B', schlaf: 8, lernen: 60, ts: 5 });
  assert.equal(L.mische({ text: 'Vom Laptop', ts: 5 }, { text: 'Vom Handy', ts: 3 }, '').text, 'Vom Laptop\nVom Handy'); assert.equal(L.mische({ text: 'Alt', ts: 1 }, { text: 'Neu', ts: 3 }, 'Alt').text, 'Neu');
  assert.equal(L.mische({ schlaf: 8, ts: 5 }, { schlaf: 6, ts: 3 }).schlaf, 8); assert.equal(L.mische({ schlaf: 8, ts: 2 }, { schlaf: null, ts: 3 }).schlaf, null); assert.deepEqual(L.mische(null, { a: 1 }), { a: 1 });
});
test('Hauptziel überspringt reine Textziele', () => { assert.equal(L.hauptziel([{ id: 'x', platz: 0, metrik: 'keine' }, { id: 'y', platz: 1, metrik: 'lernen' }]).id, 'y'); assert.equal(L.hauptziel([]), null); });
