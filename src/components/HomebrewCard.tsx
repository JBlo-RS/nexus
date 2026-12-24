import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import type { HomebrewApp } from '../types'
import { categoryLabel, kindLabel } from '../lib/sources'
import { SmartImage } from './SmartImage'
import { cn } from '../lib/utils'

const KIND_TONE: Record<string, string> = {
  game: 'border-gold-300/25 bg-gold-300/10 text-gold-200',
  app: 'border-sky-300/25 bg-sky-300/10 text-sky-200',
  tool: 'border-violet-300/25 bg-violet-300/10 text-violet-200',
}

export function KindBadge({ kind }: { kind: string }) {
  return (
    <span
      className={cn(
        'rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
        KIND_TONE[kind] ?? 'border-white/10 bg-white/5 text-slate-300',
      )}
    >
      {kindLabel(kind)}
    </span>
  )
}

export function HomebrewCard({
  app,
  comingSoon,
  autoFocus,
}: {
  app: HomebrewApp
  comingSoon?: boolean
  autoFocus?: boolean
}) {
  return (
    <Link
      to={`/homebrew/${app.id}`}
      data-autofocus={autoFocus ? '' : undefined}
      className="group flex flex-col rounded-2xl border border-white/[0.06] bg-ink-900/60 p-4 transition duration-300 hover:-translate-y-0.5 hover:border-white/[0.14] hover:bg-ink-800/70"
    >
      <div className="flex items-start gap-3">
        <SmartImage
          src={app.icon}
          alt={app.name}
          width={160}
          className="size-14 shrink-0 rounded-xl border border-white/[0.06]"
          imgClassName="object-cover"
        />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug text-white">
            {app.name}
          </h3>
          <p className="mt-0.5 truncate text-xs text-slate-400">{app.author}</p>
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-slate-400">
        {app.description}
      </p>
      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <span className="flex items-center gap-1.5">
          <KindBadge kind={app.kind} />
          <span className="rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
            {categoryLabel(app.category)}
          </span>
        </span>
        {comingSoon ? (
          <span className="text-[11px] font-medium text-gold-200">Coming soon</span>
        ) : (
          <span className="flex items-center gap-1 text-[11px] font-medium text-slate-500 transition group-hover:text-mint-300">
            {app.version ?? 'Details'}
            <ArrowUpRight className="size-3.5" />
          </span>
        )}
      </div>
    </Link>
  )
}
