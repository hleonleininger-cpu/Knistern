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

- **Karten:** 742 eingebaute Karten (Wahrheit/Pflicht 312, Wer würde eher 60, Ich habe noch nie 60, dazu 160 für Dirty Mind, Secret Mission, Chemistry Test und Poker Face (je 8 pro Stufe) und 150 für Flirty, Romantic und Bold (je 10 pro Stufe)). `{x}` ist der Name der anderen Person. Karten-IDs sind `<datei>#<index>`; wer eine Datei umsortiert, verliert nur den Zwischenstand der laufenden Runde.
- **Keine Wiederholung:** Pro Typ und Stufe wird die Liste gezogener Karten gespeichert. Sind alle durch, wird neu gemischt; die zuletzt gezogene Karte kommt nicht direkt wieder.
- **Stufensperre:** Knistern und Extrem bleiben gesperrt, bis beide „18 oder älter“ bestätigen (Einstellungen oder Tippen auf die gesperrte Stufe). Wird eine Bestätigung zurückgenommen, fällt die Stufe auf Flirty zurück.
- **Inhaltsgrenzen:** Auch Extrem bleibt sinnlich und andeutend (Küsse, Massagen, Flüstern, Blicke). Keine expliziten Inhalte.
- **Stopp:** Der Knopf oben rechts ist in jedem Spiel sichtbar (Esc geht auch). Er beendet Karte, Slot-Drehung und Würfel sofort, bricht Vibration ab und zeigt eine Bestätigung.
- **Tabus:** Themen sind Stichwortlisten, dazu eigene Wörter. Jede Karte, jede Walzen- und Würfelseite mit einem Treffer (Teilwort, Groß-/Kleinschreibung egal) fliegt raus. Das gilt auch für eigene Karten.
- **Slots:** Drei Walzen, Halten, ein zweiter Dreh pro Runde, Joker (10 % pro Walze, drei Joker = Wunsch-Jackpot). „Tauschen“ dreht alles neu. Die Walzen sind je Stufe getrennt, so bleibt jeder Satz grammatisch.
- **Schluck-Modus:** Aus per Voreinstellung. Beim Einschalten kommt ein Hinweis (freiwillig, alkoholfrei geht genauso, Spirituosen erst ab 18). Tauschen, Treffer bei „Wer würde eher“ und „Habe ich schon“ kosten einen Schluck.
- **Statistik:** Eine Karte zählt, wenn sie erledigt wird (nicht beim Tauschen). Ein neuer Abend beginnt nach 6 Stunden Pause.
- **Ablauf pro Spiel:** Kachel antippen, dann Erklärung (auf Wunsch „Ich verstehe es nicht“ mit genauerer Erklärung), dann Anleitung in Schritten, dann das Spiel (`ui/guides.js`, `ui/components/GuideFlow.jsx`). Läuft ein Spiel schon, geht es direkt dorthin zurück; „Kenne ich schon“ überspringt beides.
- **Navigation ohne Tab-Leiste:** Alles beginnt auf der Startseite. Jeder Bereich hat oben „Start“ (zurück) und rechts den Stopp-Knopf. Das Menü (oben links auf der Startseite) öffnet Einstellungen, Tabus, Statistik und Info.
- **Startseite und App-Look:** Die Startseite zeigt alle Spiele als große Kacheln mit eigenen Vektor-Grafiken (`ui/art.jsx`), oben Menü-Knopf und Stufen-Pille. Überschriften, Buttons und Tabs nutzen die kondensierte Schrift Bebas Neue (`@fontsource/bebas-neue`, lokal gebündelt, die einzige neue Abhängigkeit). Alle Grafiken und Texte sind selbst erstellt.
- **Spielmodi (Bereich „Spiele“):** Dirty Mind, Secret Mission, Chemistry Test, Poker Face und Mix teilen sich eine Engine (`logic/deckgame.js`): Verlauf mit Zeiger, so geht „Zurück“ ohne neue Ziehung. Eine Karte kommt pro Runde nur einmal; ist der Stapel leer, endet die Runde. Punkte werden aus dem Verlauf berechnet (Dirty Mind: wer lacht/punktet, Poker Face: ernst geblieben oder gelacht, Chemistry: Treffer). Pause, Übersicht mit Sprung zu früheren Karten und Beenden gibt es in jedem Modus. Der Spielstand überlebt ein Neuladen.
- **Flirty, Romantic, Bold, Nähe-Runde:** Je 50 Karten pro Kategorie, davon 30 ohne 18+-Stufen. Der Stapel enthält alle Karten bis zur eingestellten Stufe (mehr Hitze = mehr Karten). Jede Kategorie hat ein eigenes Aussehen und eine eigene Aufdeck-Animation. Vor dem Start wählt man Kartenzahl (10/20/30/alle) und Grenzen (Tabu-Themen, u. a. „Ausziehen & Striptease“, „Massagen“). In der Nähe-Runde lassen sich die Kategorien an- und ausschalten. Es gibt keine Punkte, keinen Schluck und keine Strafe, und übersprungene Karten zählen nicht auf die Kartenzahl. Intime Aufgaben (Massage, Striptease, Ausziehen) liegen nur in Knistern und Extrem, sind als Angebot formuliert und bleiben andeutend, ohne Beschreibung sexueller Handlungen.
- **Secret Mission:** Jede Person bekommt 1 bis 3 geheime Aufgaben, die nur nach Bestätigung („Ja, aufdecken“) sichtbar sind. Am Ende gibt es eine Auswertung. Der Stopp-Knopf schließt die private Ansicht.
- **Mix:** Mischt Kartenarten, eigene Kategorien und Favoriten zufällig, unter Beachtung von Stufe, Altersfreigabe und Tabus.
- **Nur wir:** Ihr bewertet nacheinander und heimlich Ideen für mehr Nähe mit Ja, Vielleicht oder Nein. Danach seht ihr nur die Treffer, in denen keiner Nein gesagt hat. Die Einzelantworten werden gelöscht. Mit den Treffern lässt sich anschließend als Kartenspiel weiterspielen. Die 35 mitgelieferten Ideen sind sinnlich, aber nicht explizit.
- **Eigene Ideen für „Nur wir“:** In „Eigene Karten“ die Art „Nur wir (Idee)“ wählen und eine Stufe festlegen. Die Idee taucht beim nächsten Start von „Nur wir“ auf, sobald die Stufe erreicht ist. 18+-Stufen bleiben gesperrt, bis beide bestätigt haben.
- **Stellungswürfel (ab 18, beide bestätigt):** Die App enthält keine Stellungen. Ihr legt sie selbst unter „Eigene Karten“ an (Art „Stellung“, optional mit Foto, das nur auf dem Gerät bleibt). Das Spiel würfelt eine Karte ohne Wiederholung und eine zufällige Zeit (30-Sekunden-Schritte) mit Countdown. Optional kommt vorher ein Vorspiel, aus eigenen Karten der Art „Vorspiel“ oder aus zärtlichen Standardkarten. Diese Kartenarten tauchen in keinem anderen Spiel auf.
- **Eigene Karten:** Karten für alle Typen, eigene Kategorien (Löschen einer Kategorie behält die Karten), Favoriten per Stern. Export/Import als Text, eine Karte pro Zeile: `art|stufe|kategorie|text` (Version 2; das alte Format `art|stufe|text` wird weiter gelesen, Kategorien werden beim Import angelegt). Doppelte und kaputte Zeilen werden gezählt und übersprungen.
- **Offline:** Der Service Worker lädt beim Installieren alle Dateien vorab (Cache-first). Schriften sind lokal gebündelt (Fraunces und DM Sans über Fontsource).
- **Vibration** funktioniert nur auf Geräten, die `navigator.vibrate` unterstützen (Android-Chrome ja, iOS-Safari nein).

## Bekannte Lücken

- Die neuen Modi haben je 8 Karten pro Stufe (40 pro Modus). Bei längeren Abenden ist der Stapel irgendwann leer; mit eigenen Karten oder Mix lässt sich das strecken.
- Die Punkte in Dirty Mind, Poker Face und Chemistry Test werden von den Spielenden selbst vergeben (Ehrensache, keine Erkennung).
- Ein Slot-/Würfelstand wird beim Neuladen nur als fertiges Ergebnis wiederhergestellt, nicht mitten in der Animation.
- Kein Tab-Zustand nach Neuladen (die App startet auf „Karten“).
- Tabu-Filter arbeitet mit Wortteilen, nicht mit Bedeutung. Ein Thema wie „Flüstern“ sperrt nur Texte, die das Wort enthalten.
