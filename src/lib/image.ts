/**
 * Artwork URLs from the catalog are full-resolution originals — plenty of them
 * are 1–2 MB PNGs (the PS Store CDN ones), which is far too heavy for a
 * console browser rendering 50 covers per screen.
 *
 * Covers are therefore requested as right-sized WebP via the wsrv.nl image
 * proxy (resized, compressed, cached at the edge). Hosts that already serve
 * small web images are used directly, and PlayStation's own image API lets us
 * pick the width without a proxy.
 */

const PROXY = 'https://wsrv.nl/?url='

/** Hosts that already return small web-ready images. */
const DIRECT_HOSTS = new Set([
  'cdn.orbispatches.com',
  'cdn.prosperopatches.com',
  'cdn.cloudflare.steamstatic.com',
  'shared.akamai.steamstatic.com',
  '1.bp.blogspot.com',
  '2.bp.blogspot.com',
  '3.bp.blogspot.com',
  '4.bp.blogspot.com',
])

export function thumbUrl(
  src: string | null | undefined,
  width = 400,
  quality = 76,
): string | undefined {
  if (!src) return undefined
  let u: URL
  try {
    u = new URL(src)
  } catch {
    return src
  }

  if (u.hostname === 'image.api.playstation.com') {
    const w = Number(u.searchParams.get('w') || 0)
    if (w > 0) {
      if (w > width) u.searchParams.set('w', String(width))
      return u.toString()
    }
    // No width parameter: ask the proxy to size it.
  } else if (DIRECT_HOSTS.has(u.hostname)) {
    return src
  }

  const target = encodeURIComponent(u.host + u.pathname + u.search)
  return `${PROXY}${target}&w=${width}&output=webp&q=${quality}&we`
}
