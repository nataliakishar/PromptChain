# Guia Prático de Implementação

**Projeto:** PromptChain - Melhorias Arquiteturais  
**Autora:** Natália Ramos Alcântara Vieira

---

## Instalação de Dependências

```bash
# Gestão de estado
npm install zustand immer

# Persistência
npm install dexie dexie-react-hooks

# Validação
npm install zod

# Resiliência
npm install p-retry cockatiel

# Observabilidade (opcional - produção)
npm install @opentelemetry/api @opentelemetry/sdk-trace-web
npm install @axiomhq/js

# Feature flags (Vercel)
npm install @vercel/flags

# Dev dependencies
npm install -D @types/node
```

---

## Exemplos de Código Prontos

### 1. Zod Schema para Validação

**Arquivo:** `lib/domain/schemas/PromptSchema.ts`

```typescript
import { z } from 'zod'

export const PromptInputSchema = z.object({
  content: z.string()
    .min(10, 'Prompt deve ter no mínimo 10 caracteres')
    .max(10000, 'Prompt deve ter no máximo 10.000 caracteres')
    .trim()
    .refine(
      (val) => val.length > 0,
      'Prompt não pode ser apenas espaços'
    )
})

export const EthereumAddressSchema = z.string()
  .regex(/^0x[a-fA-F0-9]{40}$/, 'Endereço Ethereum inválido')

export const TransactionHashSchema = z.string()
  .regex(/^0x[a-fA-F0-9]{64}$/, 'Hash de transação inválido')

export const BlockchainHashSchema = z.string()
  .regex(/^0x[a-fA-F0-9]{64}$/, 'Hash blockchain inválido')

export type PromptInput = z.infer<typeof PromptInputSchema>
export type EthereumAddress = z.infer<typeof EthereumAddressSchema>
export type TransactionHash = z.infer<typeof TransactionHashSchema>
```

**Uso em componente:**

```typescript
// components/PromptForm.tsx - Adicionar após imports
import { PromptInputSchema } from '@/lib/domain/schemas/PromptSchema'

// Dentro do componente, substituir:
if (!prompt.trim()) {
  setError('Digite um prompt primeiro!')
  return
}

// Por:
const validation = PromptInputSchema.safeParse({ content: prompt })
if (!validation.success) {
  setError(validation.error.errors[0].message)
  return
}
```

---

### 2. IndexedDB com Dexie

**Arquivo:** `lib/infrastructure/db/PromptChainDB.ts`

```typescript
import Dexie, { Table } from 'dexie'

export interface PromptRecord {
  hash: string              // Primary key
  content?: string          // Opcional: prompt original
  author: string
  timestamp: number
  txHash?: string
  status: 'pending' | 'confirmed' | 'failed'
  blockNumber?: number
  retryCount: number
  createdAt: number
  updatedAt: number
}

export class PromptChainDB extends Dexie {
  prompts!: Table<PromptRecord, string>

  constructor() {
    super('PromptChainDB')
    
    this.version(1).stores({
      prompts: 'hash, author, timestamp, status, txHash'
    })
  }
}

export const db = new PromptChainDB()

// Helper functions
export const dbHelpers = {
  async addPrompt(record: PromptRecord) {
    return await db.prompts.add(record)
  },

  async getPromptByHash(hash: string) {
    return await db.prompts.get(hash)
  },

  async updatePromptStatus(
    hash: string, 
    status: PromptRecord['status'], 
    txHash?: string
  ) {
    return await db.prompts.update(hash, { 
      status, 
      txHash,
      updatedAt: Date.now()
    })
  },

  async getRecentPrompts(limit = 10) {
    return await db.prompts
      .orderBy('timestamp')
      .reverse()
      .limit(limit)
      .toArray()
  },

  async getPendingPrompts() {
    return await db.prompts
      .where('status')
      .equals('pending')
      .toArray()
  }
}
```

**Uso no componente:**

```typescript
import { db, dbHelpers } from '@/lib/infrastructure/db/PromptChainDB'
import { useLiveQuery } from 'dexie-react-hooks'

// Dentro do componente
const recentPrompts = useLiveQuery(
  () => dbHelpers.getRecentPrompts(5),
  []
)

// Ao registrar prompt
await dbHelpers.addPrompt({
  hash: hash,
  author: account,
  timestamp: Date.now(),
  status: 'pending',
  retryCount: 0,
  createdAt: Date.now(),
  updatedAt: Date.now()
})
```

---

### 3. Zustand Store

**Arquivo:** `stores/usePromptStore.ts`

