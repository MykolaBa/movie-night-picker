# Архітектура Movie Night Picker

Стан на 19.11.2026 після рефакторингу (коміти `8059b98` → `a40a922`).

## 1. Технології

| Шар | Що використано |
|---|---|
| Збірка | Vite 8, TypeScript 7 (`strict`, `noUncheckedIndexedAccess`) |
| UI | React 19, Tailwind CSS 4 |
| Маршрутизація | React Router 7, data router (`createBrowserRouter`) |
| Серверний стан | TanStack Query 5, фабрика `queryOptions` |
| Клієнтський стан | `createStore()` на `useSyncExternalStore` |
| Дані | TMDB API (фільми), YouTube IFrame API (трейлери) |
| Якість | oxlint, Vitest (`npm test`), Playwright і axe (`npm run test:e2e`) |

## 2. Структура

Залежності йдуть лише вниз: `app → pages → widgets → features → entities → shared`.
Імпорти через аліас `@/` (`@/shared/ui/Button`).

```
src/
├─ app/                      збирає застосунок докупи
│  ├─ main.tsx               QueryClient (staleTime, retry) + RouterProvider
│  ├─ router.tsx             усі маршрути, handle { hero, filmTitle }, lazy-сторінки
│  ├─ RouteError.tsx         errorElement: збій сторінки всередині макета
│  └─ styles/                index.css: токени теми, анімації
│                            fonts.css: власні шрифти, кирилиця для заголовків
│                            typography.css: ролі тексту (type-hero, type-film…)
│
├─ pages/                    сторінки: компонують блоки нижчих шарів
│  ├─ home/                  HomePage, HeroVideo, MyServices
│  ├─ movie/                 MoviePage, MovieHero, CastStrip
│  ├─ pick/                  PickPage і її екрани: ScenarioStep (+ServicesChoice), BillStep
│  │                         (+SupportingFilm), DuelStep, WinnerStep; FilmBanner
│  ├─ watchlist/             WatchlistPage, ProgrammeRow
│  └─ not-found/             NotFoundPage
│
├─ widgets/                  великі блоки макета
│  ├─ layout/                Layout, Header, headerTitle, routeHandle
│  └─ movie-grid/            MovieGrid (картка + кнопка обраного + прев'ю + де є фільм)
│
├─ features/                 самостійні можливості
│  ├─ search/                SearchPanel, SearchResultRow, useSearchPanel, filters
│  ├─ watchlist/             store, storage (схема + міграція), FavoriteButton,
│  │                         PickerReel, sortWatchlist
│  ├─ video/                 youtube, YouTubePlayer, TrailerPlayer, MovieCardVideo,
│  │                         useMovieVideo, pickVideoKeys
│  ├─ evening/               «Афіша вечора»: scenario (відповіді), roles, criteria
│  │                         (сценарій і роль → пошук у TMDB), castBill (добір фільмів),
│  │                         argument (чому цей фільм), duel (правила гри), address
│  │                         (усе це в адресі), ChoiceGroup, TimeSlider, ScriptSheet,
│  │                         EndingLinks
│  ├─ where-to-watch/        WhereToWatch, region (країна), RegionMenu, useCountryNames,
│  │                         premiere, searchLinks; «Є на моїх сервісах»: services (правила),
│  │                         myServices (вибір відвідувача), useServicesHere, ServicePicker, WatchStatusLine
│  └─ theme/                 store, switchTheme (сторінка розходиться пелюстками затвора), shutter (малює їх)
│
├─ entities/movie/           усе про фільм
│  ├─ model.ts               власна модель (camelCase), toSummary(), getMovieImage()
│  ├─ dto.ts                 valibot-схеми відповідей TMDB → модель (єдине місце з полями TMDB)
│  ├─ api.ts                 запити до TMDB, кожен зі своєю схемою
│  ├─ queries.ts             movieQueries.*, useMovieFeed, useMovieDetails
│  └─ ui/                    MovieCard (слоти action / footer / renderPreview), MovieMeta
│
├─ shared/                   нічого не знає про фільми
│  ├─ api/tmdb.ts            request(), IMAGE_URL, помилки, shouldRetry
│  ├─ ui/                    Button (+variants), Dropdown, LetterboxHero, GlidingList,
│  │                         CreditsList, Container, EmptyState, ErrorMessage, Logo, icons
│  ├─ i18n/                  language: вибрана мова; en, uk: словники текстів, useText()
│  ├─ hooks/                 useModal, useHoverIntent, useMediaQuery, useDebounce,
│  │                         useInfiniteScroll, useGlidingHighlight, useHeaderScroll
│  └─ lib/                   format, createStore, cn, nonEmpty
│
└─ test/fixtures.ts          фабрики movie() і video() для тестів
```

