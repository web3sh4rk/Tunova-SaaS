import React, { Component, ErrorInfo, ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
  errorInfo?: ErrorInfo
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    this.setState({ error, errorInfo })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'var(--tunova-background)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px'
        }}>
          <div className="window" style={{ maxWidth: '600px', width: '100%' }}>
            <div className="window-title" style={{ backgroundColor: 'var(--tunova-error)' }}>
              <span>💥 Error del Sistema</span>
            </div>
            
            <div className="window-body">
              <div style={{ marginBottom: '16px' }}>
                <strong>¡Oops! Algo salió mal</strong>
              </div>
              
              <div style={{ 
                marginBottom: '16px',
                fontSize: '11px',
                color: 'var(--tunova-shadow-dark)'
              }}>
                La aplicación ha encontrado un error inesperado. 
                Por favor, recarga la página o contacta al soporte técnico.
              </div>
              
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details style={{ 
                  marginBottom: '16px',
                  fontSize: '10px',
                  fontFamily: 'var(--font-mono)'
                }}>
                  <summary style={{ cursor: 'pointer', marginBottom: '8px' }}>
                    Detalles técnicos (desarrollo)
                  </summary>
                  <div style={{
                    backgroundColor: '#000',
                    color: '#00FF00',
                    padding: '8px',
                    border: '2px inset var(--tunova-window-chrome)',
                    whiteSpace: 'pre-wrap',
                    overflow: 'auto',
                    maxHeight: '200px'
                  }}>
                    {this.state.error.toString()}
                    {this.state.errorInfo?.componentStack}
                  </div>
                </details>
              )}
              
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  className="btn-primary"
                  onClick={() => window.location.reload()}
                  style={{ flex: 1 }}
                >
                  🔄 Recargar Página
                </button>
                
                <button 
                  className="btn-secondary"
                  onClick={() => window.location.href = '/'}
                  style={{ flex: 1 }}
                >
                  🏠 Ir al Inicio
                </button>
              </div>
              
              <div style={{ 
                marginTop: '16px',
                textAlign: 'center',
                fontSize: '10px',
                color: 'var(--tunova-shadow-dark)'
              }}>
                Si el problema persiste, contacta a{' '}
                <a 
                  href="mailto:support@tunova.com"
                  style={{ color: 'var(--tunova-primary)' }}
                >
                  support@tunova.com
                </a>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}