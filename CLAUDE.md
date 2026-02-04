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
| `<style>`   | 7-573     | All CSS (dark theme, deck grid, cards, forms, edit form, inline rename/delete, controls) |
| `<body>`    | 575-596   | Static HTML skeleton (deck list area, study view, add-card form) |
| `<script>`  | 598-1003  | All application logic                |

### Key JS sections within `<script>`

| Section        | Lines     | Purpose                                  |
|----------------|-----------|------------------------------------------|
| State & keys   | 599-605   | localStorage keys, global state vars     |
| Persistence    | 607-646   | load/save for decks and cards, migration |
| Deck ops       | 648-696   | createDeck, deleteDeck, renameDeck, saveRename |
| Card ops       | 698-762   | addCard, deleteCard, editCard, saveCardEdit, getDeckCards |
| Navigation     | 764-783   | selectDeck, goBack (view switching)      |
| Rendering      | 785-934   | renderDeckList, renderStudy, confirmDeleteDeck, helpers |
| Event binding  | 936-950   | Form toggle and submit handlers          |
| Keyboard nav   | 952-974   | Arrow keys, space, escape shortcuts      |
| Mobile swipe   | 976-997   | Touch swipe for prev/next card           |
| Init           | 999-1002  | Bootstrap sequence                       |

## Color Palette (Notion/Notably dark aesthetic)

| Role           | Value     |
|----------------|-----------|
| Background     | `#1e1e1e` |
| Surface        | `#2a2a2a` |
| Text           | `#e8e8e8` |
| Subtle text    | `#a0a0a0` |
| Borders        | `#3a3a3a` |
| Hover          | `#333333` |
| Focus border   | `#555`    |
| Accent buttons | `#ffffff` with `box-shadow: 0 1px 4px rgba(255,255,255,0.1)` |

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
