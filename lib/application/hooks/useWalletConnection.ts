import { useCallback, useEffect } from 'react'
import { BrowserProvider } from 'ethers'
import { usePromptStore } from '@/stores/usePromptStore'
import { CONTRACT_CONFIG } from '@/config/environments'

/**
 * Hook para gerenciamento de conexão de wallet
 * Abstrai toda a complexidade de MetaMask e network switching
 */
export function useWalletConnection() {
  const {
    connectedAccount,
    provider,
    isConnecting,
    setAccount,
    setProvider,
    setConnecting,
    setError,
    clearError,
    disconnect: disconnectStore
  } = usePromptStore()

  /**
   * Verifica se MetaMask está instalado
   */
  const isMetaMaskInstalled = useCallback((): boolean => {
    return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined'
  }, [])

  /**
   * Conecta à wallet MetaMask
   */
  const connect = useCallback(async () => {
    setConnecting(true)
    clearError()

    try {
      // 1. Verificar se MetaMask está instalado
      if (!isMetaMaskInstalled()) {
        throw new Error('MetaMask não está instalado! Por favor, instale para continuar.')
      }

      const browserProvider = new BrowserProvider(window.ethereum)

      // 2. Tentar mudar para rede Sepolia automaticamente
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: `0x${CONTRACT_CONFIG.chainId.toString(16)}` }],
        })
      } catch (switchError: any) {
        // Se a rede não existe, tentar adicionar
        if (switchError.code === 4902) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: `0x${CONTRACT_CONFIG.chainId.toString(16)}`,
                chainName: 'Sepolia Testnet',
                rpcUrls: ['https://eth-sepolia.g.alchemy.com/v2/demo'],
                nativeCurrency: {
                  name: 'ETH',
                  symbol: 'ETH',
                  decimals: 18,
                },
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              },
            ],
          })
        } else {
          throw switchError
        }
      }

      // 3. Solicitar conexão de contas
      const accounts = await browserProvider.send('eth_requestAccounts', [])
      
      if (accounts.length === 0) {
        throw new Error('Nenhuma conta encontrada no MetaMask')
      }

      // 4. Verificar rede (deve ser Sepolia)
      const network = await browserProvider.getNetwork()
      const expectedChainId = BigInt(CONTRACT_CONFIG.chainId)
      
      if (network.chainId !== expectedChainId) {
        throw new Error(
          `Rede incorreta! Por favor, conecte-se à ${CONTRACT_CONFIG.chain} (chainId: ${CONTRACT_CONFIG.chainId})`
        )
      }

      // 5. Salvar no store
      const account = accounts[0].toLowerCase()
      setAccount(account)
      setProvider(browserProvider)

      return account

    } catch (error: any) {
      console.error('Erro ao conectar wallet:', error)
      const errorMessage = error.message || 'Erro ao conectar carteira'
      setError(errorMessage)
      throw error
    } finally {
      setConnecting(false)
    }
  }, [
    isMetaMaskInstalled,
    setAccount,
    setProvider,
    setConnecting,
    setError,
    clearError
  ])

  /**
   * Desconecta a wallet
   */
  const disconnect = useCallback(() => {
    disconnectStore()
  }, [disconnectStore])

  /**
   * Listener para mudanças de conta
   */
  useEffect(() => {
    if (!isMetaMaskInstalled()) return

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        // User desconectou
        disconnect()
      } else {
        // User trocou de conta
        setAccount(accounts[0].toLowerCase())
      }
    }

    const handleChainChanged = () => {
      // Recarregar página ao trocar de rede (recomendação MetaMask)
      window.location.reload()
    }

    window.ethereum?.on('accountsChanged', handleAccountsChanged)
    window.ethereum?.on('chainChanged', handleChainChanged)

    return () => {
      window.ethereum?.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum?.removeListener('chainChanged', handleChainChanged)
    }
  }, [isMetaMaskInstalled, disconnect, setAccount])

  /**
   * Tenta reconectar automaticamente se já estava conectado
   */
  useEffect(() => {
    const tryAutoConnect = async () => {
      if (!isMetaMaskInstalled()) return
      
      try {
        const browserProvider = new BrowserProvider(window.ethereum)
        const accounts = await browserProvider.send('eth_accounts', [])
        
        if (accounts.length > 0) {
          // Já estava conectado, restaurar conexão
          await connect()
        }
      } catch (error) {
        // Silencioso: não fazer nada se auto-connect falhar
        console.debug('Auto-connect falhou:', error)
      }
    }

    tryAutoConnect()
  }, []) // Apenas no mount

  return {
    // State
    isConnected: !!connectedAccount,
    account: connectedAccount,
    provider,
    isConnecting,
    isMetaMaskInstalled: isMetaMaskInstalled(),

    // Actions
    connect,
    disconnect
  }
}
