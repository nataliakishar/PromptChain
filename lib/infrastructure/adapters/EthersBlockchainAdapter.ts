import { BrowserProvider, Contract, formatEther, formatUnits } from 'ethers'
import type { IBlockchainProvider } from '@/lib/domain/ports/IBlockchainProvider'
import type { TransactionReceipt } from '@/lib/domain/entities/TransactionStatus'
import type { PromptDetails } from '@/lib/domain/entities/PromptRecord'
import { retryPolicy, isPermanentError } from '../resilience/BlockchainRetryPolicy'

/**
 * Adapter Ethers.js para blockchain provider
 * Implementa IBlockchainProvider usando ethers.js v6
 * 
 * Responsabilidades:
 * - Traduzir chamadas de domínio para ethers API
 * - Aplicar retry policy
 * - Formatar dados para o domínio
 * - Tratar erros específicos do ethers
 */
export class EthersBlockchainAdapter implements IBlockchainProvider {
  private provider: BrowserProvider
  private contract: Contract
  private contractAddress: string

  constructor(
    contractAddress: string,
    contractABI: any[]
  ) {
    if (!window.ethereum) {
      throw new Error('MetaMask não está instalado')
    }

    this.provider = new BrowserProvider(window.ethereum)
    this.contractAddress = contractAddress
    this.contract = new Contract(contractAddress, contractABI, this.provider)
  }

  /**
   * Registra um prompt na blockchain com retry automático
   */
  async registerPrompt(hash: string): Promise<TransactionReceipt> {
    // Operações permanentes (que alteram estado) não fazem retry se já foram executadas
    return retryPolicy.executeWithRetry(
      async () => {
        // 1. Verificar se já existe (evita desperdício de gas)
        const exists = await this.contract.verificarExistencia(hash)
        if (exists) {
          throw new Error('ALREADY_REGISTERED: Este prompt já foi registrado anteriormente')
        }

        // 2. Obter signer (wallet conectada)
        const signer = await this.provider.getSigner()
        const contractWithSigner = this.contract.connect(signer)

        // 3. Enviar transação
          const tx = await (contractWithSigner as any).registrarPrompt(hash)

        // 4. Aguardar confirmação
        const receipt = await tx.wait()

        // 5. Formatar receipt para o domínio
        return {
          hash: receipt.hash,
          blockNumber: receipt.blockNumber,
          status: receipt.status === 1 ? 'success' : 'failed',
          gasUsed: formatEther(receipt.gasUsed * receipt.gasPrice),
          confirmations: 1
        } as TransactionReceipt
      },
      {
        retries: 2, // Menos retries para operações que gastam gas
        operationName: 'registerPrompt',
        onRetry: (attempt, error) => {
          // Não fazer retry se for erro permanente
          if (isPermanentError(error)) {
            throw error // Lança imediatamente sem retry
          }
        }
      }
    )
  }

  /**
   * Verifica existência de prompt (operação read-only, mais retries)
   */
  async verifyPromptExists(hash: string): Promise<boolean> {
    return retryPolicy.executeWithRetry(
      async () => {
         return await (this.contract as any).verificarExistencia(hash)
      },
      {
        retries: 5, // Mais retries para operações de leitura
        operationName: 'verifyPromptExists'
      }
    )
  }

  /**
   * Obtém detalhes de um prompt registrado
   */
  async getPromptDetails(hash: string): Promise<PromptDetails> {
    return retryPolicy.executeWithRetry(
      async () => {
        // Verificar se existe primeiro
          const exists = await (this.contract as any).verificarExistencia(hash)
        if (!exists) {
          throw new Error('Prompt não encontrado na blockchain')
        }

        // Obter detalhes
          const [author, timestamp] = await (this.contract as any).obterDetalhes(hash)
        
        // Obter número do bloco atual para confirmar
        const blockNumber = await this.provider.getBlockNumber()

        return {
          author: author.toLowerCase(),
          timestamp: Number(timestamp),
          blockNumber,
          exists: true
        }
      },
      {
        retries: 5,
        operationName: 'getPromptDetails'
      }
    )
  }

  /**
   * Estima gas necessário para registrar
   */
  async estimateGas(hash: string): Promise<string> {
    try {
      const signer = await this.provider.getSigner()
      const contractWithSigner = this.contract.connect(signer)
      
        const gasEstimate = await (contractWithSigner as any).registrarPrompt.estimateGas(hash)
      const gasPrice = await this.provider.getFeeData()
      
      // Calcular custo total (gas * price)
      const totalCost = gasEstimate * (gasPrice.gasPrice || 0n)
      
      return formatEther(totalCost)
    } catch (error: any) {
      console.warn('Erro ao estimar gas:', error)
      return '0.002' // Fallback: estimativa média
    }
  }

  /**
   * Obtém total de prompts registrados
   */
  async getTotalRegistered(): Promise<number> {
    return retryPolicy.executeWithRetry(
      async () => {
          const total = await (this.contract as any).totalRegistros()
        return Number(total)
      },
      {
        retries: 5,
        operationName: 'getTotalRegistered'
      }
    )
  }

  /**
   * Retorna endereço do contrato
   */
  getContractAddress(): string {
    return this.contractAddress
  }

  /**
   * Helper: verifica se a rede está correta (Sepolia)
   */
  async verifyNetwork(): Promise<boolean> {
    try {
      const network = await this.provider.getNetwork()
      return network.chainId === 11155111n // Sepolia
    } catch {
      return false
    }
  }

  /**
   * Helper: obtém balance da wallet conectada
   */
  async getBalance(): Promise<string> {
    try {
      const signer = await this.provider.getSigner()
      const address = await signer.getAddress()
      const balance = await this.provider.getBalance(address)
      return formatEther(balance)
    } catch {
      return '0'
    }
  }
}
