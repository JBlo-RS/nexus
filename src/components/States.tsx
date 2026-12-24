import { AlertTriangle, Loader2 } from 'lucide-react'

export function LoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-ink-950">
      <div className="relative">
        <div className="absolute -inset-6 rounded-full bg-[conic-gradient(from_180deg,#c8fbe8,#8fc4ff,#b9a6ff,#c8fbe8)] opacity-30 blur-2xl" />
        <div className="relative flex size-16 items-center justify-center rounded-2xl border border-white/10 bg-ink-900">
          <span className="text-gradient font-display text-2xl font-extrabold">N</span>
        </div>
      </div>
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Loader2 className="size-4 animate-spin" />
        Loading the catalog…
      </div>
    </div>
  )
}

export function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-6">
      <div className="glass max-w-md rounded-2xl p-8 text-center">
        <AlertTriangle className="mx-auto mb-4 size-8 text-gold-300" />
        <h1 className="font-display text-xl font-semibold text-white">
          Couldn't load the catalog
        </h1>
        <p className="mt-2 break-words text-sm text-slate-400">{message}</p>
        <p className="mt-4 text-xs text-slate-500">
          Run <code className="rounded bg-white/5 px-1.5 py-0.5">npm run catalog</code> to
          (re)build the data files, then reload.
        </p>
      </div>
    </div>
  )
}
