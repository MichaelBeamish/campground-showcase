/** Keeps docs/architecture/code-map.md honest: every source file is listed, and every listed file exists. */
import { describe, expect, it } from 'vitest'
import map from '../docs/architecture/code-map.md?raw'

const modules = import.meta.glob('/{src,worker,campground,shared}/**/*.{ts,vue,css}')
const sourceFiles = Object.keys(modules)
  .map((path) => path.slice(1))
  .filter((path) => !path.endsWith('.test.ts'))
const mappedFiles = [
  ...map.matchAll(/`((?:src|worker|campground|shared)\/[^`\s]+\.(?:ts|vue|css))`/g),
]
  .map((match) => match[1]!)
  .filter((path) => !path.endsWith('.test.ts'))

describe('code map', () => {
  it('lists every source file', () => {
    expect(sourceFiles.length).toBeGreaterThan(0)
    expect(sourceFiles.filter((file) => !mappedFiles.includes(file))).toEqual([])
  })

  it('only names files that exist', () => {
    expect(mappedFiles.filter((file) => !sourceFiles.includes(file))).toEqual([])
  })
})
