---
description: Eine Desktop-Anwendung in JavaFX, die Wegsuche und Labyrintherzeugung auf einem interaktiven Raster veranschaulicht.
---

PathVL ist eine Desktop-Anwendung in Java und JavaFX, die zeigt, wie Suchalgorithmen einen Weg durch ein Raster finden.
Wände werden mit der Maus gezeichnet, Start und Ziel per Tastatur gesetzt, und der gewählte Algorithmus untersucht pro
Schritt genau ein Feld. So wird seine Strategie während der Suche sichtbar.

![Ein Labyrinth wird erzeugt und gelöst](./maze.mp4 "Ein Labyrinth aus dem randomisierten Prim-Algorithmus, gelöst mit „Dijkstra“. Jedes Feld zeigt seinen Abstand zum Start; der Pfad wird vom Ziel aus zurückverfolgt.")

## Bedienung

Das Raster wird mit der Maus und wenigen Tasten bedient:

| Eingabe                     | Funktion                                              |
| --------------------------- | ----------------------------------------------------- |
| Linke Maustaste             | Wände zeichnen, per Klick oder Ziehen                 |
| Rechte Maustaste            | Wände löschen                                         |
| <kbd>S</kbd> / <kbd>E</kbd> | Start / Ziel auf das Feld unter dem Zeiger setzen     |
| <kbd>Enter</kbd>            | Suche starten                                         |
| <kbd>Backspace</kbd>        | Suche abbrechen und Raster zurücksetzen               |
| Mausrad                     | Zoomen mit dem Zeiger als Fixpunkt, 1,35× pro Schritt |

Über die Werkzeugleiste lassen sich der Algorithmus und eine von vier Geschwindigkeiten wählen, von 500 ms bis 10 ms
pro Schritt. Das Menü Structures erzeugt ein Labyrinth, setzt bis zu 100 zufällige Wände oder füllt das gesamte Raster,
um anschließend Wege freizulegen. Flush entfernt die letzte Suche und behält die Wände, Clear setzt alles zurück, und +
und − stellen die Auflösung zwischen 15 und 120 Spalten ein. Die Reiter Performance und System wurden nie fertiggestellt.

## Algorithmen

Das Raster wird als ungewichteter Graph $G = (V, E)$ behandelt: Die freien Felder sind seine Knoten, die Kanten
verbinden jedes Feld mit seinen bis zu vier Nachbarn. Alle drei Suchen arbeiten mit derselben Schleife. Sie entnehmen ein Feld aus
der Menge der offenen Felder, nehmen dessen unbesuchte Nachbarn auf und merken sich jeweils, von welchem Feld aus sie
erreicht wurden. Sobald das Ziel entnommen wird, ergibt sich der Pfad, indem man diesen Verweisen zurück zum Start
folgt. Ein Timer führt pro Takt einen Durchlauf aus und macht die Schleife so zur Animation. Die Suchen unterscheiden
sich nur in der Datenstruktur, in der die offenen Felder warten:

- Die **Breitensuche** verwendet eine FIFO-Warteschlange. Sie bearbeitet die Felder in der Reihenfolge ihres Abstands zum
  Start, der erste Weg zum Ziel ist daher ein kürzester. Jedes Feld kommt höchstens einmal in die Warteschlange und
  jede Kante wird höchstens zweimal geprüft, das ergibt $O(|V| + |E|)$. Da jedes Feld höchstens vier Nachbarn hat, gilt
  $|E| \le 2|V|$; der Aufwand wächst also linear mit der Zahl der Felder.
- Die **Tiefensuche** verwendet einen LIFO-Stapel. Sie folgt einer Richtung so weit wie möglich und kehrt erst in
  Sackgassen um. Ihr Weg ist gültig, aber meist weit vom kürzesten entfernt.
- Der Eintrag **„Dijkstra“** verwendet eine Prioritätswarteschlange, sortiert nach der Luftlinie zum Ziel $(x_g, y_g)$,

  $$
  h(n) = \sqrt{(x_n - x_g)^2 + (y_n - y_g)^2},
  $$

  berechnet mit `Math.hypot`. Genau genommen ist das eine gierige Bestensuche (Greedy
  Best-First Search): Sie steuert direkt auf das Ziel zu, garantiert aber keinen kürzesten Weg. Der eigentliche
  Dijkstra-Algorithmus sortiert nach den bisherigen Kosten $g(n)$ und verhält sich bei einheitlichen Schrittkosten
  wie die Breitensuche. A\* sortiert nach $f(n) = g(n) + h(n)$. Solange $h$ die Restkosten nie überschätzt, was für die Luftlinie
  gilt, findet A\* weiterhin einen kürzesten Weg und untersucht dabei meist deutlich weniger Felder. In PathVL ist A\*
  bis heute ein leerer Menüeintrag.

![Breitensuche um eine Wand](./breadth-first.mp4 "Die Breitensuche breitet sich in Schichten gleichen Abstands aus, bis sie das Ziel erreicht.")

![Gierige Suche um eine Wand](./dijkstra.mp4 "„Dijkstra“ steuert direkt auf das Ziel zu und umgeht die Wand an ihrem Ende.")

## Labyrinthe

Der Labyrinthgenerator ist eine randomisierte Variante des Prim-Algorithmus. Er behandelt jedes zweite Feld als Raum und
die Felder dazwischen als Wände. Ausgehend von einem zufälligen Raum wählt er wiederholt einen noch geschlossenen Raum
zwei Felder neben dem offenen Bereich, verbindet ihn mit einem offenen Nachbarn und entfernt die Wand dazwischen. Das
entscheidende Detail ist die Schrittweite zwei: Da Räume genau zwei Felder auseinanderliegen, ist die Wand zwischen
zwei Räumen einfach ihr Mittelpunkt.

```java
int gx = (cell.getColumn() + neighbour.getColumn()) / 2;
int gy = (cell.getRow() + neighbour.getRow()) / 2;
grid.getCell(gx, gy).setPlain();
```

Jeder Schritt fügt einen Raum und genau einen Durchgang hinzu; $n$ Räume sind am Ende also durch $n - 1$ Durchgänge
verbunden, sie bilden einen Spannbaum. Da ein Baum keine Zyklen enthält, gibt es zwischen zwei offenen Feldern genau
einen Weg. Alle drei Suchen liefern in einem Labyrinth deshalb denselben Pfad und unterscheiden sich nur darin, wie viele
Felder sie bis dahin untersuchen.

## Umsetzung

Jedes Feld ist ein JavaFX-Pane; sein Zustand ist eine CSS-Klasse, und jede Änderung wird kurz animiert. Die Suchen
laufen in einem Timer-Thread, Änderungen an der Oberfläche erlaubt JavaFX aber nur im eigenen Application-Thread.
Deshalb reichen die Felder ihre Aktualisierungen mit `Platform.runLater` dorthin weiter.
