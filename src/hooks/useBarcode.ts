'use client'

import { useEffect, useRef } from 'react'

type Options = {
  /** Called with the scanned code (typically a barcode string). */
  onScan: (code: string) => void
  /** Max gap (ms) between scanner keystrokes to be considered a scan burst. */
  maxGapMs?: number
  /** Min total chars for a scan to be accepted. */
  minLength?: number
  /** Pause listening when true (e.g. while a modal is open elsewhere). */
  paused?: boolean
}

/**
 * Listens to keydown events globally and detects rapid input that resembles
 * a USB/Bluetooth barcode scanner (sequence of fast chars ending in Enter).
 *
 * Manual typing is filtered out by the maxGapMs threshold (default 50ms).
 * Does nothing when focused on an <input>, <textarea>, or [contenteditable]
 * unless the active element itself opts in (data-barcode-target).
 */
export function useBarcode({ onScan, maxGapMs = 50, minLength = 4, paused = false }: Options) {
  // Stable ref to the latest callback so handlers don't need to re-bind.
  const onScanRef = useRef(onScan)
  useEffect(() => {
    onScanRef.current = onScan
  }, [onScan])

  useEffect(() => {
    if (paused) return

    let buffer = ''
    let lastTime = 0

    const handler = (e: KeyboardEvent) => {
      // Ignore keystrokes targeting normal form fields unless explicitly opted in.
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      const isFormField =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable
      const optIn = target?.dataset.barcodeTarget !== undefined
      if (isFormField && !optIn) return

      const now = performance.now()
      const gap = now - lastTime
      lastTime = now

      if (e.key === 'Enter') {
        if (buffer.length >= minLength) {
          const code = buffer
          buffer = ''
          onScanRef.current(code)
        } else {
          buffer = ''
        }
        return
      }

      // Reset buffer if the gap is too long (treats as new sequence).
      if (gap > maxGapMs) {
        buffer = ''
      }

      // Accept printable single characters only.
      if (e.key.length === 1) {
        buffer += e.key
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [paused, maxGapMs, minLength])
}
