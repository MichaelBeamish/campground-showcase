/** The guest's cart. It only lives in this browser, so it survives a reload, and the API never needs to know. */
import { ref, watch } from 'vue'
import { isOpen, type Stay } from '../shared/availability'
import { isDate } from '../shared/dates'

/** The camper length is the one the guest searched with, to fill it in at checkout. */
export type CartItem = Stay & { length: number | null }

const KEY = 'cart'

/** Reads a saved cart, leaving out anything this version of the site can't use. */
export function readCart(saved: string | null): CartItem[] {
  try {
    const items: unknown = JSON.parse(saved ?? '[]')
    return Array.isArray(items) ? items.filter(isItem) : []
  } catch {
    return []
  }
}

function isItem(item: Partial<CartItem> | null): item is CartItem {
  return (
    typeof item?.siteId === 'string' &&
    typeof item.arrive === 'string' &&
    typeof item.depart === 'string' &&
    isDate(item.arrive) &&
    isDate(item.depart) &&
    (item.length === null || typeof item.length === 'number')
  )
}

// Storage can be missing or blocked, as in some private windows. The cart then lasts until the page closes.
function storage<T>(use: (store: Storage) => T): T | null {
  try {
    return use(window.localStorage)
  } catch {
    return null
  }
}

export const cart = ref(readCart(storage((store) => store.getItem(KEY))))
watch(cart, (items) => storage((store) => store.setItem(KEY, JSON.stringify(items))))
// Another tab changed the cart: follow it, or the next change here would undo it.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === KEY) cart.value = readCart(event.newValue)
  })
}

/** Whether the cart already has this site for any of these nights. */
export function inCart(siteId: string, arrive: string, depart: string): boolean {
  return !isOpen(cart.value, siteId, arrive, depart)
}

export function addToCart(item: CartItem) {
  if (!inCart(item.siteId, item.arrive, item.depart)) cart.value = [...cart.value, item]
}

export function removeFromCart(item: CartItem) {
  cart.value = cart.value.filter((other) => other !== item)
}
