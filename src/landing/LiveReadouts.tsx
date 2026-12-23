import { useEffect, useRef } from 'react'

import { leafLive } from './leafJourney'

/** Runs `fn` every animation frame while mounted. */
function useFrameLoop(fn: () => void) {
  const saved = useRef(fn)
  saved.current = fn
  useEffect(() => {
    let id = 0
    const loop = () => {
      saved.current()
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [])
}

/** The scan percentage and steps, driven by the same value as the scan line on the leaf. */
export function ScanReadout({ label, steps }: { label: string; steps: string[] }) {
  const percent = useRef<HTMLSpanElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLLIElement | null)[]>([])

  useFrameLoop(() => {
    const scan = leafLive.scan
    if (percent.current) percent.current.textContent = `${Math.round(scan * 100)}%`
    if (bar.current) bar.current.style.transform = `scaleX(${scan})`
    items.current.forEach((item, i) => {
      if (!item) return
      const reached = scan >= (i + 0.35) / steps.length
      item.classList.toggle('is-done', reached)
    })
  })

  return (
    <div className="scan-readout" data-reveal>
      <div className="scan-top">
        <span className="scan-live">
          <i />
          {label}
        </span>
        <span ref={percent} className="scan-percent">
          0%
        </span>
      </div>
      <div className="scan-track">
        <div ref={bar} className="scan-fill" />
      </div>
      <ol className="scan-steps">
        {steps.map((step, i) => (
          <li
            key={step}
            ref={(el) => {
              items.current[i] = el
            }}
          >
            <span>{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  )
}

/** A ring that fills to `value`% once the leaf's lesions have been found. */
export function ResultMeter({ label, value }: { label: string; value: number }) {
  const ring = useRef<SVGCircleElement>(null)
  const number = useRef<HTMLElement>(null)
  const circumference = 2 * Math.PI * 22

  useFrameLoop(() => {
    const shown = value * leafLive.found
    if (ring.current) ring.current.style.strokeDashoffset = String(circumference * (1 - shown / 100))
    if (number.current) number.current.textContent = `${Math.round(shown)}%`
  })

  return (
    <div className="stat">
      <span>{label}</span>
      <strong ref={number}>0%</strong>
      <svg className="ring" viewBox="0 0 52 52" aria-hidden="true">
        <circle cx="26" cy="26" r="22" className="ring-bg" />
        <circle
          ref={ring}
          cx="26"
          cy="26"
          r="22"
          className="ring-fg"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
      </svg>
    </div>
  )
}
