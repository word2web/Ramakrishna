# Daily Reading — *The Gospel of Sri Ramakrishna*

An evergreen, zero-build static web companion for daily selections from *The Gospel of Sri Ramakrishna*, published on GitHub Pages. Enjoy.

## About

This site presents curated passages, parables, and reflections rather than a full 365-day transcription of the book. New readings are added incrementally as the year progresses.

Because dates are keyed by `MM-DD` (with a `02-29` fallback), visiting on any given day automatically loads that date's reading regardless of the year—and supports direct links such as `#06-02`.

## Structure

```text
Ramakrishna/
├── index.html
├── styles.css
├── app.js
└── readings/
    ├── index.json
    └── MM-DD.md
