import { Link } from 'react-router-dom'
import { ArrowLeft, Ghost } from 'lucide-react'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-28 text-center">
      <Ghost className="size-10 text-slate-500" />
      <h1 className="mt-5 font-display text-3xl font-extrabold text-white">
        Nothing here
      </h1>
      <p className="mt-3 text-sm text-slate-400">
        This title or app isn't in the catalog. It may have been renamed or removed upstream.
      </p>
      <Link
        to="/"
        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-ink-950 transition hover:bg-mint-200"
      >
        <ArrowLeft className="size-4" />
        Back to Discover
      </Link>
    </div>
  )
}
