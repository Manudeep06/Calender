import { buildMonthGrid, weekdayShort } from '../../lib/date'

type NormalizedRange = { start: string | null; end: string | null }

function isoInRange(iso: string, startIso: string, endIso: string) {
  return iso >= startIso && iso <= endIso
}

export function MonthGrid(props: {
  visibleMonth: Date
  selectedRange: { start: string | null; end: string | null }
  normalizedRange: NormalizedRange
  onSelectDayIso: (iso: string) => void
  onNavigateToMonthOfIso: (iso: string) => void
}) {
  const cells = buildMonthGrid(props.visibleMonth, 1)
  const weekday = weekdayShort('en-US')

  const startIso = props.normalizedRange.start
  const endIso = props.normalizedRange.end

  return (
    <section className="wcGrid" aria-label="Calendar">
      <div className="wcWeekdays" aria-hidden="true">
        {weekday.map((w) => (
          <div key={w} className="wcWeekday">
            {w}
          </div>
        ))}
      </div>

      <div className="wcCells" role="grid" aria-label="Month days">
        {cells.map((c) => {
          const isWeekend = c.date.getDay() === 0 || c.date.getDay() === 6
          const isStart = !!props.selectedRange.start && c.iso === props.selectedRange.start
          const isEnd = !!props.selectedRange.end && c.iso === props.selectedRange.end

          const inRange =
            !!startIso && !!endIso && isoInRange(c.iso, startIso, endIso) && !isStart && !isEnd

          const classes = [
            'wcCell',
            c.inCurrentMonth ? 'isCurrent' : 'isOther',
            isWeekend ? 'isWeekend' : '',
            c.isToday ? 'isToday' : '',
            isStart ? 'isStart' : '',
            isEnd ? 'isEnd' : '',
            inRange ? 'isInRange' : '',
          ]
            .filter(Boolean)
            .join(' ')

          const labelParts = [
            c.iso,
            c.isToday ? 'Today' : null,
            c.inCurrentMonth ? null : 'Other month',
            isStart ? 'Start date' : null,
            isEnd ? 'End date' : null,
          ].filter(Boolean)

          return (
            <button
              key={c.iso}
              type="button"
              className={classes}
              role="gridcell"
              aria-label={labelParts.join(', ')}
              onClick={() => {
                if (!c.inCurrentMonth) props.onNavigateToMonthOfIso(c.iso)
                props.onSelectDayIso(c.iso)
              }}
            >
              <span className="wcCellNumber">{c.date.getDate()}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

