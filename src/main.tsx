import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App'
import { CatalogProvider } from './lib/catalog'
import { ErrorBoundary } from './components/ErrorBoundary'
import './index.css'

window.addEventListener('unhandledrejection', (event) => {
  console.error('Nexus unhandled rejection', event.reason)
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <HashRouter>
        <CatalogProvider>
          <App />
        </CatalogProvider>
      </HashRouter>
    </ErrorBoundary>
  </StrictMode>,
)
