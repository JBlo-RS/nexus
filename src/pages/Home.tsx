import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  Download,
  Gamepad2,
  HardDrive,
  Package,
  Search,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react'
import { useCatalog } from '../lib/catalog'
import { GameCard, SourceDots, gameSizeLabel } from '../components/GameCard'
import { HomebrewCard } from '../components/HomebrewCard'
import { PlatformBadge } from '../components/Badges'
import { Row, SectionHeading } from '../components/Row'
import { SmartImage } from '../components/SmartImage'
import { formatDate, timeValue } from '../lib/utils'

export function HomePage() {
  const { games, homebrew, meta } = useCatalog()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const picks = useMemo(() => {
    const spotlight =
      games
        .filter((g) => g.hero && g.description)
        .sort((a, b) => (b.recommendations || 0) - (a.recommendations || 0))[0] ?? games[0]

    const recent = [...games]
      .filter((g) => g.added)
      .sort((a, b) => timeValue(b.added) - timeValue(a.added))
      .slice(0, 14)

    const topRated = games
      .filter((g) => g.metacritic != null && g.metacritic >= 80)
      .sort((a, b) => (b.metacritic ?? 0) - (a.metacritic ?? 0) || a.title.localeCompare(b.title))
      .slice(0, 14)

    const direct = games
      .filter((g) => (g.sources.blackbox?.releases.length ?? 0) > 0 && g.hero)
      .sort(
        (a, b) =>
          (b.sources.blackbox?.releases.length ?? 0) -
            (a.sources.blackbox?.releases.length ?? 0) || a.title.localeCompare(b.title),
      )
      .slice(0, 14)

    const trending = [...games]
      .sort((a, b) => (b.recommendations || 0) - (a.recommendations || 0))
      .slice(0, 14)

    const fresh = [...homebrew.apps]
      .filter((a) => a.updated)
      .sort((a, b) => timeValue(b.updated) - timeValue(a.updated))
      .slice(0, 8)

    return { spotlight, recent, topRated, direct, trending, fresh }
  }, [games, homebrew])

  const { spotlight } = picks
  const stats = [
    { label: 'Games', value: meta.counts.games, icon: Gamepad2 },
    { label: 'PS5 titles', value: meta.counts.ps5, icon: Sparkles },
    { label: 'Direct downloads', value: meta.counts.blackbox, icon: Download },
    { label: 'Homebrew apps', value: meta.counts.homebrew, icon: Package },
  ]

  function submitSearch(e: React.FormEvent) {
    e.preventDefault()
    navigate(`/games${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`)
  }

  return (
    <div className="mx-auto max-w-[1400px] px-4 pt-10 sm:px-6 sm:pt-14">
      {/* Hero */}
      <section className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] font-medium text-slate-300">
            <span className="flex -space-x-0.5">
              <span className="size-1.5 rounded-full bg-sky-300" />
              <span className="ml-1 size-1.5 rounded-full bg-mint-300" />
              <span className="ml-1 size-1.5 rounded-full bg-violet-300" />
            </span>
            Overdrive · BlackBox · ProsperoStore — unified
          </p>
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
            Every PS5 game. <span className="text-gradient">One nexus.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Search thousands of PS5 &amp; PS4 titles and homebrew apps, see every place
            to get them, and jump straight to the source.
          </p>

          <form onSubmit={submitSearch} className="mx-auto mt-8 flex max-w-xl items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                type="search"
                placeholder="Search titles, genres, developers…"
                className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.05] pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-white/25 focus:bg-white/[0.07]"
              />
            </div>
            <button
              type="submit"
              className="h-12 rounded-2xl bg-gradient-to-r from-mint-200 via-sky-200 to-violet-200 px-6 text-sm font-semibold text-ink-950 transition hover:brightness-110"
            >
              Search
            </button>
          </form>
        </div>

        <div className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="glass flex items-center gap-3 rounded-2xl px-4 py-3.5"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-white/[0.05] text-slate-300">
                <stat.icon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-lg font-bold leading-none text-white">
                  {stat.value.toLocaleString()}
                </p>
                <p className="mt-1 truncate text-[11px] text-slate-400">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Spotlight */}
      {spotlight && (
        <section className="mt-16">
          <Link
            to={`/games/${spotlight.id}`}
            data-autofocus=""
            className="group relative block overflow-hidden rounded-[28px] border border-white/[0.08] bg-ink-900"
          >
            <div className="absolute inset-0">
              <SmartImage
                src={spotlight.hero ?? spotlight.cover}
                alt={spotlight.title}
                eager
                className="h-full w-full"
                imgClassName="object-cover object-center transition duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-ink-950/10" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent" />
            </div>
            <div className="relative flex min-h-[420px] max-w-2xl flex-col justify-end p-6 sm:min-h-[480px] sm:p-10">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-mint-200">
                Spotlight
              </p>
              <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                {spotlight.title}
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300 sm:text-base">
                {spotlight.tagline || spotlight.description}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <PlatformBadge platform={spotlight.platform} />
                {spotlight.year && (
                  <span className="rounded-md border border-white/10 bg-black/40 px-2 py-0.5">
                    {spotlight.year}
                  </span>
                )}
                {spotlight.genres.slice(0, 2).map((g) => (
                  <span
                    key={g}
                    className="rounded-md border border-white/10 bg-black/40 px-2 py-0.5"
                  >
                    {g}
                  </span>
                ))}
                {spotlight.metacritic != null && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-black/40 px-2 py-0.5">
                    <Star className="size-3 fill-gold-300 text-gold-300" />
                    {spotlight.metacritic}
                  </span>
                )}
                {gameSizeLabel(spotlight) && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-black/40 px-2 py-0.5">
                    <HardDrive className="size-3" />
                    {gameSizeLabel(spotlight)}
                  </span>
                )}
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-ink-950 transition group-hover:bg-mint-200">
                  View details
                  <ArrowUpRight className="size-4" />
                </span>
                <SourceDots game={spotlight} className="rounded-full bg-black/40 px-2.5 py-1.5" />
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* Rows */}
      <div className="mt-16 space-y-16">
        <section>
          <SectionHeading
            eyebrow="Fresh off the wire"
            title="Recently added"
            action={{ to: '/games?sort=added', label: 'See all' }}
          />
          <Row>
            {picks.recent.map((game) => (
              <div key={game.id} className="w-[10.5rem] shrink-0 snap-start sm:w-[12rem]">
                <GameCard game={game} />
              </div>
            ))}
          </Row>
        </section>

        <section>
          <SectionHeading
            eyebrow="Critically acclaimed"
            title="Top rated"
            action={{ to: '/games?minScore=85&sort=score', label: 'See all' }}
          />
          <Row>
            {picks.topRated.map((game) => (
              <div key={game.id} className="w-[10.5rem] shrink-0 snap-start sm:w-[12rem]">
                <GameCard game={game} />
              </div>
            ))}
          </Row>
        </section>

        <section>
          <SectionHeading
            eyebrow="BlackBox direct links"
            title="Direct downloads"
            description="Titles with ready-to-grab PKG, exFAT or FFPFSC releases."
            action={{ to: '/games?source=blackbox', label: 'See all' }}
          />
          <Row>
            {picks.direct.map((game) => (
              <div key={game.id} className="w-[10.5rem] shrink-0 snap-start sm:w-[12rem]">
                <GameCard game={game} />
              </div>
            ))}
          </Row>
        </section>

        <section>
          <SectionHeading
            eyebrow="Community favourites"
            title="Trending on Overdrive"
            action={{ to: '/games?sort=trending', label: 'See all' }}
          />
          <Row>
            {picks.trending.map((game) => (
              <div key={game.id} className="w-[10.5rem] shrink-0 snap-start sm:w-[12rem]">
                <GameCard game={game} />
              </div>
            ))}
          </Row>
        </section>

        <section>
          <SectionHeading
            eyebrow="ProsperoStore"
            title="Fresh homebrew"
            description="Emulators, utilities, ports and more — with direct downloads."
            action={{ to: '/homebrew', label: 'Browse all' }}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {picks.fresh.map((app) => (
              <HomebrewCard key={app.id} app={app} />
            ))}
          </div>
        </section>
      </div>

      {/* Sources strip */}
      <section className="mt-20 grid gap-4 md:grid-cols-3">
        {(
          [
            {
              key: 'overdrive' as const,
              count: meta.counts.overdrive,
              blurb: 'Deep provider index with full metadata, art and size info for both PS5 and PS4.',
              dot: 'bg-sky-300',
              text: 'text-sky-200',
            },
            {
              key: 'blackbox' as const,
              count: meta.counts.blackbox,
              blurb: 'Direct release links with format, checksums, versions and console verification.',
              dot: 'bg-mint-300',
              text: 'text-mint-200',
            },
            {
              key: 'prospero' as const,
              count: meta.counts.homebrew,
              blurb: 'Curated PS5 homebrew catalog with icons, versions, licenses and repositories.',
              dot: 'bg-violet-300',
              text: 'text-violet-200',
            },
          ] as const
        ).map((item) => {
          const source = meta.sources[item.key]
          return (
            <a
              key={item.key}
              href={source.homepage}
              target="_blank"
              rel="noreferrer"
              className="group rounded-2xl border border-white/[0.06] bg-ink-900/50 p-6 transition hover:border-white/[0.14] hover:bg-ink-800/60"
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-white">
                  <span className={`size-2 rounded-full ${item.dot}`} />
                  {source.name}
                </span>
                <ArrowUpRight className="size-4 text-slate-500 transition group-hover:text-white" />
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-white">
                {item.count.toLocaleString()}
                <span className="ml-1.5 text-xs font-medium uppercase tracking-wider text-slate-500">
                  {item.key === 'prospero' ? 'apps' : 'titles'}
                </span>
              </p>
              <p className={`mt-1 text-[13px] leading-relaxed text-slate-400 ${item.text}`}>
                <span className="text-slate-400">{item.blurb}</span>
              </p>
            </a>
          )
        })}
      </section>

      <p className="mt-8 text-center text-xs text-slate-500">
        <TrendingUp className="mr-1.5 inline size-3.5" />
        Catalog refreshed {formatDate(meta.generatedAt)} ·{' '}
        {meta.counts.both.toLocaleString()} titles appear on both Overdrive and BlackBox,
        merged automatically.
      </p>
    </div>
  )
}
