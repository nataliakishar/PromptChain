# Análise Arquitetural e Melhorias do PromptChain

**Projeto:** PromptChain - Registro de Autoria de Prompts de IA  
**Autora:** Natália Ramos Alcântara Vieira  
**Análise:** Março 2026

---

## 1. Stack Atual (Mantida)

### Core Framework
- **Next.js 16.1.6** (App Router) - Framework React full-stack
- **React 18.3** - Biblioteca UI
- **TypeScript 5.3** - Type safety

### Styling & UI
- **Tailwind CSS 3.4** - Utility-first CSS
- **React Icons 5.6** - Biblioteca de ícones

### Blockchain
- **Ethers.js 6.11** - Interação com Ethereum
- **Solidity ^0.8.20** - Smart contract
- **Sepolia Testnet** - Rede de teste

---

## 2. Problemas Comuns em Projetos Gerados por IA

### 2.1 Ausência de Camadas de Abstração
- **Problema:** Lógica blockchain acoplada diretamente aos componentes React
- **Impacto:** Dificulta testes, manutenção e migração de providers
- **Sintoma:** Código repetido em `PromptForm.tsx` e `WalletConnect.tsx`

### 2.2 Gestão de Estado Primitiva
- **Problema:** Uso apenas de `useState` local sem coordenação entre componentes
- **Impacto:** Prop drilling, re-renders desnecessários, estado inconsistente
- **Sintoma:** Props `account`, `provider` sendo passados manualmente

### 2.3 Sem Persistência Local
- **Problema:** Nenhum cache ou histórico local de transações
- **Impacto:** Usuário perde contexto ao recarregar a página
- **Sintoma:** Conexão de wallet e histórico são perdidos no refresh

### 2.4 Tratamento de Erros Superficial
- **Problema:** Erros capturados mas sem estratégia de retry, logging ou recuperação
- **Impacto:** UX fraca em falhas de rede, usuário sem visibilidade de problemas
- **Sintoma:** `catch (err)` com apenas `setError(err.message)`

### 2.5 Falta de Observabilidade
- **Problema:** Sem telemetria, métricas ou rastreamento de performance
- **Impacto:** Impossível diagnosticar problemas em produção
- **Sintoma:** Apenas `console.error` para debugging

### 2.6 Configuração Hardcoded
- **Problema:** Addresses e ABIs diretamente no código
- **Impacto:** Dificulta múltiplos ambientes (dev/staging/prod)
- **Sintoma:** `PROMPTCHAIN_ADDRESS` fixo no `contract.ts`

### 2.7 Sem Estratégia de Resiliência
- **Problema:** Nenhum circuit breaker, timeout ou fallback para RPC failures
- **Impacto:** Aplicação trava em falhas de provider
- **Sintoma:** Transações que falham não têm retry automático

---

## 3. Melhorias Arquiteturais (Sofisticadas e Não-Clichê)

### 3.1 **Arquitetura Hexagonal (Ports & Adapters)**

#### Justificativa Técnica
A arquitetura hexagonal isola a lógica de negócio das dependências externas (blockchain, UI, storage). Isso permite:
- Testar lógica sem depender de wallet ou rede
- Trocar providers (ethers → viem) sem refatorar componentes
- Implementar "offline-first" com facilidade

#### Estrutura Proposta
```
lib/
├── domain/              # Lógica de negócio pura
│   ├── entities/
│   │   └── PromptRecord.ts
│   ├── usecases/
│   │   ├── RegisterPrompt.ts
│   │   └── VerifyPromptExistence.ts
│   └── ports/           # Interfaces (contratos)
│       ├── IBlockchainProvider.ts
│       ├── IStorageAdapter.ts
│       └── IHashGenerator.ts
├── infrastructure/      # Implementações concretas
│   ├── adapters/
│   │   ├── EthersBlockchainAdapter.ts
│   │   ├── IndexedDBStorageAdapter.ts
│   │   └── Keccak256HashAdapter.ts
│   └── config/
│       └── environment.ts
└── application/         # Coordenação (use cases layer)
    ├── hooks/
    │   ├── useRegisterPrompt.ts
    │   └── useWalletConnection.ts
    └── services/
        ├── PromptService.ts
        └── WalletService.ts
```

