'use client'

import { useState } from 'react'
import { FaEdit, FaKey, FaLock, FaCheckCircle, FaTimesCircle, FaExternalLinkAlt } from 'react-icons/fa'
import { HiSparkles } from 'react-icons/hi'
import { usePromptRegistration } from '@/lib/application/hooks/usePromptRegistration'
import { useIsConnected, useLastError } from '@/stores/usePromptStore'

/**
 * PromptForm refatorado usando arquitetura hexagonal
 * 
 * Melhoriasimplementadas:
 * - Usa custom hook usePromptRegistration
 * - Estado gerenc iado por Zustand
 * - Validação com Zod
 * - Persistência em IndexedDB
 * - Retry automático com circuit breaker
 * - Sem lógica blockchain acoplada
 */
export default function PromptForm() {
  const [prompt, setPrompt] = useState('')
  const [success, setSuccess] = useState(false)
  
  const isConnected = useIsConnected()
  const globalError = useLastError()
  
  const {
    loading,
    hash,
    lastTxHash,
    generateHash,
    registerPrompt,
    clearHash
  } = usePromptRegistration()

  // Handler para gerar hash
  const handleGenerateHash = () => {
    if (!prompt.trim()) {
      return
    }
    
    try {
      generateHash(prompt)
    } catch (error) {
      // Erro já tratado no hook
      console.error('Erro ao gerar hash:', error)
    }
  }

  // Handler para registrar prompt
  const handleRegister = async () => {
    if (!hash) {
      return
    }

    try {
      setSuccess(false)
      await registerPrompt(prompt)
      
      // Sucesso!
      setSuccess(true)
      setPrompt('')
      clearHash()
      
      // Limpar mensagem de sucesso após 10 segundos
      setTimeout(() => setSuccess(false), 10000)
      
    } catch (error: any) {
      // Erro já tratado no hook e armazenado no store
      console.error('Erro no registro:', error)
    }
  }

  // Não mostrar form se não estiver conectado
  if (!isConnected) {
    return null
  }

  return (
    <div className="bg-white/5 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-white/10">
      <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
        <FaEdit className="text-3xl text-purple-400" /> Registrar Prompt de IA
      </h2>

      {/* Campo de texto */}
      <div className="mb-6">
        <label className="block text-sm font-bold text-gray-300 mb-3 uppercase tracking-wide">
          Seu Prompt de Inteligência Artificial
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ex: Crie uma imagem de um gato astronauta flutuando no espaço..."
          rows={6}
          className="w-full px-4 py-4 bg-white/10 border-2 border-white/20 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 text-white placeholder-gray-400 resize-none transition-all backdrop-blur-sm"
          disabled={loading}
        />
        <div className="flex justify-between items-center mt-2">
          <p className="text-sm text-gray-400">
            {prompt.length} caracteres
          </p>
          {prompt.length >= 10 && (
            <span className="text-xs text-green-400 flex items-center gap-1">
              <HiSparkles className="text-sm" />
              Pronto para hash
            </span>
          )}
        </div>
      </div>

      {/* Botão para gerar hash */}
      <button
        onClick={handleGenerateHash}
        disabled={prompt.trim().length < 10 || loading || !!hash}
        className="w-full mb-6 px-6 py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold rounded-xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg text-lg"
      >
        <span className="flex items-center justify-center gap-2">
          <FaLock className="text-xl" />
          {hash ? 'Hash Gerado ✓' : 'Gerar Hash SHA-256'}
        </span>
      </button>

      {/* Exibir hash */}
      {hash && !success && (
        <div className="mb-6 p-6 bg-purple-500/10 rounded-xl border border-purple-500/30 backdrop-blur-sm animate-fade-in">
          <p className="text-sm font-bold text-purple-300 mb-3 flex items-center gap-2">
            <FaKey className="text-lg" />
            Hash Criptográfico Gerado:
          </p>
          <p className="font-mono text-xs break-all text-gray-300 bg-black/30 p-3 rounded-lg">
            {hash}
          </p>
        </div>
      )}

      {/* Botão para registrar */}
      {hash && !success && (
        <button
          onClick={handleRegister}
          disabled={loading}
          className="w-full px-6 py-5 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 hover:from-purple-600 hover:via-pink-600 hover:to-red-600 text-white font-black rounded-xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-2xl text-lg animate-fade-in"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Registrando na Blockchain...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <HiSparkles className="text-2xl" />
              Registrar Autoria na Blockchain
            </span>
          )}
        </button>
      )}

      {/* Mensagens de erro */}
      {globalError && !success && (
        <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl backdrop-blur-sm animate-fade-in">
          <p className="text-sm text-red-200 flex items-center gap-2">
            <FaTimesCircle className="text-xl" />
            {globalError}
          </p>
        </div>
      )}

      {/* Mensagem de sucesso */}
      {success && lastTxHash && (
        <div className="mt-6 p-6 bg-green-500/10 border border-green-500/30 rounded-xl backdrop-blur-sm animate-fade-in">
          <p className="text-lg font-bold text-green-300 mb-3 flex items-center gap-2">
            <FaCheckCircle className="text-2xl" />
            Prompt registrado com sucesso!
          </p>
          <p className="text-sm text-green-200 mb-3 font-semibold">
            Hash da Transação:
          </p>
          <a
            href={`https://sepolia.etherscan.io/tx/${lastTxHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-blue-300 hover:text-blue-100 break-all underline bg-black/30 p-3 rounded-lg block transition-colors"
          >
            {lastTxHash}
          </a>
          <a
            href={`https://sepolia.etherscan.io/tx/${lastTxHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-sm text-green-300 hover:text-green-100 font-semibold transition-colors"
          >
            <FaExternalLinkAlt /> Ver no Sepolia Etherscan
          </a>
          
          <div className="mt-4 p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
            <p className="text-xs text-blue-200">
              💡 <strong>Dica:</strong> Este registro está agora permanentemente na blockchain e pode ser verificado por qualquer pessoa!
            </p>
          </div>
        </div>
      )}

      {/* Info sobre funcionamento (apenas quando não há ações) */}
      {!hash && !loading && !success && (
        <div className="mt-6 p-4 bg-blue-500/5 rounded-xl border border-blue-500/10">
          <p className="text-xs text-gray-400 flex items-start gap-2">
            <span className="text-blue-400 font-bold">ℹ️</span>
            <span>
              Apenas o hash SHA-256 será registrado na blockchain, não o conteúdo do prompt. 
              Isso garante sua privacidade enquanto prova a autoria e o timestamp.
            </span>
          </p>
        </div>
      )}
    </div>
  )
}
