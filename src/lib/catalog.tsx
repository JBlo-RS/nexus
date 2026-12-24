import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Game, HomebrewApp, HomebrewData, Meta } from '../types'

export interface CatalogValue {
  games: Game[]
  homebrew: HomebrewData
  meta: Meta
  gameById: Map<string, Game>
  homebrewById: Map<string, HomebrewApp>
}

export interface CatalogState {
  loading: boolean
  error: string | null
  data: CatalogValue | null
}

const CatalogContext = createContext<CatalogState | null>(null)

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Request failed (${res.status}): ${url}`)
  return (await res.json()) as T
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CatalogState>({
    loading: true,
    error: null,
    data: null,
  })

  useEffect(() => {
    let alive = true
    const base = import.meta.env.BASE_URL

    Promise.all([
      getJson<Game[]>(`${base}data/games.json`),
      getJson<HomebrewData>(`${base}data/homebrew.json`),
      getJson<Meta>(`${base}data/meta.json`),
    ])
      .then(([games, homebrew, meta]) => {
        if (!alive) return
        setState({
          loading: false,
          error: null,
          data: {
            games,
            homebrew,
            meta,
            gameById: new Map(games.map((g) => [g.id, g])),
            homebrewById: new Map(
              [...homebrew.apps, ...homebrew.comingSoon].map((a) => [a.id, a]),
            ),
          },
        })
      })
      .catch((err: unknown) => {
        if (!alive) return
        setState({
          loading: false,
          error: err instanceof Error ? err.message : 'Failed to load the catalog',
          data: null,
        })
      })

    return () => {
      alive = false
    }
  }, [])

  return (
    <CatalogContext.Provider value={state}>{children}</CatalogContext.Provider>
  )
}

export function useCatalogState(): CatalogState {
  const ctx = useContext(CatalogContext)
  if (!ctx) throw new Error('useCatalogState must be used inside CatalogProvider')
  return ctx
}

export function useCatalog(): CatalogValue {
  const ctx = useCatalogState()
  if (!ctx.data) throw new Error('Catalog is not loaded yet')
  return ctx.data
}
