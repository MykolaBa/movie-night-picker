import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useState } from 'react'
import { addMinutes } from '@/features/evening/argument'
import { castBill } from '@/features/evening/castBill'
import type { Member } from '@/features/evening/castBill'
import type { Role } from '@/features/evening/roles'
import { getRoles } from '@/features/evening/criteria'
import type { Scenario } from '@/features/evening/scenario'
import { useNow } from '@/shared/hooks/useNow'
import { useText } from '@/shared/i18n'
import { cn } from '@/shared/lib/cn'
import { formatRuntime, formatTime } from '@/shared/lib/format'
import { Button } from '@/shared/ui/Button'
import { Container } from '@/shared/ui/Container'
import { ErrorMessage } from '@/shared/ui/ErrorMessage'
import { FilmLeader } from './FilmLeader'
import { useEveningServices } from './useEveningServices'

// The least time the screen stays, so that it never just flashes by.
const MIN_MS = 900

interface Props {
  scenario: Scenario
  onDone: (members: Member[]) => void
  onGiveTime: (time: number) => void
  onChangeScript: () => void
}

// The house lights go down while films are found for the roles. If there are
// none for this script, it says so here.
export function CastingStep({ scenario, onDone, onGiveTime, onChangeScript }: Props) {
  const text = useText()
  const now = useNow()
  const queryClient = useQueryClient()
  const services = useEveningServices(scenario)
  // Roles that already have their film.
  const [ready, setReady] = useState<Role[]>([])

  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['bill', scenario, services],
    queryFn: async () => {
      setReady([])

      const [bill] = await Promise.all([
        castBill(queryClient, scenario, {
          services,
          onCast: role => setReady(current => [...current, role]),
        }),
        new Promise(resolve => setTimeout(resolve, MIN_MS)),
      ])

      return bill
    },
    // The same script gets a different bill next time.
    gcTime: 0,
    // Each request inside has its own retries.
    retry: false,
  })
  const members = data?.members
  const finish = useEffectEvent(onDone)

  useEffect(() => {
    if (members && members.length > 0) {
      finish(members)
    }
  }, [members])

  const enough = data?.enoughTime
  const isNobody = members?.length === 0

  return (
    <div data-theme="dark" className="flex min-h-svh items-center bg-black py-24 text-white">
      <Container className="w-full">
        {error && !isFetching ? (
          <ErrorMessage error={error} onRetry={() => refetch()} />
        ) : isNobody ? (
          <div role="status" className="mx-auto max-w-2xl text-center">
            <h1 className="type-section">
              {enough ? text.evening.tooShort(formatRuntime(scenario.time) ?? '') : text.evening.nobody}
            </h1>
            <p className="mt-3 text-pretty text-lg text-white/90">
              {enough
                ? text.evening.tooShortText(
                    text.evening.after[scenario.after].toLowerCase(),
                    formatRuntime(enough) ?? '',
                    formatTime(addMinutes(now, enough)),
                  )
                : text.evening.nobodyText}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {enough && (
                <Button variant="cta" size="lg" onClick={() => onGiveTime(enough)}>
                  {text.evening.give(formatRuntime(enough) ?? '')}
                </Button>
              )}
              <Button variant="glass" size="lg" onClick={onChangeScript}>
                {text.evening.changeScript}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-8 text-center">
            <FilmLeader />
            <div role="status">
              <h1 className="type-section">{text.evening.casting}</h1>
            </div>
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              {getRoles(scenario).map(role => (
                <li
                  key={role}
                  className={cn(
                    'type-label transition-colors duration-300',
                    ready.includes(role) ? 'text-gold' : 'text-white/60',
                  )}
                >
                  {text.evening.roles[role]}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Container>
    </div>
  )
}