```typescript
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { devtools, persist } from 'zustand/middleware'

export interface TransactionStatus {
  hash: string
  status: 'pending' | 'confirmed' | 'failed'
  confirmations: number
  timestamp: number
}

export interface PromptState {
  // State
  pendingTxs: Map<string, TransactionStatus>
  lastError: string | null
  isConnecting: boolean

  // Actions
  addPendingTx: (hash: string, status: TransactionStatus) => void
  updateTxStatus: (hash: string, updates: Partial<TransactionStatus>) => void
  removeTx: (hash: string) => void
  setError: (error: string | null) => void
  setConnecting: (connecting: boolean) => void
  clearAll: () => void
}

export const usePromptStore = create<PromptState>()(
  devtools(
    immer((set) => ({
      // Initial state
      pendingTxs: new Map(),
      lastError: null,
      isConnecting: false,

      // Actions
      addPendingTx: (hash, status) =>
        set((state) => {
          state.pendingTxs.set(hash, status)
        }),

      updateTxStatus: (hash, updates) =>
        set((state) => {
          const existing = state.pendingTxs.get(hash)
          if (existing) {
            state.pendingTxs.set(hash, { ...existing, ...updates })
          }
        }),

      removeTx: (hash) =>
        set((state) => {
          state.pendingTxs.delete(hash)
        }),

      setError: (error) =>
        set((state) => {
          state.lastError = error
        }),

      setConnecting: (connecting) =>
        set((state) => {
          state.isConnecting = connecting
        }),

      clearAll: () =>
        set((state) => {
          state.pendingTxs.clear()
          state.lastError = null
        })
    })),
    { name: 'PromptStore' }
  )
)

// Selectors otimizados (evitam re-renders)
export const usePendingTxCount = () => 
  usePromptStore(state => state.pendingTxs.size)

export const useHasPendingTxs = () =>
  usePromptStore(state => state.pendingTxs.size > 0)
```

**Uso:**

```typescript
import { usePromptStore, usePendingTxCount } from '@/stores/usePromptStore'

// No componente
const { addPendingTx, updateTxStatus } = usePromptStore()
const pendingCount = usePendingTxCount()

// Ao enviar transação
addPendingTx(txHash, {
  hash: txHash,
  status: 'pending',
  confirmations: 0,
  timestamp: Date.now()
})

// Ao confirmar
updateTxStatus(txHash, {
  status: 'confirmed',
  confirmations: 1
})
```

---

### 4. Retry Policy com Circuit Breaker

**Arquivo:** `lib/infrastructure/resilience/BlockchainRetryPolicy.ts`

```typescript
import retry from 'p-retry'
import { circuitBreaker, ConsecutiveBreaker, ExponentialBackoff } from 'cockatiel'

export class BlockchainRetryPolicy {
  private breaker

  constructor() {
    this.breaker = circuitBreaker(
      new ConsecutiveBreaker({ 
        threshold: 5,        // Abre após 5 falhas consecutivas
        duration: 30000      // Fica aberto por 30s
      })
    )
  }

  async executeWithRetry<T>(
    fn: () => Promise<T>,
    options: {
      retries?: number
      onRetry?: (attempt: number) => void
    } = {}
  ): Promise<T> {
    return this.breaker.execute(() =>
      retry(fn, {
        retries: options.retries ?? 3,
        factor: 2,              // Backoff exponencial
        minTimeout: 1000,       // Mín 1s entre retries
        maxTimeout: 10000,      // Máx 10s entre retries
        randomize: true,        // Jitter para evitar thundering herd
        onFailedAttempt: (error) => {
          console.warn(
            `🔄 Tentativa ${error.attemptNumber} falhou. ${error.retriesLeft} restantes.`,
            error.message
          )
          options.onRetry?.(error.attemptNumber)
        }
      })
    )
  }

  isOpen(): boolean {
    return this.breaker.state === 'open'
  }

  reset(): void {
    // Força reset do circuit breaker
  }
}

// Instância singleton
export const retryPolicy = new BlockchainRetryPolicy()
```

**Uso:**

```typescript
import { retryPolicy } from '@/lib/infrastructure/resilience/BlockchainRetryPolicy'

// Wrapping operação blockchain
const tx = await retryPolicy.executeWithRetry(
  async () => {
    const signer = await provider.getSigner()
    const contract = new Contract(address, abi, signer)
    return await contract.registrarPrompt(hash)
  },
  {
    retries: 3,
    onRetry: (attempt) => {
      setLoading(`Tentando novamente (${attempt}/3)...`)
    }
  }
)
```

---

### 5. Adapter Pattern para Blockchain

