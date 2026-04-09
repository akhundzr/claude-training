# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Single-file web app that loads `coffee_shop_reviews.csv` and lets users compare coffee shops. No build step, no dependencies, no server required — just open `index.html` in a browser.

## Running the app

Open `index.html` directly in a browser. If the browser blocks local file access for CSV loading, serve it with any static file server, e.g.:

```bash
python3 -m http.server 8000
```

## Architecture

Everything lives in `index.html`: HTML structure, CSS styles, and JavaScript logic in one file. The JS reads `coffee_shop_reviews.csv` at runtime (via `fetch` or `FileReader`), parses it, and renders the UI dynamically.

## Data

`coffee_shop_reviews.csv` contains: shop name, address, neighborhood, ratings (overall, coffee quality, service, atmosphere), pricing, wait times, hours, and amenities (WiFi, outlets, seating, parking, mobile ordering).

## Goal

Aim for Silver tier: CSV loads, shops display, and users can meaningfully compare at least two shops. Keep it simple — a table or side-by-side cards is sufficient.

## Team conventions
- Commit messages: imperative mood, max 72 chars, reference issue number
- PRs: max 400 lines changed, require description of what and why
- Tests: name tests after the behavior they verify, not the function they call
