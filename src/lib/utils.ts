export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

export function formatBytes(bytes?: number | null): string | null {
  if (bytes == null || !Number.isFinite(bytes) || bytes <= 0) return null
  const gb = bytes / 1024 ** 3
  if (gb >= 1) return `${gb.toFixed(gb >= 100 ? 0 : 1)} GB`
  const mb = bytes / 1024 ** 2
  if (mb >= 1) return `${mb.toFixed(0)} MB`
  return `${Math.round(bytes / 1024)} KB`
}

export function formatSizeGb(gb?: number | null): string | null {
  if (gb == null || !Number.isFinite(gb) || gb <= 0) return null
  return `${gb >= 100 ? Math.round(gb) : gb.toFixed(1)} GB`
}

const dateFmt = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export function formatDate(value?: string | null): string | null {
  if (!value) return null
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return null
  return dateFmt.format(d)
}

export function timeValue(value?: string | null): number {
  if (!value) return 0
  const t = Date.parse(value)
  return Number.isNaN(t) ? 0 : t
}

export function titleCase(value: string): string {
  return value.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

const PROVIDER_LABELS: Record<string, string> = {
  'archive.org': 'Archive.org',
  '1fichier': '1fichier',
  datanodes: 'DataNodes',
  vikingfile: 'VikingFile',
  akirabox: 'AkiraBox',
  filecrypt: 'Filecrypt',
  gofile: 'GoFile',
  mediafire: 'MediaFire',
  rapidgator: 'Rapidgator',
  mega: 'MEGA',
  github: 'GitHub',
}

export function providerLabel(provider: string): string {
  return PROVIDER_LABELS[provider.toLowerCase()] ?? titleCase(provider)
}

/** Lower is better. Returns 99 when there is no match. */
export function searchScore(text: string, query: string): number {
  const t = text.toLowerCase()
  if (t === query) return 0
  if (t.startsWith(query)) return 1
  const idx = t.indexOf(query)
  if (idx > 0) return 3
  return 99
}
