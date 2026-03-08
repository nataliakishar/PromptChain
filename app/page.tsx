'use client'

import { useState } from 'react'
import { FaLink, FaLock, FaClock, FaShieldAlt } from 'react-icons/fa'
import { HiSparkles } from 'react-icons/hi'
import WalletConnect from '@/components/WalletConnect'
import PromptForm from '@/components/PromptForm'

export default function Home() {
  const [account, setAccount] = useState<string>('')
  const [provider, setProvider] = useState<any>(null)

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-950 to-slate-950 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-500/5 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header with Enhanced Typography */}
        <div className="text-center mb-16">
          <div className="inline-block mb-6">
            <FaLink className="text-7xl mb-4 text-purple-400 mx-auto" />
          </div>
          <h1 className="text-6xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 mb-4 tracking-tight">
            PromptChain
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 font-light mb-3">
            Registre a autoria dos seus prompts de IA na <span className="font-semibold text-purple-400">blockchain</span>
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-lg rounded-full border border-white/10">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
            <p className="text-sm text-gray-300">
              Por <span className="font-semibold text-white">Natália Ramos Alcântara Vieira</span>
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl mx-auto mb-12">
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-105">
            <HiSparkles className="text-4xl mb-2 text-blue-400" />
            <div className="text-2xl font-bold text-white">Sepolia</div>
            <div className="text-sm text-gray-400">Testnet Ethereum</div>
          </div>
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-105">
            <FaLock className="text-4xl mb-2 text-purple-400" />
            <div className="text-2xl font-bold text-white">SHA-256</div>
            <div className="text-sm text-gray-400">Hash Criptográfico</div>
          </div>
          <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10 hover:bg-white/10 transition-all duration-300 hover:scale-105">
            <FaClock className="text-4xl mb-2 text-pink-400" />
            <div className="text-2xl font-bold text-white">Imutável</div>
            <div className="text-sm text-gray-400">Registro Permanente</div>
          </div>
        </div>

        {/* Wallet Connection */}
        <div className="mb-8 max-w-4xl mx-auto">
          <WalletConnect 
            account={account}
            setAccount={setAccount}
            setProvider={setProvider}
          />
        </div>

        {/* Prompt Form */}
        <div className="max-w-4xl mx-auto">
          {account && provider && (
            <PromptForm 
              account={account}
              provider={provider}
            />
          )}

          {/* Info Section */}
          {!account && (
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-8 mt-8 border border-white/10">
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <FaLock className="text-3xl text-purple-400" /> Como funciona?
              </h2>
              <ol className="space-y-4 text-gray-300">
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center text-purple-400 font-bold">1</span>
                  <span>Conecte sua carteira MetaMask</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center text-purple-400 font-bold">2</span>
                  <span>Escreva seu prompt de IA</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center text-purple-400 font-bold">3</span>
                  <span>Geramos um hash SHA-256 único do seu texto</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center text-purple-400 font-bold">4</span>
                  <span>Registramos o hash na blockchain Sepolia</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center text-purple-400 font-bold">5</span>
                  <span>Você terá prova imutável de autoria e data de criação</span>
                </li>
              </ol>
              <div className="mt-6 p-4 bg-purple-500/10 rounded-xl border border-purple-500/20">
                <p className="text-sm text-purple-200 flex items-start gap-2">
                  <FaShieldAlt className="text-lg flex-shrink-0 mt-0.5" />
                  <span><strong>Importante:</strong> Apenas o hash é registrado na blockchain, 
                  não o conteúdo do prompt. Isso garante sua privacidade.</span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Info */}
        <footer className="mt-16 text-center max-w-4xl mx-auto">
          <div className="inline-flex flex-col gap-4 px-8 py-6 bg-white/5 backdrop-blur-lg rounded-2xl border border-white/10">
            <div className="flex items-center justify-center gap-2 text-gray-300">
              <FaShieldAlt className="text-2xl text-green-400" />
              <p className="text-sm">
                Cada registro inclui <span className="font-semibold text-purple-400">timestamp</span>, 
                <span className="font-semibold text-blue-400"> hash SHA-256</span> e 
                <span className="font-semibold text-pink-400"> endereço do autor</span>
              </p>
            </div>
            <p className="text-xs text-gray-500">
              Contrato: 0x201C...ceE4 • Rede Sepolia • Web3.0 Project 2026
            </p>
          </div>
        </footer>
      </div>
    </main>
  )
}
