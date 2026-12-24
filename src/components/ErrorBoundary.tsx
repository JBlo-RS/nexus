import { Component, type ErrorInfo, type ReactNode } from 'react'

interface State {
  error: Error | null
}

/**
 * Last line of defence: if anything throws while rendering on the console's
 * browser, show a readable message instead of a blank tile.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Nexus render error', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#05060b',
            color: '#eef1f7',
            padding: '24px',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: '520px',
              padding: '32px',
              borderRadius: '20px',
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(16,19,30,0.8)',
              textAlign: 'center',
            }}
          >
            <h1 style={{ fontSize: '20px', fontWeight: 700, margin: 0 }}>
              Nexus hit a snag
            </h1>
            <p style={{ marginTop: '12px', color: '#a9b0c0', fontSize: '14px' }}>
              Something went wrong while drawing this screen. Relaunch the app to try again.
            </p>
            <p
              style={{
                marginTop: '12px',
                color: '#6b7280',
                fontSize: '12px',
                wordBreak: 'break-word',
              }}
            >
              {this.state.error.message}
            </p>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
