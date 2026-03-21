# Flashcards App

## Overview

A browser-based flashcard study app with spaced repetition (SRS). Users create decks, add question/answer cards, and study them with a reveal-answer flow. The SRS algorithm (SM-2 variant) schedules cards — daily sessions show only due and new cards; not-yet-due cards are skipped. Supports keyboard shortcuts and mobile swipe. All interactions use inline UI — no browser dialogs. All data persists via localStorage.

## Tech Stack

- **Frontend**: Single-file vanilla app — HTML + CSS + JS, all in `index.html`. No build tools, no bundler, no framework.
- **Backend**: Node.js + Express REST API in `flashcards-backend/`. SQLite database via `sqlite3`. JWT authentication via `jsonwebtoken`. Password hashing via `bcrypt`.
- **Admin**: Standalone `admin.html` for user management (no framework, talks directly to backend).

## Project Structure

```
index.html                        # The entire frontend application
admin.html                        # Admin panel (user list, password reset, delete)
start-server.bat                  # Double-click to start the backend
flashcards-backend/
  server.js                       # Express app entry point (port 3001)
  database.js                     # SQLite init + schema migrations
  flashcards.db                   # SQLite database file (created on first run)
  routes/
    auth.js                       # POST /api/auth/register, /api/auth/login
    decks.js                      # CRUD for decks (auth-protected)
    cards.js                      # CRUD for cards (auth-protected)
    reviews.js                    # POST /api/reviews (auth-protected)
    admin.js                      # GET /api/admin/users, POST /api/admin/reset-password, DELETE /api/admin/users/:id
  middleware/
    auth.js                       # JWT verification middleware
.claude/                          # Claude Code configuration
.claude/docs/                     # Supplementary documentation
```

### index.html layout

| Section     | Lines        | Purpose                              |
|-------------|--------------|--------------------------------------|
| `<style>`   | 7–~2640      | All CSS (theme variables + 4 themes, deck grid, cards, forms, type selector, cloze, MC, edit form, controls, SRS badges, stats, confetti, theme picker) |
| `<body>`    | ~2370–2392   | Static HTML skeleton (deck list area, study view, stats view, tag view, sidebar) |
| `<script>`  | 2393–4409    | All application logic                |

### Key JS sections within `<script>`

| Section           | Approx. lines | Purpose                                                       |
|-------------------|---------------|---------------------------------------------------------------|
| State & keys      | 2396–2474     | localStorage keys, global state vars (session queue, SRS state, settings, streak) |
| Persistence       | 2475–2708     | load/save for decks, cards, sort state, settings, streak, daily log; migrations (type, order, SM-2 fields) |
| SRS helpers       | 2672–2696     | `getTodayStr`, `addDays`, `getNextDueDate`, `formatNextDue`  |
| Deck ops          | 2709–2818     | `createDeck`, `deleteDeck`, `renameDeck`                     |
| Card ops          | 2819–3096     | `addCard` (all types), `deleteCard`, `editCard`, `saveCardEdit`, `rateCard` (SM-2 scheduling), `shuffleDeck`, `getDeckCards` |
| SRS queue         | ~3080         | `buildStudyQueue` — orders due → new only (not-yet-due excluded) |
| Navigation        | 3097–3553     | `selectDeck`, `goBack`, `startStudy`, `startStudyAll`, `exitStudy`, `goToCard`, `setTagFilter`, view switching |
| Rendering         | 3554–4173     | `renderHome` (deck grid + SRS badges), `renderDeckView` (SRS counts + Study all link), `renderStudy` (all card types, session-complete with next-due info), `renderTagView`, `renderStats`, helpers |
| Add form          | 3981–4158     | `renderAddForm`, `setAddFormType`, toggle and submit handlers |
| Keyboard nav      | 4174–4199     | Arrow keys, space, 1/2/3 ratings, escape shortcuts           |
| Mobile swipe      | 4200–4215     | Touch swipe for prev/next card                               |
| Init              | 4394–4409     | Bootstrap sequence                                           |

## Color System

All colors are CSS variables defined in `:root` (dark theme defaults) and overridden per theme via `[data-theme="..."]` on `<html>`. Never hardcode colors — always use variables.

### CSS Variables

