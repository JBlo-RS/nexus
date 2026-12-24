import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { cn } from '../lib/utils'

export function CopyButton({
  value,
  label = 'Copy',
  className,
}: {
  value: string
  label?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      const el = document.createElement('textarea')
      el.value = value
      el.style.position = 'fixed'
      el.style.opacity = '0'
      document.body.appendChild(el)
      el.select()
      try {
        document.execCommand('copy')
      } catch {
        /* ignore */
      }
      document.body.removeChild(el)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={label || 'Copy'}
      title={label || 'Copy'}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white',
        className,
      )}
    >
      {copied ? (
        <Check className="size-3.5 text-mint-300" />
      ) : (
        <Copy className="size-3.5" />
      )}
      {label && <span>{copied ? 'Copied' : label}</span>}
    </button>
  )
}
