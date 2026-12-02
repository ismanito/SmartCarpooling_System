import { useEffect, useId, useState } from 'react'
import { PlateTag } from '../ui/PlateTag.jsx'

export const kes = (n) => `KES ${new Intl.NumberFormat('en-KE').format(n || 0)}`

/** Initials in a circle: the stand-in for a photo. */
export function Avatar({ name, size = 48 }) {
  const initials = (name || '?').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-asphalt font-display font-semibold tracking-wide text-gold"
    >
      {initials}
    </span>
  )
}

const STAR_PATH =
  'M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z'

/** Which of the five stars are full, half or empty for a rating. Ratings round to the nearest half star. */
export function starFills(value) {
  const rounded = Math.round((Number(value) || 0) * 2) / 2
  return [1, 2, 3, 4, 5].map((i) => (rounded >= i ? 'full' : rounded >= i - 0.5 ? 'half' : 'empty'))
}

/**
 * A rating drawn as five stars: 3 is three filled stars and two empty outlines, 3.5 is three filled stars and half
 * of the fourth. The exact number sits beside the stars. No rating yet shows five empty stars and "New".
 */
export function StarRow({ value, size = 16, count, className = '' }) {
  const id = useId()
  const v = Number(value) || 0
  const fills = starFills(v)
  return (
    <span className={`inline-flex items-center gap-1.5 text-ink ${className}`}>
      <span role="img" aria-label={v ? `Rated ${v.toFixed(1)} out of 5` : 'No ratings yet'} className="inline-flex items-center gap-px">
        {fills.map((fill, i) => (
          <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden data-fill={fill}>
            <defs>
              <clipPath id={`${id}-${i}`}>
                <rect x="0" y="0" width={fill === 'half' ? 12 : 24} height="24" />
              </clipPath>
            </defs>
            <path d={STAR_PATH} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeOpacity="0.55" />
            {fill !== 'empty' && <path d={STAR_PATH} fill="var(--color-gold)" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" clipPath={`url(#${id}-${i})`} />}
          </svg>
        ))}
      </span>
      <span className="font-medium" style={{ fontSize: Math.max(12, size * 0.8) }}>
        {v ? v.toFixed(1) : 'New'}
        {count > 0 && <span className="ml-1 font-normal text-ink/70">({count})</span>}
      </span>
    </span>
  )
}

/** A rating, drawn as stars. */
export function Stars({ value, size = 14, count }) {
  return <StarRow value={value} size={size} count={count} />
}

/** Plate number, big and clear, so the rider can match the car at the kerb. */
export function BigPlate({ plate }) {
  return <PlateTag plate={plate} className="px-3! py-1! text-2xl! tracking-widest" />
}

/** Bottom sheet that sits over a full-screen map. */
export function Sheet({ children, className = '' }) {
  return (
    <div className={`absolute inset-x-0 bottom-0 z-[500] max-h-[62%] space-y-3 overflow-y-auto rounded-t-2xl bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(11,51,54,0.25)] md:inset-x-auto md:left-4 md:bottom-4 md:w-[26rem] md:rounded-2xl ${className}`}>
      <span aria-hidden className="mx-auto block h-1 w-10 rounded-full bg-ink/25 md:hidden" />
      {children}
    </div>
  )
}

/** Full-screen map area: the map fills it and sheets float on top. */
export function MapStage({ children }) {
  return <div className="relative -mx-3 -mt-3 -mb-3 h-[calc(100dvh-6.25rem)] min-h-[28rem] overflow-hidden md:mx-0 md:mt-0 md:mb-0 md:h-[calc(100dvh-9rem)] md:rounded-(--radius-panel) md:border md:border-ink/20">{children}</div>
}

/** Minutes from now until an ISO time (never negative). */
export function minutesUntil(iso, now = Date.now()) {
  if (!iso) return null
  return Math.max(0, Math.round((new Date(iso).getTime() - now) / 60000))
}

/** Re-renders every second, for countdowns. */
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

/** Rough place name for a map position: the nearest known place within 500 m, else a generic label. */
export function nearestLabel(lat, lng, places) {
  let best = null
  for (const p of places) {
    if (p.hidden) continue
    const d = Math.hypot(p.lat - lat, p.lng - lng) * 111
    if (!best || d < best.d) best = { d, name: p.name }
  }
  return best && best.d <= 0.5 ? best.name : 'Pinned location'
}
