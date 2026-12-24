import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Calendar,
  ChevronRight,
  Cloud,
  ExternalLink,
  Gamepad2,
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
  exFAT: 'border-mint-300/30 bg-mint-300/10 text-mint-200',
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
    .slice(0, 6)

  const facts: Array<{ label: string; value: React.ReactNode }> = []
  if (game.developer) facts.push({ label: 'Developer', value: game.developer })
  if (game.publisher) facts.push({ label: 'Publisher', value: game.publisher })
  if (game.releaseDate) {
    facts.push({
      label: 'Release date',
      value: formatDate(game.releaseDate) ?? game.releaseDate,
    })
  }
  facts.push({ label: 'Platform', value: game.platform === 'ps5' ? 'PlayStation 5' : 'PlayStation 4' })
  facts.push({ label: 'Title ID', value: <CopyButton value={game.id} label={game.id} className="font-mono" /> })
  if (size) facts.push({ label: 'Size', value: size })
  if (game.region) facts.push({ label: 'Region', value: game.region })
  if (game.metacritic != null) facts.push({ label: 'Metacritic', value: `${game.metacritic} / 100` })
  if (game.recommendations > 0) {
    facts.push({ label: 'Recommendations', value: game.recommendations.toLocaleString() })
  }
  if (game.vr) facts.push({ label: 'VR', value: 'Supported' })

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0">
          <SmartImage
            src={game.hero ?? game.cover}
            alt=""
            eager
            width={1600}
            className="h-full w-full"
            imgClassName="object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink-950/60 via-ink-950/80 to-ink-950" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950/90 via-ink-950/40 to-ink-950/80" />
        </div>

        <div className="relative mx-auto max-w-[112rem] px-1 pb-10 pt-2 xl:pb-14">
          <nav className="flex items-center gap-1.5 text-xs text-slate-400">
            <Link to="/games" className="inline-flex items-center gap-1.5 hover:text-white">
              <ArrowLeft className="size-3.5" />
              Games
            </Link>
            {game.genres[0] && (
              <>
                <ChevronRight className="size-3 text-slate-600" />
                <Link
                  to={`/games?genre=${encodeURIComponent(game.genres[0])}`}
                  className="hover:text-white"
                >
                  {game.genres[0]}
                </Link>
              </>
            )}
            <ChevronRight className="size-3 text-slate-600" />
            <span className="truncate text-slate-300">{game.title}</span>
          </nav>

          <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end">
            <SmartImage
              src={game.cover}
              alt={game.title}
              eager
              width={420}
              tint={game.tint}
              className="hidden w-[190px] shrink-0 rounded-2xl border border-white/10 shadow-2xl sm:block sm:w-[220px]"
              imgClassName="aspect-[3/4] object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <PlatformBadge platform={game.platform} />
                {game.vr && (
                  <span className="rounded-md border border-violet-300/30 bg-violet-300/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-violet-200">
                    VR
                  </span>
                )}
                {overdrive && <SourceChip source="overdrive" />}
                {game.sources.blackbox && <SourceChip source="blackbox" />}
              </div>
              <h1 className="mt-3 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl">
                {game.title}
              </h1>
              {game.tagline && (
                <p className="mt-3 max-w-2xl text-base font-medium text-mint-200/90 sm:text-lg">
                  {game.tagline}
                </p>
              )}
              {game.description && (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                  {game.description}
                </p>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                {game.year && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="size-3.5" />
                    {game.year}
                  </span>
                )}
                {size && (
                  <span className="inline-flex items-center gap-1.5">
                    <HardDrive className="size-3.5" />
                    {size}
                  </span>
                )}
                {game.metacritic != null && (
                  <span className="inline-flex items-center gap-1.5 text-gold-200">
                    <Star className="size-3.5 fill-gold-300 text-gold-300" />
                    {game.metacritic}
                  </span>
                )}
                <SourceDots game={game} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[112rem] px-1 py-9">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
          {/* Availability */}
          <div className="min-w-0 space-y-8">
            <section>
              <h2 className="font-display text-xl font-bold text-white">Where to get it</h2>
              <p className="mt-1 text-sm text-slate-400">
                Nexus doesn't host files — these are the sources that list this title.
              </p>

              <div className="mt-5 space-y-4">
                {overdrive && (
                  <div className="rounded-2xl border border-sky-300/15 bg-sky-300/[0.04] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <SourceChip source="overdrive" />
                      <a
                        href={overdrive.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/[0.1]"
                      >
                        Open Overdrive
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    </div>
                    <p className="mt-3 text-[13px] leading-relaxed text-slate-400">
                      Overdrive indexes this title. Open Overdrive to see the full list of
                      mirrors and grab a link.
                    </p>
                    {overdrive.providers.length > 0 && (
                      <div className="mt-4">
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Listed providers
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {overdrive.providers.map((provider) => (
                            <span
                              key={provider}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 text-xs text-slate-200"
                            >
                              <Cloud className="size-3 text-sky-300" />
                              {providerLabel(provider)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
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
                  <div className="rounded-2xl border border-mint-300/15 bg-mint-300/[0.04] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <SourceChip source="blackbox" count={releases.length} />
                      <span className="text-xs text-slate-500">Direct release links</span>
                    </div>
                    <ul className="mt-4 space-y-2.5">
                      {releases.map((release, index) => (
                        <li
                          key={`${release.format}-${release.provider}-${release.url}-${index}`}
                          className="rounded-xl border border-white/[0.07] bg-ink-950/50 p-3.5"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            {release.format && (
                              <span
                                className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${
                                  FORMAT_TONE[release.format] ??
                                  'border-white/10 bg-white/5 text-slate-200'
                                }`}
                              >
                                {release.format}
                              </span>
                            )}
                            <span className="text-sm font-medium text-white">
                              {release.provider ?? 'Direct'}
                            </span>
                            {release.version && (
                              <span className="text-xs text-slate-400">v{release.version}</span>
                            )}
                            {release.region && (
                              <span className="text-xs text-slate-400">{release.region}</span>
                            )}
                            {release.sizeBytes != null && (
                              <span className="text-xs text-slate-400">
                                {formatBytes(release.sizeBytes)}
                              </span>
                            )}
                            {release.consoleVerified && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-mint-300">
                                <BadgeCheck className="size-3.5" />
                                Console verified
                              </span>
                            )}
                          </div>
                          {release.filename && (
                            <p className="mt-1.5 truncate font-mono text-[11px] text-slate-500">
                              {release.filename}
                            </p>
                          )}
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            {release.url && (
                              <a
                                href={release.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink-950 transition hover:bg-mint-200"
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
                                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/[0.1]"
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

            {related.length > 0 && (
              <section>
                <h2 className="font-display text-xl font-bold text-white">
                  More like this
                </h2>
                <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {related.map((item) => (
                    <Link
                      key={item.id}
                      to={`/games/${item.id}`}
                      className="group overflow-hidden rounded-xl border border-white/[0.06] bg-ink-900/60 transition hover:-translate-y-0.5 hover:border-white/15"
                    >
                      <SmartImage
                        src={item.cover}
                        alt={item.title}
                        tint={item.tint}
                        width={300}
                        className="aspect-[3/4]"
                        imgClassName="transition duration-500 group-hover:scale-105"
                      />
                      <p className="line-clamp-2 px-2 py-2 text-[11px] font-medium leading-snug text-slate-200">
                        {item.title}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar facts */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-white/[0.06] bg-ink-900/50 p-5">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
                <Gamepad2 className="size-4 text-slate-400" />
                Details
              </h2>
              <dl className="mt-4 divide-y divide-white/[0.06] text-sm">
                {facts.map((fact) => (
                  <div key={fact.label} className="flex items-center justify-between gap-4 py-2.5">
                    <dt className="shrink-0 text-xs text-slate-500">{fact.label}</dt>
                    <dd className="min-w-0 text-right text-[13px] text-slate-200">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {game.genres.length > 0 && (
              <div className="rounded-2xl border border-white/[0.06] bg-ink-900/50 p-5">
                <h2 className="font-display text-base font-bold text-white">Genres</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {game.genres.map((genre) => (
                    <Link
                      key={genre}
                      to={`/games?genre=${encodeURIComponent(genre)}`}
                      className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-sky-300/40 hover:text-sky-100"
                    >
                      {genre}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {game.features.length > 0 && (
              <div className="rounded-2xl border border-white/[0.06] bg-ink-900/50 p-5">
                <h2 className="font-display text-base font-bold text-white">Features</h2>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {game.features.map((feature) => (
                    <span
                      key={feature}
                      className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-slate-300"
                    >
                      {titleCase(feature)}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}

function MiniFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
        {label}
      </dt>
      <dd className="mt-0.5 truncate text-xs text-slate-200">{value}</dd>
    </div>
  )
}
