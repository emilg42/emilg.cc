---
title: cpong
description: Pong in the terminal, written in plain C.
date: 2022-07-28
tags: [C, Game, CLI]
repo: https://github.com/emilg42/cpong
lang: C
stars: 1
art: pong
---

A pong clone I wrote to play around with basic linear algebra and terminal graphics. It draws with console codes and Unicode characters, so it runs in most Unix terminals.

## Playing

Two players, one keyboard: <kbd>w</kbd> and <kbd>s</kbd> move the left paddle, <kbd>k</kbd> and <kbd>j</kbd> the right one. <kbd>p</kbd> pauses and <kbd>q</kbd> quits. The first to three points wins. Board size, paddle length, speed and keys are all set in `config.h`.

## How the ball bounces

On the top and bottom walls the ball simply reverses its vertical speed and is mirrored back onto the board:

```c
vy *= -1;               // reverse y-speed
y = -y;                 // @ top
y = ymax - (y - ymax);  // @ bottom
```

Paddles are harder: in one frame the ball can jump past the paddle's column. So instead of checking where the ball is, cpong intersects the line from its previous position to its new one with the paddle's column, and checks whether that point lies on the paddle:

```c
if (iy >= p.y[0] && iy <= p.y[PADDLE_LENGTH - 1]) {
    // collide...
}
```

## Install

```bash
sudo make install
```

Add `CFLAGS='-D ASCII'` for a version that only uses ASCII characters.
