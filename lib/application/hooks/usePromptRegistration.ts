import { useState, useCallback } from 'react'
import { keccak256, toUtf8Bytes } from 'ethers'
import { EthersBlockchainAdapter } from '@/lib/infrastructure/adapters/EthersBlockchainAdapter'
import { dbHelpers } from '@/lib/infrastructure/db/PromptChainDB'
import { usePromptStore } from '@/stores/usePromptStore'
import { PromptInputSchema } from '@/lib/domain/schemas/PromptSchema'
import { PROMPTCHAIN_ADDRESS, PROMPTCHAIN_ABI } from '@/config/contract'
import type { PromptRecord } from '@/lib/domain/entities/PromptRecord'

/**
 * Hook avançado para registro de prompts
 * Orquestra todo o fluxo: validação → hash → persistência → blockchain
 * 
 * Benefícios:
 * - Lógica isolada e testável
 * - Reutilizável em múltiplos componentes
 * - State management coordenado
 * - Error handling robusto
 */
export function usePromptRegistration() {
  const [loading, setLoading] = useState(false)
  const [hash, setHash] = useState<string>('')
  const [lastTxHash, setLastTxHash] = useState<string>('')
  
  const { 
    connectedAccount,
    addPendingTx, 
    updateTxStatus, 
    setError,
    clearError 
  } = usePromptStore()

  // Lazy initialization do adapter
  const getAdapter = useCallback(() => {
    return new EthersBlockchainAdapter(
      PROMPTCHAIN_ADDRESS,
      PROMPTCHAIN_ABI
    )
  }, [])

  /**
   * Gera hash do prompt com validação
   */
  const generateHash = useCallback((promptContent: string): string => {
    try {
      // Validar input usando Zod
      const validation = PromptInputSchema.safeParse({ content: promptContent })
      
      if (!validation.success) {
          const firstError = validation.error.issues[0]
        throw new Error(firstError.message)
      }

      // Gerar hash keccak256
      const promptHash = keccak256(toUtf8Bytes(promptContent))
      setHash(promptHash)
      clearError()
      
      return promptHash
    } catch (error: any) {
      setError(error.message)
      throw error
    }
  }, [setError, clearError])

  /**
   * Registra prompt completo (persistência + blockchain)
   */
  const registerPrompt = useCallback(async (promptContent: string) => {
    if (!connectedAccount) {
      const error = 'Wallet não conectada'
      setError(error)
      throw new Error(error)
    }

    setLoading(true)
    clearError()

    try {
      // 1. Gerar e validar hash
      const promptHash = generateHash(promptContent)

      // 2. Obter adapter
      const adapter = getAdapter()

      // 3. Verificar se já existe na blockchain
      const exists = await adapter.verifyPromptExists(promptHash)
      if (exists) {
        throw new Error('Este prompt já foi registrado anteriormente na blockchain!')
      }

      // 4. Criar registro local (optimistic)
      const record: PromptRecord = {
        hash: promptHash,
        content: promptContent, // Opcional: pode ser omitido por privacidade
        author: connectedAccount,
        timestamp: Date.now(),
        status: 'pending',
        retryCount: 0,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }

      // 5. Salvar no IndexedDB primeiro (offline-first)
      await dbHelpers.addPrompt(record)

      // 6. Adicionar tx ao store como pending
      addPendingTx(promptHash, {
        hash: promptHash,
        status: 'pending',
        confirmations: 0,
        timestamp: Date.now()
      })

      // 7. Registrar na blockchain (com retry automático)
      const receipt = await adapter.registerPrompt(promptHash)

      // 8. Atualizar stores com sucesso
      updateTxStatus(promptHash, {
        status: 'confirmed',
        confirmations: 1,
        blockNumber: receipt.blockNumber
      })

      // 9. Atualizar IndexedDB
      await dbHelpers.updatePromptStatus(
        promptHash,
        'confirmed',
        {
          txHash: receipt.hash,
          blockNumber: receipt.blockNumber,
          gasUsed: receipt.gasUsed
        }
      )

      setLastTxHash(receipt.hash)

      return {
        success: true,
        hash: promptHash,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber
      }

    } catch (error: any) {
      console.error('Erro no registro:', error)
      
      const errorMessage = error.message || 'Erro ao registrar prompt'
      setError(errorMessage)

      // Atualizar status como failed se houver hash
      if (hash) {
        updateTxStatus(hash, {
          status: 'failed',
          errorMessage
        })

        await dbHelpers.updatePromptStatus(hash, 'failed', {
          errorMessage
        })
      }

      throw error
    } finally {
      setLoading(false)
    }
  }, [
    connectedAccount,
    hash,
    generateHash,
    getAdapter,
    addPendingTx,
    updateTxStatus,
    setError,
    clearError
  ])

  /**
   * Verifica se um prompt existe na blockchain
   */
  const checkPromptExists = useCallback(async (promptContent: string): Promise<boolean> => {
    try {
      const promptHash = keccak256(toUtf8Bytes(promptContent))
      const adapter = getAdapter()
      return await adapter.verifyPromptExists(promptHash)
    } catch (error) {
      console.error('Erro ao verificar prompt:', error)
      return false
    }
  }, [getAdapter])

  /**
   * Estima gas para registro
   */
  const estimateGas = useCallback(async (promptContent: string): Promise<string> => {
    try {
      const promptHash = keccak256(toUtf8Bytes(promptContent))
      const adapter = getAdapter()
      return await adapter.estimateGas(promptHash)
    } catch (error) {
      console.error('Erro ao estimar gas:', error)
      return '0.002' // Fallback
    }
  }, [getAdapter])

  return {
    // State
    loading,
    hash,
    lastTxHash,

    // Actions
    generateHash,
    registerPrompt,
    checkPromptExists,
    estimateGas,

    // Helpers
    clearHash: () => setHash('')
  }
}
