# Architectural Patterns

## 1. Global Mutable State

All app state lives in module-level variables (`index.html:426-429`). Functions mutate these directly rather than using a store or immutable patterns.

- `cards` / `decks` -- the data arrays
- `currentDeckId` -- which deck is selected (null = deck list view)
- `currentIndex` -- which card within the deck is shown

Any function that modifies state is responsible for calling the appropriate save and render functions afterward.

## 2. Persistence: Load/Save Pairs

Each entity type has a symmetric `load` / `save` pair (`index.html:433-470`):

- `loadDecks()` / `saveDecks()` -- reads/writes `flashcards_decks` in localStorage
- `loadCards()` / `saveCards()` -- reads/writes `flashcards` in localStorage

Pattern: `load` wraps `JSON.parse` in try/catch, falling back to `[]`. `save` calls `JSON.stringify` and writes to localStorage. Every mutation function (create, delete) calls the relevant `save` then re-renders.

## 3. Data Migration on Load

`loadCards()` (`index.html:446-466`) handles backwards compatibility by detecting cards without a `deckId` and assigning them to an auto-created "General" deck. This migration runs transparently on every load. Follow this pattern when changing the data model -- migrate in the load function rather than requiring a separate migration step.

## 4. View Routing via CSS Class Toggle

The app has two views but no router. View switching is done by toggling CSS classes and `display` on DOM elements (`index.html:513-530`):

- **Deck list view**: `#deckListArea` shown, `#studyView` hidden (no `.active` class)
- **Study view**: `#deckListArea` hidden via `style.display = 'none'`, `#studyView` gets `.active` class

`selectDeck(id)` switches to study view. `goBack()` returns to deck list. Both reset relevant state.

## 5. Imperative DOM Rendering via innerHTML

All dynamic UI is rendered by building HTML strings and assigning to `innerHTML` (`index.html:534-638`). Two render functions own their respective views:

- `renderDeckList()` -- renders the deck grid + create-deck form, re-binds event listeners each time
- `renderStudy()` -- renders the current flashcard, controls, and delete button

Pattern: Each render function takes no arguments, reads from global state, and fully replaces its container's content. Event handlers are attached via inline `onclick` attributes in the generated HTML or via `addEventListener` after DOM insertion.

## 6. Collapsible Forms via `.open` Class

Forms (add card, create deck) are hidden by default (`display: none`) and revealed by toggling an `.open` class (`index.html:120-128, 350-358`). A toggle button controls visibility. This pattern is used for both the deck creation form and the card addition form.

## 7. Entity ID Generation

All entities use `crypto.randomUUID()` for IDs (`index.html:459, 475, 492`). IDs are passed through inline `onclick` handlers as string literals. This is consistent across cards and decks.

## 8. Deletion Pattern

Deletions follow a consistent flow:

1. Destructive actions use `confirm()` dialogs for user confirmation (`index.html:595-603`)
2. Filter the array to remove the item
3. Cascade delete related data (deleting a deck also removes its cards, `index.html:482-483`)
4. Save to localStorage
5. Adjust `currentIndex` bounds if needed (`index.html:503`)
6. Re-render

## 9. XSS Prevention

All user-provided text is escaped via `escapeHtml()` (`index.html:661-665`) before insertion into innerHTML. This function creates a temporary DOM element, sets `textContent`, and reads back `innerHTML`. Always use this when rendering user content.

## 10. CSS Conventions

- Dark theme: background `#141414`, surfaces `#1e1e1e`, borders `#333`, text `#e0e0e0`
- Interactive elements use `transition: background 0.2s` for hover feedback
- Border-radius `8px` for buttons/inputs, `12px` for cards/containers
- Disabled state via `opacity: 0.3` and `cursor: default`
- System font stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
