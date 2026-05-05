import type { TransactionReceipt } from '@/lib/domain/entities/TransactionStatus'
import type { PromptDetails } from '@/lib/domain/entities/PromptRecord'

/**
 * Port (interface) para abstração de blockchain provider
 * Permite trocar implementação (ethers, viem, web3.js) sem afetar lógica de negócio
 * 
 * Este é o coração da arquitetura hexagonal:
 * - Domain não conhece implementação
 * - Adapters implementam esta interface
 * - Fácil de mockar em testes
 */
export interface IBlockchainProvider {
  /**
   * Registra um prompt na blockchain
   * @param hash Hash SHA-256 do prompt
   * @returns Receipt da transação com detalhes
   */
  registerPrompt(hash: string): Promise<TransactionReceipt>

  /**
   * Verifica se um prompt já foi registrado
   * @param hash Hash do prompt
   * @returns true se já existe
   */
  verifyPromptExists(hash: string): Promise<boolean>

  /**
   * Obtém detalhes de um prompt registrado
   * @param hash Hash do prompt
   * @returns Detalhes do registro (autor, timestamp, bloco)
   */
  getPromptDetails(hash: string): Promise<PromptDetails>

  /**
   * Estima o gas necessário para registrar um prompt
   * @param hash Hash do prompt
   * @returns Gas estimado em ETH (string formatada)
   */
  estimateGas(hash: string): Promise<string>

  /**
   * Obtém o total de prompts registrados no contrato
   * @returns Número total de registros
   */
  getTotalRegistered(): Promise<number>

  /**
   * Obtém o endereço do contrato
   * @returns Endereço do smart contract
   */
  getContractAddress(): string
}
