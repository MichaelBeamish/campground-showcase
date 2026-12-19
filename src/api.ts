/** Talks to the API. The visitor's demo copy is set up before the first request, once. */
import type { Stay } from '../shared/availability'

let demo: Promise<void> | undefined

async function openDemo(): Promise<void> {
  const response = await fetch('/api/demo', { method: 'POST' })
  if (!response.ok) throw new Error(`Could not open the demo (${response.status})`)
}

async function get<T>(path: string, retry = true): Promise<T> {
  demo ??= openDemo()
  try {
    await demo
  } catch (error) {
    demo = undefined // so the next request can try again
    throw error
  }
  const response = await fetch(path)
  if (response.status === 401 && retry) {
    // The copy ran out while the page was open: make a new one.
    demo = undefined
    return get(path, false)
  }
  if (!response.ok) throw new Error(`${path} failed (${response.status})`)
  return (await response.json()) as T
}

export const getBookedStays = () => get<Stay[]>('/api/booked')
