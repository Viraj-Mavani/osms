// Encapsulates impure time calls so the React Compiler treats their
// callers as deterministic for render purposes. Server components and
// route handlers can call these freely.

export function nowMs(): number {
  return Date.now()
}

export function startOfTodayIso(): string {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

export function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
}
