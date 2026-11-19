import { describe, expect, it } from 'vitest'
import { video } from '@/test/fixtures'
import { pickVideoKeys } from './pickVideoKeys'

describe('pickVideoKeys', () => {
  const videos = [
    video({ key: 'clip', type: 'Clip' }),
    video({ key: 'teaser', type: 'Teaser' }),
    video({ key: 'fan-trailer', type: 'Trailer' }),
    video({ key: 'official-trailer', type: 'Trailer', official: true }),
    video({ key: 'vimeo', type: 'Trailer', site: 'Vimeo' }),
    video({ key: 'featurette', type: 'Featurette' }),
  ]

  it('puts official trailers first and leaves out other sites and types', () => {
    expect(pickVideoKeys(videos, 'trailer')).toEqual([
      'official-trailer',
      'fan-trailer',
      'teaser',
      'clip',
    ])
  })

  it('can prefer clips', () => {
    expect(pickVideoKeys(videos, 'clip')[0]).toBe('clip')
  })
})
