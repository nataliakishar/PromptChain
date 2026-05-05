/**
 * Representa o estado de uma transação blockchain em progresso
 */
export interface TransactionStatus {
  /** Hash da transação */
  hash: string
  
  /** Status atual */
  status: 'pending' | 'confirming' | 'confirmed' | 'failed'
  
  /** Número de confirmações recebidas */
  confirmations: number
  
  /** Timestamp de início da transação */
  timestamp: number
  
  /** Número do bloco (quando confirmado) */
  blockNumber?: number
  
  /** Mensagem de erro (se falhou) */
  errorMessage?: string
  
  /** Tentativa atual (para retry logic) */
  attempt?: number
}

/**
 * Receipt de uma transação concluída
 */
export interface TransactionReceipt {
  hash: string
  blockNumber: number
  status: 'success' | 'failed'
  gasUsed: string
  confirmations: number
}
