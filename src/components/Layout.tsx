import { useState, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Gamepad2, Layers, Package, Sparkles } from 'lucide-react'
import { cn } from '../lib/utils'
import { useCatalog } from '../lib/catalog'
import { SpatialNav } from '../lib/spatialNav'
import { RailSlotContext } from '../lib/rail'

const NAV = [
  { to: '/', label: 'Discover', icon: Sparkles, end: true },
  { to: '/games', label: 'Games', icon: Gamepad2 },
  { to: '/homebrew', label: 'Homebrew', icon: Package },
  { to: '/sources', label: 'Sources', icon: Layers },
]

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-[0.7rem]" aria-label="Nexus home">
      <span className="relative size-[1.5rem] rotate-45 rounded-[23%] bg-gold-300">
        <span className="absolute inset-[27%] rounded-[20%] bg-ink-950" />
      </span>
      <span className="flex items-baseline gap-3">
        <span className="font-display text-[1.15rem] font-semibold uppercase tracking-[0.14em] text-slate-100">
          Nexus
        </span>
        <span className="hidden text-[0.62rem] font-medium uppercase tracking-[0.2em] text-slate-400 sm:inline">
          PS5 Store
        </span>
      </span>
    </Link>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const { meta } = useCatalog()
  const [railSlot, setRailSlot] = useState<HTMLDivElement | null>(null)

  return (
    <div
      className="relative grid h-screen overflow-hidden bg-ink-950 text-slate-100"
      style={{
        gridTemplateColumns: 'var(--rail) minmax(0, 1fr)',
        gridTemplateRows: 'auto minmax(0, 1fr)',
        columnGap: '2rem',
        padding: 'var(--safe-y) var(--safe-x)',
      }}
    >
      <div className="app-bg" aria-hidden />

      {/* Top bar */}
      <header className="col-span-2 flex items-center justify-between gap-6 pb-[1.2rem]">
        <Logo />
        <p className="hidden text-right text-[0.85rem] text-slate-400 sm:block">
          {(meta.counts.games ?? 0).toLocaleString()} games ·{' '}
          {(meta.counts.homebrew ?? 0).toLocaleString()} homebrew
          <span className="mx-2 text-slate-600">/</span>
          Overdrive · BlackBox · ProsperoStore
        </p>
      </header>

      {/* Rail */}
      <aside className="rail">
        <nav className="flex flex-col gap-[0.3rem]">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => cn('rail-item', isActive && 'is-current')}
            >
              <span className="flex items-center gap-2.5">
                <item.icon className="size-[1.05rem] shrink-0 opacity-70" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.to === '/games' && (
                <span className="count">{meta.counts.games.toLocaleString()}</span>
              )}
              {item.to === '/homebrew' && (
                <span className="count">{meta.counts.homebrew.toLocaleString()}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Page actions are portalled here */}
        <div ref={setRailSlot} className="flex flex-col gap-[0.3rem]" />

        <p className="mt-auto px-4 pt-6 text-[0.68rem] leading-relaxed text-slate-500">
          One catalog · nothing hosted
        </p>
      </aside>

      {/* Content viewport */}
      <main id="app-scroll" className="main-scroll">
        <RailSlotContext.Provider value={railSlot}>{children}</RailSlotContext.Provider>
      </main>

      <SpatialNav />
    </div>
  )
}
