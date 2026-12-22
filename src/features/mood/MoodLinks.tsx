import { Link } from 'react-router-dom'
import { useText } from '@/shared/i18n'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { MOODS } from './moods'

// The moods as links: one press leads to a film.
export function MoodLinks() {
  const text = useText()

  return (
    <ul className="flex flex-wrap gap-2">
      {MOODS.map(mood => (
        <li key={mood}>
          <Link to={`/pick?mood=${mood}`} className={buttonStyles({ variant: 'secondary' })}>
            {text.mood.moods[mood]}
          </Link>
        </li>
      ))}
    </ul>
  )
}