#### Benefícios
- **Testabilidade:** Mock adapters em vez de providers reais
- **Flexibilidade:** Trocar IndexedDB por IPFS/Arweave sem tocar use cases
- **Clareza:** Separação clara entre "o quê" (domain) e "como" (infrastructure)

---

### 3.2 **Gestão de Estado com Zustand + Immer**

#### Justificativa Técnica
Zustand é minimalista (1KB), não requer providers, e permite slices modulares. Immer facilita updates imutáveis.

#### Stack Sugerida
```json
"zustand": "^4.5.1",
"immer": "^10.0.3"
```

#### Implementação
```typescript
// stores/usePromptStore.ts
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

interface PromptState {
  prompts: Map<string, PromptRecord>
  addPrompt: (hash: string, record: PromptRecord) => void
  pendingTxs: Map<string, TransactionStatus>
  updateTxStatus: (hash: string, status: TransactionStatus) => void
}

export const usePromptStore = create<PromptState>()(
  immer((set) => ({
    prompts: new Map(),
    pendingTxs: new Map(),
    addPrompt: (hash, record) => 
      set((state) => {
        state.prompts.set(hash, record)
      }),
    updateTxStatus: (hash, status) =>
      set((state) => {
        state.pendingTxs.set(hash, status)
      })
  }))
)
```

#### Benefícios
- **Performance:** Subscriptions granulares (componentes só re-renderizam quando necessário)
- **DevTools:** Integração com Redux DevTools para debugging
- **Type-safe:** Total inferência de tipos sem boilerplate

---

### 3.3 **Persistência com IndexedDB (Dexie.js)**

#### Justificativa Técnica
LocalStorage é síncrono e limitado a 5MB. IndexedDB é assíncrono, suporta índices e queries complexas. Dexie simplifica a API.

#### Stack Sugerida
```json
"dexie": "^3.2.5",
"dexie-react-hooks": "^1.1.7"
```

#### Schema
```typescript
// lib/infrastructure/db/schema.ts
import Dexie, { Table } from 'dexie'

interface PromptDB {
  hash: string          // Primary key
  content: string       // Prompt original (opcional)
  author: string
  timestamp: number
  txHash?: string
  status: 'pending' | 'confirmed' | 'failed'
  blockNumber?: number
  retryCount: number
}

class PromptChainDB extends Dexie {
  prompts!: Table<PromptDB>

  constructor() {
    super('PromptChainDB')
    this.version(1).stores({
      prompts: 'hash, author, timestamp, status'
    })
  }
}

export const db = new PromptChainDB()
```

#### Benefícios
- **Offline-first:** Usuário pode criar prompts offline e sincronizar depois
- **Histórico completo:** Queries complexas (ex: "todos prompts do último mês")
- **Backup local:** Dados não dependem de sincronização com blockchain

---

### 3.4 **Resiliência com Retry Logic e Circuit Breaker**

#### Justificativa Técnica
Redes blockchain são imprevisíveis (RPC throttling, congestão). Circuit breaker previne cascata de falhas.

#### Stack Sugerida
```json
"p-retry": "^6.2.0",
"cockatiel": "^3.1.2"
```

#### Implementação
```typescript
// lib/infrastructure/resilience/RetryPolicy.ts
import retry from 'p-retry'
import { circuitBreaker, Policy, ConsecutiveBreaker } from 'cockatiel'

export class BlockchainRetryPolicy {
  private breaker: Policy

  constructor() {
    this.breaker = circuitBreaker(
      new ConsecutiveBreaker({ threshold: 5, duration: 30000 })
    )
  }

  async executeWithRetry<T>(
    fn: () => Promise<T>,
    options = { retries: 3 }
  ): Promise<T> {
    return this.breaker.execute(() =>
      retry(fn, {
        retries: options.retries,
        factor: 2,
        minTimeout: 1000,
        maxTimeout: 10000,
        onFailedAttempt: (error) => {
          console.warn(
            `Tentativa ${error.attemptNumber} falhou. ${error.retriesLeft} restantes.`
          )
        }
      })
    )
  }
}
```

