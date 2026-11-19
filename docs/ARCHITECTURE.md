# Архітектура Movie Night Picker

Стан на 19.11.2026 (коміт `f79bc33`). Документ описує, як проєкт влаштований
зараз, які в ньому слабкі місця і до якої структури варто прийти.

## 1. Технології

| Шар | Що використано |
|---|---|
| Збірка | Vite 8, TypeScript 7 |
| UI | React 19, Tailwind CSS 4 |
| Маршрутизація | React Router 7 (`BrowserRouter`, без data router) |
| Серверний стан | TanStack Query 5 |
| Клієнтський стан | власні сховища на `useSyncExternalStore` |
| Дані | TMDB API (фільми), YouTube IFrame API (трейлери) |
| Якість | oxlint; тестів немає |

## 2. Поточна структура

```
src/
├─ main.tsx              точка входу, QueryClient, BrowserRouter
├─ App.tsx               маршрути + сторінка 404
├─ index.css             токени теми, анімації, утиліти Tailwind
├─ api/tmdb.ts           HTTP-клієнт, типи, усі запити, помилки, політика повторів, вибір відео
├─ lib/youtube.ts        типи й завантажувач YouTube IFrame API
├─ store/                favorites, theme, headerTitle (кожне — свій pub/sub)
├─ hooks/                useDebounce, useInfiniteScroll, useGlidingHighlight,
│                        useHeaderScroll, useMovieDetails, useMovieVideo
├─ components/           усе разом: макет, шапка, картки, пошук, плеєри, рулетка
│  └─ ui/                Button, Dropdown, Container, EmptyState, Logo, SectionHeading, icons
└─ pages/                HomePage, MoviePage, WatchlistPage
```

Розмір: 37 файлів, близько 3 900 рядків. Найбільші файли: `SearchPanel` (397),
`WatchlistPage` (339), `HeroVideo` (326), `MoviePage` (316), `YouTubePlayer` (260).
Бандл: 354 KB JS (109 KB gzip), один чанк.

## 3. Як ходять дані

```mermaid
flowchart LR
  TMDB[(TMDB API)] --> tmdb[api/tmdb.ts]
  tmdb --> RQ[TanStack Query cache]
  RQ --> Pages[pages/*]
  RQ --> Search[SearchPanel]
  YT[(YouTube)] --> ytlib[lib/youtube.ts] --> Player[YouTubePlayer]
  Player --> HeroVideo & MovieCardVideo
  LS[(localStorage)] <--> favorites[store/favorites]
  favorites --> Header & Cards & WatchlistPage
  URL[(адреса ?search=…)] <--> Layout --> Search
```

- **Серверні дані** йдуть тільки через TanStack Query; ключі: `['movies', …]`,
  `['movie', id]`, `['videos', id]`, `['genres']`.
- **Обране й тема** живуть у модульних змінних, зберігаються в `localStorage`,
  компоненти підписуються через `useSyncExternalStore`.
- **Стан пошуку** (відкрито, запит, фільтри) живе в адресі сторінки.
- **Назва в шапці** передається зі сторінки фільму через глобальне сховище
  `headerTitle`.

## 4. Рев'ю

Позначки: 🔴 варто зробити першим, 🟡 помітно покращить, 🟢 дрібниця.

### 4.1. Архітектура

1. 🔴 **`api/tmdb.ts` робить п'ять різних справ**: HTTP-клієнт, типи TMDB, запити,
   класи помилок разом із політикою повторів для React Query, і бізнес-логіку
   вибору відео (`pickVideoKeys`). Розділити на `http.ts`, `types.ts`, `movies.api.ts`,
   `movies.queries.ts`, а вибір відео перенести до відео-фічі.
2. 🔴 **Немає єдиного місця для запитів.** `queryKey`, `staleTime` і
   `retry: shouldRetry` повторено 7 разів у 5 файлах. Стандарт TanStack Query v5 —
   фабрика `queryOptions()` (`movieQueries.detail(id)`, `movieQueries.discover(filters)`)
   плюс `defaultOptions` у `QueryClient` для `staleTime` і `retry`.