**Arquivo:** `lib/domain/ports/IBlockchainProvider.ts`

```typescript
export interface TransactionReceipt {
  hash: string
  blockNumber: number
  status: 'success' | 'failed'
  gasUsed: string
}

export interface IBlockchainProvider {
  registerPrompt(hash: string): Promise<TransactionReceipt>
  verifyPromptExists(hash: string): Promise<boolean>
  getPromptDetails(hash: string): Promise<{
    author: string
    timestamp: number
  }>
  estimateGas(hash: string): Promise<string>
}
```

**Arquivo:** `lib/infrastructure/adapters/EthersBlockchainAdapter.ts`

```typescript
import { BrowserProvider, Contract, formatEther } from 'ethers'
import { IBlockchainProvider, TransactionReceipt } from '@/lib/domain/ports/IBlockchainProvider'
import { retryPolicy } from '../resilience/BlockchainRetryPolicy'

export class EthersBlockchainAdapter implements IBlockchainProvider {
  private provider: BrowserProvider
  private contract: Contract

  constructor(
    private contractAddress: string,
    private contractABI: any[]
  ) {
    this.provider = new BrowserProvider(window.ethereum)
    this.contract = new Contract(contractAddress, contractABI, this.provider)
  }

  async registerPrompt(hash: string): Promise<TransactionReceipt> {
    return retryPolicy.executeWithRetry(async () => {
      const signer = await this.provider.getSigner()
      const contractWithSigner = this.contract.connect(signer)

      // Verificar se já existe
      const exists = await contractWithSigner.verificarExistencia(hash)
      if (exists) {
        throw new Error('ALREADY_REGISTERED')
      }

      const tx = await contractWithSigner.registrarPrompt(hash)
      const receipt = await tx.wait()

      return {
        hash: receipt.hash,
        blockNumber: receipt.blockNumber,
        status: receipt.status === 1 ? 'success' : 'failed',
        gasUsed: formatEther(receipt.gasUsed)
      }
    })
  }

  async verifyPromptExists(hash: string): Promise<boolean> {
    return retryPolicy.executeWithRetry(async () => {
      return await this.contract.verificarExistencia(hash)
    })
  }

  async getPromptDetails(hash: string) {
    return retryPolicy.executeWithRetry(async () => {
      const [author, timestamp] = await this.contract.obterDetalhes(hash)
      return {
        author,
        timestamp: Number(timestamp)
      }
    })
  }

  async estimateGas(hash: string): Promise<string> {
    const signer = await this.provider.getSigner()
    const contractWithSigner = this.contract.connect(signer)
    const gasEstimate = await contractWithSigner.registrarPrompt.estimateGas(hash)
    return formatEther(gasEstimate)
  }
}
```

---

### 6. Custom Hook Avançado

**Arquivo:** `lib/application/hooks/usePromptRegistration.ts`

```typescript
import { useState } from 'react'
import { keccak256, toUtf8Bytes } from 'ethers'
import { EthersBlockchainAdapter } from '@/lib/infrastructure/adapters/EthersBlockchainAdapter'
import { dbHelpers } from '@/lib/infrastructure/db/PromptChainDB'
import { usePromptStore } from '@/stores/usePromptStore'
import { PromptInputSchema } from '@/lib/domain/schemas/PromptSchema'
import { PROMPTCHAIN_ADDRESS, PROMPTCHAIN_ABI } from '@/config/contract'

export function usePromptRegistration(account: string) {
  const [loading, setLoading] = useState(false)
  const [hash, setHash] = useState<string>('')
  const { addPendingTx, updateTxStatus, setError } = usePromptStore()
  
  const adapter = new EthersBlockchainAdapter(
    PROMPTCHAIN_ADDRESS,
    PROMPTCHAIN_ABI
  )

  const generateHash = (prompt: string) => {
    // Validar input
    const validation = PromptInputSchema.safeParse({ content: prompt })
    if (!validation.success) {
      throw new Error(validation.error.errors[0].message)
    }

    const promptHash = keccak256(toUtf8Bytes(prompt))
    setHash(promptHash)
    return promptHash
  }

  const registerPrompt = async (promptContent: string) => {
    setLoading(true)
    setError(null)

    try {
      const promptHash = generateHash(promptContent)

      // Verificar existência
      const exists = await adapter.verifyPromptExists(promptHash)
      if (exists) {
        throw new Error('Este prompt já foi registrado anteriormente!')
      }

      // Salvar como pendente no IndexedDB
      await dbHelpers.addPrompt({
        hash: promptHash,
        content: promptContent,
        author: account,
        timestamp: Date.now(),
        status: 'pending',
        retryCount: 0,
        createdAt: Date.now(),
        updatedAt: Date.now()
      })

      // Registrar na blockchain
      const receipt = await adapter.registerPrompt(promptHash)

      // Atualizar stores
      addPendingTx(receipt.hash, {
        hash: receipt.hash,
        status: 'confirmed',
        confirmations: 1,
        timestamp: Date.now()
      })

      // Atualizar IndexedDB
      await dbHelpers.updatePromptStatus(
        promptHash,
        'confirmed',
        receipt.hash
      )

      return {
        success: true,
        hash: promptHash,
        txHash: receipt.hash
      }

    } catch (error: any) {
      setError(error.message)
      
      // Atualizar como failed se houver hash
      if (hash) {
        await dbHelpers.updatePromptStatus(hash, 'failed')
      }

      throw error
    } finally {
      setLoading(false)
    }
  }

  return {
    loading,
    hash,
    generateHash,
    registerPrompt
  }
}
```

