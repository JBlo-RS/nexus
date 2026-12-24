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
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-slate-500">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-[1.3rem] font-bold tracking-tight text-white">
          {title}
        </h2>
        {description && <p className="mt-1 text-[0.82rem] text-slate-400">{description}</p>}
      </div>
      {action && (
        <Link
          to={action.to}
          className="shrink-0 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-[0.78rem] font-medium text-slate-300 transition hover:border-white/20 hover:text-white"
        >
          {action.label} →
        </Link>
      )}
    </div>
  )
}

export function Row({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <div className="no-scrollbar -mx-3 flex gap-4 overflow-x-auto px-3 pb-4 pt-4">
        {children}
      </div>
    </div>
  )
}
