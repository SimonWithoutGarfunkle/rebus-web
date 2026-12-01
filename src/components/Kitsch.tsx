// Pure decoration: nothing here talks to the back.
import { useEffect, useRef, useState } from 'react'

const TITLE_COLORS = ['#ff2bd6', '#00f0ff', '#faff00', '#39ff14', '#ff6a00', '#b026ff']

export function NeonTitle({ text }: { text: string }) {
  return (
    <h1 className="neon-title" aria-label={text}>
      {[...text].map((letter, index) => (
        <span
          key={index}
          aria-hidden
          style={{
            color: TITLE_COLORS[index % TITLE_COLORS.length],
            animationDelay: `${index * 0.17}s`,
          }}
        >
          {letter}
        </span>
      ))}
    </h1>
  )
}

export function Marquee({ children }: { children: string }) {
  return (
    <div className="marquee" aria-hidden>
      <div className="marquee-track">
        <span>{children}</span>
        <span>{children}</span>
      </div>
    </div>
  )
}

export function VisitorCounter() {
  // A 1999 classic. Totally fake, totally essential.
  const [count] = useState(() => 133700 + Math.floor(Math.random() * 1000))
  return (
    <div className="visitor-counter">
      Tu es le visiteur n°{' '}
      {String(count)
        .padStart(7, '0')
        .split('')
        .map((digit, index) => (
          <span key={index} className="digit">
            {digit}
          </span>
        ))}
    </div>
  )
}

const SPARKLES = ['✦', '✧', '★', '✨', '♥', '❀']

/** Glittery trail behind the mouse cursor. */
export function SparkleTrail({ enabled }: { enabled: boolean }) {
  const layer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!enabled || !layer.current) return
    const container = layer.current
    let last = 0
    function onMove(event: MouseEvent) {
      const now = performance.now()
      if (now - last < 40) return
      last = now
      const sparkle = document.createElement('span')
      sparkle.className = 'sparkle'
      sparkle.textContent = SPARKLES[Math.floor(Math.random() * SPARKLES.length)]
      sparkle.style.left = `${event.clientX}px`
      sparkle.style.top = `${event.clientY}px`
      sparkle.style.color = TITLE_COLORS[Math.floor(Math.random() * TITLE_COLORS.length)]
      // html.calm cancels running animations: animationend then never fires.
      sparkle.addEventListener('animationend', () => sparkle.remove())
      sparkle.addEventListener('animationcancel', () => sparkle.remove())
      container.appendChild(sparkle)
    }
    window.addEventListener('mousemove', onMove)
    return () => {
      window.removeEventListener('mousemove', onMove)
      container.replaceChildren()
    }
  }, [enabled])

  return <div ref={layer} className="sparkle-layer" aria-hidden />
}
