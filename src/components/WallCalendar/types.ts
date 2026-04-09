export type SelectedRange = {
  start: string | null // ISO date
  end: string | null // ISO date
}

export type NotesState = {
  monthMemosByMonth: Record<string, string> // YYYY-MM -> memo
  rangeNotesByKey: Record<string, string> // start|end -> note
}

