import { titleCase } from './utils'

export type SourceKey = 'overdrive' | 'blackbox' | 'prospero'

export const SOURCE_UI: Record<
  SourceKey,
  { name: string; dot: string; chip: string }
> = {
  overdrive: {
    name: 'Overdrive',
    dot: 'bg-sky-300',
    chip: 'border-sky-300/25 bg-sky-300/10 text-sky-200',
  },
  blackbox: {
    name: 'BlackBox',
    dot: 'bg-mint-300',
    chip: 'border-mint-300/25 bg-mint-300/10 text-mint-200',
  },
  prospero: {
    name: 'ProsperoStore',
    dot: 'bg-violet-300',
    chip: 'border-violet-300/25 bg-violet-300/10 text-violet-200',
  },
}

export const CATEGORY_LABELS: Record<string, string> = {
  'console-ports': 'Console ports',
  'pc-ports': 'PC ports',
  'homebrew-games': 'Homebrew games',
  utilities: 'Utilities',
  emulators: 'Emulators',
  video: 'Video',
  streaming: 'Streaming',
  music: 'Music',
  ai: 'AI',
  store: 'Stores',
  tools: 'Tools',
  showcases: 'Showcases',
}

export function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? titleCase(category)
}

export function kindLabel(kind: string): string {
  if (kind === 'game') return 'Game'
  if (kind === 'app') return 'App'
  if (kind === 'tool') return 'Tool'
  return titleCase(kind)
}
