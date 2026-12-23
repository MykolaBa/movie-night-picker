import { describe, expect, it } from 'vitest'
import { formatDate, formatDial, formatRating, formatRuntime, formatYear, pad } from './format'

describe('format', () => {
  it('pads counters to two digits', () => {
    expect(pad(7)).toBe('07')
    expect(pad(12)).toBe('12')
  })

  it('takes the year from a date', () => {
    expect(formatYear('2010-07-15')).toBe('2010')
    expect(formatYear('')).toBeNull()
    expect(formatYear(null)).toBeNull()
  })

  it('writes runtime as hours and minutes', () => {
    expect(formatRuntime(148)).toBe('2h 28m')
    expect(formatRuntime(45)).toBe('45m')
    expect(formatRuntime(120)).toBe('2h')
    expect(formatRuntime(0)).toBeNull()
    expect(formatRuntime(null)).toBeNull()
  })

  it('keeps the dial as long at every step', () => {
    expect(formatDial(60)).toBe('1h 00m')
    expect(formatDial(125)).toBe('2h 05m')
    expect(formatDial(45)).toBe('45m')
  })

  it('rounds the rating and hides "not rated yet"', () => {
    expect(formatRating(8.367)).toBe('8.4')
    expect(formatRating(0)).toBeNull()
  })

  it('follows the language of the site', () => {
    expect(formatRuntime(148, 'uk')).toBe('2 год 28 хв')
    expect(formatRuntime(120, 'uk')).toBe('2 год')
    expect(formatRuntime(45, 'uk')).toBe('45 хв')
    expect(formatRating(8.367, 'uk')).toBe('8,4')
    expect(formatDate('2010-07-15', 'uk')).toMatch(/^15 липня 2010/)
  })

  it('writes a full date', () => {
    expect(formatDate('2010-07-15')).toBe('15 July 2010')
    expect(formatDate(undefined)).toBeNull()
  })
})
