import { cn } from '../lib/utils'
import { SOURCE_UI, type SourceKey } from '../lib/sources'

export function PlatformBadge({
  platform,
  className,
}: {
  platform?: string | null
  className?: string
}) {
  if (platform !== 'ps5' && platform !== 'ps4') return null
  const isPs5 = platform === 'ps5'
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide',
        isPs5
          ? 'border-sky-300/30 bg-sky-300/15 text-sky-200'
          : 'border-white/10 bg-black/50 text-slate-300',
        className,
      )}
    >
      {isPs5 ? 'PS5' : 'PS4'}
    </span>
  )
}

export function SourceChip({
  source,
  count,
  className,
}: {
  source: SourceKey
  count?: number
  className?: string
}) {
  const ui = SOURCE_UI[source]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium',
        ui.chip,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', ui.dot)} />
      {ui.name}
      {count != null && <span className="opacity-70">{count}</span>}
    </span>
  )
}
