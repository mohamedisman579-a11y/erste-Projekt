/* Reine Rechen- und Textlogik ohne Oberfläche. Wird in tests/app_logik.test.mjs geprüft. */
export const p2 = n => String(n).padStart(2, '0');
export const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
export const D = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const plus = (s, n) => { const d = D(s); d.setDate(d.getDate() + n); return iso(d); };
export const tageZwischen = (a, b) => Math.round((D(b) - D(a)) / 864e5);
export const okDatum = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && iso(D(s)) === s;
export const okZeit = s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
export const min = t => { const [a, b] = t.split(':').map(Number); return a * 60 + b; };
export const hm = m => p2(Math.floor(m / 60) % 24) + ':' + p2(m % 60);
export const WT = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
export const WOCHENTAG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
export const MONAT = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export const kurz = s => s.slice(8) + '.' + s.slice(5, 7) + '.';
export const lang = s => kurz(s) + s.slice(0, 4);
export const zahl = (n, stellen = 2) => n.toLocaleString('de-DE', { maximumFractionDigits: stellen });
export const dauer = m => m < 60 ? m + ' Min' : m % 30 ? `${Math.floor(m / 60)} Std ${m % 60} Min` : zahl(m / 60) + ' Std';

/* Bis 4 Uhr nachts gehört ein Eintrag noch zum Vortag. */
export const tagebuchTag = jetzt => { const h = iso(jetzt); return jetzt.getHours() < 4 ? plus(h, -1) : h; };

