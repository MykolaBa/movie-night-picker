import { Link } from 'react-router-dom'
import { useText } from '@/shared/i18n'
import { buttonStyles } from '@/shared/ui/buttonStyles'
import { ENDINGS } from './scenario'

// The endings as links: one press starts a script with that answer in it.
export function EndingLinks() {
  const text = useText()

  return (
    <ul className="flex flex-wrap gap-2">
      {ENDINGS.map(ending => (
        <li key={ending}>
          <Link to={`/pick?after=${ending}`} className={buttonStyles({ variant: 'secondary' })}>
            {text.evening.after[ending]}
          </Link>
        </li>
      ))}
    </ul>
  )
}
