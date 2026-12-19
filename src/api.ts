/** Talks to the API. The visitor's demo copy is set up before the first request, once. */
import type { Stay } from '../shared/availability'
import type { Confirmation, Contact } from '../shared/booking'
import type { Action, Reservation } from '../shared/reservation'

/** The API said no. `message` is for the guest, when the API had something to tell them. */
export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

let demo: Promise<void> | undefined

async function openDemo(): Promise<void> {
  const response = await fetch('/api/demo', { method: 'POST' })
  if (!response.ok) throw new ApiError(response.status, '')
}

async function request<T>(path: string, options?: RequestInit, retry = true): Promise<T> {
  demo ??= openDemo()
  try {
    await demo
  } catch (error) {
    demo = undefined // so the next request can try again
    throw error
  }
  const response = await fetch(path, options)
  if (response.status === 401 && retry) {
    // The copy ran out while the page was open: make a new one.
    demo = undefined
    return request(path, options, false)
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { message?: string }
    throw new ApiError(response.status, body.message ?? '')
  }
  return (await response.json()) as T
}

export const getBookedStays = () => request<Stay[]>('/api/booked')

/** Books every stay, or none. There is nowhere to put a card number, on purpose. */
export const bookStays = (guest: Contact, stays: Stay[]) =>
  request<Confirmation>('/api/bookings', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      guest,
      stays: stays.map(({ siteId, arrive, depart }) => ({ siteId, arrive, depart })),
    }),
  })

/** For the host: every reservation, with the guest's details. */
export const getReservations = () => request<Reservation[]>('/api/reservations')

export const changeReservation = (id: string, action: Action) =>
  request<Pick<Reservation, 'status' | 'depart'>>(`/api/reservations/${id}/${action}`, {
    method: 'POST',
  })