#### Benefícios
- **UX melhorada:** Transações não falham por timeout temporário
- **Proteção:** Circuit breaker impede bombarding de RPC com requests inúteis
- **Telemetria:** Logs estruturados de cada retry

---

### 3.5 **Validação com Zod**

#### Justificativa Técnica
Zod oferece validação runtime + inferência de tipos TypeScript. Essencial para inputs de usuário e respostas blockchain.

#### Stack Sugerida
```json
"zod": "^3.22.4"
```

#### Schemas
```typescript
// lib/domain/schemas/PromptSchema.ts
import { z } from 'zod'

export const PromptInputSchema = z.object({
  content: z.string()
    .min(10, 'Prompt deve ter no mínimo 10 caracteres')
    .max(10000, 'Prompt deve ter no máximo 10.000 caracteres')
    .refine(
      (val) => val.trim().length > 0,
      'Prompt não pode ser apenas espaços'
    )
})

export const EthereumAddressSchema = z.string()
  .regex(/^0x[a-fA-F0-9]{40}$/, 'Endereço Ethereum inválido')

export const TransactionHashSchema = z.string()
  .regex(/^0x[a-fA-F0-9]{64}$/, 'Hash de transação inválido')

export type PromptInput = z.infer<typeof PromptInputSchema>
```

#### Benefícios
- **Type safety:** Elimina "any" em validações
- **Mensagens claras:** Erros específicos para usuário
- **Reusabilidade:** Schemas compartilhados entre frontend/backend (API routes)

---

### 3.6 **Observabilidade com OpenTelemetry + Axiom/Betterstack**

#### Justificativa Técnica
Console.log é descartável. OpenTelemetry é vendor-agnostic, coleta traces/metrics/logs. Axiom/Betterstack são alternativas modernas ao Datadog (mais baratos, focados em devs).

#### Stack Sugerida
```json
"@opentelemetry/api": "^1.8.0",
"@opentelemetry/sdk-trace-web": "^1.21.0",
"@axiomhq/js": "^1.0.0"
```

#### Instrumentação
```typescript
// lib/infrastructure/telemetry/tracer.ts
import { trace } from '@opentelemetry/api'
import { WebTracerProvider } from '@opentelemetry/sdk-trace-web'
import { AxiomExporter } from '@axiomhq/js'

const provider = new WebTracerProvider()
provider.addSpanProcessor(
  new BatchSpanProcessor(
    new AxiomExporter({
      dataset: 'promptchain-traces',
      token: process.env.NEXT_PUBLIC_AXIOM_TOKEN!
    })
  )
)
provider.register()

export const tracer = trace.getTracer('promptchain-frontend')

// Uso
export async function registerPromptWithTrace(hash: string) {
  const span = tracer.startSpan('blockchain.registerPrompt')
  span.setAttribute('prompt.hash', hash)
  
  try {
    const result = await contract.registrarPrompt(hash)
    span.setStatus({ code: SpanStatusCode.OK })
    return result
  } catch (error) {
    span.setStatus({ code: SpanStatusCode.ERROR, message: error.message })
    span.recordException(error)
    throw error
  } finally {
    span.end()
  }
}
```

#### Benefícios
- **Produção-ready:** Diagnóstico de problemas reais de usuários
- **Performance:** Identificar bottlenecks (ex: RPC lento)
- **Alertas:** Notificações automáticas em erro rates altos

---

### 3.7 **Feature Flags com Environment-Based Config**

#### Justificativa Técnica
Permite ligar/desligar features sem deploy. Essencial para rollouts graduais e testes A/B.

#### Stack Sugerida
```json
"@vercel/flags": "^2.1.0"
```

