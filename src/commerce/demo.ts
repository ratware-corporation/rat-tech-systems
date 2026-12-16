import { terminalTeeArtwork } from './garments'
import type { Category, Product } from './types'

function product(
  handle: string,
  title: string,
  category: Category,
  amount: string,
  description: string,
  sizes = ['Default Title'],
  artwork?: Product['artwork'],
): Product {
  return {
    id: handle,
    handle,
    title,
    category,
    description,
    artwork,
    variants: sizes.map((size) => ({
      id: `${handle}-${size}`,
      title: size,
      available: true,
      price: { amount, currencyCode: 'USD' },
    })),
  }
}

const sizes = ['S', 'M', 'L', 'XL', '2XL']

export const demoProducts = [
  product('terminal-tee', 'Terminal Tee', 'Apparel', '32', 'Heavyweight black cotton with the Decipher the Pattern graphic. A relaxed everyday fit for late sessions and early trains.', sizes, terminalTeeArtwork),
  product('critical-glitch', 'Critical Glitch Dice', 'Tabletop', '28', 'Seven translucent smoke-resin dice with teal numerals. Includes a D4, D6, D8, D10, percentile die, D12 and D20.'),
  product('ghost-protocol', 'Ghost Protocol Hoodie', 'Apparel', '68', 'A heavyweight black pullover with brushed fleece, a roomy hood and amber-and-teal sleeve graphics.', sizes),
  product('grid-runner', 'Grid Runner Playmat', 'Tabletop', '38', 'A low-profile neoprene playmat with a teal hex grid, stitched edges and a rubber backing.'),
  product('low-signal', 'Low Signal Cap', 'Accessories', '26', 'An adjustable black twill cap with an embroidered amber sigil and a matte metal clasp.'),
  product('field-log', 'Field Log', 'Accessories', '18', 'A hardbound grid notebook for campaign notes, character sketches and ideas worth keeping.'),
  {
    ...product(
      'decipher-the-pattern-print',
      'Decipher the Pattern Print',
      'Other',
      '18',
      'A standalone art print of the Decipher the Pattern graphic from the Terminal Tee.',
      ['Default Title'],
      terminalTeeArtwork,
    ),
    image: terminalTeeArtwork,
  },
]
