import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'
import { enableMapSet } from 'immer'
import type { TransactionStatus } from '@/lib/domain/entities/TransactionStatus'

// Necessario para o middleware do Immer operar corretamente com Map/Set.
enableMapSet()

/**
 * Estado global para gerenciamento de prompts e transações
 * Usando Zustand para estado leve e performático
 */
export interface PromptState {
  // Estado de transações pendentes
  pendingTxs: Map<string, TransactionStatus>
  
  // Último erro ocorrido
  lastError: string | null
  
  // Estado de conexão da wallet
  isConnecting: boolean
  
  // Account conectada
  connectedAccount: string | null
  
  // Provider Web3
  provider: any | null

  // Actions para transações
  addPendingTx: (hash: string, status: TransactionStatus) => void
  updateTxStatus: (hash: string, updates: Partial<TransactionStatus>) => void
  removeTx: (hash: string) => void
  
  // Actions para erros
  setError: (error: string | null) => void
  clearError: () => void
  
  // Actions para wallet
  setConnecting: (connecting: boolean) => void
  setAccount: (account: string | null) => void
  setProvider: (provider: any | null) => void
  disconnect: () => void
  
  // Utility actions
  clearAll: () => void
}

/**
 * Store Zustand com Immer para updates imutáveis
 * DevTools habilitado para debugging
 */
export const usePromptStore = create<PromptState>()(
  devtools(
    immer((set) => ({
      // Initial state
      pendingTxs: new Map(),
      lastError: null,
      isConnecting: false,
      connectedAccount: null,
      provider: null,

      // Transaction actions
      addPendingTx: (hash, status) =>
        set((state) => {
          state.pendingTxs.set(hash, status)
        }, false, 'addPendingTx'),

      updateTxStatus: (hash, updates) =>
        set((state) => {
          const existing = state.pendingTxs.get(hash)
          if (existing) {
            state.pendingTxs.set(hash, { ...existing, ...updates })
          }
        }, false, 'updateTxStatus'),

      removeTx: (hash) =>
        set((state) => {
          state.pendingTxs.delete(hash)
        }, false, 'removeTx'),

      // Error actions
      setError: (error) =>
        set((state) => {
          state.lastError = error
        }, false, 'setError'),

      clearError: () =>
        set((state) => {
          state.lastError = null
        }, false, 'clearError'),

      // Wallet actions
      setConnecting: (connecting) =>
        set((state) => {
          state.isConnecting = connecting
        }, false, 'setConnecting'),

      setAccount: (account) =>
        set((state) => {
          state.connectedAccount = account
        }, false, 'setAccount'),

      setProvider: (provider) =>
        set((state) => {
          state.provider = provider
        }, false, 'setProvider'),

      disconnect: () =>
        set((state) => {
          state.connectedAccount = null
          state.provider = null
          state.pendingTxs.clear()
          state.lastError = null
        }, false, 'disconnect'),

      // Clear all
      clearAll: () =>
        set((state) => {
          state.pendingTxs.clear()
          state.lastError = null
          state.isConnecting = false
        }, false, 'clearAll')
    })),
    { name: 'PromptStore' }
  )
)

/**
 * Selectors otimizados para evitar re-renders desnecessários
 * Use estes em vez de acessar o store diretamente
 */

export const usePendingTxCount = () => 
  usePromptStore(state => state.pendingTxs.size)

export const useHasPendingTxs = () =>
  usePromptStore(state => state.pendingTxs.size > 0)

export const useIsConnected = () =>
  usePromptStore(state => state.connectedAccount !== null)

export const useConnectedAccount = () =>
  usePromptStore(state => state.connectedAccount)

export const useLastError = () =>
  usePromptStore(state => state.lastError)
