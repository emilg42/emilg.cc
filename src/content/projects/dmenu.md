---
title: dmenu
description: My build of dmenu, the fast keyboard menu for X.
date: 2021-08-22
tags: [C, X11, suckless]
repo: https://github.com/emilg42/dmenu
lang: C
stars: 3
art: menu
featured: 2
---

dmenu reads a list from standard input, shows it as a menu and prints whatever you pick: the classic way to launch programs and scripts without leaving the keyboard. Like every suckless tool it is configured by editing `config.h` and recompiling.

## Patches

My build adds eight patches from [tools.suckless.org](https://tools.suckless.org/dmenu/patches/):

- **center**: opens the menu in the middle of the screen, as a list
- **border**: draws a border around it
- **lineheight**: taller lines, at least 24px
- **alpha**: a slightly transparent background
- **highlight**: marks the matching part of each entry
- **numbers**: shows how many entries match
- **highpriority**: puts chosen entries first
- **case-insensitive**: matches without caring about case

## Look

Twelve lines in JetBrains Mono Bold, a 3px border and a little transparency. It matches my build of [dwm](/projects/dwm), which uses the same font.

## Install

You need the Xlib headers. Then:

```bash
make clean install
```
