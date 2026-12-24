import { useEffect, useState } from 'react'
import { cn } from '../lib/utils'

interface SmartImageProps {
  src?: string | null
  alt: string
  className?: string
  imgClassName?: string
  tint?: string | null
  eager?: boolean
}

export function SmartImage({
  src,
  alt,
  className,
  imgClassName,
  tint,
  eager,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [src])

  const show = Boolean(src) && !failed

  return (
    <div
      className={cn('relative overflow-hidden bg-ink-800', className)}
      style={
        tint
          ? { background: `linear-gradient(155deg, ${tint}40 0%, #0c0f19 72%)` }
          : undefined
      }
    >
      {show ? (
        <img
          src={src ?? undefined}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          className={cn('h-full w-full object-cover', imgClassName)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(143,196,255,0.12),transparent_60%)] text-2xl font-semibold text-white/25">
          {alt.slice(0, 1).toUpperCase()}
        </div>
      )}
    </div>
  )
}
