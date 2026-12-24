import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowUpRight, HardDrive, Search, Star } from 'lucide-react'
import { useCatalog } from '../lib/catalog'
import { GameCard, SourceDots, gameSizeLabel } from '../components/GameCard'
import { HomebrewCard } from '../components/HomebrewCard'
import { PlatformBadge } from '../components/Badges'
import { Row, SectionHeading } from '../components/Row'
import { SmartImage } from '../components/SmartImage'
import { timeValue } from '../lib/utils'

export function HomePage() {
  const { games, homebrew } = useCatalog()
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
      .slice(0, 12)

    const topRated = games
      .filter((g) => g.metacritic != null && g.metacritic >= 80)
      .sort((a, b) => (b.metacritic ?? 0) - (a.metacritic ?? 0) || a.title.localeCompare(b.title))
      .slice(0, 12)

    const direct = games
      .filter((g) => (g.sources.blackbox?.releases.length ?? 0) > 0 && g.hero)
      .sort(
        (a, b) =>
          (b.sources.blackbox?.releases.length ?? 0) -
            (a.sources.blackbox?.releases.length ?? 0) || a.title.localeCompare(b.title),
      )
      .slice(0, 12)

    const trending = [...games]
      .sort((a, b) => (b.recommendations || 0) - (a.recommendations || 0))
      .slice(0, 12)

    const fresh = [...homebrew.apps]
      .filter((a) => a.updated)
      .sort((a, b) => timeValue(b.updated) - timeValue(a.updated))
      .slice(0, 8)

    return { spotlight, recent, topRated, direct, trending, fresh }
  }, [games, homebrew])

  const { spotlight } = picks

  function submitSearch(e: React.FormEvent) {
    e.preventDefault()
    navigate(`/games${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`)
  }

  return (
    <div className="mx-auto max-w-[112rem]">
      {/* App header */}
      <header className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-mint-200">
            Nexus
          </p>
          <h1 className="mt-1.5 font-display text-[2.1rem] font-extrabold leading-none tracking-tight text-white">
            Discover
          </h1>
        </div>
        <form
          onSubmit={submitSearch}
          className="flex w-full max-w-[36rem] items-center gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-[1.05rem] -translate-y-1/2 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="search"
              placeholder="Search titles, genres, developers…"
              className="h-[3rem] w-full rounded-2xl border border-white/10 bg-white/[0.05] pl-11 pr-4 text-[0.92rem] text-white outline-none transition placeholder:text-slate-500 focus:border-white/25 focus:bg-white/[0.07]"
            />
          </div>
          <button
            type="submit"
            className="h-[3rem] shrink-0 rounded-2xl bg-gradient-to-r from-mint-200 via-sky-200 to-violet-200 px-6 text-[0.9rem] font-semibold text-ink-950 transition hover:brightness-110"
          >
            Search
          </button>
        </form>
      </header>

      {/* Spotlight */}
      {spotlight && (
        <section className="mt-7">
          <Link
            to={`/games/${spotlight.id}`}
            data-autofocus=""
            className="group relative block overflow-hidden rounded-[26px] border border-white/[0.08] bg-ink-900"
          >
            <div className="absolute inset-0">
              <SmartImage
                src={spotlight.hero ?? spotlight.cover}
                alt={spotlight.title}
                eager
                width={1600}
                className="h-full w-full"
                imgClassName="object-cover object-center transition duration-700 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-ink-950/10" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-transparent to-transparent" />
            </div>
            <div className="relative flex h-[18rem] max-w-[46rem] flex-col justify-end p-7 xl:h-[21rem] xl:p-9">
              <p className="mb-2.5 text-[0.64rem] font-semibold uppercase tracking-[0.22em] text-mint-200">
                Spotlight
              </p>
              <h2 className="font-display text-[2rem] font-extrabold leading-[1.05] tracking-tight text-white xl:text-[2.8rem]">
                {spotlight.title}
              </h2>
              <p className="mt-3 line-clamp-2 max-w-[34rem] text-[0.9rem] leading-relaxed text-slate-300">
                {spotlight.tagline || spotlight.description}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-[0.72rem] text-slate-300">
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
              <div className="mt-5 flex items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-[0.82rem] font-semibold text-ink-950">
                  View details
                  <ArrowUpRight className="size-4" />
                </span>
                <SourceDots
                  game={spotlight}
                  className="rounded-full bg-black/40 px-2.5 py-1.5"
                />
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* Shelves */}
      <div className="mt-10 space-y-11">
        <section>
          <SectionHeading
            title="Recently added"
            action={{ to: '/games?sort=added', label: 'See all' }}
          />
          <Row>
            {picks.recent.map((game) => (
              <div key={game.id} className="w-[10.5rem] shrink-0 sm:w-[11.5rem]">
                <GameCard game={game} />
              </div>
            ))}
          </Row>
        </section>

        <section>
          <SectionHeading
            title="Top rated"
            action={{ to: '/games?minScore=85&sort=score', label: 'See all' }}
          />
          <Row>
            {picks.topRated.map((game) => (
              <div key={game.id} className="w-[10.5rem] shrink-0 sm:w-[11.5rem]">
                <GameCard game={game} />
              </div>
            ))}
          </Row>
        </section>

        <section>
          <SectionHeading
            title="Direct downloads"
            description="Titles with ready-to-grab PKG, exFAT or FFPFSC releases."
            action={{ to: '/games?source=blackbox', label: 'See all' }}
          />
          <Row>
            {picks.direct.map((game) => (
              <div key={game.id} className="w-[10.5rem] shrink-0 sm:w-[11.5rem]">
                <GameCard game={game} />
              </div>
            ))}
          </Row>
        </section>

        <section>
          <SectionHeading
            title="Trending on Overdrive"
            action={{ to: '/games?sort=trending', label: 'See all' }}
          />
          <Row>
            {picks.trending.map((game) => (
              <div key={game.id} className="w-[10.5rem] shrink-0 sm:w-[11.5rem]">
                <GameCard game={game} />
              </div>
            ))}
          </Row>
        </section>

        <section>
          <SectionHeading
            title="Fresh homebrew"
            description="Emulators, utilities, ports and more — straight from ProsperoStore."
            action={{ to: '/homebrew', label: 'Browse all' }}
          />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {picks.fresh.map((app) => (
              <HomebrewCard key={app.id} app={app} />
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