3. 🔴 **Сторінки «знають» одна про одну.** Те, на яких маршрутах є банер, прописано
   в `Layout` (відступ) і в `Header` (темна шапка) окремо, з перевіркою кількості
   обраних в обох місцях. У React Router це вирішує `handle` маршруту + `useMatches()`:
   маршрут сам каже `{ hero: true }`, а макет лише читає.
4. 🟡 **Доменний тип живе в сховищі.** `MovieSummary` оголошено в
   `store/favorites.ts`, і його імпортують картки, сітки, пошук. Типи фільму мають
   жити поруч з API фільмів.
5. 🟡 **Протоколи UI розмазані по `Layout`.** Логіка «пошук живе в адресі»
   (`openSearch`, `closeSearch`, `openedHere`) сидить у макеті, а читання фільтрів —
   у `SearchPanel`. Це одна відповідальність: хук `useSearchPanel()`.
6. 🟡 **Знімки TMDB без адаптера.** Компоненти працюють напряму з `snake_case`
   полями TMDB (`poster_path`, `vote_average`). Практика — перетворювати відповідь
   у власну модель на межі API (`toMovie()`), тоді зміна API торкається одного файлу.
7. 🟡 **Немає меж помилок і розділення коду.** Збій рендеру будь-якого компонента дає
   білий екран; увесь застосунок — один чанк. Data router (`createBrowserRouter`) дає
   `errorElement`, `lazy` для маршрутів і `ScrollRestoration` з коробки.
8. 🟢 **Побічні ефекти під час імпорту.** `favorites.ts` вішає слухача на `window`, а
   `theme.ts` читає DOM уже при імпорті модуля — це заважатиме тестам.

### 4.2. Повторюваний код

| Що повторюється | Де | Що зробити |
|---|---|---|
| Кадр із кіносмугами (фон, градієнти, дві смуги) | HeroVideo, MoviePage, WatchlistPage | компонент `LetterboxHero` |
| Рядок «тайм-коду» (рік — тривалість — ★ рейтинг) | 6 файлів | компонент `MovieMeta` |
| `pad()`, `formatRuntime()`, рік, рейтинг | 2–6 файлів | `shared/lib/format.ts` |
| Вибір картинки «кадр або постер» | MovieCard, PickerReel, WatchlistPage | `getMovieImage(movie, size)` |
| Сховище з `listeners` + `useSyncExternalStore` | favorites, theme, headerTitle | `createStore()` на 15 рядків |
| Блокування прокрутки + закриття на Esc | SearchPanel, PickerReel | хук `useModal()` |
| Затримка наведення + перевірка миші | MovieCard, WatchlistPage | хук `useHoverIntent()` |
| `matchMedia` (зменшений рух, наведення) | 4 файли | хук `useMediaQuery()` |
| Нескінченний список: запит, прибирання дублів, датчик, «Load more», помилка | HomePage, SearchPanel | хук `useMovieFeed()` |
| Список із ковзною підсвіткою (ref, `li` підсвітки, обробники) | SearchPanel, WatchlistPage | компонент `GlidingList` |
| Класи «скляної» і «золотої» кнопки | 10+ місць | варіанти `Button` (`glass`, `cta`) |
| Перекриття класів через `h-12!`, `px-6!` | 4 файли | `tailwind-merge` у `buttonStyles` |

За моєю оцінкою, це прибирає 350–500 рядків (10–13% коду) і робить кожен із
найбільших файлів удвічі коротшим.

### 4.3. Функції й хуки

- 🟡 `useMovieDetails` тягне для кожного збереженого фільму повну відповідь з акторами
  й відео, хоча обраному потрібні лише тривалість і жанри. Кеш спільний зі сторінкою
  фільму, тож це свідомий компроміс — але варто знати.
- 🟡 `WatchlistPage.remove` запускає `setTimeout` без очищення при розмонтуванні.
- 🟢 У `Header` три коментарі поспіль описують одне й те саме (два застарілі).
- 🟢 Заглушка банера на головній (`h-[85svh] min-h-[32rem]`) дублює `HERO_HEIGHT`.
- 🟢 Золотий колір на зображеннях задано трьома способами: токен `accent`,
  клас `amber-400` і `#f5b83d` у SVG. Потрібен окремий токен `--color-gold`, що не
  залежить від теми.

### 4.4. Надійність і якість

