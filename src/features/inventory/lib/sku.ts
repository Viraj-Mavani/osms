// Stateless SKU + barcode generator. No DB lookup required.
// SKU format:     {TYPE}-{BRAND}-{6CHAR}      e.g. FRM-OAKLE-K3M9PA
// Barcode format: 12-digit numeric            e.g. 938204517632
//                 (Code128 / EAN-13 compatible for thermal printers)

import type { InventoryItemType } from '@/types/database'

const TYPE_PREFIX: Record<InventoryItemType, string> = {
  frame: 'FRM',
  lens: 'LNS',
  contact_lens: 'CLN',
  accessory: 'ACC',
}

function randomBase36(length: number) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // unambiguous chars
  let out = ''
  for (let i = 0; i < length; i++) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return out
}

function brandSlug(brand: string | null | undefined) {
  if (!brand) return 'GEN'
  return brand
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 5) || 'GEN'
}

export function generateSku(itemType: InventoryItemType, brand: string | null | undefined) {
  return `${TYPE_PREFIX[itemType]}-${brandSlug(brand)}-${randomBase36(6)}`
}

export function generateBarcode() {
  // 12 numeric digits, non-zero leading digit, suitable for Code128.
  let out = String(Math.floor(Math.random() * 9) + 1)
  for (let i = 0; i < 11; i++) {
    out += String(Math.floor(Math.random() * 10))
  }
  return out
}
