# Movie Night Picker

Find a film for tonight: browse what's popular, search and filter, watch the
trailer, save films to a watchlist, and let a slot-machine reel pick one when
you can't decide.

**Live demo: [mykolaba.github.io/movie-night-picker](https://mykolaba.github.io/movie-night-picker/)**

Built with React 19 and TypeScript on the free [TMDB](https://www.themoviedb.org/)
API, with trailers from YouTube. The design borrows from the cinema: letterboxed
2.39:1 frames, timecode-style metadata and "reel" numbering.

![Home page: a popular film in a letterboxed hero](docs/screenshots/home.jpg)

## Features

- **Hero reel.** The home page plays trailers of six popular films one after
  another, with a progress reel. It pauses when scrolled out of view and shows
  a still image for people who prefer reduced motion.
- **Tonight's bill.** Three questions and a time slider write the script of the
  evening; up to five films are cast for it, each in a role (main role, dark
  horse, classic, short, gamble) and with a reason taken from its data. Can't
  decide? The films meet in a duel, two at a time, until one is left. The whole
  game is in the URL, so the Back button takes a choice back. TMDB's own length
  filter is loose, so every film's length is checked. Films on the visitor's own
  services can come first; roles nobody there suits go to films from elsewhere.
- **Search and filters.** Search by title, filter by genre and year, sort by
  popularity, rating or release date. Filters live in the URL, so the browser's
  Back button returns to the same results and a link can be shared.
- **Film pages** with tagline, synopsis, credits, cast and an embedded trailer.
- **Where to watch.** Legal services that have the film in the visitor's
  country, by subscription, free, or to rent and buy.
- **On my services.** Mark your subscriptions once: the home page shows what you
  can start right now, and every card says where its film is.
- **Watchlist** sorted by order added, rating, length or release date, with
  total running time.
- **"Pick for me".** A reel spins through the watchlist and stops on tonight's
  film.
- **Trailer previews.** Resting the mouse on a card plays a short clip.
- **English and Ukrainian**, picked from the browser's language, with a switch in
  the header. Film data, dates and plurals follow the language too, and films
  without a Ukrainian translation fall back to English.
- **Dark and light themes**, picked from the system setting and remembered.
- **Works on phones** from 320 px wide.

| Tonight's bill | Film page |
| --- | --- |
| ![Five films in their roles, each with a reason](docs/screenshots/pick.jpg) | ![Film page with poster and trailer button](docs/screenshots/movie.jpg) |
| **Where to watch** | **Search** |
| ![Services that have the film, by country](docs/screenshots/watch.jpg) | ![Search panel with filters and results](docs/screenshots/search.jpg) |
| **Watchlist** | **Pick for me** |
| ![Watchlist with running order and total time](docs/screenshots/watchlist.jpg) | ![The reel has picked a film](docs/screenshots/picker.jpg) |
| **Popular films** | **Light theme** |
| ![Links into the evening script and a grid of film cards](docs/screenshots/grid.jpg) | ![Film page in the light theme](docs/screenshots/movie-light.jpg) |

The same film page in Ukrainian:

![Film page in Ukrainian](docs/screenshots/ukrainian.jpg)

<p align="center">
  <img src="docs/screenshots/mobile.jpg" alt="Home page on a phone" width="300">
  <img src="docs/screenshots/mobile-pick.jpg" alt="Writing the script of the evening on a phone" width="300">
</p>

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 19, Tailwind CSS 4 |
| Language | TypeScript 7, `strict` and `noUncheckedIndexedAccess` |
| Build | Vite 8 (Rolldown) |
| Routing | React Router 7, data router with lazy routes |
| Server state | TanStack Query 5 |
| Validation | Valibot |
| Client state | Small stores on `useSyncExternalStore` |
| Tests | Vitest, Playwright, axe |
| Lint | Oxlint |
| Data | TMDB API, YouTube IFrame API |

## How it's built

The code is split into layers, and each layer imports only from the layers
below it:

```
src/
├─ app/        router, entry point, global styles
├─ pages/      home, movie, pick, watchlist, not-found
├─ widgets/    layout, header, movie grid
├─ features/   search, evening, where-to-watch, watchlist, video, theme
├─ entities/   movie: model, API schemas, requests, cards
└─ shared/     UI kit, hooks, utilities; knows nothing about films
```

A few decisions worth a look:

- **Validated API boundary.** Every TMDB response is parsed with a Valibot
  schema and turned into the app's own camelCase model in one place
  ([`entities/movie/dto.ts`](src/entities/movie/dto.ts)). Missing or null
  fields get defaults; a response in an unexpected shape becomes a typed error
  that is not retried.
- **One query factory.** Query keys, cache times and retry rules are defined
  once in [`entities/movie/queries.ts`](src/entities/movie/queries.ts).
- **State in the URL.** The search panel, its query and filters are part of the
  address, not component state.
- **Routes describe their pages.** Each route says in its `handle` whether its
  page opens with a hero image, and the layout reads that instead of matching
  paths. Film and watchlist pages load on demand, and a failing page shows an
  error inside the layout instead of a blank screen.
- **Safe storage.** The saved watchlist is checked entry by entry when read, and
  lists saved in an older format are migrated.
- **Components with options, not overrides.** Buttons and layouts take
  `variant`, `size`, `shape` and `layout` options instead of letting callers
  override classes, so class order never matters.

More detail in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Numbers

- **52 browser tests** use the built site as a visitor would. 28 of them run in
  Chrome, Firefox and WebKit (Safari's engine), at desktop and phone sizes; 24
  check twelve screens in both themes against the WCAG 2.2 AA rules axe can test.
- **66 unit tests**, 0 TypeScript errors, 0 lint warnings, 0 known vulnerabilities.
- **130 KB of JavaScript** (gzip) on first load: 112 KB of libraries in their
  own cached file and 18 KB of app code. Film and watchlist pages add about
  3 KB each when opened.
- **Home page LCP 0.5 s** on a production build (measured locally, laptop).

## Getting started

You need Node.js 20.19+ or 22.12+ and a free TMDB API key.

1. Get a key: create a free account on [themoviedb.org](https://www.themoviedb.org/signup),
   then open **Settings → API** and request a developer key.
2. Install and configure:

   ```bash
   npm install
   cp .env.example .env
   ```

   Put your key in `.env`:

   ```
   VITE_TMDB_API_KEY=your_key_here
   ```

   Both the short API key and the long read access token work.
3. Start the dev server:

   ```bash
   npm run dev
   ```

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the unit tests once |
| `npm run test:watch` | Run the unit tests on every change |
| `npm run test:e2e` | Build the site and run the browser tests |
| `npm run lint` | Lint the code |

The browser tests need their browsers downloaded once, with
`npx playwright install`. They need no TMDB key: the films come from
[a small stand-in](e2e/tmdb.ts).

### Deployment

Every push to `main` runs [a GitHub Actions workflow](.github/workflows/deploy.yml)
that lints, tests and builds the app and runs the browser tests, then publishes it to GitHub Pages. The
TMDB key comes from the repository secret `VITE_TMDB_API_KEY`. Pages has no
URL rewrites, so the workflow also copies `index.html` to `404.html`; that lets
direct links such as `/movie/603` open the app. They still answer with status
404, so `/pick` and `/watchlist` also get copies of their own.

## Credits

Film data and images from [TMDB](https://www.themoviedb.org/). This product uses
the TMDB API but is not endorsed or certified by TMDB. Trailers are played from
YouTube. Data on where to watch comes from [JustWatch](https://www.justwatch.com).