Тести лежать поруч із кодом: `format.test.ts`, `createStore.test.ts`,
`filters.test.ts`, `pickVideoKeys.test.ts`, `sortWatchlist.test.ts`.

Тести в браузерах лежать окремо, бо перевіряють сайт цілком, а не один файл:

```
e2e/
├─ tmdb.ts                   підставний TMDB: вигадані фільми у форматі справжнього API
├─ test.ts                   спільне для всіх: підставний TMDB, жодних помилок на сторінці
├─ browse.e2e.ts             головна, сторінка фільму, мова й тема, помилки
├─ search.e2e.ts             пошук і фільтри, зокрема самою клавіатурою
├─ services.e2e.ts           «Є на моїх сервісах» і пошук на MEGOGO
├─ watchlist.e2e.ts          список і «Обери за мене»
├─ evening.e2e.ts            «Афіша вечора» від сценарію до переможця
└─ accessibility.e2e.ts      правила WCAG 2.2 AA (axe) на чотирнадцяти екранах
```

Вони йдуть проти продакшн-збірки в Chrome, Firefox і WebKit (рушій Safari). Без них
сайт не публікується. Чого вони не бачать: справжнього TMDB, YouTube і справжніх телефонів.

## 3. Як ходять дані

```mermaid
flowchart LR
  TMDB[(TMDB API)] --> http[shared/api/tmdb.ts] --> api[entities/movie/api.ts]
  api --> Q[movieQueries.*] --> RQ[TanStack Query cache]
  RQ --> Pages[pages/*] & Search[features/search]
  YT[(YouTube)] --> Player[features/video] --> HeroVideo & MovieCardVideo
  LS[(localStorage)] <--> WL[features/watchlist/store] --> Header & Cards & WatchlistPage
  URL[(адреса ?search=…)] <--> useSearchPanel --> Search
  Router[app/router handle] --> Layout & Header
```

- **Серверні дані** йдуть тільки через `movieQueries.*`. Ключі, `staleTime` і
  `retry` задано в одному місці.
- **Межа API.** `request(path, schema)` перевіряє кожну відповідь схемою з `dto.ts`
  і віддає вже модель застосунку. Поля, які TMDB інколи не надсилає, отримують
  значення за замовчуванням. Якщо форма відповіді інша, кидається
  `InvalidResponseError`, і запит не повторюється.
- **localStorage** теж перевіряється схемою (`watchlist/storage.ts`). Старий формат
  зі snake_case-полями мігрує автоматично, биті записи відкидаються поодинці.
- **Обране й тема** живуть у `createStore()`. Обране синхронізується між вкладками
  через подію `storage`.
- **Мова** живе в `shared/i18n/language.ts` і входить у ключ кожного запиту, тож
  після перемикання дані завантажуються заново. Форму словника задає `en.ts`:
  якщо в `uk.ts` чогось бракує, збірка не пройде.
- **Фільми без перекладу.** TMDB віддає назву мовою оригіналу; `api.ts` підставляє
  англійську. Українські трейлери йдуть першими, якщо вони є.
- **Стан пошуку** живе в адресі: кнопка «Назад» повертає відкриту панель з тими
  самими фільтрами.