**Uso no componente:**

```typescript
// Em PromptForm.tsx
import { usePromptRegistration } from '@/lib/application/hooks/usePromptRegistration'

function PromptForm({ account }: { account: string }) {
  const [prompt, setPrompt] = useState('')
  const { loading, hash, registerPrompt } = usePromptRegistration(account)

  const handleSubmit = async () => {
    try {
      const result = await registerPrompt(prompt)
      console.log('Registrado:', result.txHash)
      setPrompt('') // Limpar form
    } catch (error) {
      // Error já tratado no hook
    }
  }

  // ... resto do componente
}
```

---

### 7. Error Boundary

**Arquivo:** `components/ErrorBoundary.tsx`

```typescript
'use client'

import { Component, ReactNode } from 'react'
import { FaExclamationTriangle } from 'react-icons/fa'

interface Props {
  children: ReactNode
  fallback?: (error: Error, reset: () => void) => ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: any) {
    // Log para serviço de observabilidade
    console.error('ErrorBoundary caught:', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack
    })

    // TODO: Enviar para Axiom/Sentry
  }

  reset = () => {
    this.setState({ hasError: false, error: undefined })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error!, this.reset)
      }

      return (
        <div className="min-h-[400px] flex items-center justify-center p-8">
          <div className="bg-red-500/10 backdrop-blur-lg rounded-2xl p-8 border border-red-500/30 max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <FaExclamationTriangle className="text-3xl text-red-400" />
              <h2 className="text-2xl font-bold text-white">
                Algo deu errado
              </h2>
            </div>
            
            <p className="text-gray-300 mb-4">
              {this.state.error?.message || 'Erro desconhecido'}
            </p>

            <button
              onClick={this.reset}
              className="w-full px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold rounded-xl transition-all"
            >
              Tentar Novamente
            </button>

            {process.env.NODE_ENV === 'development' && (
              <details className="mt-4">
                <summary className="text-xs text-gray-400 cursor-pointer">
                  Stack trace (dev only)
                </summary>
                <pre className="text-xs text-gray-500 mt-2 overflow-auto">
                  {this.state.error?.stack}
                </pre>
              </details>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
```

**Uso em layout:**

```typescript
// app/layout.tsx
import { ErrorBoundary } from '@/components/ErrorBoundary'

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <ErrorBoundary>
          {children}
        </ErrorBoundary>
      </body>
    </html>
  )
}
```

---

### 8. Configuração Multi-Ambiente

**Arquivo:** `config/environments/index.ts`

```typescript
export interface AppConfig {
  contract: {
    address: string
    chain: string
    chainId: number
  }
  rpc: {
    primary: string
    fallbacks: string[]
  }
  features: {
    offlineMode: boolean
    retryEnabled: boolean
    maxRetries: number
    telemetryEnabled: boolean
  }
}

const development: AppConfig = {
  contract: {
    address: '0x201CC15284eEc70DB398b28aEFa2788f165cceE4',
    chain: 'sepolia',
    chainId: 11155111
  },
  rpc: {
    primary: 'https://eth-sepolia.g.alchemy.com/v2/demo',
    fallbacks: ['https://rpc.sepolia.org']
  },
  features: {
    offlineMode: true,
    retryEnabled: true,
    maxRetries: 3,
    telemetryEnabled: false
  }
}

const production: AppConfig = {
  contract: {
    address: process.env.NEXT_PUBLIC_CONTRACT_ADDRESS!,
    chain: 'sepolia',
    chainId: 11155111
  },
  rpc: {
    primary: process.env.NEXT_PUBLIC_RPC_PRIMARY!,
    fallbacks: [
      process.env.NEXT_PUBLIC_RPC_FALLBACK_1!,
      process.env.NEXT_PUBLIC_RPC_FALLBACK_2!
    ]
  },
  features: {
    offlineMode: false,
    retryEnabled: true,
    maxRetries: 5,
    telemetryEnabled: true
  }
}

const configs = { development, production }

export const config = configs[
  (process.env.NODE_ENV as keyof typeof configs) || 'development'
]

// Validar config obrigatória
if (!config.contract.address) {
  throw new Error('CONTRACT_ADDRESS não configurado')
}
```

