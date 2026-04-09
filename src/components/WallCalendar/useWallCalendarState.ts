import { useEffect, useMemo, useState } from 'react'
import { addMonths, clampRange, fromIsoDate, monthIdFromDate, toIsoDate } from '../../lib/date'
import { loadJson, saveJson } from '../../lib/storage'
import type { NotesState, SelectedRange } from './types'

type PersistedState = {
  visibleMonthIso: string
  selectedRange: SelectedRange
  notes: NotesState
}

const STORAGE_KEY = 'wallCalendar:v1'

function toMonthIso(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

export function useWallCalendarState() {
  const initial = useMemo(() => {
    const now = new Date()
    const defaultState: PersistedState = {
      visibleMonthIso: toMonthIso(now),
      selectedRange: { start: null, end: null },
      notes: { monthMemosByMonth: {}, rangeNotesByKey: {} },
    }
    if (typeof window === 'undefined') return defaultState
    return loadJson<PersistedState>(STORAGE_KEY) ?? defaultState
  }, [])

  const [visibleMonth, setVisibleMonth] = useState<Date>(() => fromIsoDate(initial.visibleMonthIso))
  const [selectedRange, setSelectedRange] = useState<SelectedRange>(() => initial.selectedRange)
  const [notes, setNotes] = useState<NotesState>(() => initial.notes)

  useEffect(() => {
    const payload: PersistedState = {
      visibleMonthIso: toMonthIso(visibleMonth),
      selectedRange,
      notes,
    }
    saveJson(STORAGE_KEY, payload)
  }, [visibleMonth, selectedRange, notes])

  const visibleMonthId = monthIdFromDate(visibleMonth)
  const monthMemo = notes.monthMemosByMonth[visibleMonthId] ?? ''

  const setMonthMemo = (memo: string) => {
    setNotes((prev) => ({
      ...prev,
      monthMemosByMonth: { ...prev.monthMemosByMonth, [visibleMonthId]: memo },
    }))
  }

  const normalizedRange = useMemo(() => {
    if (!selectedRange.start) return { start: null, end: null, key: null as string | null }
    const start = fromIsoDate(selectedRange.start)
    const end = selectedRange.end ? fromIsoDate(selectedRange.end) : start
    const clamped = clampRange(start, end)
    const startIso = toIsoDate(clamped.start)
    const endIso = toIsoDate(clamped.end)
    return { start: startIso, end: endIso, key: `${startIso}|${endIso}` }
  }, [selectedRange.end, selectedRange.start])

  const rangeNote = normalizedRange.key ? notes.rangeNotesByKey[normalizedRange.key] ?? '' : ''

  const setRangeNote = (note: string) => {
    if (!normalizedRange.key) return
    setNotes((prev) => ({
      ...prev,
      rangeNotesByKey: { ...prev.rangeNotesByKey, [normalizedRange.key!]: note },
    }))
  }

  const goPrevMonth = () => setVisibleMonth((m) => addMonths(m, -1))
  const goNextMonth = () => setVisibleMonth((m) => addMonths(m, 1))

  const goToMonthOfIso = (iso: string) => {
    const d = fromIsoDate(iso)
    setVisibleMonth(new Date(d.getFullYear(), d.getMonth(), 1, 12, 0, 0, 0))
  }

  const onSelectDayIso = (iso: string) => {
    setSelectedRange((prev) => {
      if (!prev.start) return { start: iso, end: null }
      if (prev.start && !prev.end) {
        // finalize range (swap if needed so start <= end)
        const a = fromIsoDate(prev.start)
        const b = fromIsoDate(iso)
        const clamped = clampRange(a, b)
        return { start: toIsoDate(clamped.start), end: toIsoDate(clamped.end) }
      }
      // start a new range
      return { start: iso, end: null }
    })
  }

  return {
    visibleMonth,
    goPrevMonth,
    goNextMonth,
    goToMonthOfIso,
    selectedRange,
    normalizedRange,
    onSelectDayIso,
    monthMemo,
    setMonthMemo,
    rangeNote,
    setRangeNote,
  }
}

