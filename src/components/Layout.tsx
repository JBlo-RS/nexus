import { type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Gamepad2, Layers, Package, Search } from 'lucide-react'
import { cn } from '../lib/utils'
import { useCatalog } from '../lib/catalog'
import { SpatialNav } from '../lib/spatialNav'

const NAV = [
  { to: '/', label: 'Discover', end: true },
  { to: '/games', label: 'Games' },
  { to: '/homebrew', label: 'Homebrew' },
  { to: '/sources', label: 'Sources' },
]

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5">
      <span className="relative flex size-9 items-center justify-center rounded-xl border border-white/10 bg-ink-800">
        <span className="absolute inset-0 rounded-xl bg-[conic-gradient(from_140deg,rgba(200,251,232,0.25),rgba(143,196,255,0.25),rgba(185,166,255,0.25),rgba(200,251,232,0.25))] opacity-60 blur-[6px] transition group-hover:opacity-100" />
        <span className="text-gradient relative font-display text-lg font-extrabold">N</span>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[15px] font-bold tracking-tight text-white">
            Nexus
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-500">
            PS5 Store
          </span>
        </span>
      )}
    </Link>
  )
}

function HeaderSearch() {
  const location = useLocation()
  const onGames = location.pathname === '/games'
  if (onGames) return null
  return (
    <form
      className="relative hidden md:block"
      onSubmit={(e) => {
        e.preventDefault()
        const form = e.currentTarget
        const input = form.elements.namedItem('q') as HTMLInputElement
        const q = input.value.trim()
        window.location.hash = `#/games${q ? `?q=${encodeURIComponent(q)}` : ''}`
      }}
    >
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
      <input
        name="q"
        type="search"
        placeholder="Search games…"
        className="h-9 w-56 rounded-xl border border-white/[0.08] bg-white/[0.04] pl-9 pr-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:w-64 focus:border-white/20 focus:bg-white/[0.06]"
      />
    </form>
  )
}

export function Layout({ children }: { children: ReactNode }) {
  const { meta } = useCatalog()

  return (
    <div className="relative min-h-screen overflow-x-clip bg-ink-950 pb-20">
      {/* ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(90,165,255,0.16),transparent_65%)]" />
        <div className="absolute -left-40 top-1/3 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(185,166,255,0.12),transparent_65%)]" />
        <div className="absolute -right-40 top-2/3 h-[460px] w-[460px] rounded-full bg-[radial-gradient(circle,rgba(94,224,172,0.09),transparent_65%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.018)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.018)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      </div>

      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-950/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-6 px-4 sm:px-6">
          <Logo />
          <nav className="flex flex-1 items-center gap-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-1.5 text-sm font-medium transition',
                    isActive
                      ? 'bg-white/[0.08] text-white'
                      : 'text-slate-400 hover:bg-white/[0.04] hover:text-white',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <HeaderSearch />
          <Link
            to="/games"
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-gradient-to-r from-mint-200 via-sky-200 to-violet-200 px-4 text-sm font-semibold text-ink-950 transition hover:brightness-110"
          >
            <Gamepad2 className="size-4" />
            <span className="hidden sm:inline">Browse</span>
          </Link>
        </div>
      </header>

      <main>{children}</main>

      <footer className="mt-24 border-t border-white/[0.06]">
        <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <Logo />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
                One clean catalog for PS5 and PS4 games and homebrew — merged from
                Overdrive, BlackBox and ProsperoStore.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300">
                  <Gamepad2 className="size-3" />
                  {meta.counts.games.toLocaleString()} games
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300">
                  <Package className="size-3" />
                  {meta.counts.homebrew.toLocaleString()} homebrew
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300">
                  <Layers className="size-3" />3 sources
                </span>
              </div>
            </div>
            <FooterColumn title="Browse">
              <FooterLink to="/games">All games</FooterLink>
              <FooterLink to="/games?platform=ps5">PS5 games</FooterLink>
              <FooterLink to="/games?platform=ps4">PS4 games</FooterLink>
              <FooterLink to="/games?source=blackbox">Direct downloads</FooterLink>
            </FooterColumn>
            <FooterColumn title="Homebrew">
              <FooterLink to="/homebrew">All apps</FooterLink>
              <FooterLink to="/homebrew?category=emulators">Emulators</FooterLink>
              <FooterLink to="/homebrew?category=utilities">Utilities</FooterLink>
              <FooterLink to="/homebrew?category=console-ports">Console ports</FooterLink>
            </FooterColumn>
            <FooterColumn title="Sources">
              {Object.entries(meta.sources).map(([key, source]) => (
                <a
                  key={key}
                  href={source.homepage}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-slate-400 transition hover:text-white"
                >
                  {source.name} ↗
                </a>
              ))}
              <FooterLink to="/sources">About &amp; credits</FooterLink>
            </FooterColumn>
          </div>
          <div className="mt-10 flex flex-col gap-2 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Nexus hosts no files — metadata and links only. All credit belongs to the
              upstream sources.
            </p>
            <p>
              Catalog refreshed{' '}
              {new Date(meta.generatedAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>
      </footer>

      <SpatialNav />
    </div>
  )
}

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">
        {title}
      </h3>
      {children}
    </div>
  )
}

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="text-sm text-slate-400 transition hover:text-white">
      {children}
    </Link>
  )
}
