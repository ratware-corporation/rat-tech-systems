export const categories = ['Apparel', 'Tabletop', 'Accessories'] as const
export type Category = (typeof categories)[number] | 'Other'

export interface Money {
  amount: string
  currencyCode: string
}

export interface Variant {
  id: string
  title: string
  available: boolean
  price: Money
}

export interface Product {
  id: string
  handle: string
  title: string
  category: Category
  description: string
  image?: { url: string; alt: string }
  artwork?: { url: string; alt: string }
  variants: Variant[]
}

export interface CartLine {
  variantId: string
  quantity: number
}

export const formatMoney = ({ amount, currencyCode }: Money) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode }).format(Number(amount))
