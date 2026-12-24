export interface OverdriveSource {
  providers: string[]
  direct: boolean
  added: string | null
  updated: string | null
  sizeGb: number | null
  region: string | null
  url: string
}

export interface BlackboxRelease {
  format: string | null
  provider: string | null
  sourceId: string | null
  url: string | null
  browserUrl: string | null
  sizeBytes: number | null
  version: string | null
  filename: string | null
  sha256: string | null
  region: string | null
  platform: string | null
  consoleVerified?: boolean | null
}

export interface BlackboxSource {
  releases: BlackboxRelease[]
}

export interface GameSources {
  overdrive?: OverdriveSource
  blackbox?: BlackboxSource
}

export interface Game {
  id: string
  title: string
  platform: string | null
  developer?: string
  publisher?: string
  releaseDate?: string
  year?: number | null
  genres: string[]
  features: string[]
  metacritic?: number | null
  sizeGb?: number | null
  vr: boolean
  region?: string | null
  cover?: string | null
  hero?: string | null
  coverFallback?: string | null
  heroFallback?: string | null
  tint?: string | null
  description?: string
  tagline?: string
  recommendations: number
  added?: string | null
  updated?: string | null
  sources: GameSources
}

export interface HomebrewApp {
  id: string
  name: string
  kind: string
  category: string
  description: string
  license: string | null
  author: string
  version: string | null
  sourceRepo: string | null
  artifactUrl: string | null
  sha256: string | null
  icon: string | null
  format: string | null
  updated: string | null
  page: string | null
}

export interface HomebrewData {
  apps: HomebrewApp[]
  comingSoon: HomebrewApp[]
}

export interface SourceInfo {
  name: string
  homepage: string
  repo: string
  license: string
  credit: string
}

export interface MetaCounts {
  games: number
  ps5: number
  ps4: number
  overdrive: number
  blackbox: number
  both: number
  withDirect: number
  homebrew: number
  comingSoon: number
}

export interface Meta {
  generatedAt: string
  counts: MetaCounts
  sources: Record<'overdrive' | 'blackbox' | 'prospero', SourceInfo>
}
