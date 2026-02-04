# Flashcards App

## Overview

A browser-based flashcard study app. Users create decks (categories), add question/answer cards to each deck, edit existing cards, rename and delete decks, and study them one at a time with a reveal-answer flow. Supports keyboard shortcuts and mobile swipe navigation. All interactions use inline UI -- no browser dialogs (prompt/confirm/alert). All data persists in the browser via localStorage.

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
| `<style>`   | 7-592     | All CSS (dark theme, deck grid, cards, forms, edit form, inline rename/delete, controls) |
| `<body>`    | 594-615   | Static HTML skeleton (deck list area, study view, add-card form) |
| `<script>`  | 617-1022  | All application logic                |

### Key JS sections within `<script>`

| Section        | Lines     | Purpose                                  |
|----------------|-----------|------------------------------------------|
| State & keys   | 618-624   | localStorage keys, global state vars     |
| Persistence    | 626-665   | load/save for decks and cards, migration |
| Deck ops       | 667-715   | createDeck, deleteDeck, renameDeck, saveRename |
| Card ops       | 717-781   | addCard, deleteCard, editCard, saveCardEdit, getDeckCards |
| Navigation     | 783-802   | selectDeck, goBack (view switching)      |
| Rendering      | 804-953   | renderDeckList, renderStudy, confirmDeleteDeck, helpers |
| Event binding  | 955-969   | Form toggle and submit handlers          |
| Keyboard nav   | 971-993   | Arrow keys, space, escape shortcuts      |
| Mobile swipe   | 995-1016  | Touch swipe for prev/next card           |
| Init           | 1018-1021 | Bootstrap sequence                       |

## Color Palette

| Role           | Value     |
|----------------|-----------|
| Background     | `#161616` |
| Surface        | `#222222` |
| Recessed input | `#1a1a1a` |
| Text           | `#e8e8e8` |
| Subtle text    | `#a0a0a0` |
| Borders        | `#333`    |
| Hover          | `#2a2a2a` |
| Focus border   | `#555`    |
| Accent buttons | `#ffffff` with `box-shadow: 0 2px 8px rgba(0,0,0,0.3)` |

Cards and panels use `box-shadow` for depth (e.g. `0 4px 16px rgba(0,0,0,0.4)` on the main card). Max-width `900px` container prevents stretching on large screens.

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
2. Create a deck, rename it (inline), add cards, navigate prev/next, reveal answers, edit cards, delete cards/decks (inline confirm)
3. Test keyboard shortcuts: arrow keys (prev/next), space (reveal answer), escape (back to decks)
4. Test mobile swipe: swipe left/right to navigate cards
5. Refresh the page -- all data should persist
6. Check browser console for errors

## Additional Documentation

When working on specific topics, check these files for detailed patterns:

- `.claude/docs/architectural_patterns.md` -- State management, rendering, persistence, view routing, and UI conventions used throughout the app
