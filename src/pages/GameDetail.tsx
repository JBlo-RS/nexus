import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Cloud,
  ExternalLink,
  HardDrive,
  Layers,
  Star,
} from 'lucide-react'
import { useCatalog } from '../lib/catalog'
import { SmartImage } from '../components/SmartImage'
import { PlatformBadge, SourceChip } from '../components/Badges'
import { CopyButton } from '../components/CopyButton'
import { SourceDots, gameSizeLabel } from '../components/GameCard'
import { formatBytes, formatDate, providerLabel, titleCase } from '../lib/utils'
import { NotFoundPage } from './NotFound'

const FORMAT_TONE: Record<string, string> = {
  PKG: 'border-sky-300/30 bg-sky-300/10 text-sky-200',
  exFAT: 'border-gold-300/30 bg-gold-300/10 text-gold-200',
  FFPFSC: 'border-violet-300/30 bg-violet-300/10 text-violet-200',
}

export function GamePage() {
  const { id } = useParams()
  const { gameById, games } = useCatalog()
  const game = id ? gameById.get(id) : undefined

  if (!game) return <NotFoundPage />

  const releases = game.sources.blackbox?.releases ?? []
  const overdrive = game.sources.overdrive
  const size = gameSizeLabel(game)

  const related = games
    .filter(
      (g) =>
        g.id !== game.id &&
        g.platform === game.platform &&
        g.genres.some((genre) => game.genres.includes(genre)),
    )
    .sort((a, b) => (b.recommendations || 0) - (a.recommendations || 0))
    .slice(0, 7)

  const facts: Array<{ label: string; value: React.ReactNode }> = []
  if (game.developer) facts.push({ label: 'Developer', value: game.developer })
  if (game.publisher) facts.push({ label: 'Publisher', value: game.publisher })
  if (game.releaseDate) {
    facts.push({
      label: 'Release date',
      value: formatDate(game.releaseDate) ?? game.releaseDate,
    })
  }
  facts.push({
    label: 'Platform',
    value: game.platform === 'ps5' ? 'PlayStation 5' : 'PlayStation 4',
  })
  facts.push({
    label: 'Title ID',
    value: <CopyButton value={game.id} label={game.id} className="font-mono" />,
  })
  if (size) facts.push({ label: 'Size', value: size })
  if (game.region) facts.push({ label: 'Region', value: game.region })
  if (game.metacritic != null) facts.push({ label: 'Metacritic', value: `${game.metacritic} / 100` })
  if (game.recommendations > 0) {
    facts.push({ label: 'Recommendations', value: game.recommendations.toLocaleString() })
  }
  if (game.vr) facts.push({ label: 'VR', value: 'Supported' })

  const kicker = [
    game.platform?.toUpperCase(),
    game.year ? String(game.year) : null,
    game.genres[0] ?? null,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="detail-overlay" role="dialog" aria-label={game.title}>
      <div className="detail-bar">
        <Link to="/games" className="inline-flex items-center gap-2 text-[0.85rem] text-slate-400 hover:text-white">
          <ArrowLeft className="size-4" />
          Games
        </Link>
        <Link to="/games" className="btn px-3 py-1.5 text-[0.8rem]">
          ○ Close
        </Link>
      </div>

      <div className="detail-art">
        <SmartImage
          src={game.cover}
          alt={game.title}
          eager
          width={420}
          tint={game.tint}
          className="h-full w-full"
          imgClassName="object-cover"
        />
      </div>

      <div className="detail-info">
        <p className="detail-kicker">
          {kicker || 'PlayStation'}
        </p>
        <h1 className="detail-title">{game.title}</h1>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <PlatformBadge platform={game.platform} />
          {game.vr && (
            <span className="rounded-md border border-violet-300/30 bg-violet-300/15 px-1.5 py-0.5 text-[0.62rem] font-semibold tracking-wide text-violet-200">
              VR
            </span>
          )}
          {overdrive && <SourceChip source="overdrive" />}
          {game.sources.blackbox && <SourceChip source="blackbox" />}
          {game.metacritic != null && (
            <span className="inline-flex items-center gap-1 rounded-md bg-ink-800 px-2 py-0.5 text-[0.72rem] font-semibold text-gold-200">
              <Star className="size-3 fill-gold-300 text-gold-300" />
              {game.metacritic}
            </span>
          )}
          {size && (
            <span className="inline-flex items-center gap-1 rounded-md bg-ink-800 px-2 py-0.5 text-[0.72rem] text-slate-300">
              <HardDrive className="size-3" />
              {size}
            </span>
          )}
          <SourceDots game={game} />
        </div>

        {game.tagline && <p className="detail-desc text-gold-200/90">{game.tagline}</p>}
        {game.description && <p className="detail-desc">{game.description}</p>}

        {/* Availability */}
        <section>
          <h2 className="detail-section-title">Where to get it</h2>
          <p className="text-[0.8rem] text-slate-400">
            Nexus doesn't host files — these are the sources that list this title.
          </p>

          <div className="mt-4 space-y-4">
            {overdrive && (
              <div className="panel p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <SourceChip source="overdrive" />
                  <a
                    href={overdrive.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--primary px-3 py-1.5 text-[0.8rem]"
                  >
                    Open Overdrive
                    <ArrowUpRight className="size-3.5" />
                  </a>
                </div>
                <p className="mt-3 text-[0.82rem] leading-relaxed text-slate-400">
                  Overdrive indexes this title. Open Overdrive to see the full list of mirrors
                  and grab a link.
                </p>
                {overdrive.providers.length > 0 && (
                  <div className="mt-4">
                    <p className="mb-2 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Listed providers
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {overdrive.providers.map((provider) => (
                        <span
                          key={provider}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-ink-900 px-2.5 py-1 text-[0.75rem] text-slate-200"
                        >
                          <Cloud className="size-3 text-sky-300" />
                          {providerLabel(provider)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <dl className="detail-attrs">
                  <MiniFact
                    label="Format"
                    value={overdrive.direct ? 'Direct links' : 'Provider links'}
                  />
                  {overdrive.sizeGb != null && (
                    <MiniFact label="Size" value={`${overdrive.sizeGb} GB`} />
                  )}
                  {overdrive.region && <MiniFact label="Region" value={overdrive.region} />}
                  {overdrive.updated && (
                    <MiniFact label="Updated" value={formatDate(overdrive.updated) ?? '—'} />
                  )}
                </dl>
              </div>
            )}

            {releases.length > 0 && (
              <div className="panel p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <SourceChip source="blackbox" count={releases.length} />
                  <span className="text-[0.78rem] text-slate-500">Direct release links</span>
                </div>
                <ul className="mt-3 space-y-2.5">
                  {releases.map((release, index) => (
                    <li
                      key={`${release.format}-${release.provider}-${release.url}-${index}`}
                      className="rounded-xl bg-ink-900 p-3.5 shadow-[inset_0_0_0_1px_var(--line)]"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {release.format && (
                          <span
                            className={`rounded-md border px-1.5 py-0.5 text-[0.62rem] font-semibold tracking-wide ${
                              FORMAT_TONE[release.format] ??
                              'border-white/10 bg-white/5 text-slate-200'
                            }`}
                          >
                            {release.format}
                          </span>
                        )}
                        <span className="text-[0.86rem] font-medium text-white">
                          {release.provider ?? 'Direct'}
                        </span>
                        {release.version && (
                          <span className="text-[0.75rem] text-slate-400">v{release.version}</span>
                        )}
                        {release.region && (
                          <span className="text-[0.75rem] text-slate-400">{release.region}</span>
                        )}
                        {release.sizeBytes != null && (
                          <span className="text-[0.75rem] text-slate-400">
                            {formatBytes(release.sizeBytes)}
                          </span>
                        )}
                        {release.consoleVerified && (
                          <span className="inline-flex items-center gap-1 text-[0.7rem] font-medium text-gold-300">
                            <BadgeCheck className="size-3.5" />
                            Console verified
                          </span>
                        )}
                      </div>
                      {release.filename && (
                        <p className="mt-1.5 truncate font-mono text-[0.7rem] text-slate-500">
                          {release.filename}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {release.url && (
                          <a
                            href={release.url}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn--primary px-3 py-1.5 text-[0.78rem]"
                          >
                            <ExternalLink className="size-3.5" />
                            Download
                          </a>
                        )}
                        {release.browserUrl && release.browserUrl !== release.url && (
                          <a
                            href={release.browserUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn px-3 py-1.5 text-[0.78rem]"
                          >
                            <Layers className="size-3.5" />
                            Browser view
                          </a>
                        )}
                        {release.sha256 && (
                          <CopyButton
                            value={release.sha256}
                            label="Copy SHA-256"
                            className="font-mono"
                          />
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Facts */}
        <section>
          <h2 className="detail-section-title">Details</h2>
          <dl className="detail-attrs">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {game.genres.length > 0 && (
          <section>
            <h2 className="detail-section-title">Genres</h2>
            <div className="flex flex-wrap gap-1.5">
              {game.genres.map((genre) => (
                <Link key={genre} to={`/games?genre=${encodeURIComponent(genre)}`} className="btn px-3 py-1 text-[0.78rem]">
                  {genre}
                </Link>
              ))}
            </div>
          </section>
        )}

        {game.features.length > 0 && (
          <section>
            <h2 className="detail-section-title">Features</h2>
            <div className="flex flex-wrap gap-1.5">
              {game.features.map((feature) => (
                <span key={feature} className="rounded-lg bg-ink-800 px-2.5 py-1 text-[0.78rem] text-slate-300">
                  {titleCase(feature)}
                </span>
              ))}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section>
            <h2 className="detail-section-title">More like this</h2>
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
              {related.map((item) => (
                <Link key={item.id} to={`/games/${item.id}`} className="tile group" aria-label={item.title}>
                  <div className="tile-art">
                    <SmartImage
                      src={item.cover}
                      alt={item.title}
                      tint={item.tint}
                      width={300}
                      className="h-full w-full"
                      imgClassName="transition duration-300 group-hover:scale-[1.04]"
                    />
                  </div>
                  <p className="tile-name">{item.title}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

function MiniFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}
