import { describe, expect, it } from 'vitest'
import type { WatchOptions, WatchProvider } from '@/entities/movie/model'
import { getWatchStatus, parseServices, pickKnown } from './services'

const provider = (id: number): WatchProvider => ({ id, name: `Service ${id}`, logoPath: null })

const options = (fields: Partial<WatchOptions>): WatchOptions => ({
  url: '',
  subscription: [],
  free: [],
  rentOrBuy: [],
  ...fields,
})

describe('getWatchStatus', () => {
  it('names the services the visitor has, free ones too', () => {
    const film = options({ subscription: [provider(8), provider(11)], free: [provider(538)] })

    expect(getWatchStatus(film, [538, 8, 'MEGOGO'])).toEqual({
      kind: 'mine',
      providers: [provider(8), provider(538)],
    })
  })

  it('otherwise names the services that have the film', () => {
    const film = options({ subscription: [provider(11)], rentOrBuy: [provider(2)] })

    expect(getWatchStatus(film, [8])).toEqual({ kind: 'other', providers: [provider(11)] })
  })

  it('does not take renting for a subscription', () => {
    const film = options({ rentOrBuy: [provider(8)] })

    expect(getWatchStatus(film, [8])).toEqual({ kind: 'paid', providers: [provider(8)] })
  })

  it('says nothing about a film without data', () => {
    expect(getWatchStatus(undefined, [8])).toBeNull()
    expect(getWatchStatus(options({}), [8])).toBeNull()
  })
})

describe('pickKnown', () => {
  it('keeps the well-known services, the best known first', () => {
    expect(pickKnown([provider(538), provider(2478), provider(8)]).map(item => item.id)).toEqual([
      8, 538,
    ])
  })
})

describe('parseServices', () => {
  it('reads what was saved', () => {
    expect(parseServices('[8,"MEGOGO"]')).toEqual([8, 'MEGOGO'])
  })

  it('leaves out anything broken', () => {
    expect(parseServices('[8,null,{}]')).toEqual([8])
    expect(parseServices('{"a":1}')).toEqual([])
    expect(parseServices('not json')).toEqual([])
    expect(parseServices(null)).toEqual([])
  })
})
