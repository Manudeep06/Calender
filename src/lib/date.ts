export type MonthId = `${number}-${string}` // e.g. "2026-04"

const pad2 = (n: number) => String(n).padStart(2, '0')

export function monthIdFromDate(d: Date): MonthId {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`
}

export function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function fromIsoDate(iso: string): Date {
  const [y, m, day] = iso.split('-').map((v) => Number(v))
  // Use noon to reduce DST edge cases when converting to/from local time.
  return new Date(y, (m ?? 1) - 1, day ?? 1, 12, 0, 0, 0)
}

export function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1, 12, 0, 0, 0)
}

export function addMonths(d: Date, delta: number): Date {
  return new Date(d.getFullYear(), d.getMonth() + delta, 1, 12, 0, 0, 0)
}

export function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
}

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function clampRange(a: Date, b: Date): { start: Date; end: Date } {
  return a.getTime() <= b.getTime() ? { start: a, end: b } : { start: b, end: a }
}

export function formatMonthYear(d: Date, locale = 'en-US') {
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(d)
}

export function weekdayShort(locale = 'en-US') {
  // We want Monday-first labels: Mon..Sun
  const base = new Date(2024, 0, 1, 12, 0, 0, 0) // 2024-01-01 is Monday
  const fmt = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(base.getTime() + i * 86400000)))
}

export type CalendarCell = {
  date: Date
  iso: string
  inCurrentMonth: boolean
  isToday: boolean
}

export function buildMonthGrid(visibleMonth: Date, weekStartsOn: 0 | 1 = 1): CalendarCell[] {
  const monthStart = startOfMonth(visibleMonth)
  const monthStartDay = monthStart.getDay() // 0 Sun..6 Sat
  const shift = (monthStartDay - weekStartsOn + 7) % 7
  const gridStart = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1 - shift, 12, 0, 0, 0)

  const today = new Date()
  const todayNoon = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12, 0, 0, 0)

  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i, 12, 0, 0, 0)
    return {
      date: d,
      iso: toIsoDate(d),
      inCurrentMonth: isSameMonth(d, visibleMonth),
      isToday: isSameDay(d, todayNoon),
    }
  })
}

