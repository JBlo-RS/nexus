import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: { to: string; label: string }
}) {
  return (
    <div className="mb-1 flex items-baseline justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-slate-500">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-[1.25rem] font-bold tracking-tight text-white">{title}</h2>
        {description && <p className="mt-0.5 text-[0.8rem] text-slate-400">{description}</p>}
      </div>
      {action && (
        <Link
          to={action.to}
          className="shrink-0 px-2 py-1 text-[0.8rem] font-semibold text-gold-300 transition hover:text-gold-200"
        >
          {action.label} →
        </Link>
      )}
    </div>
  )
}

/** Horizontal shelf: scrolls sideways, with room for the focused tile to scale. */
export function Row({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <div className="no-scrollbar -mx-4 flex gap-3.5 overflow-x-auto px-4 pb-5 pt-4">
        {children}
      </div>
    </div>
  )
}
