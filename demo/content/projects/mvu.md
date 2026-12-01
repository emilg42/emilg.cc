---
title: mvu
description: Cut and export event-camera recordings from the terminal.
date: 2026-04-28
tags: [Python, Event cameras, CLI]
repo: https://github.com/emilg42/mvu
lang: Python
stars: 2
art: events
featured: 1
---

Event cameras don't record frames. Every pixel reports brightness changes on its own, so a recording is a long stream of tiny events with microsecond timestamps. To cut a few interesting seconds out of such a stream you usually open OpenEB's Metavision Studio. mvu does the same job from the terminal.

## How it works

1. It reads the recording's length and first timestamp with `metavision_file_info`.
2. You pick an accumulation mode and a slow-motion factor; mvu renders a preview video with `metavision_file_to_video`.
3. The preview opens in mpv. A small Lua script draws the event time on screen, and pressing <kbd>c</kbd> marks the start and end of a clip.
4. For every clip, mvu shows start, end and length, asks for a name and lets you pick the export with fzf: avi, raw, hdf5, dat or csv. Each command is shown in an editable prompt before it runs.

## The timestamp catch

The preview starts at the first event, but the cutter counts from zero. Real recordings rarely begin with an event at exactly zero, so marks taken from the preview would cut every clip a little early and silently drop its beginning. mvu adds the first event's timestamp back before cutting, so the exported clip is exactly what you selected.

## Usage

mvu runs in its own virtual environment. Add a small function to your shell config, e.g. `~/.zshrc`:

```bash
mvu() {
  local mvu_dir="$HOME/Tools/mvu"
  "$mvu_dir/venv/bin/python" "$mvu_dir/cut.py" "$@"
}
```

Then open a recording with `mvu recording.raw`.
