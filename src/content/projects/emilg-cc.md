---
title: emilg.cc
description: This site. Static, fast, and without a cookie banner.
date: 2026-11-25
tags: [Astro, Web]
repo: https://github.com/emilg42/emilg.cc
lang: Astro
---

My portfolio, the page you are reading. It started as a Next.js app and is now a small static site built with Astro.

## Stack

- **Astro**, rendering everything to plain HTML at build time. The few interactive parts are small scripts, no framework.
- **GitHub Pages** hosts it, deployed by a GitHub Action on every push, on my own domain with HTTPS.
- **Fonts** are served from this domain, not from Google, so no visitor data goes elsewhere.
- **Umami** counts visits without cookies, so there is no consent banner.

## Details I like

- The header's indicator and the theme toggle move with the same spring physics as the old React version, ported to a few lines of plain JavaScript.
- The dots around my photo are drawn on a canvas and send out one soft wave when you hover the photo, and they stay still for anyone who prefers reduced motion.
- The drawings on the projects are SVG, so they stay sharp at any size and need no screenshots.
