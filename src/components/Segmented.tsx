import { cn } from '../lib/utils'

interface Option<T extends string> {
  value: T
  label: string
  count?: number
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T
  onChange: (value: T) => void
  options: Array<Option<T>>
}) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={cn(
            'rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-[13px]',
            value === option.value
              ? 'bg-white/[0.1] text-white shadow-sm'
              : 'text-slate-400 hover:text-white',
          )}
        >
          {option.label}
          {option.count != null && (
            <span className="ml-1.5 text-slate-500">{option.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}
