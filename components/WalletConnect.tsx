'use client'

import { useState } from 'react'
import { BrowserProvider } from 'ethers'
import { FaWallet, FaPlug, FaCheckCircle, FaExclamationTriangle, FaEthereum } from 'react-icons/fa'

interface WalletConnectProps {
  account: string
  setAccount: (account: string) => void
  setProvider: (provider: any) => void
}

export default function WalletConnect({ account, setAccount, setProvider }: WalletConnectProps) {
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState('')

  const connectWallet = async () => {
    setConnecting(true)
    setError('')

    try {
      // Verificar se MetaMask está instalado
      if (typeof window.ethereum === 'undefined') {
        setError('MetaMask não está instalado! Por favor, instale para continuar.')
        setConnecting(false)
        return
      }

      const provider = new BrowserProvider(window.ethereum)

      // Tentar mudar para rede Sepolia automaticamente
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0xaa36a7' }], // 0xaa36a7 = 11155111 em hex
        })
      } catch (switchError: any) {
        // Se a rede não existe, tentar adicionar
        if (switchError.code === 4902) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0xaa36a7',
                chainName: 'Sepolia',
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

      // Solicitar conexão
      const accounts = await provider.send('eth_requestAccounts', [])
      
      if (accounts.length === 0) {
        throw new Error('Nenhuma conta encontrada')
      }

      // Verificar rede (Sepolia chainId = 11155111)
      const network = await provider.getNetwork()
      if (network.chainId !== 11155111n) {
        throw new Error('Erro ao conectar à rede Sepolia. Por favor, tente novamente.')
      }

      setAccount(accounts[0])
      setProvider(provider)
      
    } catch (err: any) {
      console.error('Erro ao conectar:', err)
      setError(err.message || 'Erro ao conectar carteira')
    } finally {
      setConnecting(false)
    }
  }

  const disconnectWallet = () => {
    setAccount('')
    setProvider(null)
    setError('')
  }

  return (
    <div className="bg-white/5 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/10">
      {error && error.includes('MetaMask não está instalado') ? (
        <div className="text-center">
          <FaWallet className="text-6xl mb-4 text-orange-500 mx-auto" />
          <h3 className="text-2xl font-bold text-white mb-4">
            MetaMask não encontrado
          </h3>
          <p className="text-gray-300 mb-6">
            Para usar esta aplicação, você precisa instalar a extensão MetaMask no seu navegador.
          </p>
          <a
            href="https://metamask.io/download/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-8 py-4 rounded-xl hover:from-orange-600 hover:to-orange-700 transition-all transform hover:scale-105 font-bold text-lg shadow-lg"
          >
            <FaWallet className="text-2xl" />
            Instalar MetaMask
          </a>
          <p className="text-sm text-gray-400 mt-6">
            Após instalar, recarregue esta página e clique em &quot;Conectar Carteira&quot;
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                <FaWallet className="text-3xl text-purple-400" /> Carteira Ethereum
              </h3>
              {account && (
                <p className="text-sm text-gray-400 mt-2 font-mono bg-white/5 px-3 py-1 rounded-lg inline-block">
                  {account.slice(0, 6)}...{account.slice(-4)}
                </p>
              )}
            </div>
        
        <button
          onClick={account ? disconnectWallet : connectWallet}
          disabled={connecting}
          className={`px-6 py-3 rounded-xl font-bold transition-all transform hover:scale-105 shadow-lg ${
            account
              ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white'
              : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white'
          } disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
        >
          {connecting ? (
            <span className="flex items-center">
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Conectando...
            </span>
          ) : account ? (
            <span className="flex items-center gap-2">
              <FaPlug /> Desconectar
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <FaWallet /> Conectar MetaMask
            </span>
          )}
        </button>
      </div>

      {error && !error.includes('MetaMask não está instalado') && (
        <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl backdrop-blur-sm">
          <p className="text-sm text-red-200 flex items-center gap-2">
            <FaExclamationTriangle className="text-lg" />
            {error}
          </p>
        </div>
      )}
        </>
      )}

      {account && (
        <div className="mt-4 p-4 bg-green-500/10 border border-green-500/30 rounded-xl backdrop-blur-sm animate-fade-in">
          <p className="text-sm text-green-200 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            <FaCheckCircle />
            Conectado à rede Sepolia
          </p>
        </div>
      )}
    </div>
  )
}
