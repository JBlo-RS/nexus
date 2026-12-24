import { Link } from 'react-router-dom'
import { HardDrive, Star } from 'lucide-react'
import type { Game } from '../types'
import { cn, formatBytes, formatSizeGb } from '../lib/utils'
import { SmartImage } from './SmartImage'
import { PlatformBadge } from './Badges'

export function gameSizeLabel(game: Game): string | null {
  const fromOverdrive = formatSizeGb(game.sizeGb)
  if (fromOverdrive) return fromOverdrive
  const sizes = (game.sources.blackbox?.releases ?? [])
    .map((r) => r.sizeBytes)
    .filter((n): n is number => typeof n === 'number' && n > 0)
  if (!sizes.length) return null
  return formatBytes(Math.max(...sizes))
}

export function releaseCount(game: Game): number {
  return game.sources.blackbox?.releases.length ?? 0
}

export function SourceDots({ game, className }: { game: Game; className?: string }) {
  return (
    <span className={cn('flex items-center gap-1', className)} title="Sources">
      {game.sources.overdrive && (
        <span className="size-1.5 rounded-full bg-sky-300" aria-label="Overdrive" />
      )}
      {game.sources.blackbox && (
        <span className="size-1.5 rounded-full bg-mint-300" aria-label="BlackBox" />
      )}
    </span>
  )
}

export function GameCard({
  game,
  eager,
  autoFocus,
}: {
  game: Game
  eager?: boolean
  autoFocus?: boolean
}) {
  const size = gameSizeLabel(game)
  const year = game.year ?? null

  return (
    <Link
      to={`/games/${game.id}`}
      data-autofocus={autoFocus ? '' : undefined}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-ink-900/60 transition duration-300 hover:-translate-y-1 hover:border-white/[0.14] hover:bg-ink-800/70 hover:shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]"
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        <SmartImage
          src={game.cover}
          alt={game.title}
          tint={game.tint}
          eager={eager}
          className="h-full w-full"
          imgClassName="transition duration-500 group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/10 to-transparent opacity-80" />
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
          <PlatformBadge platform={game.platform} className="backdrop-blur-md" />
          {game.vr && (
            <span className="rounded-md border border-violet-300/30 bg-violet-300/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-violet-200 backdrop-blur-md">
              VR
            </span>
          )}
        </div>
        {game.metacritic != null && (
          <div className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-lg border border-white/10 bg-black/60 px-1.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
            <Star className="size-3 fill-gold-300 text-gold-300" />
            {game.metacritic}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3">
          <div className="min-w-0">
            <h3 className="line-clamp-2 font-display text-base font-semibold leading-snug text-white">
              {game.title}
            </h3>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 px-3 pb-3 pt-2.5 text-[11px] text-slate-400">
        <span className="flex min-w-0 items-center gap-1.5 truncate">
          {year && <span>{year}</span>}
          {year && (game.genres[0] || size) && <span className="text-slate-600">·</span>}
          {game.genres[0] && <span className="truncate">{game.genres[0]}</span>}
          {!game.genres[0] && size && (
            <span className="inline-flex items-center gap-1">
              <HardDrive className="size-3" />
              {size}
            </span>
          )}
        </span>
        <SourceDots game={game} />
      </div>
    </Link>
  )
}