/* „1.250,50“, „1250.5“ und „16.500“ werden richtig gelesen, Unsinn ergibt null. Bei Geld gilt auch die Schreibweise „16,500“ und „1,250.50“. */
export function leseZahl(s, geld = false) {
  s = String(s ?? '').replace(/\s|[$€]|usd|eur(?:o)?|dollar/gi, '');
  if (!s) return null;
  if (geld && /^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d+,\d+$/.test(s)) s = s.replace(',', '.');
  else if (!/^\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/* Zeitangaben: „90“, „90 min“, „1:30“, „1h“, „1,5 Std“, „1 Std 30“. Ergebnis in Minuten. */
export function leseDauer(s, ohneEinheit) {
  s = String(s ?? '').trim().toLowerCase(); let m;
  if ((m = s.match(/^(\d{1,2})[:.]([0-5]\d)(?:\s*(?:h|std\.?|stunden?|uhr))?$/))) return +m[1] * 60 + +m[2];
  if ((m = s.match(/^(\d{1,2})\s*(?:h|std\.?|stunden?)\s*(?:und\s*)?(\d{1,2})\s*(?:m|min\.?|minuten?)?$/))) return +m[1] * 60 + +m[2];
  if ((m = s.match(/^([\d.,]+)\s*(h|std\.?|stunden?|m|min\.?|minuten?)?$/))) {
    const n = leseZahl(m[1]); if (n === null) return null;
    const stunden = m[2] ? /^[hs]/.test(m[2]) : ohneEinheit === 'std' || /[.,]/.test(m[1]); return Math.round(n * (stunden ? 60 : 1));
  }
  return null;
}

/* ---------- Ziele ---------- */
export const METRIK = {
  lernen: { name: 'Gelernte Zeit', einheit: 'Stunden pro Woche' },
  business: { name: 'Zeit fürs Business', einheit: 'Stunden pro Woche' },
  umsatz: { name: 'Umsatz', einheit: 'Dollar im Jahr' },
  training: { name: 'Training', einheit: 'Mal pro Woche' },
  schlaf: { name: 'Schlaf', einheit: 'Stunden pro Nacht, mindestens' },
  handy: { name: 'Handyzeit', einheit: 'Stunden pro Tag, höchstens' },
  haken: { name: 'Eigener Haken im Tagebuch', einheit: 'Mal pro Woche' },
  aufgaben: { name: 'Geschaffte Aufgaben', einheit: 'Prozent in 7 Tagen' },
  keine: { name: 'Nur als Text', einheit: '' },
};
export const sortiert = ziele => [...ziele].sort((a, b) => !!a.fertig - !!b.fertig || (a.platz ?? 99) - (b.platz ?? 99) || (a.nr ?? 99) - (b.nr ?? 99));
const da = x => x !== null && x !== undefined;
const summe = xs => xs.reduce((a, b) => a + b, 0);
const werte = (tage, k) => tage.map(t => t[k]).filter(da);
export const imZeitraum = (tage, von, bis) => tage.filter(t => t.datum >= von && t.datum <= bis);
export const hatInhalt = t => !!t && (!!(t.text || '').trim() || ['lernen', 'business', 'umsatz', 'kosten', 'training', 'schlaf', 'handy'].some(k => da(t[k])) || Object.values(t.haken || {}).some(Boolean));

/* Das oberste Ziel, an dem die App Arbeit überhaupt erkennen kann. */
export const hauptziel = ziele => sortiert(ziele).find(z => !z.fertig && z.metrik && !['keine', 'aufgaben'].includes(z.metrik)) || null;
const leer = x => x == null || x === '' || Array.isArray(x) && !x.length || typeof x === 'object' && !Array.isArray(x) && !Object.keys(x).length;
/* Drei Fassungen eines Textes zeilenweise zusammenführen: die gemeinsame alte, die der Datenbank, die eigene. */
export function mischeText(basis, stand, v) {
  if (leer(stand) || stand === basis || stand === v) return v;
  if (!v || stand.includes(v)) return stand; if (v.includes(stand)) return v;
  const z = s => String(s || '').split('\n'), alt = new Set(z(basis)), mein = new Set(z(v)), dort = new Set(z(stand));
  return [...z(stand).filter(x => !x.trim() || mein.has(x) || !alt.has(x)), ...z(v).filter(x => x.trim() && !dort.has(x) && !alt.has(x))].join('\n');
}
export const MAX_CHAT = 60;
/* Nachrichten von zwei Geräten: alle behalten, sortiert nach Zeit. „geleert“ blendet Älteres aus. */
export function mischeChat(stand, neu) {
  const m = new Map(), geleert = Math.max(neu.geleert || 0, stand?.geleert || 0); for (const x of [...(stand?.messages || []), ...(neu.messages || [])]) { const k = x.id || (x.t || 0) + x.role + x.text, vor = m.get(k); if (!vor?.text || x.text) m.set(k, x); }
  const messages = [...m.values()].filter(x => (x.t || 0) >= geleert).sort((a, b) => (a.t || 0) - (b.t || 0)).slice(-MAX_CHAT);
  /* Ein Dokument darf 256 KB groß sein. Vorher fallen die ältesten Nachrichten weg. */
  while (messages.length > 2 && new TextEncoder().encode(JSON.stringify(messages)).length > 200000) messages.shift();
  return { messages, geleert, ts: Math.max(stand?.ts || 0, neu.ts || 0) };
}
/* Legt eigene Änderungen (nur die geänderten Felder) auf den Stand der Datenbank.
   Hat ein anderes Gerät inzwischen etwas Neueres, gewinnt das Neuere. Texte werden zeilenweise zusammengeführt, Haken einzeln.
   basis: Feld -> Text, von dem die eigene Änderung ausging.
   gesendet: Feld -> früher abgeschickte Fassungen ohne Bestätigung. Steht eine davon schon da, ist sie die Basis. */
export function mische(stand, neu, basis, gesendet) {
  if (neu.messages) return mischeChat(stand, neu);
  if (!stand) return { ...neu };
  const o = { ...stand }, fremdNeuer = (stand.ts || 0) > (neu.ts || 0);
  for (const [k, v] of Object.entries(neu)) {
    if (k === 'ts') o.ts = Math.max(stand.ts || 0, v || 0);
    else if (basis && basis[k] !== undefined && typeof v === 'string') { const schon = [...(gesendet?.[k] || [])].reverse().find(x => x.stand === stand[k]); o[k] = mischeText(schon ? schon.eigen : basis[k], stand[k], v); }
    else if (k === 'haken' && v) o.haken = { ...stand.haken, ...v };
    else if (!fremdNeuer || leer(stand[k])) o[k] = v;
  }
  return o;
}
/* Woran man erkennt, ob ein Eintrag seit dem Urteil geändert wurde. */
export const abdruck = t => JSON.stringify([t?.text?.trim() || '', t?.lernen ?? null, t?.faecher || [], t?.business ?? null, t?.umsatz ?? null, t?.kosten ?? null, t?.training ?? null, t?.schlaf ?? null, t?.handy ?? null, Object.keys(t?.haken || {}).filter(k => t.haken[k]).sort()]);
/* Wurde an diesem Tag an diesem Ziel gearbeitet? */
export function amZielGearbeitet(t, z) {
  if (!t || !z) return false;
  if (z.metrik === 'haken') return !!t.haken?.[z.id];
  if (z.metrik === 'schlaf') return da(t.schlaf) && t.schlaf >= (z.soll || 7);
  if (z.metrik === 'handy') return da(t.handy) && da(z.soll) && t.handy <= z.soll;
  if (z.metrik === 'training') return t.training === true;
  return (t[z.metrik] || 0) > 0;
}
export function fortschritt(z, tage, heute, aufgaben = []) {
  const w = imZeitraum(tage, plus(heute, -6), heute), m = z.metrik, soll = z.soll || null;
  const fertig = (ist, text, hoechstens) => ({ ist, soll, text, anteil: soll && da(ist) ? Math.max(0, Math.min(1, hoechstens ? (ist <= soll ? 1 : soll / ist) : ist / soll)) : null });
  if (m === 'lernen' || m === 'business') { const v = werte(w, m); if (!v.length) return fertig(null, 'In den letzten 7 Tagen nichts eingetragen'); const h = summe(v) / 60; return fertig(h, `${zahl(h, 1)}${soll ? ' von ' + zahl(soll) : ''} Std in 7 Tagen`); }
  if (m === 'aufgaben') { const a = imZeitraum(aufgaben, plus(heute, -6), heute).filter(x => x.datum < heute || x.status !== 'offen'), j = a.filter(x => x.status === 'ja').length; return a.length ? fertig(j / a.length * 100, `${j} von ${a.length} Aufgaben in 7 Tagen geschafft`) : fertig(null, 'In den letzten 7 Tagen keine Aufgaben'); }
  if (m === 'umsatz') {
    const bis = okDatum(z.frist) ? z.frist : Math.max(2027, +heute.slice(0, 4)) + '-12-31', von = bis.slice(0, 4) + '-01-01', j = imZeitraum(tage, von, bis), u = summe(werte(j, 'umsatz')), k = summe(werte(j, 'kosten'));
    let plan = ''; if (soll && u >= soll) plan = '. Zielwert erreicht'; else if (soll && heute >= von && heute <= bis) plan = `. Gleichmäßig ab 1. Januar verteilt wären es heute ${zahl(soll * (tageZwischen(von, heute) + 1) / (tageZwischen(von, bis) + 1), 0)} $. Ab jetzt nötig: ${zahl((soll - u) / Math.max(1, (tageZwischen(heute, bis) + 1) / 7), 0)} $ pro Woche`;
    return fertig(u, `${zahl(u)} $${soll ? ' von ' + zahl(soll) + ' $' : ''} Umsatz. Kosten: ${werte(j, 'kosten').length ? zahl(k) + ' $' : 'nichts eingetragen'}${plan}`);
  }
  if (m === 'training' || m === 'haken') { const n = w.filter(t => m === 'haken' ? t.haken?.[z.id] : t.training).length; return fertig(n, `${n}${soll ? ' von ' + zahl(soll) : ''} Mal in 7 Tagen`); }
  if (m === 'schlaf' || m === 'handy') { const v = werte(w, m); if (!v.length) return fertig(null, 'In den letzten 7 Tagen nichts eingetragen'); const s = summe(v) / v.length; return fertig(s, `Schnitt ${zahl(s, 1)} Std aus ${v.length} ${v.length === 1 ? 'Eintrag' : 'Einträgen'}`, m === 'handy'); }
  return { ist: null, soll: null, anteil: null, text: z.messbar || 'Noch nicht messbar' };
}

/* ---------- Feste Termine aus Textzeilen ---------- */
/* „Mo 09:45-13:00 Mathe“ oder „15.02.2027 09:00-11:00 Klausur Mathe“ oder „30.01.2027 Klausuren beginnen“ */
export function leseTermine(text) {
  const out = [], fehler = [];
  const TAGE = '(?:Mo|Di|Mi|Do|Fr|Sa|So)(?:ntag|enstag|ttwoch|nnerstag|eitag|mstag|nntag)?s?(?![a-zäöü])\\.?', mehrere = new RegExp(`^(${TAGE}(?:\\s*(?:,|und|u\\.|\\+|/|-|–|bis)\\s*${TAGE})+)(?=[\\s:])[\\s:]*(.*)$`, 'i'), nr = x => WT.findIndex(w => w.toLowerCase() === x.slice(0, 2).toLowerCase());
  const zeilen = String(text || '').split('\n').flatMap(roh => {
    const z = roh.trim().replace(/^[-*•]\s*/, ''), m = z.match(mehrere); if (!m) return z ? [z] : [];
    const tage = new Set(), t = m[1].split(/\s*(,|und|u\.|\+|\/|-|–|bis)\s*/i); for (let i = 0; i < t.length; i += 2) { const n = nr(t[i]); if (i && /^(-|–|bis)$/i.test(t[i - 1])) for (let k = nr(t[i - 2]); k !== n; k = (k + 1) % 7) tage.add(k); tage.add(n); }
    return [...tage].map(n => WT[n] + ' ' + m[2]);
  });
  for (const z of zeilen) {
    const m = z.match(/^(?:(Mo|Di|Mi|Do|Fr|Sa|So)(?:ntag|enstag|ttwoch|nnerstag|eitag|mstag|nntag)?s?(?![a-zäöü])\.?|(\d{1,2})\.(\d{1,2})\.(\d{4}|\d\d(?!\d)))\s*,?\s*(?:(\d{1,2})(?:[:.](\d\d))?(?:\s*Uhr)?\s*(?:-|–|bis)\s*(\d{1,2})(?:[:.](\d\d))?(?:\s*Uhr)?(?![\d.]))?\s*:?\s*(.*)$/i);
    if (!m || /^(?:[-–]|bis\b|(?:um |ab |und |, ?|\+ ?)?\d{1,2}(?:[:.]\d\d)?\s*(?:Uhr|-|–|$))/i.test(m[9])) { fehler.push(z); continue; }
    const t = { was: m[9] || 'Termin' };
    if (m[1]) t.wt = WT.findIndex(x => x.toLowerCase() === m[1].toLowerCase());
    else { t.datum = `${m[4].length === 2 ? '20' + m[4] : m[4]}-${p2(m[3])}-${p2(m[2])}`; if (!okDatum(t.datum)) { fehler.push(z); continue; } }
    if (m[5]) { t.von = p2(m[5]) + ':' + (m[6] || '00'); t.bis = p2(m[7]) + ':' + (m[8] || '00'); if (!okZeit(t.von) || !okZeit(t.bis)) { fehler.push(z); continue; }
      if (t.bis <= t.von) { if (t.von < '16:00' || t.bis > '12:00') { fehler.push(z); continue; } // Nachtdienst über Mitternacht
        if (t.bis !== '00:00') out.push({ ...t, von: '00:00', ...(t.datum ? { datum: plus(t.datum, 1) } : { wt: (t.wt + 1) % 7 }) }); t.bis = '24:00'; } }
    else if (m[1]) { fehler.push(z); continue; }
    out.push(t);
  }
  return { termine: out, fehler };
}
export function konflikt(a, termine, kalender = []) {
  if (!okDatum(a.datum) || !okZeit(a.von)) return null;
  const ab = d => tageZwischen(a.datum, d) * 1440, s = min(a.von), e = s + (a.dauer || 30), hier = (d, von, bisD, bis) => ab(d) + min(von) < e && ab(bisD) + min(bis) > s;
  for (const d of [a.datum, plus(a.datum, 1)]) {
    const t = termine.find(t => t.von && (t.datum ? t.datum === d : t.wt === D(d).getDay()) && hier(d, t.von, d, t.bis));
    if (t) return `${t.was}, ${t.von} bis ${t.bis}`;
  }
  const g = kalender.find(k => k.ganztags && k.bis > k.von && a.datum >= k.von && a.datum <= k.bis); if (g) return `${g.titel}, ${kurz(g.von)} bis ${kurz(g.bis)}`;
  const k = kalender.find(k => !k.ganztags && (k.eigen || k.titel !== a.titel) && hier(k.von, k.start, k.bis, k.ende));
  return k ? `${k.titel}, ${k.start} bis ${k.ende}` : null;
}
export function naechsteFrist(ziele, termine, heute) {
  const xs = [...ziele.filter(z => !z.fertig && okDatum(z.frist)).map(z => ({ datum: z.frist, was: z.titel })), ...termine.filter(t => t.datum).map(t => ({ datum: t.datum, was: t.was }))].filter(x => x.datum >= heute);
  return xs.sort((a, b) => a.datum.localeCompare(b.datum))[0] || null;
}

/* ---------- Texte für den Agenten ---------- */
export function tagZeile(t, ziele = []) {
  const teile = [], fehlt = [];
  const feld = (k, name, f) => da(t[k]) ? teile.push(name + ' ' + f(t[k])) : fehlt.push(name);
  feld('lernen', 'Gelernt', v => v === 0 ? '0 Min' : dauer(v) + (t.faecher?.length ? ` (${t.faecher.join(', ')})` : ''));
  feld('business', 'Business', v => v === 0 ? '0 Min' : dauer(v));
  feld('training', 'Training', v => v ? 'ja' : 'nein');
  feld('schlaf', 'Schlaf', v => zahl(v) + ' Std');
  feld('handy', 'Handy', v => zahl(v) + ' Std');
  if (da(t.umsatz)) teile.push(`Umsatz ${zahl(t.umsatz)} $`);
  if (da(t.kosten)) teile.push(`Kosten ${zahl(t.kosten)} $`);
  const h = ziele.filter(z => t.haken?.[z.id]).map(z => 'Z' + z.nr + ' ' + (z.kurz || z.titel));
  if (h.length) teile.push('Abgehakt: ' + h.join(', '));
  const text = (t.text || '').trim().replace(/\s*\n\s*/g, ' / ');
  return `${WT[D(t.datum).getDay()]} ${lang(t.datum)}: ${teile.length ? teile.join('. ') + '.' : ''}${text ? ` Text: „${text}“` : ''}${fehlt.length ? ` (Nicht eingetragen: ${fehlt.join(', ')})` : ''}`;
}
function block(tage) {
  const l = werte(tage, 'lernen'), b = werte(tage, 'business'), s = werte(tage, 'schlaf'), h = werte(tage, 'handy'), tr = werte(tage, 'training'), u = werte(tage, 'umsatz'), k = werte(tage, 'kosten');
  const o = [`${tage.length} ${tage.length === 1 ? 'Eintrag' : 'Einträge'}`];
  if (l.length) o.push(`Gelernt ${zahl(summe(l) / 60)} Std (${l.length}-mal eingetragen, davon ${l.filter(x => x === 0).length}-mal 0)`);
  if (b.length) o.push(`Business ${zahl(summe(b) / 60)} Std (${b.length}-mal eingetragen)`);
  if (tr.length) o.push(`Training ${tr.filter(Boolean).length}-mal ja, ${tr.filter(x => !x).length}-mal nein`);
  if (s.length) o.push(`Schlaf im Schnitt ${zahl(summe(s) / s.length)} Std aus ${s.length} Nächten, ${s.filter(x => x < 7).length} davon unter 7 Std`);
  if (h.length) o.push(`Handy ${zahl(summe(h))} Std an ${h.length} Tagen, im Schnitt ${zahl(summe(h) / h.length)} Std`);
  if (u.length || k.length) o.push([u.length ? `Umsatz ${zahl(summe(u))} $` : 'Umsatz nicht eingetragen', k.length ? `Kosten ${zahl(summe(k))} $` : 'Kosten nicht eingetragen, also unbekannt', u.length && k.length ? `Umsatz minus eingetragene Kosten ${zahl(summe(u) - summe(k))} $` : ''].filter(Boolean).join(', '));
  return o.join('. ') + '.';
}
export function luecken(tage, heute) {
  if (!tage.length) return [];
  const vorhanden = new Set(tage.map(t => t.datum)), out = [];
  for (let d = tage.map(t => t.datum).sort()[0]; d < heute; d = plus(d, 1)) if (!vorhanden.has(d)) out.push(d);
  return out;
}
export function auswertung(tage, aufgaben, ziele, heute) {
  tage = tage.filter(hatInhalt).sort((a, b) => a.datum.localeCompare(b.datum));
  if (!tage.length) return 'Noch keine Einträge, also keine Summen.';
  const z = [], monate = [...new Set(tage.map(t => t.datum.slice(0, 7)))];
  z.push(`Zeitraum: ${lang(tage[0].datum)} bis ${lang(tage.at(-1).datum)}. Vom Programm gerechnet.`);
  for (const m of monate) z.push(`${MONAT[+m.slice(5) - 1]} ${m.slice(0, 4)}: ${block(tage.filter(t => t.datum.startsWith(m)))}`);
  z.push(`Gesamt: ${block(tage)}`);
  z.push(`Letzte 7 Tage (${kurz(plus(heute, -6))} bis ${kurz(heute)}): ${block(imZeitraum(tage, plus(heute, -6), heute))}`);
  z.push(`Die 7 Tage davor (${kurz(plus(heute, -13))} bis ${kurz(plus(heute, -7))}): ${block(imZeitraum(tage, plus(heute, -13), plus(heute, -7)))}`);
  const faecher = {}; for (const t of tage) if ((t.lernen || 0) > 0) for (const f of t.faecher || []) (faecher[f] ??= []).push(t.datum);
  for (const [f, ds] of Object.entries(faecher)) z.push(`Fach ${f}: an ${ds.length} ${ds.length === 1 ? 'Tag' : 'Tagen'} gelernt, zuletzt ${lang(ds.at(-1))}.`);
  const lt = tage.filter(t => (t.lernen || 0) > 0).at(-1); z.push(lt ? `Zuletzt gelernt: ${lang(lt.datum)}.` : 'Kein Eintrag mit Lernzeit.');
  const l = luecken(tage, heute); z.push(l.length ? `Tage ohne Eintrag: ${l.length}${l.length > 60 ? ', die letzten 60' : ''}: ${l.slice(-60).map(kurz).join(', ')}` : 'Tage ohne Eintrag: keine.');
  for (const x of sortiert(ziele)) if (!x.fertig && x.metrik && x.metrik !== 'keine') { const f = fortschritt(x, tage, heute, aufgaben); z.push(`Z${x.nr} ${x.titel}: ${f.text}.${x.metrik === 'umsatz' && x.soll ? ` Es fehlen ${zahl(Math.max(0, x.soll - f.ist))} $.` : ''}`); }
  const ab = aufgaben.filter(a => a.status === 'ja').length, nein = aufgaben.filter(a => a.status === 'nein').length, offen = aufgaben.filter(a => a.status === 'offen' && a.datum < heute).length;
  if (aufgaben.length) z.push(`Aufgaben: ${ab} geschafft, ${nein} nicht geschafft, ${offen} ohne Rückmeldung.`);
  return z.join('\n');
}
export function aufgabenText(aufgaben, heute) {
  return [...aufgaben].sort((a, b) => a.datum.localeCompare(b.datum) || (a.von || '').localeCompare(b.von || '')).slice(-60).map(a => {
    const st = a.status === 'ja' ? 'geschafft' : a.status === 'nein' ? 'nicht geschafft' + (a.grund ? `, sein Grund: „${a.grund}“` : '') : a.datum < heute ? 'keine Rückmeldung' : 'noch offen';
    return `${lang(a.datum)}${a.von ? ' ' + a.von : ''}, ${a.dauer || '?'} Min: ${a.titel}${a.quelle === 'selbst' ? ' (von ihm selbst eingetragen oder geändert)' : ''}. Status: ${st}.`;
  }).join('\n') || 'Keine.';
}
export function profilText(ziele, profil, kalender) {
  const z = sortiert(ziele).map((x, i) => `- Z${x.nr} (Rang ${i + 1}): ${x.titel}.${x.fertig ? ` ERREICHT am ${lang(x.fertig)}.` : ''} Messbar: ${x.messbar || (x.soll && x.metrik !== 'keine' ? `${METRIK[x.metrik].name}, ${zahl(x.soll)} ${METRIK[x.metrik].einheit}` : 'offen')}. Frist: ${okDatum(x.frist) ? lang(x.frist) : 'offen'}.${x.notiz ? ' ' + x.notiz.trim().replace(/\s*\n\s*/g, ' ') : ''}`);
  const o = ['## Ziele', z.join('\n') || 'Noch keine Ziele eingetragen.', '## Vorrang', profil.vorrang?.trim() || 'offen', '## Feste Termine', profil.termine?.trim() || 'offen'];
  if (kalender) o.push('## Google Kalender, nächste 7 Tage', kalender.length ? kalender.map(k => `${WT[D(k.von).getDay()]} ${lang(k.von)} ${k.ganztags ? (k.bis > k.von ? `bis ${WT[D(k.bis).getDay()]} ${lang(k.bis)} ganztägig` : 'ganztägig') : k.start + '-' + (k.bis > k.von ? `${WT[D(k.bis).getDay()]} ${lang(k.bis)} ` : '') + k.ende} ${k.titel}`).join('\n') : 'Keine Termine.');
  o.push('## Was er über sich gesagt hat', profil.notizen?.trim() || 'nichts');
  return o.join('\n');
}
export const jetztText = d => `${WOCHENTAG[d.getDay()]}, ${lang(iso(d))}, ${p2(d.getHours())}:${p2(d.getMinutes())} Uhr`;

const ANBINDUNG = `# ANBINDUNG AN DIE APP
Du antwortest in einer App auf dem Handy. Weicht dieser Abschnitt von der Anweisung oben ab, gilt für Form und Länge dieser Abschnitt. Er ist faul beim Lesen: Halte dich kurz, ein Urteil hat höchstens 180 Wörter, der Block am Ende zählt nicht mit.
- AUFGABEN sind die Aufgaben, die du ihm früher gegeben hast, mit seiner Rückmeldung. Steht „von ihm selbst“ dabei, kam sie nicht von dir. Sie gehören zum Tagebuch. „keine Rückmeldung“ heißt nur, dass er nichts angetippt hat. Beleg sie mit (Aufgabe TT.MM.).
- DEINE LETZTEN URTEILE hast du selbst geschrieben. Fragt er nach, erklärst du sie. War etwas darin falsch, sagst du es.
- „Nicht eingetragen“ heißt unbekannt, nicht null.
- Tagebuchtage belegst du genau so: (Tagebuch TT.MM.).
- Schreib nur mit **fett** und einfachen Listen. Keine Tabellen, keine Überschriften.
- Ein Eintrag nach Mitternacht kann zum Vortag gehören. Maßgeblich für Zeiten ist JETZT.
- Im Urteil nennst du einen Grundsatz von Sunzi, Greene, Augustus, Mark Aurel, Bezos oder White mit Kennung und wendest ihn auf seinen Tag an. Passt keiner wirklich, lässt du es.
- Keine Gedankenstriche, nimm Punkt oder Komma.
- Unter Befehl schreibst du pro Aufgabe nur eine kurze Zeile: wann, wie lange, was. Einstieg, Wenn-dann-Satz und Nachweis stehen nur im Block und ohne Kennung, die App zeigt sie auf der Karte.
- Nur wenn du ihm Aufgaben gibst, hängst du ganz ans Ende genau einen Block mit denselben Aufgaben an, höchstens drei pro Tag und höchstens neun zusammen. Kurze Anrufe zählen mit:
\`\`\`aufgaben
[{"titel":"kurz, was zu tun ist","datum":"JJJJ-MM-TT","von":"HH:MM","dauer":45,"einstieg":"erster Schritt, höchstens 10 Minuten","wenndann":"Wenn …, dann …","ergebnis":"was er danach einträgt","ziel":"Z1"}]
\`\`\`
Die App macht daraus Karten. Erwähne den Block nicht. einstieg und wenndann bleiben leer, wenn sie nicht nötig sind. In Notfall und seelischer Not gibt es keinen Block. Bei Krankheit oder Schmerzen nur dann, wenn du laut Anweisung wirklich Aufgaben gibst.`;

export const MAX_BYTES = 240000;
export const bytes = s => new TextEncoder().encode(s).length;
export function baueKontext({ agent, ziele, profil, tage, aufgaben, jetzt, kalender, urteile = [], reserve = 30000 }) {
  const heute = iso(jetzt), wissen = Object.entries(agent.wissen).map(([n, t]) => `### Datei ${n}\n${t.trim()}`).join('\n\n');
  const voll = tage.filter(hatInhalt).sort((a, b) => a.datum.localeCompare(b.datum));
  const kopf = [agent.anweisung.trim(), ANBINDUNG, '# WISSEN\n' + wissen, '# JETZT\n' + jetztText(jetzt), '# PROFIL\n' + profilText(ziele, profil, kalender), '# AUSWERTUNG\n' + auswertung(voll, aufgaben, ziele, heute), '# AUFGABEN\n' + aufgabenText(aufgaben, heute), ...(urteile.length ? ['# DEINE LETZTEN URTEILE\n' + urteile.map(u => `Zum ${lang(u.datum)}:\n${String(u.text || '').slice(0, 2500)}`).join('\n\n')] : [])].join('\n\n');
  let platz = MAX_BYTES - reserve - bytes(kopf), zeilen = [], i = voll.length;
  while (i > 0) { const z = tagZeile(voll[i - 1], ziele), b = bytes(z) + 1; if (b > platz) break; platz -= b; zeilen.unshift(z); i--; }
  const hinweis = i > 0 ? `Hinweis der App: ${i} ältere Einträge bis ${lang(voll[i - 1].datum)} passen nicht hinein. Ihre Zahlen stecken in der AUSWERTUNG.\n` : '';
  return kopf + '\n\n# TAGEBUCH\n' + hinweis + (zeilen.join('\n') || 'Leer.');
}

/* ---------- Antwort des Agenten zerlegen und prüfen ---------- */
export function ohneBlock(text) {
  const i = text.search(/```\s*(?:aufgaben|json)?\s*(?:\[|$)/i);
  if (i < 0) return text.replace(/\n`{1,3}[a-z]*$/i, '').trim();
  const ende = text.indexOf('```', i + 3);
  return (text.slice(0, i) + (ende < 0 ? '' : text.slice(ende + 3))).trim();
}
export function zerlege(text) {
  const m = text.match(/```\s*(?:aufgaben|json)?\s*(\[[\s\S]*?\])\s*```/i) || text.match(/```\s*aufgaben\s*(\[[\s\S]*\])/i);
  let roh = [], kaputt = false;
  if (m) try { roh = JSON.parse(m[1]); } catch { kaputt = true; } else if (/```\s*aufgaben/i.test(text)) kaputt = true;
  const s = (x, n) => typeof x === 'string' ? x.trim().slice(0, n) : '';
  const aufgaben = (Array.isArray(roh) ? roh : []).filter(a => a && typeof a === 'object' && s(a.titel, 200) && okDatum(a.datum)).filter((a, i, xs) => xs.slice(0, i).filter(b => b.datum === a.datum).length < 3).slice(0, 9)
    .map(a => ({ titel: s(a.titel, 200), datum: a.datum, von: okZeit(a.von) ? a.von : '', dauer: Math.max(5, Math.min(480, Math.round(Number(a.dauer)) || 30)), einstieg: s(a.einstieg, 300), wenndann: s(a.wenndann, 300), ergebnis: s(a.ergebnis, 300), ziel: /^Z\d+$/.test(a.ziel) ? a.ziel : '' }));
  return { text: ohneBlock(text), aufgaben, kaputt };
}
export function leseWissen(wissen) {
  const m = new Map();
  for (const [datei, t] of Object.entries(wissen)) {
    const titel = (t.match(/^#\s+(.+)$/m) || [])[1] || datei;
    for (const x of t.matchAll(/^- `\[([A-Z]+\d+(?:\.\d+)?[a-z]?)\]`\s*([^\n]*)((?:\n\s+>[^\n]*)*)/gm)) m.set(x[1], { titel, satz: x[2], zitat: x[3].replace(/\n\s+>\s?/g, ' ').trim() });
  }
  return m;
}
export const KENNUNG = /\b(?!Z\d)[A-Z]{1,2}\d+(?:\.\d+)?[a-z]?\b/g;
/* Findet erfundene Kennungen und Belege auf Tage, zu denen es keinen Eintrag gibt. */
export function pruefe(text, { wissen, tage, aufgaben = [], heute }) {
  const meldungen = [], ids = new Set(), arten = new Set([...wissen.keys()].map(k => k.match(/^[A-Z]+/)[0]));
  text = text.replace(new RegExp(`(\\d{1,2})\\. ?(${MONAT.join('|')})(?: (\\d{4}))?`, 'g'), (_, t, m, j) => `${t}.${MONAT.indexOf(m) + 1}.${j || ''}`).replace(/(\d{1,2})\.(\s*(?:-|–|bis|und|,)\s*)(\d{1,2})\.(\d{1,2})\./g, '$1.$4.$2$3.$4.');
  for (const k of text.matchAll(/\(([^()\n]{1,80})\)/g)) for (const id of k[1].match(KENNUNG) || []) if (arten.has(id.match(/^[A-Z]+/)[0]) && (id.includes('.') || wissen.has(id))) ids.add(id);
  for (const k of text.matchAll(/\[([^\]\n]{1,80})\]/g)) for (const id of k[1].match(KENNUNG) || []) ids.add(id);
  for (const id of ids) if (!wissen.has(id)) meldungen.push(`Die Quelle ${id} gibt es nicht. Verlass dich nicht auf diesen Satz.`);
  const eintrag = new Set(tage.filter(hatInhalt).map(t => t.datum)), tage2 = new Set();
  for (const k of text.matchAll(/\(([^()]*Tagebuch[^()]*)\)/g)) {
    if (/kein\w* (Tagebuch)?eintrag|fehlt/i.test(k[1])) continue;
    for (const x of k[1].split(/;|Aufgabe|Profil|Auswertung/)) { if (!/Tagebuch/.test(x)) continue;
      for (const d of x.matchAll(/(\d{1,2})\.(\d{1,2})\.(\d{4})?/g)) {
        let j = d[3] || heute.slice(0, 4), s = `${j}-${p2(d[2])}-${p2(d[1])}`;
        if (!d[3] && s > heute) s = `${j - 1}-${p2(d[2])}-${p2(d[1])}`;
        tage2.add(s); } }
  }
  for (const d of tage2) if (!eintrag.has(d)) meldungen.push(`Für den ${okDatum(d) ? kurz(d) : d} gibt es keinen Tagebucheintrag.`);
  const geplant = new Set(aufgaben.map(a => a.datum)), tage3 = new Set();
  for (const k of text.matchAll(/\(([^()]*Aufgabe[^()]*)\)/g)) for (const x of k[1].split(/;|,|Tagebuch|Profil|Auswertung/)) if (/Aufgabe/.test(x)) for (const d of x.matchAll(/(\d{1,2})\.(\d{1,2})\./g)) tage3.add([p2(d[2]), p2(d[1])].join('-'));
  for (const d of tage3) if (![...geplant].some(g => g.endsWith(d))) meldungen.push(`Für den ${d.slice(3)}.${d.slice(0, 2)}. gibt es keine Aufgabe.`);
  const belege = ids.size + tage2.size + tage3.size - meldungen.length, sonst = /\((?:[^()]*)(Profil|Auswertung|Gespräch)[^()]*\)/.test(text);
  return { meldungen, belege, ohne: !belege && !sonst && !meldungen.length && text.split(/\s+/).length > 60 && !/0800 ?1110111/.test(text) };
}
export function aufgabeHinweis(a, jetzt, termine, kalender) {
  const h = iso(jetzt), k = konflikt(a, termine, kalender);
  if (a.von ? tageZwischen(h, a.datum) * 1440 + min(a.von) + (a.dauer || 30) < jetzt.getHours() * 60 + jetzt.getMinutes() : a.datum < h) return 'Diese Zeit ist schon vorbei. Hast du es gemacht?';
  return k ? `Da hast du schon etwas: ${k}.` : '';
}

/* Nur ein Sicherheitsnetz: Die eigentliche Regel steht in der Anweisung des Agenten. */
export const notfall = t => [
  /(nicht ?mehr|nie (wieder|mehr)) (leben(?! wie (bisher|früher))|aufwachen|da sein|weiterleben)/, /(?:^|[^\p{L}])um(zu)?bringen\b/, /(?:^|[^\p{L}])bringe? mich um(?!\p{L}| den)/, /suizid|selbstmord/, /(?:^|[^\p{L}])kein(e|en)? (lust|sinn|kraft)( \p{L}+){0,2} (zu leben|am leben|weiterzuleben)/, /(wozu|warum) (soll ich |noch |überhaupt )+(noch )?(weiter ?)?leben/, /(?:^|[^\p{L}])mich (selbst )?(zu )?töten/, /(will|möchte|wollte|würde)( \p{L}+){0,3} tot sein/, /schluss mit (meinem|dem) leben/, /(meinem|dem) leben ein ende/, /mein leben (zu )?beenden/, /(will|möchte|wollte)( \p{L}+){0,4} nie (wieder|mehr) aufwachen/, /(mir|mich) (selbst )?(et)?was an(zu)?tun/, /das leben (zu )?nehmen/, /nehme?( ich)? mir( \p{L}+){0,3} das leben(?!\p{L})/, /mir( \p{L}+){0,3} das leben (nehme|genommen)/, /hasse mein leben/, /(will|möchte|wollte)( \p{L}+){0,4} (für immer verschwinden|verschwinden für immer)/,
  /(?:^|[^\p{L}])(selbst ?verletz|mich (selbst |absichtlich )?(zu )?(ritzen|geritzt|schneiden)|ritze mich)/, /(?:^|[^\p{L}])mich( \p{L}+){0,5} (selbst|absichtlich|extra|arm|arme|armen|bein|beine|handgelenk)( \p{L}+){0,4} geschnitten/, /(?:^|[^\p{L}])mich (selbst|absichtlich) geschnitten/, /halte( \p{L}+){0,2} leben( \p{L}+){0,3} aus(?!\p{L})|ertrage( \p{L}+){0,2} leben nicht/, /(hasse|satt)( \p{L}+){0,2} leben( \p{L}+){0,3} beenden/, /ohne mich (wären|wäre|ginge es|geht es|sind|ist) (alle|alles|es|ihr|sie|die welt|meine familie)( \p{L}+){0,3} besser/, /mich selbst (zu )?verletz/, /(will|möchte|würde|wollte|am liebsten)( \p{L}+){0,3} sterben|sterben (will|möchte|wollen)/, /(lieber|gerne?) tot(?!\p{L})/, /(ich w[äa]re|w[äa]re ich)( \p{L}+){0,2} tot(?!\p{L})/, /leben hat keinen sinn|keinen sinn mehr zu leben/,
].some(r => new RegExp(r.source, 'iu').test(t || '')) || String(t || '').split('\n').some(z => /(^|[^\p{L}])mich( \p{L}+){0,5} geschnitten/iu.test(z) && !/rasier|koch|papier|finger|küche/i.test(z));
