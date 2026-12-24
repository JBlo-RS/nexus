import { Link } from 'react-router-dom'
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

/** Art-first square tile, matching the game tiles. */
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
      className="tile group"
      aria-label={app.name}
    >
      <div className="tile-art tile-art--square">
        <SmartImage
          src={app.icon}
          alt={app.name}
          width={400}
          className="h-full w-full"
          imgClassName="object-cover transition duration-300 group-hover:scale-[1.04]"
        />
      </div>
      <h3 className="tile-name">{app.name}</h3>
      <p className="tile-meta">
        {app.author ? `${app.author} · ` : ''}
        {categoryLabel(app.category)}
        {comingSoon ? ' · Soon' : ''}
      </p>
    </Link>
  )
}
