import retry from 'p-retry'
import { circuitBreaker, ConsecutiveBreaker, handleAll } from 'cockatiel'

/**
 * Política de retry com circuit breaker para operações blockchain
 * Implementa exponential backoff e proteção contra cascading failures
 */
export class BlockchainRetryPolicy {
  private breaker

  constructor() {
    // Circuit breaker: abre após 5 falhas consecutivas, fica aberto por 30s
    this.breaker = circuitBreaker(handleAll, {
        halfOpenAfter: 30000,  // Fica aberto por 30 segundos
        breaker: new ConsecutiveBreaker(5)  // Abre após 5 falhas seguidas
    })
  }

  /**
   * Executa uma operação com retry automático e circuit breaker
   * @param fn Função a ser executada
   * @param options Opções de retry
   * @returns Resultado da função ou erro
   */
  async executeWithRetry<T>(
    fn: () => Promise<T>,
    options: {
      retries?: number
      onRetry?: (attempt: number, error: Error) => void
      operationName?: string
    } = {}
  ): Promise<T> {
    const { retries = 3, onRetry, operationName = 'blockchain operation' } = options

    return this.breaker.execute(() =>
      retry(fn, {
        retries,
        factor: 2,              // Backoff exponencial (2x a cada tentativa)
        minTimeout: 1000,       // Mínimo 1 segundo entre retries
        maxTimeout: 10000,      // Máximo 10 segundos entre retries
        randomize: true,        // Jitter para evitar thundering herd
        onFailedAttempt: (error) => {
          const attempt = error.attemptNumber
          const retriesLeft = error.retriesLeft

          console.warn(
            `🔄 Retry ${operationName}: tentativa ${attempt} falhou. ${retriesLeft} restantes.`,
            {
                error: String(error),
              retriesLeft
            }
          )

          // Callback customizado
          if (onRetry) {
              onRetry(attempt, new Error(String(error)))
          }
        }
      })
    )
  }
}

/**
 * Instância singleton do retry policy
 * Use esta instância em toda a aplicação
 */
export const retryPolicy = new BlockchainRetryPolicy()

/**
 * Helper para determinar se um erro é "retriable" (vale a pena tentar novamente)
 */
export function isRetriableError(error: any): boolean {
  // Erros de rede ou timeout são retriable
  const retriableMessages = [
    'network',
    'timeout',
    'ETIMEDOUT',
    'ECONNRESET',
    'ENOTFOUND',
    'rate limit',
    'too many requests',
    'service unavailable',
    'gateway timeout',
    'bad gateway'
  ]

  const errorMessage = (error?.message || '').toLowerCase()
  
  return retriableMessages.some(msg => errorMessage.includes(msg))
}

/**
 * Helper para determinar se um erro é permanente (não vale retry)
 */
export function isPermanentError(error: any): boolean {
  const permanentMessages = [
    'já foi registrado',
    'already registered',
    'insufficient funds',
    'invalid address',
    'invalid hash',
    'user rejected',
    'user denied'
  ]

  const errorMessage = (error?.message || '').toLowerCase()
  
  return permanentMessages.some(msg => errorMessage.includes(msg))
}
