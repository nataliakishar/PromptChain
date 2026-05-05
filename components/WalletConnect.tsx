'use client'

import { FaWallet, FaPlug, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa'
import { useWalletConnection } from '@/lib/application/hooks/useWalletConnection'
import { useLastError } from '@/stores/usePromptStore'

/**
 * Componente WalletConnect refatorado
 * Usa custom hook useWalletConnection e Zustand store
 * Removido estado local e lógica acoplada
 */
export default function WalletConnect() {
  const { 
    isConnected,
    account,
    isConnecting,
    isMetaMaskInstalled,
    connect,
    disconnect
  } = useWalletConnection()
  
  const error = useLastError()

  // UI para MetaMask não instalado
  if (!isMetaMaskInstalled) {
    return (
      <div className="bg-white/5 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/10">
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
      </div>
    )
  }

  return (
    <div className="bg-white/5 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/10">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-2xl font-bold text-white flex items-center gap-2">
            <FaWallet className="text-3xl text-purple-400" /> Carteira Ethereum
          </h3>
          {isConnected && account && (
            <p className="text-sm text-gray-400 mt-2 font-mono bg-white/5 px-3 py-1 rounded-lg inline-block">
              {account.slice(0, 6)}...{account.slice(-4)}
            </p>
          )}
        </div>
    
        <button
          onClick={isConnected ? disconnect : connect}
          disabled={isConnecting}
          className={`px-6 py-3 rounded-xl font-bold transition-all transform hover:scale-105 shadow-lg ${
            isConnected
              ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white'
              : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white'
          } disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
        >
          {isConnecting ? (
            <span className="flex items-center">
              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Conectando...
            </span>
          ) : isConnected ? (
            <span className="flex items-center gap-2">
              <FaPlug /> Desconectar
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <FaWallet className="text-xl" /> Conectar Carteira
            </span>
          )}
        </button>
      </div>

      {/* Status da conexão */}
      {isConnected && (
        <div className="mt-4 p-4 bg-green-500/10 rounded-xl border border-green-500/30">
          <p className="text-sm text-green-300 flex items-center gap-2">
            <FaCheckCircle className="text-lg" />
            Conectado com sucesso à rede Sepolia
          </p>
        </div>
      )}

      {/* Mensagem de erro */}
      {error && (
        <div className="mt-4 p-4 bg-red-500/10 rounded-xl border border-red-500/30">
          <p className="text-sm text-red-200 flex items-center gap-2">
            <FaExclamationTriangle className="text-lg" />
            {error}
          </p>
        </div>
      )}
    </div>
  )
}
