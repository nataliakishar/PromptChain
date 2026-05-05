/**
 * Configurações por ambiente
 * Centraliza todas as configurações da aplicação
 */

export interface AppConfig {
  contract: {
    address: string
    chain: string
    chainId: number
  }
  rpc: {
    primary: string
    fallbacks: string[]
  }
  features: {
    offlineMode: boolean
    retryEnabled: boolean
    maxRetries: number
    telemetryEnabled: boolean
    debugMode: boolean
  }
  ui: {
    maxHistoryItems: number
    autoRefreshInterval: number // em milissegundos
  }
}

const development: AppConfig = {
  contract: {
    address: '0x201CC15284eEc70DB398b28aEFa2788f165cceE4',
    chain: 'sepolia',
    chainId: 11155111
  },
  rpc: {
    primary: 'https://eth-sepolia.g.alchemy.com/v2/demo',
    fallbacks: [
      'https://rpc.sepolia.org',
      'https://ethereum-sepolia.publicnode.com'
    ]
  },
  features: {
    offlineMode: true,
    retryEnabled: true,
    maxRetries: 3,
    telemetryEnabled: false,
    debugMode: true
  },
  ui: {
    maxHistoryItems: 10,
    autoRefreshInterval: 30000 // 30 segundos
  }
}

const production: AppConfig = {
  contract: {
    address: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x201CC15284eEc70DB398b28aEFa2788f165cceE4',
    chain: 'sepolia',
    chainId: 11155111
  },
  rpc: {
    primary: process.env.NEXT_PUBLIC_RPC_PRIMARY || 'https://eth-sepolia.g.alchemy.com/v2/demo',
    fallbacks: [
      process.env.NEXT_PUBLIC_RPC_FALLBACK_1 || 'https://rpc.sepolia.org',
      process.env.NEXT_PUBLIC_RPC_FALLBACK_2 || 'https://ethereum-sepolia.publicnode.com'
    ]
  },
  features: {
    offlineMode: false,
    retryEnabled: true,
    maxRetries: 5,
    telemetryEnabled: process.env.NEXT_PUBLIC_TELEMETRY_ENABLED === 'true',
    debugMode: false
  },
  ui: {
    maxHistoryItems: 20,
    autoRefreshInterval: 60000 // 1 minuto
  }
}

const configs = { development, production }

// Seleciona config baseado no NODE_ENV
export const config = configs[
  (process.env.NODE_ENV as keyof typeof configs) || 'development'
]

// Validações de configuração obrigatória
if (!config.contract.address) {
  console.warn('⚠️ CONTRACT_ADDRESS não configurado, usando valor padrão')
}

// Exporta configs individuais para uso direto
export const CONTRACT_CONFIG = config.contract
export const RPC_CONFIG = config.rpc
export const FEATURE_FLAGS = config.features
export const UI_CONFIG = config.ui