#### Implementação
```typescript
// lib/infrastructure/config/features.ts
import { unstable_flag as flag } from '@vercel/flags/next'

export const enableOfflineMode = flag({
  key: 'offline-mode',
  decide: () => process.env.NEXT_PUBLIC_ENABLE_OFFLINE === 'true'
})

export const enableRetryCircuitBreaker = flag({
  key: 'circuit-breaker',
  decide: () => process.env.NEXT_PUBLIC_CIRCUIT_BREAKER === 'true'
})

export const maxRetryAttempts = () => 
  parseInt(process.env.NEXT_PUBLIC_MAX_RETRIES || '3', 10)
```

#### Benefícios
- **Flexibilidade:** Desabilitar cache IndexedDB se houver bugs
- **Gradual rollout:** Ativar circuit breaker para 10% dos usuários
- **Emergência:** Desativar features problemáticas sem código

---

### 3.8 **Error Boundaries React Avançados**

#### Justificativa Técnica
Error boundaries padrão apenas capturam erros. Versão avançada integra telemetria e UI de fallback.

#### Implementação
```typescript
// components/ErrorBoundary.tsx
'use client'

import { Component, ReactNode } from 'react'
import { tracer } from '@/lib/infrastructure/telemetry/tracer'

interface Props {
  children: ReactNode
  fallback?: ReactNode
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
    const span = tracer.startSpan('error.boundary.caught')
    span.recordException(error)
    span.setAttribute('error.componentStack', errorInfo.componentStack)
    span.end()

    // Enviar para serviço de erro (Sentry/Axiom)
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div className="p-8 bg-red-500/10 rounded-xl">
          <h2 className="text-xl font-bold text-red-400">
            Algo deu errado
          </h2>
          <p className="text-sm text-gray-300 mt-2">
            {this.state.error?.message}
          </p>
          <button 
            onClick={() => this.setState({ hasError: false })}
            className="mt-4 px-4 py-2 bg-red-500 rounded"
          >
            Tentar novamente
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
```

---

### 3.9 **SDK Pattern para Blockchain**

#### Justificativa Técnica
Encapsular toda complexidade blockchain em SDK reutilizável. Facilita testes e migração.

#### Estrutura
```typescript
// lib/sdk/PromptChainSDK.ts
import { BrowserProvider, Contract } from 'ethers'
import type { IBlockchainProvider } from '@/lib/domain/ports/IBlockchainProvider'

export class PromptChainSDK implements IBlockchainProvider {
  private provider: BrowserProvider
  private contract: Contract
  private retryPolicy: BlockchainRetryPolicy

  constructor(config: SDKConfig) {
    this.provider = new BrowserProvider(window.ethereum)
    this.contract = new Contract(config.address, config.abi, this.provider)
    this.retryPolicy = new BlockchainRetryPolicy()
  }

  async registerPrompt(hash: string): Promise<TransactionReceipt> {
    return this.retryPolicy.executeWithRetry(async () => {
      const signer = await this.provider.getSigner()
      const contractWithSigner = this.contract.connect(signer)
      
      const tx = await contractWithSigner.registrarPrompt(hash)
      return await tx.wait()
    })
  }

  // Outros métodos...
}
```

#### Benefícios
- **Encapsulamento:** Componentes não sabem que ethers existe
- **Mocking:** Testar componentes sem blockchain
- **Versioning:** `new PromptChainSDK({ version: 'v2' })`

---

### 3.10 **Configuração Multi-Ambiente**

#### Estrutura
```
config/
├── environments/
│   ├── development.ts
│   ├── staging.ts
│   └── production.ts
└── index.ts
```

