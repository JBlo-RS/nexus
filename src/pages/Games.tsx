import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDownWideNarrow, Check, Search, SlidersHorizontal, X } from 'lucide-react'
import { useRailSlot } from '../lib/rail'
import { useCatalog } from '../lib/catalog'
import { GameCard } from '../components/GameCard'
import { Segmented } from '../components/Segmented'
import { cn, searchScore, timeValue } from '../lib/utils'
import type { Game } from '../types'

const SORTS = [
  { value: 'relevance', label: 'Best match' },
  { value: 'added', label: 'Recently added' },
  { value: 'trending', label: 'Trending' },
  { value: 'score', label: 'Metacritic score' },
  { value: 'title', label: 'Title A–Z' },
] as const

type SortKey = (typeof SORTS)[number]['value']

const PAGE_SIZE = 48

export function GamesPage() {
  const { games, meta } = useCatalog()
  const [params, setParams] = useSearchParams()
  const [visible, setVisible] = useState(PAGE_SIZE)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const q = params.get('q') ?? ''
  const platform = params.get('platform') ?? 'all'
  const source = params.get('source') ?? 'all'
  const genre = params.get('genre') ?? ''
  const minScore = Number(params.get('minScore') ?? 0)
  const sortParam = (params.get('sort') ?? '') as SortKey | ''
  const sort: SortKey = sortParam || (q ? 'relevance' : 'trending')

  const setParam = (key: string, value: string | null) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value == null || value === '' || value === 'all') next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace: true },
    )
  }

  const clearFilters = () => {
    setParams(q ? { q } : {}, { replace: true })
  }

  useEffect(() => {
    setVisible(PAGE_SIZE)
  }, [q, platform, source, genre, minScore, sort])

  const genres = useMemo(() => {
    const counts = new Map<string, number>()
    for (const g of games) {
      for (const genreName of g.genres) {
        counts.set(genreName, (counts.get(genreName) ?? 0) + 1)
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 18)
      .map(([name, count]) => ({ name, count }))
  }, [games])

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    let list = games.filter((g) => {
      if (platform !== 'all' && g.platform !== platform) return false
      if (source === 'overdrive' && !g.sources.overdrive) return false
      if (source === 'blackbox' && !g.sources.blackbox) return false
      if (source === 'both' && !(g.sources.overdrive && g.sources.blackbox)) return false
      if (source === 'direct' && !(g.sources.blackbox?.releases.length ?? 0)) return false
      if (genre && !g.genres.includes(genre)) return false
      if (minScore && (g.metacritic ?? 0) < minScore) return false
      if (query) {
        const haystack = [g.title, g.developer ?? '', g.publisher ?? '', g.id]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(query)) return false
      }
      return true
    })

    const compare = (a: Game, b: Game): number => {
      switch (sort) {
        case 'relevance': {
          if (query) {
            const d =
              searchScore(a.title, query) - searchScore(b.title, query)
            if (d !== 0) return d
          }
          return (b.recommendations || 0) - (a.recommendations || 0)
        }
        case 'added':
          return timeValue(b.added) - timeValue(a.added) || a.title.localeCompare(b.title)
        case 'score':
          return (
            (b.metacritic ?? 0) - (a.metacritic ?? 0) || a.title.localeCompare(b.title)
          )
        case 'title':
          return a.title.localeCompare(b.title)
        case 'trending':
        default:
          return (
            (b.recommendations || 0) - (a.recommendations || 0) || a.title.localeCompare(b.title)
          )
      }
    }

    list = list.sort(compare)
    return list
  }, [games, q, platform, source, genre, minScore, sort])

  const hasFilters = Boolean(q || platform !== 'all' || source !== 'all' || genre || minScore)

  const sortLabel = SORTS.find((s) => s.value === sort)?.label ?? 'Best match'
  const cycleSort = () => {
    const idx = SORTS.findIndex((s) => s.value === sort)
    const next = SORTS[(idx + 1) % SORTS.length]
    setParam('sort', next.value)
  }

  const railActions = useRailSlot(
    <>
      <p className="rail-label">Sort</p>
      <button
        type="button"
        onClick={cycleSort}
        aria-label={`Sort by ${sortLabel}. Press to change.`}
        className="rail-item rail-item--action text-left"
      >
        <span className="truncate">{sortLabel}</span>
        <ArrowDownWideNarrow className="size-[0.9rem] shrink-0 opacity-60" />
      </button>
      <button
        type="button"
        onClick={() => setParam('source', source === 'direct' ? null : 'direct')}
        aria-pressed={source === 'direct'}
        className={cn(
          'rail-item rail-item--action text-left',
          source === 'direct' && 'is-on',
        )}
      >
        <span className="truncate">Direct downloads</span>
        {source === 'direct' && <Check className="size-[0.9rem] shrink-0" />}
      </button>
    </>,
  )

  return (
    <div>
      {railActions}
      <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-gold-300">
            Catalog
          </p>
          <h1 className="mt-1.5 font-display text-[2.5rem] font-semibold leading-none tracking-[-0.02em] text-slate-100">
            Games
          </h1>
          <p className="mt-2 text-[0.85rem] text-slate-400">
            {filtered.length.toLocaleString()} of {meta.counts.games.toLocaleString()} titles ·{' '}
            {meta.counts.ps5.toLocaleString()} PS5 · {meta.counts.ps4.toLocaleString()} PS4
          </p>
        </div>

        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
          <input
            value={q}
            onChange={(e) => setParam('q', e.target.value)}
            type="search"
            placeholder="Search titles, developers, title IDs…"
            className="field h-11 pl-10"
          />
          {q && (
            <button
              type="button"
              onClick={() => setParam('q', null)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </header>

      <div className="mt-8 flex flex-col gap-6 lg:flex-row">
        {/* Filters */}
        <aside
          className={cn(
            'shrink-0 lg:block lg:w-60',
            filtersOpen ? 'block' : 'hidden',
          )}
        >
          <div className="panel space-y-6 p-5 lg:sticky lg:top-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <SlidersHorizontal className="size-3.5 text-slate-400" />
                Filters
              </h2>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-medium text-sky-300 hover:text-sky-200"
                >
                  Reset
                </button>
              )}
            </div>

            <FilterBlock label="Platform">
              <Segmented
                value={platform}
                onChange={(v) => setParam('platform', v)}
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'ps5', label: 'PS5' },
                  { value: 'ps4', label: 'PS4' },
                ]}
              />
            </FilterBlock>

            <FilterBlock label="Source">
              <Segmented
                value={source}
                onChange={(v) => setParam('source', v)}
                options={[
                  { value: 'all', label: 'Any' },
                  { value: 'overdrive', label: 'Overdrive' },
                  { value: 'blackbox', label: 'BlackBox' },
                  { value: 'both', label: 'Both' },
                ]}
              />
              <button
                type="button"
                onClick={() => setParam('source', source === 'direct' ? null : 'direct')}
                aria-pressed={source === 'direct'}
                className={cn(
                  'mt-3 inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition',
                  source === 'direct'
                    ? 'border-mint-300/40 bg-mint-300/15 text-mint-100'
                    : 'border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-white/20 hover:text-white',
                )}
              >
                <span
                  className={cn(
                    'flex size-3.5 items-center justify-center rounded border',
                    source === 'direct'
                      ? 'border-mint-300 bg-mint-300 text-ink-950'
                      : 'border-white/25',
                  )}
                >
                  {source === 'direct' && <Check className="size-3" />}
                </span>
                Only titles with direct downloads
              </button>
            </FilterBlock>

            <FilterBlock label="Metacritic">
              <Segmented
                value={minScore ? String(minScore) : '0'}
                onChange={(v) => setParam('minScore', v === '0' ? null : v)}
                options={[
                  { value: '0', label: 'Any' },
                  { value: '75', label: '75+' },
                  { value: '85', label: '85+' },
                  { value: '90', label: '90+' },
                ]}
              />
            </FilterBlock>

            <FilterBlock label="Genre">
              <div className="flex flex-wrap gap-1.5">
                {genres.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setParam('genre', genre === item.name ? null : item.name)}
                    className={cn(
                      'rounded-full border px-2.5 py-1 text-[11px] font-medium transition',
                      genre === item.name
                        ? 'border-sky-300/40 bg-sky-300/15 text-sky-100'
                        : 'border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-white/20 hover:text-white',
                    )}
                  >
                    {item.name}
                    <span className="ml-1 text-slate-500">{item.count}</span>
                  </button>
                ))}
              </div>
            </FilterBlock>
          </div>
        </aside>

        {/* Results */}
        <div className="min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-slate-200 lg:hidden"
            >
              <SlidersHorizontal className="size-3.5" />
              Filters
              {hasFilters && <span className="size-1.5 rounded-full bg-mint-300" />}
            </button>

            <div className="hidden items-center gap-2 text-xs text-slate-500 lg:flex">
              {hasFilters && (
                <>
                  <span>Active:</span>
                  {q && <ActiveChip label={`“${q}”`} onClear={() => setParam('q', null)} />}
                  {platform !== 'all' && (
                    <ActiveChip
                      label={platform.toUpperCase()}
                      onClear={() => setParam('platform', null)}
                    />
                  )}
                  {source !== 'all' && (
                    <ActiveChip
                      label={
                        source === 'blackbox'
                          ? 'BlackBox'
                          : source === 'overdrive'
                            ? 'Overdrive'
                            : source === 'both'
                              ? 'Both sources'
                              : 'Direct downloads'
                      }
                      onClear={() => setParam('source', null)}
                    />
                  )}
                  {genre && <ActiveChip label={genre} onClear={() => setParam('genre', null)} />}
                  {minScore > 0 && (
                    <ActiveChip
                      label={`${minScore}+`}
                      onClear={() => setParam('minScore', null)}
                    />
                  )}
                </>
              )}
            </div>

            <button
              type="button"
              onClick={cycleSort}
              aria-label={`Sort by ${sortLabel}. Press to change.`}
              className="btn ml-auto px-3 py-1.5 text-[0.78rem] lg:hidden"
            >
              <ArrowDownWideNarrow className="size-3.5" />
              Sort: {sortLabel}
            </button>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.06] bg-ink-900/50 px-6 py-20 text-center">
              <p className="font-display text-lg font-semibold text-white">No titles found</p>
              <p className="mt-2 text-sm text-slate-400">
                Try a different search term or clear a few filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium text-white transition hover:bg-white/[0.1]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-3 gap-x-3.5 gap-y-7 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {filtered.slice(0, visible).map((game, i) => (
                  <GameCard key={game.id} game={game} autoFocus={i === 0} />
                ))}
              </div>
              {visible < filtered.length && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisible((v) => v + PAGE_SIZE)}
                    className="rounded-xl border border-white/10 bg-white/[0.05] px-6 py-2.5 text-sm font-medium text-white transition hover:border-white/20 hover:bg-white/[0.1]"
                  >
                    Load more
                    <span className="ml-2 text-xs text-slate-500">
                      {(filtered.length - visible).toLocaleString()} remaining
                    </span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function FilterBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
        {label}
      </h3>
      {children}
    </div>
  )
}

function ActiveChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] py-1 pl-2.5 pr-1.5 text-[11px] text-slate-200">
      {label}
      <button
        type="button"
        onClick={onClear}
        aria-label={`Remove ${label}`}
        className="rounded-full p-0.5 text-slate-400 hover:bg-white/10 hover:text-white"
      >
        <X className="size-3" />
      </button>
    </span>
  )
}