| Variable          | Dark default | Role                              |
|-------------------|--------------|-----------------------------------|
| `--bg`            | `#161616`    | Page background                   |
| `--surface`       | `#222`       | Cards, panels                     |
| `--surface-alt`   | `#1a1a1a`    | Inputs, sidebar                   |
| `--surface-2`     | `#1e1e1e`    | Modals, dialogs                   |
| `--raised`        | `#2a2a2a`    | Buttons, hover states             |
| `--divider`       | `#252525`    | Subtle dividers                   |
| `--border`        | `#333`       | Main borders                      |
| `--border-mid`    | `#444`       | Hover borders                     |
| `--border-strong` | `#555`       | Focus borders                     |
| `--text`          | `#e8e8e8`    | Primary text                      |
| `--text-subtle`   | `#a0a0a0`    | Secondary text                    |
| `--text-muted`    | `#888`       | Muted/disabled text               |
| `--text-dim`      | `#666`       | Very dim text                     |
| `--text-bright`   | `#fff`       | Highest contrast text             |
| `--btn-accent-bg` | `#fff`       | Primary button background         |
| `--btn-accent-text`| `#111`      | Primary button text               |
| `--accent`        | `#818cf8`    | Accent color (focus rings, links) |
| `--accent-dim`    | `rgba(...)` | Accent background tint            |
| `--accent-border` | `rgba(...)` | Accent border                     |
| `--accent-hover`  | `rgba(...)` | Accent hover                      |

### Themes

| Theme   | `data-theme` value | Accent    |
|---------|--------------------|-----------|
| Dark    | `` (none)          | `#818cf8` |
| Light   | `"light"`          | `#6366f1` |
| Blue    | `"blue"`           | `#388bfd` |

Theme is saved to `localStorage` key `flashcards_theme`. Switching is done via `setTheme(theme)` in JS, which sets/removes `data-theme` on `document.documentElement`. The UI is 4 colored circle buttons at the bottom of the sidebar (`.theme-picker`).

Cards and panels use `box-shadow` for depth (e.g. `0 4px 16px rgba(0,0,0,0.4)` on the main card). Max-width `900px` container prevents stretching on large screens.

## Data Model

localStorage keys:

- `flashcards` -- array of card objects (see card types below)
- `flashcards_decks` -- array of `{ id, name }`
- `flashcards_sort_mode` -- `'manual' | 'alpha' | 'recent'`
- `flashcards_streak` -- `{ current, longest, lastStudyDate }`
- `flashcards_daily_log` -- `{ [dateStr]: { reviewed, easy, okay, hard } }`
- `flashcards_settings` -- `{ animations, textSize, keyboardHints }`
- `flashcards_theme` -- `'light' | 'blue'` (absent = dark default)

IDs are generated via `crypto.randomUUID()`.

### Card Types

All cards share SRS fields: `interval` (days), `easeFactor` (default 2.5), `dueDate` (YYYY-MM-DD), `reviewCount`.

| Type | Fields | Notes |
|------|--------|-------|
| `basic` | `{ id, type:'basic', front, back, deckId, tags, order, interval, easeFactor, dueDate, reviewCount }` | Standard question/answer |
| `reverse` | `{ id, type:'reverse', front, back, deckId, reverseId, tags, order, ... }` | Two linked cards (A→B and B→A). `reverseId` links to sibling. Deleting one deletes both. |
| `cloze` | `{ id, type:'cloze', text, deckId, tags, order, ... }` | Text uses `{{answer}}` syntax. Front shows blanks, back highlights answers. |
| `mc` | `{ id, type:'mc', front, options:[4 strings], correctIndex, deckId, tags, order, ... }` | Multiple choice with 4 options and green/red feedback. |

Existing cards without a `type` field are migrated to `'basic'` on load. Cards without SRS fields are migrated (dueDate = today, reviewCount = 0) on load.

## SRS Algorithm

Uses a simplified SM-2 variant. On each rating:
- **Hard**: interval = 1, easeFactor -= 0.2 (min 1.3), dueDate = tomorrow, card moved to front
- **Okay**: interval = round(prev × easeFactor × 0.9), dueDate = today + interval
- **Easy**: interval = round(prev × easeFactor), easeFactor += 0.15 (max 2.5), dueDate = today + interval, card moved to back

`buildStudyQueue` returns only **due** (reviewCount > 0, dueDate ≤ today) + **new** (reviewCount = 0) cards. Not-yet-due cards are excluded from normal sessions. `startStudyAll()` bypasses this for cramming.

## Backend API

Base URL: `http://localhost:3001/api`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | — | Create account (`username`, `password`) |
| POST | `/auth/login` | — | Login, returns JWT token |
| GET | `/decks` | JWT | List user's decks |
| POST | `/decks` | JWT | Create deck |
| PUT | `/decks/:id` | JWT | Rename deck |
| DELETE | `/decks/:id` | JWT | Delete deck + cards |
| GET | `/cards` | JWT | List all user's cards |
| POST | `/cards` | JWT | Create card |
| PUT | `/cards/:id` | JWT | Update card |
| DELETE | `/cards/:id` | JWT | Delete card |
| POST | `/reviews` | JWT | Record a review |
| GET | `/admin/users` | — | List all users with deck/card counts |
| POST | `/admin/reset-password` | — | Reset a user's password (`userId`, `newPassword`) |
| DELETE | `/admin/users/:id` | — | Delete user and all their data |

