import { useEffect, useRef } from 'react'
import heroImg from '../../assets/hero.png'
import './FloatingPaper.css'

export function FloatingPaper() {
  const sceneRef = useRef<HTMLDivElement | null>(null)
  const paperRef = useRef<HTMLDivElement | null>(null)
  const shadowRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const scene = sceneRef.current
    const paper = paperRef.current
    const shadow = shadowRef.current
    if (!scene || !paper || !shadow) return

    let targetRx = 0
    let targetRy = 0
    let currentRx = 0
    let currentRy = 0
    let targetScale = 1
    let currentScale = 1
    let t = 0
    let rafId = 0

    const maxTiltX = 14
    const maxTiltY = 18
    const ease = 0.08

    const onMove = (e: PointerEvent) => {
      const rect = scene.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2
      targetRy = Math.max(-maxTiltY, Math.min(maxTiltY, nx * maxTiltY))
      targetRx = Math.max(-maxTiltX, Math.min(maxTiltX, -ny * maxTiltX))
    }

    const onEnter = () => {
      targetScale = 1.03
    }

    const onLeave = () => {
      targetRx = 0
      targetRy = 0
      targetScale = 1
    }

    const animate = () => {
      t += 0.016
      currentRx += (targetRx - currentRx) * ease
      currentRy += (targetRy - currentRy) * ease
      currentScale += (targetScale - currentScale) * 0.08

      const floatY = Math.sin(t * 1.35) * 14
      const floatZ = Math.sin(t * 1.35 + 0.7) * 1.4

      paper.style.transform = `
        translateY(${floatY}px)
        rotateX(${currentRx}deg)
        rotateY(${currentRy}deg)
        rotateZ(${floatZ}deg)
        scale(${currentScale})
      `

      const shadowX = currentRy * 0.9
      const shadowY = floatY * 0.65 + Math.abs(currentRx) * 0.5
      const shadowScale = 1 - Math.abs(floatY) * 0.004
      const shadowOpacity = Math.min(0.65, 0.36 + Math.abs(currentRx) * 0.008 + Math.abs(currentRy) * 0.005)
      shadow.style.transform = `translateX(calc(-50% + ${shadowX}px)) translateY(${shadowY}px) translateZ(-70px) scale(${shadowScale})`
      shadow.style.opacity = String(shadowOpacity)

      rafId = requestAnimationFrame(animate)
    }

    scene.addEventListener('pointermove', onMove)
    scene.addEventListener('pointerenter', onEnter)
    scene.addEventListener('pointerleave', onLeave)
    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      scene.removeEventListener('pointermove', onMove)
      scene.removeEventListener('pointerenter', onEnter)
      scene.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <main className="fpPage">
      <div className="fpScene" ref={sceneRef}>
        <div className="fpWrap">
          <div className="fpShadow" ref={shadowRef} />
          <div className="fpPaper" ref={paperRef}>
            <img src={heroImg} alt="Floating calendar paper" />
            <div className="fpEdge" />
          </div>
        </div>
      </div>
    </main>
  )
}

