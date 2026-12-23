/**
 * The leaf's path down the page. Each stop is tied to an element marked
 * `data-leaf="<stop>"`; when that element reaches the reading line the leaf
 * has reached that pose. Between stops every value is eased, so scrolling
 * back and forth always shows the same picture.
 */

export interface LeafPose {
  /** Horizontal position as a fraction of half the viewport width (-1 left … 1 right). */
  x: number
  /** Vertical position as a fraction of half the viewport height (-1 bottom … 1 top). */
  y: number
  scale: number
  rotX: number
  rotY: number
  rotZ: number
  curl: number
  /** 0 healthy → 1 fully infected. */
  disease: number
  /** 0 not scanned → 1 scan line has passed the whole leaf. */
  scan: number
  /** 0 → 1 lesions outlined in red. */
  found: number
  glow: number
  /** Brown spores drifting off the leaf. */
  spores: number
}

const base: LeafPose = {
  x: 0,
  y: 0,
  scale: 1,
  rotX: -0.15,
  rotY: 0,
  rotZ: 0,
  curl: 0.45,
  disease: 0,
  scan: 0,
  found: 0,
  glow: 1,
  spores: 0,
}

const pose = (overrides: Partial<LeafPose>): LeafPose => ({ ...base, ...overrides })

/** Stop name → pose. The order on the page decides the order of the journey. */
export const LEAF_POSES: Record<string, LeafPose> = {
  hero: pose({ x: 0.46, y: -0.04, scale: 1.2, rotY: -0.45, rotZ: 0.42 }),
  'problem-start': pose({ x: -0.42, y: 0.02, scale: 1.05, rotY: 0.5, rotZ: -0.28, disease: 0.12 }),
  'problem-end': pose({ x: -0.42, y: 0, scale: 1.08, rotY: 0.35, rotZ: -0.22, disease: 1, spores: 1, glow: 0.4 }),
  'detect-start': pose({ x: 0.42, y: 0, scale: 1, rotX: 0, rotY: 0, rotZ: 0.08, curl: 0.2, disease: 1, glow: 0.4, spores: 0.4 }),
  'detect-end': pose({ x: 0.42, y: 0, scale: 1, rotX: 0, rotY: 0, rotZ: 0.08, curl: 0.2, disease: 1, scan: 1, glow: 0.4 }),
  result: pose({ x: -0.44, y: 0, scale: 0.95, rotX: 0, rotY: 0.25, rotZ: -0.12, curl: 0.25, disease: 1, scan: 1, found: 1, glow: 0.5 }),
  'expert-end': pose({ x: 0.5, y: -0.05, scale: 0.9, rotY: -0.4, rotZ: 0.3, disease: 0, glow: 1.2 }),
  jobs: pose({ x: 0.6, y: -0.28, scale: 0.55, rotY: -0.6, rotZ: 0.6, glow: 0.6 }),
  weather: pose({ x: 0.66, y: -0.3, scale: 0.5, rotY: 0.6, rotZ: -0.5, glow: 0.6 }),
  community: pose({ x: -0.62, y: -0.3, scale: 0.5, rotY: 0.4, rotZ: -0.7, glow: 0.6 }),
  download: pose({ x: 0.4, y: -0.3, scale: 0.95, rotY: -0.35, rotZ: 0.32, glow: 1.4 }),
}

export interface JourneyStop {
  scrollY: number
  pose: LeafPose
}

/** Where on screen a stop "arrives": 0.5 = the middle of the viewport. */
const READING_LINE = 0.5

export function measureStops(): JourneyStop[] {
  const viewport = window.innerHeight
  const stops: JourneyStop[] = []
  document.querySelectorAll<HTMLElement>('[data-leaf]').forEach((el) => {
    const name = el.dataset.leaf ?? ''
    const target = LEAF_POSES[name]
    if (!target) return
    const rect = el.getBoundingClientRect()
    const top = rect.top + window.scrollY
    stops.push({ scrollY: Math.max(0, top - viewport * READING_LINE), pose: target })
  })
  // The hero is the first stop even though it is at the very top.
  if (stops.length) stops[0] = { ...stops[0], scrollY: 0 }
  return stops.sort((a, b) => a.scrollY - b.scrollY)
}

const smooth = (t: number) => t * t * (3 - 2 * t)

export function poseAt(stops: JourneyStop[], scrollY: number, out: LeafPose): LeafPose {
  if (!stops.length) return Object.assign(out, LEAF_POSES.hero)
  if (scrollY <= stops[0].scrollY) return Object.assign(out, stops[0].pose)
  const last = stops[stops.length - 1]
  if (scrollY >= last.scrollY) return Object.assign(out, last.pose)

  let i = 0
  while (i < stops.length - 2 && scrollY >= stops[i + 1].scrollY) i++
  const from = stops[i]
  const to = stops[i + 1]
  const span = Math.max(1, to.scrollY - from.scrollY)
  const t = smooth(Math.min(1, Math.max(0, (scrollY - from.scrollY) / span)))
  for (const key of Object.keys(out) as (keyof LeafPose)[]) {
    out[key] = from.pose[key] + (to.pose[key] - from.pose[key]) * t
  }
  return out
}

/** Live values the DOM reads too (the scan percentage, the result card). */
export const leafLive: LeafPose = { ...LEAF_POSES.hero }
