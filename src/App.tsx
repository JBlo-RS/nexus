import { Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { Layout } from './components/Layout'
import { LoadingScreen, ErrorScreen } from './components/States'
import { useCatalogState } from './lib/catalog'
import { HomePage } from './pages/Home'
import { GamesPage } from './pages/Games'
import { GamePage } from './pages/GameDetail'
import { HomebrewPage } from './pages/Homebrew'
import { HomebrewDetailPage } from './pages/HomebrewDetail'
import { SourcesPage } from './pages/Sources'
import { NotFoundPage } from './pages/NotFound'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    const scroller = document.getElementById('app-scroll')
    if (scroller) scroller.scrollTop = 0
    else window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

export default function App() {
  const state = useCatalogState()

  if (state.loading) return <LoadingScreen />
  if (state.error || !state.data) {
    return <ErrorScreen message={state.error ?? 'Something went wrong'} />
  }

  return (
    <>
      <ScrollToTop />
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/games" element={<GamesPage />} />
          <Route path="/games/:id" element={<GamePage />} />
          <Route path="/homebrew" element={<HomebrewPage />} />
          <Route path="/homebrew/:id" element={<HomebrewDetailPage />} />
          <Route path="/sources" element={<SourcesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </>
  )
}
