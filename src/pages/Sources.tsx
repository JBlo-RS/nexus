import { ArrowUpRight, Clock, Database, Info, Scale, ShieldCheck } from 'lucide-react'
import { useCatalog } from '../lib/catalog'
import { SourceChip } from '../components/Badges'
import { formatDate } from '../lib/utils'
import type { SourceKey } from '../lib/sources'

const ORDER: SourceKey[] = ['overdrive', 'blackbox', 'prospero']

export function SourcesPage() {
  const { meta } = useCatalog()

  const counts: Record<SourceKey, string> = {
    overdrive: `${meta.counts.overdrive.toLocaleString()} titles`,
    blackbox: `${meta.counts.blackbox.toLocaleString()} titles · ${meta.counts.withDirect.toLocaleString()} direct`,
    prospero: `${meta.counts.homebrew.toLocaleString()} apps`,
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 sm:pt-12">
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          About
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          Sources &amp; credits
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
          Nexus is an independent aggregator. It pulls public catalogs from three community
          projects, normalises them into one schema, and merges overlapping titles by their
          PlayStation title ID.
        </p>
      </header>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <StatCard icon={<Database className="size-4" />} label="Merged titles" value={meta.counts.games.toLocaleString()} />
        <StatCard icon={<ShieldCheck className="size-4" />} label="Listed on both stores" value={meta.counts.both.toLocaleString()} />
        <StatCard icon={<Clock className="size-4" />} label="Last refreshed" value={formatDate(meta.generatedAt) ?? '—'} />
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {ORDER.map((key) => {
          const source = meta.sources[key]
          return (
            <div
              key={key}
              className="flex flex-col rounded-2xl border border-white/[0.06] bg-ink-900/50 p-5"
            >
              <SourceChip source={key} className="self-start" />
              <h2 className="mt-4 font-display text-lg font-bold text-white">
                {source.name}
              </h2>
              <p className="mt-1 text-xs text-slate-400">{counts[key]}</p>
              <p className="mt-3 flex-1 text-[13px] leading-relaxed text-slate-400">
                {source.credit}.
              </p>
              <dl className="mt-4 space-y-1.5 text-xs">
                <div className="flex items-start gap-2 text-slate-500">
                  <Scale className="mt-0.5 size-3.5 shrink-0" />
                  <span className="text-slate-400">{source.license}</span>
                </div>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={source.homepage}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink-950 transition hover:bg-mint-200"
                >
                  Visit site
                  <ArrowUpRight className="size-3.5" />
                </a>
                <a
                  href={source.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/[0.1]"
                >
                  Repository
                </a>
              </div>
            </div>
          )
        })}
      </div>

      <section className="mt-12 rounded-2xl border border-white/[0.06] bg-ink-900/50 p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
          <Info className="size-4 text-slate-400" />
          How it works
        </h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-400">
          <li>
            <span className="font-medium text-slate-200">Aggregate.</span> A small Python script
            (<code className="rounded bg-white/5 px-1.5 py-0.5 text-xs">scripts/build_catalog.py</code>)
            downloads each upstream catalog and normalises field names, sizes, images and links.
          </li>
          <li>
            <span className="font-medium text-slate-200">Merge.</span> Games are keyed by
            PlayStation title ID (e.g. <code className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-xs">PPSA04029</code>).
            When a title appears on multiple sources, it becomes a single entry listing every
            provider and direct release available.
          </li>
          <li>
            <span className="font-medium text-slate-200">Attribute.</span> All metadata, artwork
            and links belong to their original projects and uploaders. Nexus hosts no files.
          </li>
          <li>
            <span className="font-medium text-slate-200">Refresh.</span> The catalog is rebuilt
            regularly from upstream, so changes flow through without manual edits.
          </li>
        </ul>
      </section>

      <section className="mt-6 rounded-2xl border border-gold-300/15 bg-gold-300/[0.04] p-5 text-xs leading-relaxed text-slate-400">
        <span className="font-semibold text-gold-200">Disclaimer.</span> Nexus is not
        affiliated with Sony Interactive Entertainment, Overdrive, BlackBox or ProsperoStore.
        Track titles hosted or linked by third parties are the responsibility of those
        sources — own your games and use at your own discretion.
      </section>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="glass flex items-center gap-3 rounded-2xl px-4 py-4">
      <span className="flex size-9 items-center justify-center rounded-xl bg-white/[0.05] text-slate-300">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="font-display text-lg font-bold leading-none text-white">{value}</p>
        <p className="mt-1 truncate text-[11px] text-slate-400">{label}</p>
      </div>
    </div>
  )
}
