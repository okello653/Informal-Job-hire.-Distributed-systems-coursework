import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, background: '#f5f7f8', color: '#172126' }}>
        <section style={{ maxWidth: 560, background: 'white', border: '1px solid #dde6df', borderRadius: 12, padding: 24 }}>
          <h1 style={{ marginTop: 0 }}>The website encountered an error</h1>
          <p>{this.state.error.message}</p>
          <button type="button" onClick={() => window.location.reload()} style={{ border: 0, borderRadius: 8, background: '#16824a', color: 'white', padding: '10px 16px', fontWeight: 700 }}>
            Reload
          </button>
        </section>
      </main>
    )
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