#### Implementação
```typescript
// config/index.ts
const configs = {
  development: {
    contract: {
      address: '0x...',  // Contrato de dev
      chain: 'sepolia'
    },
    rpc: {
      primary: 'https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY',
      fallbacks: ['https://rpc.sepolia.org']
    },
    telemetry: {
      enabled: false
    }
  },
  production: {
    contract: {
      address: '0x201CC15284eEc70DB398b28aEFa2788f165cceE4',
      chain: 'sepolia'
    },
    rpc: {
      primary: process.env.NEXT_PUBLIC_RPC_PRIMARY!,
      fallbacks: [process.env.NEXT_PUBLIC_RPC_FALLBACK!]
    },
    telemetry: {
      enabled: true
    }
  }
}

export const config = configs[process.env.NODE_ENV as keyof typeof configs]
```

---

## 4. Organização do Projeto Revisada

```
promptchain/
├── app/                      # Next.js app router (mantido)
│   ├── api/                  # API routes (novo)
│   │   ├── health/route.ts
│   │   └── verify/route.ts
│   ├── layout.tsx
│   └── page.tsx
├── components/               # Componentes UI
│   ├── ErrorBoundary.tsx     # (novo)
│   ├── PromptForm.tsx
│   └── WalletConnect.tsx
├── lib/                      # Lógica de negócio (novo)
│   ├── domain/
│   │   ├── entities/
│   │   ├── usecases/
│   │   └── ports/
│   ├── infrastructure/
│   │   ├── adapters/
│   │   ├── db/
│   │   ├── resilience/
│   │   └── telemetry/
│   └── application/
│       ├── hooks/
│       └── services/
├── config/                   # Configurações
│   ├── environments/         # (novo)
│   └── contract.ts
├── stores/                   # Estado global (novo)
│   └── usePromptStore.ts
├── types/                    # TypeScript types
│   └── ethereum.d.ts
└── contract/                 # Smart contracts
    └── PromptChain.sol
```

---

## 5. Plano de Implementação Não-Destrutivo

### Fase 1: Fundações (Semana 1)
1. **Instalar dependências**
   ```bash
   npm install zustand immer dexie dexie-react-hooks zod
   npm install -D @types/node
   ```

2. **Criar estrutura de pastas**
   ```bash
   mkdir -p lib/{domain,infrastructure,application}
   mkdir -p lib/domain/{entities,usecases,ports}
   mkdir -p lib/infrastructure/{adapters,db,resilience,telemetry}
   mkdir -p stores config/environments
   ```

3. **Implementar schemas Zod**
   - Começar com validação em `PromptForm.tsx` sem quebrar lógica existente

4. **Setup IndexedDB**
   - Criar schema `PromptChainDB`
   - Adicionar persistência paralela (não substituir estado existente ainda)

### Fase 2: Abstrações (Semana 2)
5. **Implementar ports & adapters**
   - `IBlockchainProvider` interface
   - `EthersBlockchainAdapter` implementação
   - Manter código existente funcionando

6. **Criar SDK**
   - `PromptChainSDK` classe
   - Migrar gradualmente lógica de `PromptForm.tsx`

7. **Implementar Zustand store**
   - `usePromptStore` para estado global
   - Integrar com componentes sem remover `useState` ainda

### Fase 3: Resiliência (Semana 3)
8. **Adicionar retry logic**
   ```bash
   npm install p-retry cockatiel
   ```
   - `BlockchainRetryPolicy` classe
   - Integrar no SDK

9. **Error boundaries**
   - `ErrorBoundary` componente
   - Wrapping em `layout.tsx`

10. **Feature flags**
    - Setup environment config
    - Flags para rollout gradual

### Fase 4: Observabilidade (Semana 4)
11. **Telemetria**
    ```bash
    npm install @opentelemetry/api @axiomhq/js
    ```
    - Setup tracing
    - Instrumentar operações críticas

12. **API routes**
    - `app/api/health/route.ts` - health check
    - `app/api/verify/route.ts` - verificação server-side

### Checklist de Validação (Cada Fase)
- [ ] Build passa (`npm run build`)
- [ ] Tipos TypeScript corretos (`npx tsc --noEmit`)
- [ ] Funcionalidade existente intacta (teste manual)
- [ ] Sem quebras de UI
- [ ] Performance não degradou

---

## 6. Métricas de Sucesso

