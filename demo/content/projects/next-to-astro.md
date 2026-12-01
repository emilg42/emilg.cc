---
title: Moving my site from Next.js to Astro
description: Why a four-year-old Next.js site became a small static Astro site, and what I learned on the way.
date: 2026-11-25
kind: article
tags: [Astro, Web]
draft: true
---

My site was a Next.js 12 app from 2022. When I came back to it, it no longer started: the old toolchain crashed on a current Node version. Instead of updating a framework I barely used, I moved it to Astro.

## Why Astro

The site is a handful of pages with a bit of motion. Next.js shipped React to the browser for all of it. Astro renders everything to HTML at build time and only adds JavaScript where something actually moves, which is exactly what this site needs.

## What changed

- **No React.** The animations used react-spring. I rewrote the spring physics in plain JavaScript, so the header and the theme toggle move exactly as before.
- **Static output.** The build is plain HTML, CSS and a few small scripts, so GitHub Pages can host it for free.
- **Fewer dependencies.** The project went from a full React stack to Astro and nothing else.

## Hosting

GitHub Pages builds the site with a GitHub Action on every push. My domain points to it, and GitHub issues the HTTPS certificate.

## Privacy

Two small decisions mean there is no cookie banner: the fonts are served from my own domain instead of Google Fonts, and visits are counted with Umami, which uses no cookies.

## What's next

More projects here, and now and then an article like this one.
