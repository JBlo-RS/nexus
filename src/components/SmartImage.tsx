import { useEffect, useState } from 'react'
import { cn } from '../lib/utils'
import { thumbUrl } from '../lib/image'

interface SmartImageProps {
  src?: string | null
  alt: string
  className?: string
  imgClassName?: string
  tint?: string | null
  eager?: boolean
  /** Target pixel width for the requested rendition. */
  width?: number
}

/** Sources that already decoded once during this session — skip the fade. */
const settled = new Set<string>()

export function SmartImage({
  src,
  alt,
  className,
  imgClassName,
  tint,
  width = 400,
}: SmartImageProps) {
  const proxied = thumbUrl(src, width)
  const isProxy = Boolean(proxied) && proxied !== src

  // 'proxy' -> try the resized rendition, 'direct' -> retry the original URL,
  // 'failed' -> show the tinted letter tile.
  const [stage, setStage] = useState<'proxy' | 'direct' | 'failed'>(() =>
    src ? 'proxy' : 'failed',
  )
  const [loaded, setLoaded] = useState(() => Boolean(proxied && settled.has(proxied)))

  useEffect(() => {
    setStage(src ? 'proxy' : 'failed')
    setLoaded(Boolean((proxied && settled.has(proxied)) || (src && settled.has(src))))
  }, [src, proxied])

  const url =
    stage === 'failed' || !src ? null : stage === 'proxy' && isProxy ? proxied : src

  function handleError() {
    if (stage === 'proxy' && isProxy) {
      setStage('direct')
    } else {
      setStage('failed')
    }
  }

  function handleLoad() {
    setLoaded(true)
    if (url) settled.add(url)
  }

  return (
    <div
      className={cn('relative overflow-hidden bg-ink-800', className)}
      style={
        tint
          ? { background: `linear-gradient(155deg, ${tint}40 0%, #0c0f19 72%)` }
          : undefined
      }
    >
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(143,196,255,0.12),transparent_60%)] text-2xl font-semibold text-white/25">
          {alt.slice(0, 1).toUpperCase()}
        </div>
      )}
      {url && (
        <img
          key={url}
          src={url}
          alt={alt}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={handleError}
          onLoad={handleLoad}
          className={cn(
            'h-full w-full object-cover transition-opacity duration-200',
            loaded ? 'opacity-100' : 'opacity-0',
            imgClassName,
          )}
        />
      )}
    </div>
  )
}