> The admin endpoints have no authentication — they are local-only and not exposed to the internet.

## Database Schema

SQLite at `flashcards-backend/flashcards.db`.

| Table | Key columns |
|-------|-------------|
| `users` | `id`, `username`, `password_hash`, `created_at` |
| `decks` | `id`, `user_id`, `name`, `created_at`, `updated_at` |
| `cards` | `id`, `deck_id`, `front`, `back`, `metadata` (JSON), `created_at`, `updated_at` |
| `reviews` | `id`, `card_id`, `rating`, `next_review_date`, `reviewed_at` |

Foreign keys cascade on delete (deleting a user removes their decks; deleting a deck removes its cards).

## CORS

The backend uses a custom middleware (not the `cors` package) to allow requests from `file://` origins. When `index.html` is opened directly in a browser, Chrome sends `Origin: null` (the string). The middleware reflects the origin header back so preflight requests pass.

## Deployment

### GitHub Repository
- Repo: `https://github.com/HugoKeWilson/Flashcards` (public)
- Live frontend: `https://hugokeWilson.github.io/Flashcards/`
- Hosted via **GitHub Pages** (deploys automatically from `main` branch on every push)
- Only `index.html` (frontend) is served — the backend is not hosted online

### Pushing changes
After making changes, push via VS Code Source Control:
1. Stage all files (click **+** next to Changes)
2. Type a commit message
3. Click **Commit**, then **Sync Changes**

Or in the terminal:
```sh
git add .
git commit -m "describe change"
git push
```
GitHub Pages redeploys automatically within ~1 minute.

### .gitignore
The following are excluded from git:
- `node_modules/`
- `flashcards-backend/flashcards.db` (database — never commit this)
- `_ul`

## How to Run

1. **Start the backend** — double-click `start-server.bat`, or in a terminal:
   ```sh
   cd flashcards-backend
   npm start
   ```
   Keep this terminal open. The server runs on port 3001.

2. **Open the app** — double-click `index.html` in File Explorer, or:
   ```sh
   # Windows (PowerShell)
   Invoke-Item 'index.html'
   ```

3. **Admin panel** — open `admin.html` in a browser (server must be running).

## How to Test

No automated tests. Manual verification:

1. Start the backend, open `index.html`, register an account
2. Create a deck, add cards, study them — rate Easy/Okay/Hard and verify cards get scheduled out
3. Re-open the study session — Easy cards should not reappear until their due date
4. Test "All caught up" screen when no cards are due; verify "Next review in X days" is correct
5. Test keyboard shortcuts: arrow keys (prev/next), space (reveal answer), 1/2/3 (Easy/Okay/Hard), escape (back)
6. Test mobile swipe: swipe left/right to navigate cards
7. Refresh the page — all data should persist (check both localStorage and backend)
8. Open `admin.html` — verify users appear, test password reset and delete
9. Check browser console for errors

## Known Pitfalls

### ID Type Mismatch (fixed 2026-03-21)
SQLite returns integer IDs but HTML `onclick` handlers always pass arguments as strings. Strict `===` equality between `3` and `'3'` is `false`, which silently breaks card/deck lookups.

**Fix applied:** Every function that receives an ID from an onclick handler now starts with `id = Number(id)`:
`selectDeck`, `deleteDeck`, `renameDeck`, `deleteCard`, `editCard`, `saveCardEdit`, `goToCard`.

**Rule for future work:** Always add `id = Number(id)` when writing new functions that receive IDs from onclick attributes. Never use `===` to compare an ID received from HTML with one from the backend without normalising the type first.

### CORS with file:// Origin (fixed 2026-03-21)
Chrome sends `Origin: "null"` (the string `"null"`) for requests from `file://` pages. The `cors` npm package crashes (500) when the origin function calls `callback(null, true)` for this case. The `cors` package was replaced with a custom middleware in `server.js` that simply reflects the `Origin` header back:

```js
app.use((req, res, next) => {
  const origin = req.headers.origin;
  res.setHeader('Access-Control-Allow-Origin', origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});
```

Do not replace this with the `cors` package — it will break file:// access.

### Auth Error Messages
The `api()` helper returns `null` for any non-2xx response, so error bodies are lost. The register/login handler bypasses `api()` and uses raw `fetch()` directly so server messages like "Username already taken" can be shown to the user.

## Additional Documentation

When working on specific topics, check these files for detailed patterns:

- `.claude/docs/architectural_patterns.md` -- State management, rendering, persistence, view routing, and UI conventions used throughout the app
