import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, Package, Search, X } from 'lucide-react'
import { useRailSlot } from '../lib/rail'
import { useCatalog } from '../lib/catalog'
import { HomebrewCard } from '../components/HomebrewCard'
import { Segmented } from '../components/Segmented'
import { SectionHeading } from '../components/Row'
import { categoryLabel } from '../lib/sources'
import { cn } from '../lib/utils'

const KINDS = [
  { value: 'all', label: 'All' },
  { value: 'game', label: 'Games' },
  { value: 'app', label: 'Apps' },
  { value: 'tool', label: 'Tools' },
]

export function HomebrewPage() {
  const { homebrew } = useCatalog()
  const [params, setParams] = useSearchParams()

  const q = params.get('q') ?? ''
  const category = params.get('category') ?? ''
  const kind = params.get('kind') ?? 'all'

  const setParam = (key: string, value: string | null) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (!value || value === 'all') next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace: true },
    )
  }

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const app of homebrew.apps) {
      counts.set(app.category, (counts.get(app.category) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [homebrew])

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase()
    return homebrew.apps
      .filter((app) => {
        if (category && app.category !== category) return false
        if (kind !== 'all' && app.kind !== kind) return false
        if (query) {
          const haystack = `${app.name} ${app.author} ${app.description}`.toLowerCase()
          if (!haystack.includes(query)) return false
        }
        return true
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [homebrew, q, category, kind])

  const railActions = useRailSlot(
    <>
      <p className="rail-label">Show</p>
      <div className="flex flex-col gap-[0.15rem]">
        {KINDS.map((k) => (
          <button
            key={k.value}
            type="button"
            onClick={() => setParam('kind', k.value)}
            aria-pressed={kind === k.value}
            className={cn(
              'rail-item rail-item--action text-left',
              kind === k.value && 'is-on',
            )}
          >
            <span className="truncate">{k.label}</span>
            {kind === k.value && <Check className="size-[0.9rem] shrink-0" />}
          </button>
        ))}
      </div>
    </>,
  )

  return (
    <div>
      {railActions}
      <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[0.66rem] font-semibold uppercase tracking-[0.18em] text-gold-300">
            ProsperoStore
          </p>
          <h1 className="mt-1.5 font-display text-[2.5rem] font-semibold leading-none tracking-[-0.02em] text-slate-100">
            Homebrew
          </h1>
          <p className="mt-2 text-[0.85rem] text-slate-400">
            {homebrew.apps.length.toLocaleString()} PS5 apps, games and tools with direct
            downloads.
          </p>
        </div>
        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
          <input
            value={q}
            onChange={(e) => setParam('q', e.target.value)}
            type="search"
            placeholder="Search homebrew…"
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

      <div className="mt-7 flex flex-col gap-4">
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <CategoryPill
            active={!category}
            label="All"
            count={homebrew.apps.length}
            onClick={() => setParam('category', null)}
          />
          {categories.map(([name, count]) => (
            <CategoryPill
              key={name}
              active={category === name}
              label={categoryLabel(name)}
              count={count}
              onClick={() => setParam('category', category === name ? null : name)}
            />
          ))}
        </div>
        <div className="lg:hidden">
          <Segmented value={kind} onChange={(v) => setParam('kind', v)} options={KINDS} />
        </div>
      </div>

      <p className="mt-6 text-xs text-slate-500">
        Showing {filtered.length.toLocaleString()} of {homebrew.apps.length.toLocaleString()} apps
      </p>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-white/[0.06] bg-ink-900/50 px-6 py-20 text-center">
          <Package className="mx-auto size-8 text-slate-500" />
          <p className="mt-4 font-display text-lg font-semibold text-white">No apps found</p>
          <button
            type="button"
            onClick={() => setParams({}, { replace: true })}
            className="mt-5 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2 text-sm font-medium text-white transition hover:bg-white/[0.1]"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-3 gap-x-3.5 gap-y-7 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
          {filtered.map((app, i) => (
            <HomebrewCard key={app.id} app={app} autoFocus={i === 0} />
          ))}
        </div>
      )}

      {homebrew.comingSoon.length > 0 && !q && !category && kind === 'all' && (
        <section className="mt-16">
          <SectionHeading
            eyebrow="On the horizon"
            title="Coming soon"
            description="Homebrew listed upstream as not yet released."
          />
          <div className="mt-4 grid grid-cols-3 gap-x-3.5 gap-y-7 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
            {homebrew.comingSoon.map((app) => (
              <HomebrewCard key={`soon-${app.id}`} app={app} comingSoon />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function CategoryPill({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean
  label: string
  count: number
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition',
        active
          ? 'border-violet-300/40 bg-violet-300/15 text-violet-100'
          : 'border-white/[0.08] bg-white/[0.03] text-slate-300 hover:border-white/20 hover:text-white',
      )}
    >
      {label}
      <span className="ml-1.5 text-slate-500">{count}</span>
    </button>
  )
}
