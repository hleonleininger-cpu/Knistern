// Erklärung und Anleitung je Spiel. Reihenfolge im Ablauf: Erklärung, Anleitung, Spiel.
// explain: kurz. more: genauer, erscheint auf Wunsch. steps: Anleitung Schritt für Schritt.
const KARTEN_STEPS = ['Stellt oben die Stufe ein. Je höher die Stufe, desto mehr Karten und desto mehr Nähe.', 'Wählt Kartenzahl und Grenzen, soweit angeboten, und tippt auf Spiel starten.', 'Die Karte erscheint. Lest sie laut vor.', 'Macht mit, wenn ihr beide wollt. Sonst tippt ihr auf Überspringen.', 'Mit Nächste Karte geht es weiter. Zurück zeigt die vorherige Karte noch einmal.']

export const GUIDES = {
  karten: {
    explain: 'Ihr zieht abwechselnd Karten. Bei „Wahrheit“ beantwortet ihr eine Frage ehrlich, bei „Pflicht“ macht ihr eine kleine Aufgabe.',
    more: 'Immer eine Person ist dran, oben steht, wer. Sie wählt Wahrheit, Pflicht oder Zufall. Die Karte dreht sich um und wird vorgelesen. Bei Wahrheit antwortet die Person offen, bei Pflicht führt sie die Aufgabe aus, am besten gemeinsam mit der anderen Person. Passt eine Karte nicht, wird sie getauscht oder ihr sagt einfach Pass. Danach ist die andere Person dran. Die Stufe oben legt fest, wie zahm oder heiß die Karten sind.',
    steps: ['Stellt oben die Stufe ein. Knistern und Extrem gibt es nur, wenn beide bestätigt haben, dass sie 18 oder älter sind.', 'Die Person, die dran ist, tippt auf Wahrheit, Pflicht oder Zufall.', 'Die Karte dreht sich um. Lest sie laut vor.', 'Antwortet ehrlich oder führt die Aufgabe aus. Gefällt euch die Karte nicht, tippt ihr auf Tauschen.', 'Tippt auf „Erledigt, weiter“. Jetzt ist die andere Person dran.'],
  },
  slots: {
    explain: 'Drei Walzen drehen sich und ergeben zusammen eine Aufgabe: was getan wird, wo und wie lange.',
    more: 'Die Walzen heißen Aktion, Stelle und Dauer. Wer dran ist, dreht, und die andere Person bekommt die Aufgabe, aber nur, wenn sie damit einverstanden ist. Gefällt euch eine Walze, tippt ihr darunter auf Halten und dreht die anderen noch einmal. Das geht einmal pro Runde. Ein Joker auf einer Walze heißt: Du darfst diesen Teil selbst aussuchen. Drei Joker ergeben einen Wunsch-Jackpot.',
    steps: ['Stellt oben die Stufe ein.', 'Wer dran ist, tippt auf Drehen.', 'Lest das Ergebnis laut vor. Die andere Person entscheidet, ob sie mitmacht.', 'Optional: Tippt unter einer Walze auf Halten und dreht die übrigen mit „Zweiter Dreh“ noch einmal.', 'Mit „Erledigt, weiter“ ist die nächste Person dran. „Tauschen“ dreht alles neu.'],
  },
  flirt: {
    explain: 'Karten rund ums Flirten: Komplimente, Blicke, Küsse und Zärtlichkeit. Jede Karte ist ein Angebot, das ihr beide annehmen dürft.',
    more: 'Ihr zieht nacheinander Karten und lest sie vor. Manche stellen eine Frage, andere schlagen etwas vor, zum Beispiel zu tanzen oder sich zu küssen. Nichts davon ist Pflicht. Passt eine Karte für eine Person nicht, wird sie ohne Begründung übersprungen. Es gibt keine Punkte und keinen Schluck. Je höher die Stufe, desto mehr Karten kommen dazu und desto näher wird es.',
    steps: KARTEN_STEPS,
  },
  romantic: {
    explain: 'Ruhige Karten über euch beide: Erinnerungen, Wünsche und kleine Gesten. Zum Erzählen und Zuhören.',
    more: 'Die Karten stellen Fragen wie nach dem schönsten gemeinsamen Moment oder schlagen kleine Gesten vor. Eine Person liest vor und antwortet, dann antwortet die andere. Hört einander ganz zu und unterbrecht nicht. Es gibt keine Punkte. Wer etwas nicht sagen mag, überspringt die Karte.',
    steps: ['Stellt oben die Stufe ein. Normal und Fun sind ruhig, höhere Stufen werden persönlicher.', 'Wählt die Kartenzahl, legt Grenzen fest und tippt auf Spiel starten.', 'Lest die Karte laut vor.', 'Eine Person antwortet, dann die andere. Lasst euch Zeit.', 'Mit Nächste Karte geht es weiter, bei Bedarf mit Überspringen.'],
  },
  bold: {
    explain: 'Mutige Fragen, ehrliche Antworten und freche Herausforderungen. Wer nicht antworten will, sagt „Pass“.',
    more: 'Die Karten verlangen ein bisschen Mut: ein Geständnis, eine Frage, die man sich nie getraut hat, oder eine kleine Mutprobe. Beide antworten ehrlich oder sagen Pass. Pass ist eine gültige Antwort und kostet nichts. Es gibt keine Punkte und keine Strafen. Nichts muss, alles darf.',
    steps: ['Stellt oben die Stufe ein.', 'Wählt die Kartenzahl, legt Grenzen fest und tippt auf Spiel starten.', 'Die Person, die dran ist, liest die Karte vor.', 'Antwortet ehrlich oder sagt Pass.', 'Weiter mit Nächste Karte. Überspringen geht jederzeit.'],
  },
  stell: {
    explain: 'Ihr legt eure eigenen Karten an. Das Spiel würfelt eine davon, optional mit Vorspiel, und eine zufällige Zeit mit Countdown.',
    more: 'Die App bringt keine Stellungen mit. Ihr schreibt sie selbst unter „Eigene Karten“ mit der Art „Stellung“, gern mit einem Foto, das nur auf diesem Gerät bleibt. Optional legt ihr eigene Vorspiel-Karten an, sonst nimmt das Spiel zärtliche Standardkarten. Dann würfelt ihr: erst das Vorspiel mit eigener Zeit, danach die Stellung. Das Spiel gibt es nur, wenn beide 18 oder älter bestätigt haben. Jeder darf jederzeit Stopp sagen, die Pause-Taste anhalten oder neu würfeln.',
    steps: ['Legt unter „Eigene Karten“ mindestens eine Karte der Art „Stellung“ an, gern mit Foto.', 'Wählt hier die Zeit und ob zuerst Vorspiel gewürfelt wird.', 'Tippt auf Würfeln. Erst kommt das Vorspiel mit Countdown, dann tippt ihr auf Weiter zur Stellung.', 'Startet die Zeit und macht, worauf ihr beide Lust habt. Pause oder Stopp gehen jederzeit.', 'Danach Neu würfeln, bis alle Karten einmal dran waren.'],
  },
  wir: {
    explain: 'Ihr bewertet getrennt und heimlich Ideen für mehr Nähe mit Ja, Vielleicht oder Nein. Am Ende seht ihr nur die Ideen, bei denen keiner Nein gesagt hat.',
    more: 'Das Handy geht reihum. Jede Person sieht eine Idee nach der anderen und tippt Ja, Vielleicht oder Nein. Die andere Person schaut dabei weg. Danach zeigt die App nur die Treffer, also Ideen, bei denen beide Ja oder Vielleicht gesagt haben. Wo jemand Nein gesagt hat, bleibt es geheim, auch dass es überhaupt eine Idee war. Die Einzelantworten werden danach gelöscht. So kann niemand etwas aussprechen oder ablehnen müssen. Die Ideen reichen von zart bis sinnlich. Wie weit sie gehen, hängt von der eingestellten Stufe ab.',
    steps: ['Stellt oben die Stufe ein. Knistern und Extrem gibt es nur, wenn beide 18 oder älter bestätigt haben.', 'Tippt auf Starten. Die erste Person nimmt das Handy, die andere schaut weg.', 'Tippt bei jeder Idee auf Ja, Vielleicht oder Nein. Mit Zurück ändert ihr eine Antwort.', 'Das Handy geht an die zweite Person, die dasselbe tut.', 'Ihr seht die Treffer und könnt mit ihnen spielen. Alles andere bleibt geheim.'],
  },
  runde: {
    explain: 'Eure eigene Runde aus Flirty, Romantic und Bold. Ihr schaltet Kategorien an und aus und bestimmt, wie viele Karten gespielt werden.',
    more: 'Vor dem Start wählt ihr, welche der drei Kategorien dabei sein sollen (mindestens eine), wie viele Karten die Runde haben soll und was nicht vorkommen darf. Die Karten kommen gemischt aus allen aktiven Kategorien. Übersprungene Karten zählen nicht mit. Ist die Kartenzahl erreicht, ist die Runde geschafft.',
    steps: ['Stellt oben die Stufe ein.', 'Schaltet die Kategorien an oder aus.', 'Wählt die Kartenzahl: 10, 20, 30 oder alle.', 'Tippt bei „Eure Grenzen“ an, was nicht vorkommen soll.', 'Tippt auf Spiel starten und lest die Karten vor. Überspringen, Pause und Beenden gehen jederzeit.'],
  },
  dirty: {
    explain: 'Aussagen und Aufgaben, die harmlos klingen und im Kopf etwas anderes werden. Beide antworten, die cleverste Antwort bekommt einen Punkt.',
    more: 'Auf der Karte steht eine Situation, die man auch zweideutig verstehen kann. Beide denken sich eine Antwort aus, die möglichst frech, aber nicht plump ist. Danach entscheidet ihr, wessen Antwort besser war, oder gebt beiden einen Punkt. Der Spaß liegt im Lachen, nicht im Gewinnen.',
    steps: ['Stellt oben die Stufe ein.', 'Tippt auf Spiel starten. Die Person bei „antwortet zuerst“ beginnt.', 'Lest die Karte vor und antwortet beide.', 'Tippt unter der Karte auf den Namen mit der besten Antwort oder auf Beide.', 'Weiter mit Nächste Karte. Die Punkte seht ihr oben.'],
  },
  mission: {
    explain: 'Jede Person bekommt geheime Aufgaben, die sie im Lauf des Abends unauffällig erfüllen soll. Die andere Person darf nichts merken.',
    more: 'Vor dem Start legt ihr fest, wie viele Missionen jede Person bekommt, von eins bis drei. Dann gebt ihr das Handy abwechselnd weiter: Jede Person deckt nur ihre eigenen Missionen auf und versteckt sie wieder. Danach spielt ihr normal weiter, zum Beispiel beim Essen oder Film, und erfüllt die Missionen nebenbei. Wer eine Mission geschafft hat, hakt sie ab. Am Ende vergleicht ihr, wer wie viele geschafft hat.',
    steps: ['Wählt, wie viele Missionen jede Person bekommt.', 'Tippt auf Spiel starten. Das Handy geht an die erste Person.', 'Sie tippt auf ihren Namen, deckt auf und liest. Danach auf Verbergen und weitergeben.', 'Die zweite Person macht dasselbe.', 'Erfüllt die Missionen im Lauf des Abends und tippt in der App auf Geschafft. Am Ende vergleicht ihr.'],
  },
  chemie: {
    explain: 'Fragen über eure Verbindung. Ihr antwortet beide für euch und vergleicht dann. Eine gleiche Antwort gibt einen Chemie-Punkt.',
    more: 'Eine Person liest die Frage vor. Beide überlegen sich still ihre Antwort und sagen sie dann gleichzeitig. Stimmen sie überein oder passen sie zusammen, tippt ihr auf Match, sonst auf Kein Match. Es gibt keine Verlierer. Ihr seht nur, wo ihr gleich tickt und wo nicht.',
    steps: ['Stellt oben die Stufe ein.', 'Tippt auf Spiel starten und lest die Karte vor.', 'Beide denken kurz nach und antworten gleichzeitig.', 'Tippt auf Match oder Kein Match.', 'Weiter mit Nächste Karte. Oben seht ihr eure gemeinsamen Chemie-Punkte.'],
  },
  poker: {
    explain: 'Eine Person stellt eine überraschende Frage ganz trocken, die andere antwortet so ernst wie möglich. Wer lacht, verliert den Punkt.',
    more: 'Die Karte zeigt, wer fragt. Diese Person liest die Frage mit ernster Miene vor, auch wenn sie absurd ist. Die andere antwortet so ernst und glaubwürdig wie möglich, ohne zu lachen. Bleibt sie ernst, bekommt sie den Punkt. Lacht sie, geht der Punkt an die fragende Person. Nach jeder Karte tauschen die Rollen.',
    steps: ['Stellt oben die Stufe ein.', 'Tippt auf Spiel starten. Oben steht, wer fragt.', 'Die fragende Person liest vor, die andere bleibt ernst.', 'Tippt auf Ernst geblieben oder Gelacht.', 'Mit Nächste Karte tauschen die Rollen.'],
  },
  mix: {
    explain: 'Ihr mischt Kartenarten, eigene Kategorien und Favoriten zu einem Stapel und spielt sie in zufälliger Reihenfolge.',
    more: 'Vor dem Start tippt ihr die Quellen an, aus denen gezogen werden soll, zum Beispiel Wahrheit, Pflicht, Dirty Mind, Flirty oder eure eigenen Kategorien. Darunter steht, wie viele Karten in der Auswahl sind. Jede Karte kommt nur einmal. Die Stufe bestimmt, wie heiß die Karten sind.',
    steps: ['Stellt oben die Stufe ein.', 'Tippt die Quellen an. Mehrere gehen, Favoriten auch.', 'Tippt auf Spiel starten.', 'Lest die Karte vor und macht mit oder überspringt sie.', 'Mit Nächste Karte geht es weiter. Die Übersicht zeigt alles, was schon dran war.'],
  },
  wer: {
    explain: 'Eine Frage wie „Wer würde eher …?“. Beide zeigen gleichzeitig auf die Person, auf die es besser passt.',
    more: 'Eine Person liest die Frage vor. Ihr zählt gemeinsam bis drei und zeigt dann gleichzeitig mit dem Finger auf eine Person, auf euch selbst oder auf die andere. Zeigt ihr beide auf dieselbe, ist das ein Treffer für diese Person. Zeigt ihr verschieden, ist es unentschieden. Die Treffer zählt die App. Ist der Schluck-Modus an, trinkt die getroffene Person einen Schluck, freiwillig und gern alkoholfrei.',
    steps: ['Stellt oben die Stufe ein.', 'Tippt auf Erste Frage und lest sie vor.', 'Zählt bis drei und zeigt gleichzeitig auf eine Person.', 'Tippt auf den Namen der Person, auf die gezeigt wurde. Zeigt ihr verschieden, tippt auf Unentschieden.', 'Weiter mit der nächsten Frage.'],
  },
  noch: {
    explain: 'Eine Aussage wie „Ich habe noch nie …“. Wer es schon getan hat, gibt es ehrlich zu.',
    more: 'Eine Person liest die Aussage vor. Wer das schon einmal getan hat, meldet sich und darf kurz dazu erzählen. In der App tippt ihr danach, wer es getan hat: nur eine Person, beide oder keiner. Niemand muss etwas zugeben, was er nicht will. Ist der Schluck-Modus an, trinkt, wer es getan hat, einen Schluck, freiwillig und gern auch alkoholfrei.',
    steps: ['Stellt oben die Stufe ein.', 'Tippt auf Erste Aussage und lest sie vor.', 'Wer es schon getan hat, meldet sich.', 'Tippt auf Nur (Name), Beide oder Keiner.', 'Weiter mit der nächsten Aussage.'],
  },
  wuerfel: {
    explain: 'Drei Würfel entscheiden über euer Date: Ort, Stimmung und Aufgabe.',
    more: 'Ihr würfelt, und die Würfel zeigen zum Beispiel „auf dem Balkon“, „bei Kerzenlicht“ und eine kleine Aufgabe. Daraus macht ihr gemeinsam ein Mini-Date. Gefällt euch das Ergebnis nicht, würfelt ihr neu. Im Schluck-Modus kostet das einen Schluck.',
    steps: ['Stellt oben die Stufe ein.', 'Tippt auf Würfeln. Die Würfel rollen.', 'Lest Ort, Stimmung und Aufgabe vor.', 'Setzt es gemeinsam um, wenn ihr beide mögt.', 'Mit Neu würfeln oder Erledigt, weiter kommt der nächste Wurf.'],
  },
}
