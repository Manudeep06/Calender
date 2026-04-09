import { useEffect, useMemo, useRef, useState } from 'react'
import heroImg from '../../assets/hero.png'
import { formatMonthYear } from '../../lib/date'
import { useInView } from '../../lib/useInView'
import { MonthGrid } from './MonthGrid'
import { NotesPanel } from './NotesPanel'
import { useWallCalendarState } from './useWallCalendarState'
import './WallCalendar.css'

export function WallCalendar() {
  const state = useWallCalendarState()
  const monthLabel = formatMonthYear(state.visibleMonth, 'en-US')

  const { ref: heroRef, isInView: heroInView } = useInView<HTMLElement>({
    threshold: 0.35,
    once: true,
    enterDelayMs: 90,
  })
  const { ref: calRef, isInView: calInView } = useInView<HTMLElement>({
    threshold: 0.25,
    once: true,
    enterDelayMs: 140,
  })
  const { ref: notesRef, isInView: notesInView } = useInView<HTMLDivElement>({
    threshold: 0.2,
    once: true,
    enterDelayMs: 190,
  })

  const [scrollY, setScrollY] = useState(0)
  useEffect(() => {
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setScrollY(window.scrollY || 0))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const heroParallax = useMemo(() => {
    // Keep subtle; clamp to avoid overdoing it on long pages.
    const dy = Math.max(-120, Math.min(180, scrollY * 0.12))
    return { transform: `translate3d(0, ${dy}px, 0) scale(1.04)` }
  }, [scrollY])

  const heroTiltRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const el = heroTiltRef.current
    if (!el) return
    const canHover = window.matchMedia?.('(hover: hover) and (pointer: fine)')?.matches ?? false
    if (!canHover) return

    let rect: DOMRect | null = null
    const onEnter = () => {
      rect = el.getBoundingClientRect()
      el.classList.add('isTilting')
    }
    const onLeave = () => {
      el.classList.remove('isTilting')
      el.style.setProperty('--rx', '0deg')
      el.style.setProperty('--ry', '0deg')
      el.style.setProperty('--mx', '50%')
      el.style.setProperty('--my', '50%')
    }
    const onMove = (e: PointerEvent) => {
      if (!rect) rect = el.getBoundingClientRect()
      const x = (e.clientX - rect.left) / rect.width
      const y = (e.clientY - rect.top) / rect.height
      const ry = (x - 0.5) * 18
      const rx = -(y - 0.5) * 14
      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`)
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`)
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
      el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
    }

    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('pointermove', onMove)
    return () => {
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointermove', onMove)
    }
  }, [])

  const [isFlipping, setIsFlipping] = useState(false)
  const flipOnce = () => {
    setIsFlipping(true)
    window.setTimeout(() => setIsFlipping(false), 520)
  }

  const goPrevMonth = () => {
    flipOnce()
    state.goPrevMonth()
  }

  const goNextMonth = () => {
    flipOnce()
    state.goNextMonth()
  }

  const goToMonthOfIso = (iso: string) => {
    flipOnce()
    state.goToMonthOfIso(iso)
  }

  return (
    <main className="wcShell">
      <div className="wcPaper" role="region" aria-label="Interactive wall calendar">
        <section
          ref={heroRef}
          className={['wcHero', heroInView ? 'isRevealed' : ''].filter(Boolean).join(' ')}
          aria-label="Hero image"
        >
          <div className="wcBinder" aria-hidden="true">
            <span className="wcRing" />
            <span className="wcRing" />
            <span className="wcRing" />
            <span className="wcRing" />
            <span className="wcRing" />
          </div>

          <div className="wcFloatWrap">
            <div ref={heroTiltRef} className="wcHeroFrame wcTilt">
              <img className="wcHeroImg wcParallax" style={heroParallax} src={heroImg} alt="" />
              <div className="wcHeroOverlay" aria-hidden="true" />

              <div className="wcHeroBadge" aria-label={monthLabel}>
                <div className="wcHeroMonth">{monthLabel}</div>
                <div className="wcHeroMeta">Range-select + notes</div>
              </div>
            </div>
          </div>
        </section>

        <section className="wcBody" aria-label="Calendar and notes">
          <section
            ref={calRef}
            className={[
              'wcCalendar',
              calInView ? 'isRevealed' : '',
              isFlipping ? 'isFlipping' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-label="Calendar panel"
          >
            <header className="wcHeader">
              <div className="wcHeaderTitle">
                <div className="wcHeaderKicker">Wall Calendar</div>
                <div className="wcHeaderMonth">{monthLabel}</div>
              </div>

              <div className="wcHeaderActions">
                <button type="button" className="wcNav" onClick={goPrevMonth} aria-label="Previous month">
                  ←
                </button>
                <button type="button" className="wcNav" onClick={goNextMonth} aria-label="Next month">
                  →
                </button>
              </div>
            </header>

            <MonthGrid
              visibleMonth={state.visibleMonth}
              selectedRange={state.selectedRange}
              normalizedRange={state.normalizedRange}
              onSelectDayIso={state.onSelectDayIso}
              onNavigateToMonthOfIso={goToMonthOfIso}
            />
          </section>

          <div
            ref={notesRef}
            className={['wcNotesWrap', notesInView ? 'isRevealed' : ''].filter(Boolean).join(' ')}
          >
            <NotesPanel
              monthLabel={monthLabel}
              monthMemo={state.monthMemo}
              setMonthMemo={state.setMonthMemo}
              normalizedRange={state.normalizedRange}
              rangeNote={state.rangeNote}
              setRangeNote={state.setRangeNote}
            />
          </div>
        </section>
      </div>

      <section className="wcScrollPad" aria-hidden="true">
        <div className="wcScrollHint">Scroll for motion</div>
      </section>
    </main>
  )
}

