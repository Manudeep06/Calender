import { useMemo, useState } from 'react'
import './GlassSchedule.css'

const days = [
  { short: 'SUN', date: 7 },
  { short: 'MON', date: 8 },
  { short: 'TUE', date: 9 },
  { short: 'WED', date: 10 },
  { short: 'THU', date: 11 },
  { short: 'FRI', date: 12 },
  { short: 'SAT', date: 13 },
]

const times = ['9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 AM', '3 AM', '4 AM', '5 AM', '6 AM']

type Slot = {
  id: string
  row: number
  col: number
  span?: number
  tone: 'blue' | 'red' | 'orange' | 'green' | 'light'
}

const slots: Slot[] = [
  { id: 's1', row: 0, col: 2, tone: 'blue' },
  { id: 's2', row: 0, col: 5, tone: 'orange' },
  { id: 's3', row: 1, col: 1, tone: 'light' },
  { id: 's4', row: 1, col: 3, tone: 'red' },
  { id: 's5', row: 3, col: 1, tone: 'green' },
  { id: 's6', row: 3, col: 2, tone: 'blue', span: 4 },
  { id: 's7', row: 5, col: 2, tone: 'red' },
  { id: 's8', row: 6, col: 2, tone: 'orange' },
  { id: 's9', row: 7, col: 4, tone: 'blue' },
  { id: 's10', row: 8, col: 2, tone: 'green', span: 2 },
]

function slotClass(tone: Slot['tone']) {
  return `gsSlot is${tone[0].toUpperCase()}${tone.slice(1)}`
}

export function GlassSchedule() {
  const [timezoneIndex, setTimezoneIndex] = useState(0)
  const [activeDay, setActiveDay] = useState(10)
  const [activeTab, setActiveTab] = useState<'Slots' | 'Personal Links' | 'Group Vote'>('Slots')
  const [panelOpen, setPanelOpen] = useState(true)
  const [enabledSlots, setEnabledSlots] = useState<Record<string, boolean>>(
    Object.fromEntries(slots.map((slot) => [slot.id, true])),
  )
  const [copied, setCopied] = useState(false)

  const zones = ['PST', 'EST', 'CET', 'IST']
  const timezone = zones[timezoneIndex]

  const activeSlotCount = useMemo(
    () => slots.filter((slot) => enabledSlots[slot.id]).length,
    [enabledSlots],
  )

  const toggleZone = () => setTimezoneIndex((i) => (i + 1) % zones.length)

  const toggleSlot = (slotId: string) => {
    setEnabledSlots((prev) => ({ ...prev, [slotId]: !prev[slotId] }))
  }

  const copySelection = async () => {
    const selectedDay = days.find((day) => day.date === activeDay)
    const summary = `${selectedDay?.short ?? 'DAY'} ${activeDay} (${timezone}) — ${activeSlotCount} slots selected`
    try {
      await navigator.clipboard.writeText(summary)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <main className="gsPage">
      <div className="gsShell">
        <section className="gsBoard" aria-label="Glass schedule board">
          {!panelOpen ? (
            <button type="button" className="gsOpenPanel" onClick={() => setPanelOpen(true)}>
              Open panel
            </button>
          ) : null}

          <header className="gsTopRow">
            <button type="button" className="gsTimezone" onClick={toggleZone} aria-label="Change timezone">
              {timezone}
            </button>
            <div className="gsDays">
              {days.map((d) => (
                <button key={d.short} type="button" className="gsDay" onClick={() => setActiveDay(d.date)}>
                  <span className="gsDayShort">{d.short}</span>
                  <span className={['gsDayDate', d.date === activeDay ? 'isActive' : ''].filter(Boolean).join(' ')}>
                    {d.date}
                  </span>
                </button>
              ))}
            </div>
          </header>

          <section className="gsGridWrap">
            <div className="gsTimes" aria-hidden="true">
              {times.map((t) => (
                <div key={t} className="gsTime">
                  {t}
                </div>
              ))}
            </div>

            <div className="gsGrid" role="grid" aria-label="Availability grid">
              {Array.from({ length: 10 * 7 }).map((_, i) => (
                <div key={i} className="gsCell" />
              ))}

              {slots.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={[slotClass(s.tone), enabledSlots[s.id] ? '' : 'isMuted'].filter(Boolean).join(' ')}
                  style={{
                    gridRow: `${s.row + 1} / span ${s.span ?? 1}`,
                    gridColumn: `${s.col + 1} / span 1`,
                  }}
                  aria-label={`${enabledSlots[s.id] ? 'Disable' : 'Enable'} slot row ${s.row + 1}, column ${
                    s.col + 1
                  }`}
                  onClick={() => toggleSlot(s.id)}
                />
              ))}
            </div>
          </section>
        </section>

        <aside
          className={['gsPanel', panelOpen ? '' : 'isHidden'].filter(Boolean).join(' ')}
          aria-label="Select availability"
        >
          <header className="gsPanelHeader">
            <h2>Select Availability</h2>
            <button className="gsClose" type="button" aria-label="Close" onClick={() => setPanelOpen(false)}>
              ×
            </button>
          </header>

          <div className="gsTabs">
            <button type="button" className={activeTab === 'Slots' ? 'isActive' : ''} onClick={() => setActiveTab('Slots')}>
              Slots
            </button>
            <button
              type="button"
              className={activeTab === 'Personal Links' ? 'isActive' : ''}
              onClick={() => setActiveTab('Personal Links')}
            >
              Personal Links
            </button>
            <button type="button" className={activeTab === 'Group Vote' ? 'isActive' : ''} onClick={() => setActiveTab('Group Vote')}>
              Group Vote
            </button>
          </div>

          <div className="gsZoneRow">
            <span>Change time zone</span>
            <span className="gsGear">⚙</span>
          </div>

          <p className="gsNote">
            {activeTab === 'Slots'
              ? `Do any of these times (${timezone}) work for a 30 minute brief meeting? Click slots to enable/disable availability.`
              : activeTab === 'Personal Links'
                ? 'Create reusable availability links for your contacts. This is a demo interaction panel.'
                : 'Collect a vote from multiple participants and compare overlap windows quickly.'}
          </p>

          <button type="button" className={['gsCTA', copied ? 'isSuccess' : ''].filter(Boolean).join(' ')} onClick={copySelection}>
            {copied ? 'Copied!' : `Copy ${activeSlotCount} slots`}
          </button>
        </aside>
      </div>
    </main>
  )
}

