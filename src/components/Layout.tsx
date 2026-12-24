import { type ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Gamepad2, Layers, Package, Sparkles } from 'lucide-react'
import { cn } from '../lib/utils'
import { useCatalog } from '../lib/catalog'
import { SpatialNav } from '../lib/spatialNav'

const NAV = [
  { to: '/', label: 'Discover', icon: Sparkles, end: true },
  { to: '/games', label: 'Games', icon: Gamepad2 },
  { to: '/homebrew', label: 'Homebrew', icon: Package },
  { to: '/sources', label: 'Sources', icon: Layers },
]

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-3">
      <span className="relative flex size-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-ink-800">
        <span className="absolute inset-0 rounded-2xl bg-[conic-gradient(from_140deg,rgba(200,251,232,0.25),rgba(143,196,255,0.25),rgba(185,166,255,0.25),rgba(200,251,232,0.25))] opacity-60 blur-[6px] transition group-hover:opacity-100" />
        <span className="text-gradient relative font-display text-xl font-extrabold">N</span>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-bold tracking-tight text-white">
            Nexus
          </span>
          <span className="mt-1 text-[0.62rem] font-medium uppercase tracking-[0.2em] text-slate-500">
            PS5 Store
          </span>
        </span>
      )}
    </Link>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const { meta } = useCatalog()

  return (
    <div className="relative flex h-screen overflow-hidden bg-ink-950 text-slate-100">
      {/* ambient background — flat radial gradients, no blur filters */}
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(60vmax_45vmax_at_8%_-10%,rgba(90,165,255,0.15),transparent_60%),radial-gradient(55vmax_45vmax_at_105%_20%,rgba(185,166,255,0.12),transparent_60%),radial-gradient(60vmax_50vmax_at_40%_120%,rgba(94,224,172,0.08),transparent_60%)]" />

      {/* Left rail */}
      <aside className="relative z-10 flex w-[14.5rem] shrink-0 flex-col border-r border-white/[0.06] bg-ink-950/70 px-4 pb-6 pt-7 xl:w-[16rem] xl:px-5">
        <div className="px-2">
          <Logo />
        </div>

        <nav className="mt-9 flex flex-col gap-1.5">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-[1.02rem] font-semibold tracking-tight transition',
                  isActive
                    ? 'bg-white/[0.08] text-white'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn(
                      'size-5 shrink-0 transition',
                      isActive ? 'text-mint-200' : 'text-slate-500',
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                  {item.to === '/games' && (
                    <span className="ml-auto text-[0.72rem] font-medium tabular-nums text-slate-500">
                      {meta.counts.games.toLocaleString()}
                    </span>
                  )}
                  {item.to === '/homebrew' && (
                    <span className="ml-auto text-[0.72rem] font-medium tabular-nums text-slate-500">
                      {meta.counts.homebrew.toLocaleString()}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto px-2 pt-8">
          <p className="text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-slate-600">
            One catalog
          </p>
          <p className="mt-2 text-[0.78rem] leading-relaxed text-slate-500">
            Overdrive · BlackBox · ProsperoStore
          </p>
        </div>
      </aside>

      {/* App content viewport */}
      <div
        id="app-scroll"
        className="relative min-w-0 flex-1 overflow-y-auto overflow-x-hidden"
      >
        <main className="min-h-full px-7 pb-28 pt-7 xl:px-12">{children}</main>
      </div>

      <SpatialNav />
    </div>
  )
}
