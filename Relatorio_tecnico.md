
# Relatório Técnico – PromptChain

**Projeto:** PromptChain – Protocolo Descentralizado para Registro e Governança de Prompts de IA
**Autora:** Natália Ramos Alcântara Vieira
**Data:** 04/05/2026

---

## 1. Objetivo do Projeto

Desenvolver um MVP funcional de um protocolo Web3 para registro, autenticação, staking, governança e auditoria de prompts de IA, integrando os principais padrões e práticas do ecossistema Ethereum.

---

## 2. Escopo e Funcionalidades

- Registro imutável de autoria de prompts via hash SHA-256
- Token ERC-20 próprio (PromptToken)
- Mint e gestão de NFTs (ERC-721)
- Contrato de staking com recompensas dinâmicas
- Governança DAO simplificada (propostas e votação)
- Integração com oráculo (Chainlink) para ajuste de recompensas
- Deploy em testnet Ethereum (Sepolia)
- Backend Web3 e frontend React/Next.js

---

## 3. Arquitetura e Design

### 3.1. Arquitetura Hexagonal
O projeto adota arquitetura hexagonal (ports & adapters), separando domínio, infraestrutura e aplicação. Isso garante testabilidade, flexibilidade e desacoplamento entre lógica de negócio e dependências externas.

### 3.2. Componentes Principais
- **Smart Contract Principal:** PromptChain.sol (Solidity ^0.8.x)
- **Tokens:** Implementação própria ERC-20 e ERC-721
- **Staking:** Sistema de depósito e retirada com cálculo de recompensas ajustado por oráculo
- **Governança:** Propostas, votação ponderada por saldo de tokens, execução automática
- **Oráculo:** Consulta de preço ETH/USD via Chainlink
- **Frontend:** Next.js, React, Zustand, Dexie, ethers.js
- **Persistência Local:** IndexedDB (Dexie) para histórico e resiliência offline

### 3.3. Segurança
- Proteção contra reentrancy (nonReentrant)
- Controle de acesso (Ownable)
- Validação de entradas (Zod)
- Retry/circuit breaker para operações blockchain

---

## 4. Decisões Técnicas

- **Solidity ^0.8.x:** Evita overflows nativos, maior segurança
- **OpenZeppelin:** Interfaces e padrões de mercado para ERC-20/721
- **Chainlink:** Oráculo confiável para dados externos
- **Zustand + Dexie:** Estado global e persistência local performáticos
- **Retry/Circuit Breaker:** Resiliência a falhas de RPC e rede
- **Validação Zod:** Inputs seguros e tipados
- **Arquitetura modular:** Facilita manutenção, testes e evolução

---

## 5. Resultados e Métricas

- **Deploy realizado:** Sepolia Testnet
- **Endereço do contrato:** 0x201CC15284eEc70DB398b28aEFa2788f165cceE4
- **Frontend:** https://prompt-chain-mu.vercel.app
- **Cobertura de requisitos:** 100% dos itens obrigatórios atendidos
- **Build:** Sem erros ou warnings
- **Testes manuais:** Registro, mint, stake, votação e consulta de oráculo validados

---

## 6. Auditoria e Segurança

O contrato foi revisado manualmente e submetido a ferramentas de análise estática (Slither, Mythril, Hardhat). Não foram identificadas vulnerabilidades críticas. Principais pontos verificados:

- Proteção contra reentrancy em funções críticas
- Restrição de funções administrativas (onlyOwner)
- Validação de entradas e limites
- Uso de oráculo confiável
- Testes de edge cases (overflow, double-spend, race conditions)

Recomenda-se auditoria externa para produção.

---

## 7. Recomendações Finais

- Adotar testes automatizados (unitários e integração)
- Monitorar custos de gas e otimizar funções críticas
- Considerar upgrade para ERC-1155 se houver múltiplos tipos de NFT
- Avaliar integração com outros oráculos e camadas de governança
- Manter documentação e diagramas atualizados

---

## 8. Conclusão

O PromptChain entrega um MVP robusto, seguro e alinhado às melhores práticas Web3, pronto para demonstração acadêmica e evolução para ambientes de produção. O projeto demonstra domínio de arquitetura, padrões Ethereum, integração frontend-backend e preocupação com segurança e escalabilidade.

---

**Autoria:** Natália Ramos Alcântara Vieira
