import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Code2,
  Download,
  FileArchive,
  Package,
  Scale,
  User,
} from 'lucide-react'
import { useCatalog } from '../lib/catalog'
import { SmartImage } from '../components/SmartImage'
import { KindBadge } from '../components/HomebrewCard'
import { SourceChip } from '../components/Badges'
import { CopyButton } from '../components/CopyButton'
import { categoryLabel } from '../lib/sources'
import { formatDate } from '../lib/utils'
import { NotFoundPage } from './NotFound'

export function HomebrewDetailPage() {
  const { id } = useParams()
  const { homebrewById, homebrew } = useCatalog()
  const app = id ? homebrewById.get(id) : undefined

  if (!app) return <NotFoundPage />

  const comingSoon = homebrew.comingSoon.some((a) => a.id === app.id)

  return (
    <div className="mx-auto max-w-6xl px-1 pt-2">
      <nav className="flex items-center gap-1.5 text-xs text-slate-400">
        <Link to="/homebrew" className="inline-flex items-center gap-1.5 hover:text-white">
          <ArrowLeft className="size-3.5" />
          Homebrew
        </Link>
        <span className="text-slate-600">/</span>
        <span className="truncate text-slate-300">{app.name}</span>
      </nav>

      <div className="relative mt-6 overflow-hidden rounded-[28px] border border-white/[0.08] bg-ink-900/70 p-6 sm:p-10">
        <div className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-[radial-gradient(circle,rgba(185,166,255,0.18),transparent_65%)]" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start">
          <SmartImage
            src={app.icon}
            alt={app.name}
            eager
            width={200}
            className="size-24 shrink-0 rounded-2xl border border-white/10 shadow-xl sm:size-28"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <KindBadge kind={app.kind} />
              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-slate-300">
                {categoryLabel(app.category)}
              </span>
              <SourceChip source="prospero" />
              {comingSoon && (
                <span className="rounded-md border border-gold-300/30 bg-gold-300/10 px-2 py-0.5 text-[11px] font-semibold text-gold-200">
                  Coming soon
                </span>
              )}
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
              {app.name}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <User className="size-3.5" />
                {app.author}
              </span>
              {app.version && (
                <span className="inline-flex items-center gap-1.5">
                  <Package className="size-3.5" />
                  {app.version}
                </span>
              )}
              {app.updated && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-3.5" />
                  Updated {formatDate(app.updated)}
                </span>
              )}
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300">
              {app.description}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {app.artifactUrl && (
                <a
                  href={app.artifactUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-mint-200 via-sky-200 to-violet-200 px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:brightness-110"
                >
                  <Download className="size-4" />
                  Download {app.format ? app.format.toUpperCase() : ''}
                </a>
              )}
              {app.sourceRepo && (
                <a
                  href={app.sourceRepo}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.1]"
                >
                  <Code2 className="size-4" />
                  Source repository
                  <ArrowUpRight className="size-3.5 text-slate-400" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-white/[0.06] bg-ink-900/50 p-5">
          <h2 className="font-display text-base font-bold text-white">Details</h2>
          <dl className="mt-3 divide-y divide-white/[0.06] text-sm">
            <Fact label="Title ID">
              <CopyButton value={app.id} label={app.id} className="font-mono" />
            </Fact>
            <Fact label="Author" value={app.author} />
            {app.version && <Fact label="Version" value={app.version} />}
            <Fact label="Category" value={categoryLabel(app.category)} />
            {app.format && <Fact label="Format" value={app.format.toUpperCase()} />}
            {app.license && (
              <Fact label="License">
                <span className="inline-flex items-center gap-1.5">
                  <Scale className="size-3.5 text-slate-500" />
                  {app.license}
                </span>
              </Fact>
            )}
            {app.updated && <Fact label="Updated" value={formatDate(app.updated) ?? '—'} />}
          </dl>
        </div>

        <div className="rounded-2xl border border-white/[0.06] bg-ink-900/50 p-5">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
            <FileArchive className="size-4 text-slate-400" />
            Artifact
          </h2>
          <div className="mt-3 space-y-4">
            {app.sha256 ? (
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  SHA-256
                </p>
                <div className="flex items-start gap-2">
                  <code className="min-w-0 flex-1 break-all rounded-lg border border-white/[0.06] bg-ink-950/60 px-3 py-2 font-mono text-[11px] leading-relaxed text-slate-300">
                    {app.sha256}
                  </code>
                  <CopyButton value={app.sha256} label="" />
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No checksum published.</p>
            )}
            <p className="text-xs leading-relaxed text-slate-500">
              Homebrew metadata and downloads come from the ProsperoStore catalog. Nexus
              links out and hosts nothing itself.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Fact({
  label,
  value,
  children,
}: {
  label: string
  value?: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-xs text-slate-500">{label}</dt>
      <dd className="min-w-0 text-right text-[13px] text-slate-200">{children ?? value}</dd>
    </div>
  )
}
