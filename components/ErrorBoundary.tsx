'use client'

import { Component, ReactNode } from 'react'
import { FaExclamationTriangle, FaRedo } from 'react-icons/fa'

interface Props {
  children: ReactNode
  fallback?: (error: Error, reset: () => void) => ReactNode
  onError?: (error: Error, errorInfo: any) => void
}

interface State {
  hasError: boolean
  error?: Error
  errorInfo?: any
}

/**
 * Error Boundary avançado para captura de erros em componentes React
 * 
 * Features:
 * - Captura erros de renderização
 * - UI de fallback customizável
 * - Integração com telemetria (futuro)
 * - Reset manual de estado
 * - Stack trace em dev mode
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { 
      hasError: true, 
      error 
    }
  }

  componentDidCatch(error: Error, errorInfo: any) {
    // Log estruturado do erro
    console.error('🚨 ErrorBoundary capturou erro:', {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack
      },
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString()
    })

    // Callback customizado (para integração com Sentry/Axiom)
    this.props.onError?.(error, errorInfo)

    // Atualizar state com errorInfo
    this.setState({ errorInfo })

    // TODO: Enviar para serviço de observabilidade
    // sendToTelemetry({ error, errorInfo })
  }

  reset = () => {
    this.setState({ 
      hasError: false, 
      error: undefined,
      errorInfo: undefined 
    })
  }

  render() {
    if (this.state.hasError) {
      // Usar fallback customizado se fornecido
      if (this.props.fallback) {
        return this.props.fallback(this.state.error!, this.reset)
      }

      // UI de fallback padrão
      return (
        <div className="min-h-[400px] flex items-center justify-center p-8">
          <div className="bg-red-500/10 backdrop-blur-lg rounded-2xl p-8 border border-red-500/30 max-w-lg w-full">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-red-500/20 rounded-full">
                <FaExclamationTriangle className="text-3xl text-red-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Ops! Algo deu errado
                </h2>
                <p className="text-sm text-gray-400">
                  Encontramos um problema inesperado
                </p>
              </div>
            </div>

            {/* Error Message */}
            <div className="mb-6 p-4 bg-black/30 rounded-lg">
              <p className="text-sm font-semibold text-red-300 mb-1">
                Erro:
              </p>
              <p className="text-sm text-gray-300 font-mono">
                {this.state.error?.message || 'Erro desconhecido'}
              </p>
            </div>

            {/* Ações */}
            <div className="flex gap-3">
              <button
                onClick={this.reset}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold rounded-xl transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
              >
                <FaRedo />
                Tentar Novamente
              </button>
              
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-all border border-white/20"
              >
                Recarregar Página
              </button>
            </div>

            {/* Stack trace (apenas em desenvolvimento) */}
            {process.env.NODE_ENV === 'development' && (
              <details className="mt-6 p-4 bg-black/50 rounded-lg">
                <summary className="text-xs text-gray-400 cursor-pointer font-semibold mb-2">
                  🔧 Debug Info (Apenas em desenvolvimento)
                </summary>
                
                <div className="mt-3 space-y-3">
                  {/* Stack do erro */}
                  <div>
                    <p className="text-xs font-bold text-gray-400 mb-1">Stack Trace:</p>
                    <pre className="text-xs text-gray-500 overflow-auto max-h-40 p-2 bg-black/50 rounded">
                      {this.state.error?.stack}
                    </pre>
                  </div>

                  {/* Component stack */}
                  {this.state.errorInfo?.componentStack && (
                    <div>
                      <p className="text-xs font-bold text-gray-400 mb-1">Component Stack:</p>
                      <pre className="text-xs text-gray-500 overflow-auto max-h-40 p-2 bg-black/50 rounded">
                        {this.state.errorInfo.componentStack}
                      </pre>
                    </div>
                  )}
                </div>
              </details>
            )}

            {/* Sugestões */}
            <div className="mt-6 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <p className="text-xs font-semibold text-blue-300 mb-2">
                💡 Sugestões:
              </p>
              <ul className="text-xs text-gray-400 space-y-1">
                <li>• Verifique sua conexão com a internet</li>
                <li>• Certifique-se de que o MetaMask está conectado</li>
                <li>• Tente recarregar a página</li>
                <li>• Se o problema persistir, entre em contato com o suporte</li>
              </ul>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

/**
 * Wrapper funcional para uso mais conveniente
 */
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: (error: Error, reset: () => void) => ReactNode
) {
  return function WithErrorBoundary(props: P) {
    return (
      <ErrorBoundary fallback={fallback}>
        <Component {...props} />
      </ErrorBoundary>
    )
  }
}
