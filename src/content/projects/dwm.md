---
title: dwm
description: My build of dwm, the tiling window manager, with 13 patches.
date: 2021-08-22
tags: [C, X11, suckless]
repo: https://github.com/emilg42/dwm
lang: C
stars: 2
art: tiles
featured: 3
---

dwm arranges windows for you: one main window on the left, the rest stacked on the right, everything reachable from the keyboard. It is tiny, fast and, like [dmenu](/projects/dmenu), configured in C.

## Patches

Thirteen patches shape my build:

- **Layout**: fullgaps (20px gaps), fibonacci (spiral and dwindle layouts), alwayscenter for floating windows
- **Tags**: pertag (each tag keeps its own layout), viewontag (follow a window to its tag), shiftview (cycle through tags)
- **Bar**: notitle, barpadding, statuspadding, statusallmons, and the dwmblocks patch for a clickable status bar
- **Windows**: namedscratchpads, togglefullscreen

## Rules

Programs open on fixed tags, so things are always in the same place: editors on the first, browsers on the third, chat and music on the fourth, image viewers and tools on the fifth. The tags are icons instead of numbers.

## Look

20px gaps, 3px borders, JetBrains Mono Bold in the bar and a dark blue palette.

## Install

You need the Xlib headers. Then:

```bash
make clean install
```

and add `exec dwm` to your `.xinitrc`.
