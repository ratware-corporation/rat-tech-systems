export interface GarmentPrint {
  url: string
  /** Horizontal center, vertical center and width as fractions of the UV panel. */
  x?: number
  y?: number
  width?: number
  /** Physical width divided by height of the UV panel. */
  panelAspect?: number
  /** Remove the near-black background of a flattened print file. */
  knockOutBlack?: boolean
}

export type PrintZone = 'front' | 'back' | 'leftSleeve' | 'rightSleeve'

export interface Garment {
  modelUrl: string
  printHandle?: string
  color: string
  roughness?: number
  preview?: { url: string; alt: string }
  prints?: Partial<Record<PrintZone, GarmentPrint>>
  credit?: {
    title: string
    creator: string
    source: string
    license: string
    licenseUrl: string
  }
}

export const terminalTeeArtwork = {
  url: '/images/terminal-tee-hologram.png',
  alt: 'Decipher the Pattern, a red and white Rat Tech Systems neuro-analytic diagram',
}

const terminalTeePrint = {
  ...terminalTeeArtwork,
  url: '/images/terminal-tee-artwork.png',
}

export const garmentByHandle: Readonly<Partial<Record<string, Garment>>> = {
  'terminal-tee': {
    modelUrl: '/models/terminal-tee-clo.glb',
    printHandle: 'decipher-the-pattern-print',
    color: '#242524',
    preview: terminalTeePrint,
    prints: {
      // The 12-inch square spans about .60 by .433 of this model's sewn front panel.
      front: { url: terminalTeePrint.url, y: .40, width: .60, panelAspect: .722, knockOutBlack: true },
    },
  },
}
