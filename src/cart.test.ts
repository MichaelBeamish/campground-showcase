import { describe, expect, it } from 'vitest'
import { addToCart, cart, inCart, readCart, removeFromCart } from './cart'

const ITEM = { siteId: 'A1', arrive: '2027-06-10', depart: '2027-06-13', length: null }

describe('cart', () => {
  it('takes the same site once per night, but back-to-back stays are fine', () => {
    addToCart(ITEM)
    addToCart({ ...ITEM, arrive: '2027-06-12', depart: '2027-06-15' })
    expect(cart.value).toHaveLength(1)
    addToCart({ ...ITEM, arrive: '2027-06-13', depart: '2027-06-15' })
    expect(cart.value).toHaveLength(2)
    removeFromCart(cart.value[0]!)
    expect(inCart('A1', '2027-06-10', '2027-06-13')).toBe(false)
  })

  it('survives a broken or outdated saved cart', () => {
    expect(readCart(null)).toEqual([])
    expect(readCart('{oops')).toEqual([])
    expect(readCart('{"a":1}')).toEqual([])
    const saved = [ITEM, null, { ...ITEM, arrive: '2027-02-30' }, { siteId: 'A1' }]
    expect(readCart(JSON.stringify(saved))).toEqual([ITEM])
  })
})
