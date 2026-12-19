import { describe, expect, it } from 'vitest'
import app from './index'

describe('API', () => {
  it('reports that it is running', async () => {
    const response = await app.request('/api/health')
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
  })

  it('answers 404 for an unknown address', async () => {
    expect((await app.request('/api/nope')).status).toBe(404)
  })
})
