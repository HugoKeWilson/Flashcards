# Flashcards App

## Overview

A browser-based flashcard study app. Users create decks (categories), add question/answer cards to each deck, and study them one at a time with a reveal-answer flow. All data persists in the browser via localStorage.

## Tech Stack

- **Single-file vanilla app**: HTML + CSS + JS, all in `index.html`
- No build tools, no bundler, no framework, no dependencies
- Client-side only -- no server, no API

## Project Structure

```
index.html          # The entire application (markup, styles, logic)
.claude/            # Claude Code configuration
.claude/docs/       # Supplementary documentation
```

### index.html layout

| Section     | Lines     | Purpose                              |
|-------------|-----------|--------------------------------------|
| `<style>`   | 7-397     | All CSS (dark theme, deck grid, cards, forms, controls) |
| `<body>`    | 399-420   | Static HTML skeleton (deck list area, study view, add-card form) |
| `<script>`  | 422-687   | All application logic                |

### Key JS sections within `<script>`

| Section        | Lines     | Purpose                                  |
|----------------|-----------|------------------------------------------|
| State & keys   | 423-429   | localStorage keys, global state vars     |
| Persistence    | 431-470   | load/save for decks and cards, migration |
| Deck ops       | 472-487   | createDeck, deleteDeck                   |
| Card ops       | 489-509   | addCard, deleteCard, getDeckCards        |
| Navigation     | 511-530   | selectDeck, goBack (view switching)      |
| Rendering      | 532-665   | renderDeckList, renderStudy, helpers     |
| Event binding  | 667-681   | Form toggle and submit handlers          |
| Init           | 683-686   | Bootstrap sequence                       |

## Data Model

Two localStorage keys:

- `flashcards` -- array of `{ id, front, back, deckId }`
- `flashcards_decks` -- array of `{ id, name }`

IDs are generated via `crypto.randomUUID()`.

## How to Run

Open `index.html` in any modern browser. No build step required.

```sh
# Windows
start index.html

# macOS / Linux
open index.html
```

## How to Test

No automated tests. Manual verification:

1. Open `index.html` in a browser
2. Create a deck, add cards, navigate prev/next, reveal answers, delete cards/decks
3. Refresh the page -- all data should persist
4. Check browser console for errors

## Additional Documentation

When working on specific topics, check these files for detailed patterns:

- `.claude/docs/architectural_patterns.md` -- State management, rendering, persistence, view routing, and UI conventions used throughout the app
