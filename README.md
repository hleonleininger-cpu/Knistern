# Knisterabend

Spieleabend für zwei: Humor, Flirten und Knistern. Installierbare Web-App (PWA) mit Vite und React, ohne Backend. Alles läuft im Browser, Daten liegen in `localStorage`, die App funktioniert offline.

## Starten

```bash
npm install
npm run dev       # Entwicklung
npm run build     # Produktion nach dist/ (inkl. Service Worker)
npm run preview   # gebautes Ergebnis lokal ansehen
npm test          # Unit-Tests (Vitest)
```

Icons neu erzeugen (SVG → PNG, braucht Playwright): `node scripts/make-icons.mjs`.

## Aufbau

```
src/
  data/cards/      Karten als JSON, <typ>-<stufe>.json (wahrheit, pflicht, wer, noch × 5 Stufen)
  data/slots.json  Walzen für Knister-Slots je Stufe
  data/dice.json   Seiten des Date-Würfels
  logic/           reine Spiellogik (Ziehen, Stufen, Tabu, Slots, Statistik, Import/Export, Reducer)
  ui/              Oberfläche: screens/, components/, styles.css, feedback.js (Ton, Haptik)
  store.jsx        React-Kontext, Persistenz, Aktionen mit Zufall
  sw-template.js   Service-Worker-Vorlage, wird beim Build zu dist/sw.js
tests/             Unit-Tests der Logik
```

## Entscheidungen

- **Karten:** 432 eingebaute Karten (Wahrheit/Pflicht 312, Wer würde eher 60, Ich habe noch nie 60). `{x}` ist der Name der anderen Person. Karten-IDs sind `<datei>#<index>`; wer eine Datei umsortiert, verliert nur den Zwischenstand der laufenden Runde.
- **Keine Wiederholung:** Pro Typ und Stufe wird die Liste gezogener Karten gespeichert. Sind alle durch, wird neu gemischt; die zuletzt gezogene Karte kommt nicht direkt wieder.
- **Stufensperre:** Knistern und Extrem bleiben gesperrt, bis beide „18 oder älter“ bestätigen (Einstellungen oder Tippen auf die gesperrte Stufe). Wird eine Bestätigung zurückgenommen, fällt die Stufe auf Flirty zurück.
- **Inhaltsgrenzen:** Auch Extrem bleibt sinnlich und andeutend (Küsse, Massagen, Flüstern, Blicke). Keine expliziten Inhalte.
- **Stopp:** Der Knopf in der Mitte der Tab-Leiste ist auf jedem Screen sichtbar (Esc geht auch). Er beendet Karte, Slot-Drehung und Würfel sofort, bricht Vibration ab und zeigt eine Bestätigung.
- **Tabus:** Themen sind Stichwortlisten, dazu eigene Wörter. Jede Karte, jede Walzen- und Würfelseite mit einem Treffer (Teilwort, Groß-/Kleinschreibung egal) fliegt raus. Das gilt auch für eigene Karten.
- **Slots:** Drei Walzen, Halten, ein zweiter Dreh pro Runde, Joker (10 % pro Walze, drei Joker = Wunsch-Jackpot). „Tauschen“ dreht alles neu. Die Walzen sind je Stufe getrennt, so bleibt jeder Satz grammatisch.
- **Schluck-Modus:** Aus per Voreinstellung. Beim Einschalten kommt ein Hinweis (freiwillig, alkoholfrei geht genauso, Spirituosen erst ab 18). Tauschen, Treffer bei „Wer würde eher“ und „Habe ich schon“ kosten einen Schluck.
- **Statistik:** Eine Karte zählt, wenn sie erledigt wird (nicht beim Tauschen). Ein neuer Abend beginnt nach 6 Stunden Pause.
- **Eigene Karten:** Export/Import als Text, eine Karte pro Zeile: `art|stufe|text`. Doppelte und kaputte Zeilen werden beim Import gezählt und übersprungen.
- **Offline:** Der Service Worker lädt beim Installieren alle Dateien vorab (Cache-first). Schriften sind lokal gebündelt (Fraunces und DM Sans über Fontsource).
- **Vibration** funktioniert nur auf Geräten, die `navigator.vibrate` unterstützen (Android-Chrome ja, iOS-Safari nein).

## Bekannte Lücken

- Ein Slot-/Würfelstand wird beim Neuladen nur als fertiges Ergebnis wiederhergestellt, nicht mitten in der Animation.
- Kein Tab-Zustand nach Neuladen (die App startet auf „Karten“).
- Tabu-Filter arbeitet mit Wortteilen, nicht mit Bedeutung. Ein Thema wie „Flüstern“ sperrt nur Texte, die das Wort enthalten.
