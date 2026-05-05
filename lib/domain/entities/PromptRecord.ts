/**
 * Entidade de domínio para registro de prompt
 * Representa o estado completo de um prompt no sistema
 */
export interface PromptRecord {
  /** Hash único do prompt (keccak256) */
  hash: string
  
  /** Conteúdo original do prompt (opcional para privacidade) */
  content?: string
  
  /** Endereço Ethereum do autor */
  author: string
  
  /** Timestamp do registro (Unix timestamp em ms) */
  timestamp: number
  
  /** Hash da transação blockchain (se confirmado) */
  txHash?: string
  
  /** Status da transação */
  status: PromptStatus
  
  /** Número do bloco onde foi confirmado */
  blockNumber?: number
  
  /** Contador de tentativas de retry */
  retryCount: number
  
  /** Data de criação do registro local */
  createdAt: number
  
  /** Data da última atualização */
  updatedAt: number
  
  /** Gas usado na transação (em ETH) */
  gasUsed?: string
  
  /** Mensagem de erro (se houver) */
  errorMessage?: string
}

/**
 * Estados possíveis de uma transação de prompt
 */
export type PromptStatus = 'pending' | 'confirming' | 'confirmed' | 'failed'

/**
 * Detalhes de um prompt obtidos da blockchain
 */
export interface PromptDetails {
  author: string
  timestamp: number
  blockNumber: number
  exists: boolean
}
