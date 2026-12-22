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
    expect(pickVideoKeys(videos, 'trailer', 'en')).toEqual([
      'official-trailer',
      'fan-trailer',
      'teaser',
      'clip',
    ])
  })

  it('puts the language of the site first within a kind', () => {
    const dubbed = video({ key: 'ukrainian', type: 'Trailer', language: 'uk' })
    const dubbedClip = video({ key: 'ukrainian-clip', type: 'Clip', language: 'uk' })

    expect(pickVideoKeys([...videos, dubbedClip, dubbed], 'trailer', 'uk').slice(0, 2)).toEqual([
      'ukrainian',
      'official-trailer',
    ])
  })

  it('can prefer clips', () => {
    expect(pickVideoKeys(videos, 'clip', 'en')[0]).toBe('clip')
  })
})
