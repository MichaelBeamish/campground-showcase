/** Keeps the look in one place (campground/theme.css): components may not bring colors of their own. */
import { describe, expect, it } from 'vitest'

const sources = import.meta.glob<string>('/{src,campground}/**/*.{vue,css,svg}', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const OWN_COLOR =
  /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl|oklch)a?\(|\b(?:bg|text|border|fill|stroke|outline|decoration)-(?:white|black|\[#|[a-z]+-\d{2,3}\b)/i

describe('theme', () => {
  it('is the only place that defines colors', () => {
    const files = Object.entries(sources).filter(([path]) => !path.endsWith('/theme.css'))
    expect(files.length).toBeGreaterThan(5)
    expect(files.filter(([, text]) => OWN_COLOR.test(text)).map(([path]) => path)).toEqual([])
  })
})
