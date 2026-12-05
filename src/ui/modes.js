// Beschreibung der Karten-Modi für Hub und Intro.
const FREI = ['Alles ist freiwillig, Überspringen und Stopp gehen jederzeit', 'Kein Schluck, keine Punkte, keine Strafe']
export const NEAR_MODES = ['flirt', 'romantic', 'bold', 'runde']

export const MODES = {
  wirspiel: {
    title: 'Eure Treffer',
    icon: '💞',
    short: 'Ideen, bei denen ihr beide Ja gesagt habt',
    intro: 'Das Spiel mit den Ideen, die ihr beide mögt oder euch vorstellen könnt. Jede Karte ist ein Angebot, ihr entscheidet im Moment.',
    rules: FREI,
  },
  flirt: {
    title: 'Flirty',
    icon: '💋',
    short: 'Anziehung, Küsse, Nähe',
    intro: 'Flirten, Küssen, Zärtlichkeit und kleine Herausforderungen. Jede Karte ist ein Angebot: Was ihr beide mögt, machen. Alles andere überspringen.',
    rules: FREI,
  },
  romantic: {
    title: 'Romantic',
    icon: '🕯️',
    short: 'Gefühle, Erinnerungen, Zweisamkeit',
    intro: 'Ruhige Fragen und kleine Gesten über euch beide: Erinnerungen, Wünsche und besondere Momente. Nehmt euch Zeit zum Zuhören.',
    rules: FREI,
  },
  bold: {
    title: 'Bold',
    icon: '🖤',
    short: 'Mut, Geständnisse, Überraschungen',
    intro: 'Mutige Fragen, ehrliche Antworten und freche Herausforderungen. Wer eine Frage nicht beantworten will, sagt „Pass“. Das zählt als Antwort.',
    rules: FREI,
  },
  runde: {
    title: 'Nähe-Runde',
    icon: '🌹',
    short: 'Flirty, Romantic, Bold nach Wahl',
    intro: 'Eure eigene Runde: Kategorien an- und ausschalten, Kartenzahl wählen und Grenzen festlegen. Die Karten kommen gemischt aus allen aktiven Kategorien.',
    rules: FREI,
  },
  dirty: {
    title: 'Dirty Mind',
    icon: '😏',
    short: 'Doppeldeutig und frech',
    intro: 'Aussagen, die harmlos klingen und im Kopf etwas anderes werden. Beide antworten, die andere Person vergibt den Punkt.',
    rules: ['Karte lesen, beide antworten', 'Die cleverste Antwort bekommt einen Punkt'],
  },
  mission: {
    title: 'Secret Mission',
    icon: '🕵️',
    short: 'Geheime Aufgaben für den Abend',
    intro: 'Jede Person bekommt geheime Missionen und erfüllt sie im Laufe des Abends. Verraten gilt nicht.',
    rules: ['Handy weitergeben und nur die eigene Mission ansehen', 'Erledigte Missionen abhaken, Punkte zählen'],
  },
  chemie: {
    title: 'Chemistry Test',
    icon: '⚡',
    short: 'Wie gut passt ihr zusammen?',
    intro: 'Fragen über eure Verbindung. Antwortet erst beide für euch, dann wird verglichen. Stimmt es überein, gibt es einen Chemie-Punkt.',
    rules: ['Beide antworten ehrlich', 'Gleiche Antwort oder Treffer: Match'],
  },
  poker: {
    title: 'Poker Face',
    icon: '🃏',
    short: 'Ernst bleiben, wenn es kitzelt',
    intro: 'Eine Person stellt die Frage ganz trocken. Die andere antwortet so ernst wie möglich. Wer lacht, verliert den Punkt.',
    rules: ['Fragende Person liest vor', 'Ernst geblieben: Punkt für die antwortende Person, sonst für die fragende'],
  },
  mix: {
    title: 'Mix',
    icon: '🎲',
    short: 'Eigene Auswahl aus mehreren Stapeln',
    intro: 'Wählt Kartenarten, eigene Kategorien und Favoriten. Die Karten kommen zufällig gemischt aus allen gewählten Stapeln.',
    rules: ['Mehrere Quellen wählen', 'Jede Karte kommt nur einmal'],
  },
}
