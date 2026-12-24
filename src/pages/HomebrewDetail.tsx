import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Code2,
  Download,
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
    <div className="detail-overlay detail-overlay--square" role="dialog" aria-label={app.name}>
      <div className="detail-bar">
        <Link
          to="/homebrew"
          className="inline-flex items-center gap-2 text-[0.85rem] text-slate-400 hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Homebrew
        </Link>
        <Link to="/homebrew" className="btn px-3 py-1.5 text-[0.8rem]">
          ○ Close
        </Link>
      </div>

      <div className="detail-art detail-art--square">
        <SmartImage
          src={app.icon}
          alt={app.name}
          eager
          width={400}
          className="h-full w-full"
          imgClassName="object-cover"
        />
      </div>

      <div className="detail-info">
        <p className="detail-kicker">
          {categoryLabel(app.category)} · {app.author}
        </p>
        <h1 className="detail-title">{app.name}</h1>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <KindBadge kind={app.kind} />
          <SourceChip source="prospero" />
          {comingSoon && (
            <span className="rounded-md border border-gold-300/30 bg-gold-300/10 px-2 py-0.5 text-[0.7rem] font-semibold text-gold-200">
              Coming soon
            </span>
          )}
          {app.version && (
            <span className="inline-flex items-center gap-1 rounded-md bg-ink-800 px-2 py-0.5 text-[0.72rem] text-slate-300">
              <Package className="size-3" />
              {app.version}
            </span>
          )}
          {app.updated && (
            <span className="inline-flex items-center gap-1 rounded-md bg-ink-800 px-2 py-0.5 text-[0.72rem] text-slate-300">
              <Calendar className="size-3" />
              {formatDate(app.updated)}
            </span>
          )}
        </div>

        <p className="detail-desc">{app.description}</p>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          {app.artifactUrl && (
            <a
              href={app.artifactUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn--primary"
            >
              <Download className="size-4" />
              Download {app.format ? app.format.toUpperCase() : ''}
            </a>
          )}
          {app.sourceRepo && (
            <a href={app.sourceRepo} target="_blank" rel="noreferrer" className="btn">
              <Code2 className="size-4" />
              Source repository
              <ArrowUpRight className="size-3.5 text-slate-400" />
            </a>
          )}
        </div>

        <section>
          <h2 className="detail-section-title">Details</h2>
          <dl className="detail-attrs">
            <div className="detail-fact">
              <dt>Title ID</dt>
              <dd>
                <CopyButton value={app.id} label={app.id} className="font-mono" />
              </dd>
            </div>
            <div className="detail-fact">
              <dt>Author</dt>
              <dd>{app.author}</dd>
            </div>
            {app.version && (
              <div className="detail-fact">
                <dt>Version</dt>
                <dd>{app.version}</dd>
              </div>
            )}
            <div className="detail-fact">
              <dt>Category</dt>
              <dd>{categoryLabel(app.category)}</dd>
            </div>
            {app.format && (
              <div className="detail-fact">
                <dt>Format</dt>
                <dd>{app.format.toUpperCase()}</dd>
              </div>
            )}
            {app.license && (
              <div className="detail-fact">
                <dt>License</dt>
                <dd>
                  <span className="inline-flex items-center gap-1.5">
                    <Scale className="size-3.5 text-slate-500" />
                    {app.license}
                  </span>
                </dd>
              </div>
            )}
            {app.updated && (
              <div className="detail-fact">
                <dt>Updated</dt>
                <dd>{formatDate(app.updated) ?? '—'}</dd>
              </div>
            )}
          </dl>
        </section>

        <section>
          <h2 className="detail-section-title">Artifact &amp; checksum</h2>
          {app.sha256 ? (
            <div className="flex items-start gap-2">
              <code className="min-w-0 flex-1 break-all rounded-lg bg-ink-900 px-3 py-2 font-mono text-[0.72rem] leading-relaxed text-slate-300 shadow-[inset_0_0_0_1px_var(--line)]">
                {app.sha256}
              </code>
              <CopyButton value={app.sha256} label="" />
            </div>
          ) : (
            <p className="text-[0.85rem] text-slate-500">No checksum published.</p>
          )}
          <p className="mt-3 flex items-center gap-1.5 text-[0.78rem] text-slate-500">
            <User className="size-3.5" />
            Homebrew metadata and downloads come from the ProsperoStore catalog. Nexus links
            out and hosts nothing itself.
          </p>
        </section>
      </div>
    </div>
  )
}
