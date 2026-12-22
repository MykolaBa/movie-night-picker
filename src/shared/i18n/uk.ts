import type { Dictionary } from './en'

const rules = new Intl.PluralRules('uk')

// 1 фільм, 3 фільми, 12 фільмів.
function plural(count: number, one: string, few: string, many: string) {
  const form = rules.select(count)

  return form === 'one' ? one : form === 'few' ? few : many
}

export const uk: Dictionary = {
  nav: {
    main: 'Головне меню',
    back: 'Назад',
    toTop: 'Догори',
    search: 'Пошук і фільтри',
    watchlist: 'Мій список',
    saved: count =>
      `${count} ${plural(count, 'збережений фільм', 'збережені фільми', 'збережених фільмів')}`,
    lightTheme: 'Увімкнути світлу тему',
    darkTheme: 'Увімкнути темну тему',
  },
  home: {
    nowShowing: 'Сьогодні на екрані',
    viewDetails: 'Про фільм',
    playTrailers: 'Увімкнути трейлери',
    pauseTrailers: 'Зупинити трейлери',
    soundOn: 'Увімкнути звук',
    soundOff: 'Вимкнути звук',
    featured: 'Фільми на банері',
    popularEyebrow: 'Частина 01 — Програма вечора',
    popular: 'Популярне зараз',
    loadMore: 'Показати ще',
    loading: 'Завантажуємо…',
  },
  movie: {
    feature: 'Повний метр',
    watchTrailer: 'Дивитися трейлер',
    poster: title => `Постер: ${title}`,
    noPoster: 'Немає постера',
    noPhoto: 'Немає фото',
    storyEyebrow: 'Частина 01 — Сюжет',
    story: 'Про що фільм',
    noOverview: 'Опису поки немає.',
    castEyebrow: 'Частина 03 — Актори',
    cast: 'Перед камерою',
    trailerEyebrow: 'Частина 04 — Трейлер',
    trailer: 'Зараз на екрані',
    watchOnYouTube: 'Дивитися на YouTube',
    credits: {
      director: 'Режисер',
      starring: 'У ролях',
      released: 'Прем’єра',
      runtime: 'Тривалість',
      genres: 'Жанри',
      rating: 'Рейтинг',
    },
    notFound: 'Фільм не знайдено',
    notFoundText: 'Можливо, його видалили або в посиланні помилка.',
  },
  watch: {
    eyebrow: 'Частина 02 — Сеанси',
    title: 'Де подивитися',
    country: 'Країна',
    subscription: 'За підпискою',
    free: 'Безкоштовно',
    rentOrBuy: 'Оренда чи купівля',
    premiere: 'Кінопрем’єра в країні',
    nowhere:
      'Поки невідомо жодного сервісу з цим фільмом у жодній країні. Можливо, він надто новий або його немає в даних.',
    elsewhere: (countries, more) =>
      `У сервісах цієї країни фільму, схоже, немає. Він є тут: ${countries}${more ? ` і ще ${more} ${plural(more, 'країна', 'країни', 'країн')}` : ''}.`,
    search: 'Пошукати на',
    via: 'Сервіси відкриваються через сторінку TMDB, а з неї — одразу фільм.',
    source: 'Дані:',
  },
  watchlist: {
    title: 'Мій список',
    programme: 'Програма вечора',
    films: count => plural(count, 'фільм', 'фільми', 'фільмів'),
    intro: 'Важко обрати? Рулетка вибере фільм на вечір.',
    pick: 'Обери за мене',
    order: 'Порядок показу',
    add: 'Додати до списку',
    remove: 'Прибрати зі списку',
    removeFilm: title => `Прибрати зі списку: ${title}`,
    empty: 'Програма порожня',
    emptyText: 'Зберігай фільми закладкою, і вони чекатимуть тут на вечір кіно.',
    sort: {
      added: 'За додаванням',
      rating: 'За рейтингом',
      runtime: 'Спершу короткі',
      newest: 'Спершу нові',
    },
  },
  picker: {
    dialog: 'Вибір фільму на вечір',
    rolling: 'Крутимо плівку…',
    pick: 'Фільм на вечір',
    watch: 'Дивитися сьогодні',
    again: 'Крутити ще раз',
    close: 'Закрити',
  },
  mood: {
    eyebrow: 'Кастинг — Фільм на вечір',
    title: 'Що подивитися сьогодні?',
    question: 'Чого хочеться?',
    moods: {
      laugh: 'Посміятися',
      thrill: 'Полоскотати нерви',
      cozy: 'Чогось затишного',
      think: 'Подумати',
      cry: 'Поплакати',
      action: 'Драйву',
    },
    timeQuestion: 'Скільки є часу?',
    times: { any: 'Скільки завгодно', 120: 'До 2 годин', 90: 'До 1,5 години' },
    another: 'Інший фільм',
    empty: 'Нічого не підійшло. Спробуй інший настрій або більше часу.',
    byMood: 'Підібрати за настроєм',
  },
  search: {
    dialog: 'Пошук фільмів',
    placeholder: 'Знайти фільм…',
    field: 'Назва фільму',
    close: 'Закрити пошук',
    genre: 'Жанр',
    allGenres: 'Усі жанри',
    year: 'Рік виходу',
    anyYear: 'Будь-який рік',
    sortBy: 'Сортування',
    bestMatch: 'Найкращий збіг',
    sort: {
      popular: 'Популярні',
      top_rated: 'За рейтингом',
      newest: 'Спершу нові',
    },
    found: count => `Показано ${count} ${plural(count, 'фільм', 'фільми', 'фільмів')}`,
    empty: 'Нічого не знайдено. Спробуй іншу назву або менше фільтрів.',
  },
  errors: {
    loading: 'Не вдалося завантажити фільми.',
    tryAgain: 'Спробувати ще раз',
    browse: 'До фільмів',
    page: 'Щось пішло не так',
    pageText: 'Не вдалося показати цю сторінку.',
    reload: 'Перезавантажити сторінку',
    notFound: 'Сторінку не знайдено',
    notFoundText: 'Такої сторінки немає.',
  },
  footer: {
    filmData: 'Дані фільмів',
    trailers: 'Трейлери',
    builtWith: 'Зроблено на',
    end: 'кінець',
  },
  units: {
    runtime: (hours, minutes) =>
      [hours && `${hours} год`, minutes && `${minutes} хв`].filter(Boolean).join(' '),
  },
}
