---
title: PathVL
description: A JavaFX desktop app that visualizes pathfinding and maze generation on an interactive grid.
date: 2021-07 # when it was built: 2019, 2019-09 or 2019-09-14
tags: [Java, JavaFX, Algorithms]
# featured: true # on the start page, newest first; a number is its place there
# cover: ./cover.jpg # its picture there (needed if it is featured)
# repo: https://github.com/emilg42/name
# lang: C
# stars: 1
---

PathVL is a desktop application in Java and JavaFX that shows how search algorithms find a path through a grid. Walls
are drawn with the mouse, start and goal are set with the keyboard, and the selected algorithm examines one cell per
step, which makes its strategy visible as it runs.

![A maze is generated and solved](./maze.mp4 "A maze generated with randomized Prim’s algorithm and solved with “Dijkstra”. Each cell shows its distance from the start; the path is traced back from the goal.")

## Controls

The grid is operated with the mouse and a few keys:

| Input                       | Action                                               |
| --------------------------- | ---------------------------------------------------- |
| Left mouse button           | Draw walls, by clicking or dragging                  |
| Right mouse button          | Erase walls                                          |
| <kbd>S</kbd> / <kbd>E</kbd> | Place the start / goal on the cell under the pointer |
| <kbd>Enter</kbd>            | Run the search                                       |
| <kbd>Backspace</kbd>        | Stop the search and reset the grid                   |
| Scroll wheel                | Zoom around the pointer, by 1.35× per step           |

The toolbar selects the algorithm and one of four speeds, from 500 ms down to 10 ms per step. The Structures menu
generates a maze, places up to 100 random walls, or fills the entire grid so that paths can be carved out of it. Flush
removes the last search but keeps the walls, Clear resets everything, and + and − set the resolution between 15 and 120
columns. The Performance and System tabs were never completed.

## Algorithms

The grid is modelled as an unweighted graph $G = (V, E)$: the free cells are its vertices, and each edge connects a
cell to one of its up to four neighbours. All three searches run the same loop. They take a cell from the frontier, add its unvisited
neighbours and record for each one the cell it was reached from. Once the goal is taken from the frontier, following
these parent links back to the start yields the path. A timer executes one iteration per tick, which turns the loop
into an animation. The searches differ only in the data structure that holds the frontier:

- **Breadth-first search** uses a FIFO queue. It processes cells in order of their distance from the start, so the
  first path to reach the goal is a shortest one. Each cell enters the queue at most once and each edge is checked at
  most twice, which gives $O(|V| + |E|)$; with at most four neighbours per cell, $|E| \le 2|V|$, so the cost grows
  linearly with the number of cells.
- **Depth-first search** uses a LIFO stack. It follows one direction as far as possible and only turns back at dead
  ends; the resulting path is valid, but usually far from the shortest.
- **“Dijkstra”** uses a priority queue ordered by the straight-line distance to the goal $(x_g, y_g)$,

  $$
  h(n) = \sqrt{(x_n - x_g)^2 + (y_n - y_g)^2},
  $$

  computed with `Math.hypot`. Strictly, this makes it a greedy best-first search: it heads straight for the goal, but
  does not guarantee the shortest path. The actual Dijkstra algorithm orders by the cost so far, $g(n)$, and on a
  grid with uniform step costs behaves like breadth-first search. A\* orders by $f(n) = g(n) + h(n)$; as long as $h$ never
  overestimates the remaining cost, which holds for the straight-line distance, it still returns a shortest path while
  usually examining far fewer cells. In PathVL, A\* is still an empty menu entry.

![Breadth-first search around a wall](./breadth-first.mp4 "Breadth-first search expands in layers of equal distance until it reaches the goal.")

![Greedy search around a wall](./dijkstra.mp4 "“Dijkstra” heads straight for the goal and around the end of the wall.")

## Maze generation

The maze generator is a randomized version of Prim’s algorithm. It treats every second cell as a room and the cells in
between as walls. Starting from one random room, it repeatedly picks a walled room two cells away from the open area,
connects it to an open neighbour and removes the wall between them. The key detail is the step size of two: since rooms
are exactly two cells apart, the wall between two rooms is simply their midpoint.

```java
int gx = (cell.getColumn() + neighbour.getColumn()) / 2;
int gy = (cell.getRow() + neighbour.getRow()) / 2;
grid.getCell(gx, gy).setPlain();
```

Each step adds one room and exactly one passage, so $n$ rooms end up connected by $n - 1$ passages: a spanning tree. A
tree has no cycles, so there is exactly one path between any two open cells. In a maze, all three searches therefore
return the same path and differ only in how many cells they examine before finding it.

## Implementation

Each cell is a JavaFX pane whose state is a CSS class, with a short animation on every change. The searches run on a
timer thread, but JavaFX only allows its own application thread to modify the scene, so the cells pass their updates
to it with `Platform.runLater`.
