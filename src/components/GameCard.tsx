import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import type { Game } from '../types'
import { cn, formatBytes, formatSizeGb } from '../lib/utils'
import { SmartImage } from './SmartImage'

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

/** Art-first tile: square-ish cover, title and meta underneath, no card chrome. */
export function GameCard({
  game,
  autoFocus,
}: {
  game: Game
  autoFocus?: boolean
}) {
  const meta: string[] = []
  if (game.platform === 'ps5') meta.push('PS5')
  else if (game.platform === 'ps4') meta.push('PS4')
  if (game.year) meta.push(String(game.year))
  if (game.genres[0]) meta.push(game.genres[0])

  return (
    <Link
      to={`/games/${game.id}`}
      data-autofocus={autoFocus ? '' : undefined}
      className="tile group"
      aria-label={game.title}
    >
      <div className="tile-art">
        <SmartImage
          src={game.cover}
          alt={game.title}
          tint={game.tint}
          width={400}
          className="h-full w-full"
          imgClassName="transition duration-300 group-hover:scale-[1.04]"
        />
        {game.vr && (
          <span className="absolute left-2 top-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wider text-violet-200">
            VR
          </span>
        )}
        {game.metacritic != null && (
          <span className="absolute right-2 top-2 flex items-center gap-0.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[0.65rem] font-bold text-white">
            <Star className="size-[0.7rem] fill-gold-300 text-gold-300" />
            {game.metacritic}
          </span>
        )}
      </div>
      <h3 className="tile-name">{game.title}</h3>
      <p className="tile-meta">
        {meta.length ? meta.join(' · ') : 'PS5'}
        {game.sources.blackbox && <span className="ml-1.5 text-gold-300">· Direct</span>}
      </p>
    </Link>
  )
}
