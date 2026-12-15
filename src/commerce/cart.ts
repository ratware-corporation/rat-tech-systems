import { useEffect, useState } from 'react'
import { cartStorageKey, legacyCartStorageKey } from './storefront'
import type { CartLine } from './types'

export const maxQuantity = 99

function readCart(): CartLine[] {
  try {
    const stored = localStorage.getItem(cartStorageKey) ?? localStorage.getItem(legacyCartStorageKey)
    const value: unknown = JSON.parse(stored ?? '[]')
    if (!Array.isArray(value)) return []

    const lines = new Map<string, number>()
    for (const entry of value) {
      if (typeof entry?.variantId === 'string' && Number.isInteger(entry.quantity) && entry.quantity > 0) {
        lines.set(entry.variantId, Math.min(maxQuantity, entry.quantity))
      }
    }
    return Array.from(lines, ([variantId, quantity]) => ({ variantId, quantity }))
  } catch {
    return []
  }
}

export function useCart() {
  const [lines, setLines] = useState(readCart)

  useEffect(() => {
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(lines))
    } catch {
      // The cart still works for this session when browser storage is unavailable.
    }
  }, [lines])

  function add(variantId: string) {
    setLines((current) => current.some((line) => line.variantId === variantId)
      ? current.map((line) => line.variantId === variantId ? { ...line, quantity: Math.min(line.quantity + 1, maxQuantity) } : line)
      : [...current, { variantId, quantity: 1 }])
  }

  function change(variantId: string, quantity: number) {
    setLines((current) => quantity < 1
      ? current.filter((line) => line.variantId !== variantId)
      : current.map((line) => line.variantId === variantId ? { ...line, quantity: Math.min(quantity, maxQuantity) } : line))
  }

  return { lines, add, change }
}
