type NormalizedRange = { start: string | null; end: string | null; key: string | null }

export function NotesPanel(props: {
  monthLabel: string
  monthMemo: string
  setMonthMemo: (v: string) => void
  normalizedRange: NormalizedRange
  rangeNote: string
  setRangeNote: (v: string) => void
}) {
  const rangeLabel = props.normalizedRange.start
    ? props.normalizedRange.end && props.normalizedRange.end !== props.normalizedRange.start
      ? `${props.normalizedRange.start} → ${props.normalizedRange.end}`
      : `${props.normalizedRange.start}`
    : null

  return (
    <aside className="wcNotes" aria-label="Notes">
      <header className="wcNotesHeader">
        <div className="wcNotesTitle">Notes</div>
        <div className="wcNotesSubtitle">{props.monthLabel}</div>
      </header>

      <div className="wcNoteBlock">
        <label className="wcLabel" htmlFor="monthMemo">
          Month memo
        </label>
        <textarea
          id="monthMemo"
          className="wcTextarea"
          value={props.monthMemo}
          onChange={(e) => props.setMonthMemo(e.target.value)}
          placeholder="Jot down reminders for the month…"
          rows={6}
        />
      </div>

      <div className="wcNoteBlock">
        <label className="wcLabel" htmlFor="rangeMemo">
          Range note
          {rangeLabel ? <span className="wcLabelHint"> ({rangeLabel})</span> : null}
        </label>
        <textarea
          id="rangeMemo"
          className="wcTextarea"
          value={props.rangeNote}
          onChange={(e) => props.setRangeNote(e.target.value)}
          placeholder={props.normalizedRange.start ? 'Attach a note to your selection…' : 'Select a day (or range) to attach a note…'}
          rows={7}
          disabled={!props.normalizedRange.start}
        />
      </div>

      <div className="wcNotesFooter" aria-hidden="true">
        Tip: click once for a start date, then click again for the end date.
      </div>
    </aside>
  )
}