- **Афіша вечора.** `criteria.ts` перетворює сценарій і роль на пошук у TMDB
  (жанри, ключові слова, тривалість, оцінка, кількість голосів, роки). `castBill`
  бере для кожної ролі випадковий фільм зі знайдених і сам перевіряє тривалість:
  фільтр TMDB пропускає фільми, довші на годину й більше. Якщо на головну роль
  нікого немає, він шукає, скільки часу вистачило б. Поки він працює, видно екран
  кастингу (порожній `films=` в адресі): ролі загоряються, щойно знайдено фільм.
  З відповіддю «З моїх сервісів» кожна роль шукає спершу там, а якщо нікого немає,
  то серед усіх фільмів. В адресі є лише `where=mine`: самі сервіси в кожного свої,
  з `myServices`.
- **Дуель** не має власного стану: `playDuel(фільми, ходи)` щоразу обчислює її з
  рядка на кшталт `01`. Сценарій, афіша й ходи лежать в адресі
  (`/pick?who=two&after=love&time=120&films=lead-…_dark-…&duel=01`), тож кнопка
  «Назад» скасовує хід, а посиланням можна поділитися.
- **Сторінка про себе** повідомляє через `handle` маршруту: чи є в неї банер, чи
  показувати назву фільму в шапці. `Layout` і `Header` більше не перевіряють шляхи.

## 4. Що змінилося

| | До | Після |
|---|---|---|
| Файлів коду | 36 | 60 (+7 тестів) |
| Рядків коду (без тестів) | 3 880 | 4 230 |
| з них коментарів / імпортів | 230 / 146 | 310 / 244 |
| Найбільший файл | SearchPanel, 397 | HeroVideo, 281 |
| Сторінки | 316–339 рядків | 121–156 рядків |
| Тести | 0 | 28 |
| JS-бандл | 354 KB (109 gzip), 1 чанк | 399 KB (127 gzip): vendor 111 + застосунок 16, плюс 2 ліниві сторінки по 3 |

Загальний обсяг **не зменшився**. Дубльовану логіку прибрано (кадр зі смугами,
рядок тайм-коду, модалки, наведення, списки з підсвіткою, сховища, форматування).
Але звільнене місце пішло на нове:
- межі помилок, лінива загрузка, тести;
- більше файлів, а отже більше рядків імпорту;
- коментарі до нових модулів.

Бандл виріс на 18 KB gzip, переважно через data router React Router. Він дає
`errorElement`, `handle` і ліниві сторінки. `tailwind-merge` (9 KB gzip) потім прибрано:
кнопки й контейнер мають явні опції (`variant`, `size`, `shape`, `icon`, `width`),
а `cn()` лише склеює класи. Бібліотеки винесено в окремий чанк `vendor`, тож після
деплою браузер перезавантажує лише 16 KB коду застосунку.

Частку кожного пакета в головному чанку (мініфіковано): react-dom 202 KB,
react-router 90 KB, TanStack Query 37 KB, valibot 5 KB, власний код близько 45 KB.

## 5. Що ще варто зробити

- ✅ **Адаптер TMDB і перевірка схемою** зроблено: `entities/movie/dto.ts`,
  `features/watchlist/storage.ts` (valibot). Фільтри з адреси перевіряє `readFilters`.
- ✅ **Тести в браузерах** зроблено: `e2e/` (Playwright). Окремі тести компонентів
  після цього майже нічого не додадуть.
- 🟡 **Межі шарів лінтером.** Зараз правило «тільки вниз» тримається на дисципліні.
- 🟢 **Розмір бандла.** Лінивий `YouTubePlayer` не дасть виграшу: головна грає
  трейлер одразу. `PickerReel` уже в лінивому чанку вішліста. Помітно менше могли б
  дати лише заміна React на Preact або відмова від data router. Обидва варіанти зараз
  не варті ризику.
- 🟢 **Прокрутка.** Лишився власний ефект у `Layout`, а не `ScrollRestoration`:
  той з ключем за замовчуванням скидав би прокрутку при відкритті пошуку
  (пошук теж додає запис в історію).
- 🟢 Prettier, pre-commit перевірки.