- 🔴 **Тестів немає.** Мінімум: Vitest + Testing Library для `format.ts`,
  `readFilters`, `pickVideoKeys`, сховища обраного; MSW для запитів TMDB.
- 🟡 **`strict` у `tsconfig` не вказано явно.** Додати `"strict": true` і
  `"noUncheckedIndexedAccess": true` — друге одразу знайде місця на кшталт
  `movies[index]`, де значення може не бути.
- 🟡 **Дані з `localStorage` і адреси не перевіряються схемою.** `read()` у обраному
  довіряє будь-якому масиву. `zod` (або `valibot`) дає одну перевірку для
  `localStorage`, параметрів адреси й змінних середовища.
- 🟢 Немає Prettier, pre-commit перевірок і CI.

## 5. Цільова структура

Мета — щоб за назвою папки було зрозуміло, що в ній лежить, і щоб залежності йшли
лише в один бік: `app → pages → features → entities → shared`.

```
src/
├─ app/                      усе, що збирає застосунок докупи
│  ├─ main.tsx
│  ├─ router.tsx             createBrowserRouter, lazy-сторінки, handle { hero }
│  ├─ providers.tsx          QueryClient з defaultOptions
│  └─ styles/index.css
│
├─ pages/                    тонкі сторінки: лише компонують блоки
│  ├─ home/                  HomePage.tsx, HeroVideo.tsx
│  ├─ movie/                 MoviePage.tsx, MovieCredits.tsx, CastStrip.tsx
│  ├─ watchlist/             WatchlistPage.tsx, ProgrammeRow.tsx
│  └─ not-found/NotFoundPage.tsx
│
├─ features/                 самостійні можливості
│  ├─ search/                SearchPanel, useSearchPanel, filters.ts
│  ├─ watchlist/             store.ts, FavoriteButton, PickerReel
│  ├─ video/                 youtube.ts, YouTubePlayer, MovieCardVideo,
│  │                         TrailerPlayer, useMovieVideo, pickVideoKeys.ts
│  └─ theme/                 store.ts, ThemeToggle
│
├─ entities/
│  └─ movie/                 усе про фільм
│     ├─ api.ts              запити до TMDB
│     ├─ queries.ts          queryOptions-фабрика, useMovieFeed
│     ├─ model.ts            типи + toMovie(), getMovieImage()
│     └─ ui/                 MovieCard, MovieGrid, MovieMeta
│
├─ widgets/                  великі блоки макета
│  └─ layout/                Layout, Header, Footer
│
└─ shared/                   нічого не знає про фільми
   ├─ api/http.ts            request(), помилки, політика повторів
   ├─ ui/                    Button (+glass, cta), Dropdown, LetterboxHero,
   │                         GlidingList, Container, EmptyState, Logo, icons
   ├─ hooks/                 useDebounce, useInfiniteScroll, useGlidingHighlight,
   │                         useHeaderScroll, useHoverIntent, useMediaQuery, useModal
   └─ lib/                   format.ts, createStore.ts, cn.ts
```

Додатково:
- **Аліаси імпортів** (`@/shared/ui/Button` замість `../../components/ui/Button`).
- **Публічні входи фіч** (`features/search/index.ts`), щоб сторінки не лізли у
  внутрішні файли.
- **Перевірка меж** лінтером (наприклад, `eslint-plugin-boundaries`), щоб правило
  «тільки вниз» не трималося на дисципліні.

## 6. Порядок робіт

1. `shared/lib`: `format.ts`, `createStore.ts`, `cn.ts` + `tailwind-merge`; перевести
   на них сховища й форматування. Без змін поведінки.
2. `entities/movie`: розділити `tmdb.ts`, `queryOptions`-фабрика, `defaultOptions`,
   `useMovieFeed`, `MovieMeta`, `getMovieImage`.
3. Спільні UI: `LetterboxHero`, `GlidingList`, варіанти `Button`; хуки `useModal`,
   `useHoverIntent`, `useMediaQuery`.
4. Перенести файли в цільову структуру, додати аліаси.
5. Data router: `handle { hero }`, `lazy`, `errorElement`, `ScrollRestoration`.
6. `strict` + `noUncheckedIndexedAccess`, Vitest для чистих функцій і сховищ.

Кожен крок — окремий коміт, після кожного застосунок працює як раніше.