**`.env.local`:**

```bash
# Blockchain
NEXT_PUBLIC_CONTRACT_ADDRESS=0x201CC15284eEc70DB398b28aEFa2788f165cceE4
NEXT_PUBLIC_RPC_PRIMARY=https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY
NEXT_PUBLIC_RPC_FALLBACK_1=https://rpc.sepolia.org
NEXT_PUBLIC_RPC_FALLBACK_2=https://ethereum-sepolia.publicnode.com

# Features
NEXT_PUBLIC_ENABLE_OFFLINE=true
NEXT_PUBLIC_CIRCUIT_BREAKER=true
NEXT_PUBLIC_MAX_RETRIES=3

# Telemetria (produção)
NEXT_PUBLIC_AXIOM_TOKEN=your_axiom_token
NEXT_PUBLIC_AXIOM_DATASET=promptchain-prod
```

---

## Checklist de Implementação

### Fase 1: Validação e Persistência
- [ ] Instalar `zod`, `dexie`, `dexie-react-hooks`
- [ ] Criar `lib/domain/schemas/PromptSchema.ts`
- [ ] Criar `lib/infrastructure/db/PromptChainDB.ts`
- [ ] Adicionar validação em `PromptForm.tsx`
- [ ] Testar save/load no IndexedDB
- [ ] Verificar: `npm run build` passa

### Fase 2: Estado Global
- [ ] Instalar `zustand`, `immer`
- [ ] Criar `stores/usePromptStore.ts`
- [ ] Migrar `useState` para Zustand
- [ ] Testar Redux DevTools
- [ ] Verificar: sem prop drilling

### Fase 3: Resiliência
- [ ] Instalar `p-retry`, `cockatiel`
- [ ] Criar `lib/infrastructure/resilience/BlockchainRetryPolicy.ts`
- [ ] Integrar retry em operações blockchain
- [ ] Testar com RPC lento (throttling)
- [ ] Verificar: retry automático funciona

### Fase 4: Abstração
- [ ] Criar `lib/domain/ports/IBlockchainProvider.ts`
- [ ] Criar `lib/infrastructure/adapters/EthersBlockchainAdapter.ts`
- [ ] Migrar lógica de componentes para adapter
- [ ] Criar custom hook `usePromptRegistration.ts`
- [ ] Verificar: componentes mais enxutos

### Fase 5: Error Handling
- [ ] Criar `components/ErrorBoundary.tsx`
- [ ] Adicionar em `app/layout.tsx`
- [ ] Testar com erro forçado
- [ ] Verificar: UI de fallback funciona

### Fase 6: Configuração
- [ ] Criar `config/environments/index.ts`
- [ ] Criar `.env.local` com variáveis
- [ ] Substituir valores hardcoded
- [ ] Testar em dev e build de produção

---

## Comandos Úteis

```bash
# Desenvolvimento
npm run dev

# Build (valida TypeScript)
npm run build

# Type check sem build
npx tsc --noEmit

# Limpar cache do Next.js
rm -rf .next

# Verificar bundle size
npm run build
npx @next/bundle-analyzer
```

---

## Troubleshooting

### "IndexedDB não funciona"
- Verificar se está em contexto seguro (HTTPS ou localhost)
- Checar permissões do navegador
- Abrir DevTools > Application > IndexedDB

### "Zustand não atualiza componente"
- Usar selectors específicos, não o store inteiro
- Exemplo: `usePromptStore(state => state.pendingTxs)` em vez de `usePromptStore()`

### "Retry não está funcionando"
- Verificar se erro é "retryable" (network errors sim, validation errors não)
- Adicionar logs em `onFailedAttempt`

### "Build falha com 'window is not defined'"
- Adicionar `'use client'` no topo de componentes que usam `window.ethereum`
- Verificar se imports do browser estão em componentes client

---

**Próximo passo:** Começar pela Fase 1 (Validação e Persistência) e testar cada etapa antes de avançar.
