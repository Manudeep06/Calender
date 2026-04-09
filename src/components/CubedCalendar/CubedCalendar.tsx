import { useEffect, useRef } from 'react'
import './CubedCalendar.css'

type DayBubble = {
  day: number
  tone: 'lime' | 'blue'
  selected?: boolean
}

const weekday = ['MON', 'TUE', 'WED', 'THU', 'FR', 'SAT', 'SUN']

const bubbles: DayBubble[] = Array.from({ length: 31 }, (_, i) => {
  const day = i + 1
  const dayOfWeek = (day - 1) % 7
  const weekend = dayOfWeek >= 5
  return {
    day,
    tone: weekend ? 'blue' : 'lime',
    selected: day === 16,
  }
})

export function CubedCalendar() {
  const sceneRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = sceneRef.current
    if (!el) return
    const canHover = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches ?? false
    if (!canHover) return

    let rect: DOMRect | null = null
    const move = (e: PointerEvent) => {
      if (!rect) rect = el.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width
      const y = (e.clientY - rect.top) / rect.height
      const rx = -(y - 0.5) * 8
      const ry = (x - 0.5) * 12
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
    }
    const enter = () => {
      rect = el.getBoundingClientRect()
    }
    const leave = () => {
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
    }

    el.addEventListener('pointermove', move)
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <main className="cubedPage">
      <div className="cubedScene" ref={sceneRef}>
        <div className="cubedTopBar" aria-hidden="true" />

        <header className="cubedWeekdays" aria-label="Weekday labels">
          {weekday.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </header>

        <section className="cubedGlass" aria-label="3D calendar grid">
          {bubbles.map((item) => (
            <button
              key={item.day}
              type="button"
              className={[
                'bubble',
                item.tone === 'blue' ? 'isBlue' : 'isLime',
                item.selected ? 'isSelected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-label={`Day ${item.day}`}
            >
              {item.day}
            </button>
          ))}
        </section>
      </div>
    </main>
  )
}