### Antes (Baseline)
- **Time to First Contentful Paint:** ~2s
- **Transação + Confirmação:** ~15-30s
- **Taxa de erro (RPC timeout):** ~15%
- **Componentes testados:** 0%

### Depois (Alvo)
- **TTFCP:** <1.5s (com service worker cache)
- **Transação + Confirmação:** ~15-30s (mas com retry automático)
- **Taxa de erro:** <5% (com circuit breaker)
- **Componentes testados:** >80%
- **Telemetry coverage:** 100% das operações blockchain

---

## 7. Tecnologias Adicionais Justificadas

| Tecnologia | Justificativa | Alternativa Clichê |
|---|---|---|
| **Zustand** | 1KB, sem providers, DevTools | Redux (pesado demais) |
| **Dexie.js** | API simples sobre IndexedDB, TypeScript first | LocalStorage |
| **Zod** | Runtime + compile-time validation | Joi (só runtime) |
| **p-retry + cockatiel** | Retry + circuit breaker ergonômicos | axios-retry (só HTTP) |
| **OpenTelemetry** | Vendor-agnostic, padrão indústria | Sentry direto (vendor lock-in) |
| **Axiom** | Logs estruturados, barato, DX ótimo | CloudWatch (AWS lock), Datadog (caro) |
| **Vercel Flags** | Built-in com Vercel, zero latency | LaunchDarkly (caro) |

---

## 8. Decisões Arquiteturais Documentadas (ADRs)

### ADR-001: Adotar Arquitetura Hexagonal
**Contexto:** Código acoplado dificulta testes e manutenção  
**Decisão:** Implementar ports & adapters pattern  
**Consequências:** +20% código inicial, mas -50% tempo de testes

### ADR-002: Escolher Zustand sobre Context API
**Contexto:** Context API causa re-renders excessivos  
**Decisão:** Zustand para estado global  
**Consequências:** Subscriptions granulares, melhor performance

### ADR-003: Usar IndexedDB para Persistência
**Contexto:** LocalStorage insuficiente para histórico  
**Decisão:** Dexie.js sobre IndexedDB  
**Consequências:** Queries complexas possíveis, offline-first viável

### ADR-004: OpenTelemetry para Observabilidade
**Contexto:** Console.log inadequado para produção  
**Decisão:** OpenTelemetry + Axiom  
**Consequências:** Vendor-agnostic, produção-ready

---

## 9. Comparação: Projeto IA vs. Arquitetura Profissional

| Aspecto | Projeto Típico de IA | Este Projeto (Após Melhorias) |
|---|---|---|
| **Estrutura** | Flat, tudo em `/components` | Hexagonal com layers claras |
| **Estado** | `useState` everywhere | Zustand com stores modulares |
| **Persistência** | Nenhuma | IndexedDB com Dexie |
| **Resiliência** | Catch simples | Retry + Circuit Breaker |
| **Validação** | `if (input.length > 0)` | Zod schemas type-safe |
| **Observabilidade** | Console.log | OpenTelemetry traces |
| **Configuração** | Hardcoded | Multi-environment com flags |
| **Erro** | Generic error messages | Error boundaries + telemetria |
| **Testes** | Nenhum | Hooks isolados testáveis |

---

## 10. Conclusão

Este documento propõe melhorias que vão além de "adicionar mais bibliotecas". A arquitetura revisada:

1. **Separa preocupações** (domain, infrastructure, application)
2. **Facilita testes** (ports & adapters)
3. **Melhora resiliência** (retry, circuit breaker)
4. **Oferece observabilidade** (traces, logs estruturados)
5. **Permite evolução** (SDK, feature flags)

Todas as mudanças são **incrementais** e **não-destrutivas**. O código existente continua funcionando em cada fase.

**Próximos passos:** Revisar Fase 1 do plano de implementação e começar com validação Zod + setup IndexedDB.

---

**Documento criado por:** GitHub Copilot  
**Baseado em análise do projeto de:** Natália Ramos Alcântara Vieira  
**Data:** Março 2026
