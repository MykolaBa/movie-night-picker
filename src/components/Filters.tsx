import { SORT_OPTIONS } from '../api/tmdb'
import type { DiscoverFilters, Genre, SortKey } from '../api/tmdb'
import { Chip } from './ui/Chip'

interface Props {
  genres: Genre[]
  filters: DiscoverFilters
  onChange: (patch: Partial<DiscoverFilters>) => void
}

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: CURRENT_YEAR - 1949 }, (_, index) =>
  String(CURRENT_YEAR - index),
)

const SELECT =
  'h-9 cursor-pointer rounded-full bg-surface px-3 text-sm font-medium text-ink ring-1 ring-line hover:ring-accent'

export function Filters({ genres, filters, onChange }: Props) {
  return (
    <div className="space-y-4">
      <div
        className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:-mx-6 sm:px-6"
        role="group"
        aria-label="Genre"
      >
        <Chip active={!filters.genre} onClick={() => onChange({ genre: '' })}>
          All genres
        </Chip>

        {genres.map(genre => {
          const id = String(genre.id)

          return (
            <Chip
              key={genre.id}
              active={filters.genre === id}
              onClick={() => onChange({ genre: filters.genre === id ? '' : id })}
            >
              {genre.name}
            </Chip>
          )
        })}
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={filters.year}
          onChange={event => onChange({ year: event.target.value })}
          aria-label="Release year"
          className={SELECT}
        >
          <option value="">Any year</option>
          {YEARS.map(year => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>

        <select
          value={filters.sort}
          onChange={event => onChange({ sort: event.target.value as SortKey })}
          aria-label="Sort by"
          className={SELECT}
        >
          {Object.entries(SORT_OPTIONS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
