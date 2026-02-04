# Flashcards App

## Overview

A browser-based flashcard study app. Users create decks (categories), add question/answer cards to each deck, edit existing cards, and study them one at a time with a reveal-answer flow. Supports keyboard shortcuts and mobile swipe navigation. All data persists in the browser via localStorage.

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
| `<style>`   | 7-457     | All CSS (dark theme, deck grid, cards, forms, edit form, controls) |
| `<body>`    | 459-480   | Static HTML skeleton (deck list area, study view, add-card form) |
| `<script>`  | 482-841   | All application logic                |

### Key JS sections within `<script>`

| Section        | Lines     | Purpose                                  |
|----------------|-----------|------------------------------------------|
| State & keys   | 483-489   | localStorage keys, global state vars     |
| Persistence    | 491-530   | load/save for decks and cards, migration |
| Deck ops       | 532-547   | createDeck, deleteDeck                   |
| Card ops       | 549-613   | addCard, deleteCard, editCard, saveCardEdit, getDeckCards |
| Navigation     | 615-634   | selectDeck, goBack (view switching)      |
| Rendering      | 636-772   | renderDeckList, renderStudy, helpers     |
| Event binding  | 774-788   | Form toggle and submit handlers          |
| Keyboard nav   | 790-812   | Arrow keys, space, escape shortcuts      |
| Mobile swipe   | 814-835   | Touch swipe for prev/next card           |
| Init           | 837-840   | Bootstrap sequence                       |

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
2. Create a deck, add cards, navigate prev/next, reveal answers, edit cards, delete cards/decks
3. Test keyboard shortcuts: arrow keys (prev/next), space (reveal answer), escape (back to decks)
4. Test mobile swipe: swipe left/right to navigate cards
5. Refresh the page -- all data should persist
6. Check browser console for errors

## Additional Documentation

When working on specific topics, check these files for detailed patterns:

- `.claude/docs/architectural_patterns.md` -- State management, rendering, persistence, view routing, and UI conventions used throughout the app
