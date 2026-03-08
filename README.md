# ⛓️ PromptChain

**Projeto Web3 para Registro de Autoria de Prompts de IA na Blockchain**

**Autora:** Natália Ramos Alcântara Vieira

---

## 📋 Objetivo do Projeto

O **PromptChain** é uma aplicação Web3 que resolve o problema de comprovação de autoria de prompts de inteligência artificial. Com a popularização de ferramentas de IA, prompts valiosos podem ser facilmente copiados na internet sem uma forma simples de provar quem criou primeiro.

A solução implementada permite que usuários registrem o hash criptográfico SHA-256 de seus prompts em um smart contract na blockchain Ethereum, criando um registro imutável e público de autoria com timestamp verificável.

---

## 🏗️ Arquitetura

O projeto demonstra a comunicação completa entre um site moderno e a blockchain:

```
┌─────────────┐      ┌──────────────┐      ┌─────────────────┐      ┌─────────────┐
│   Usuário   │ ───> │   Frontend   │ ───> │    MetaMask     │ ───> │  Blockchain │
│             │      │  (Next.js)   │      │   (Carteira)    │      │  (Sepolia)  │
└─────────────┘      └──────────────┘      └─────────────────┘      └─────────────┘
                           │                                               │
                           │                                               │
                           └───────────────────────────────────────────────┘
                                    Leitura de dados via ethers.js
```

### Componentes Principais:

1. **Frontend (Next.js + React + TypeScript)**
   - Interface de usuário moderna e responsiva
   - Integração com MetaMask via ethers.js
   - Geração de hash SHA-256 client-side
   - Feedback visual de transações

2. **Smart Contract (Solidity)**
   - Armazenamento de hashes na blockchain
   - Registro de autoria com timestamp
   - Verificação de duplicidade
   - Emissão de eventos auditáveis

3. **Blockchain (Ethereum Sepolia Testnet)**
   - Registro imutável e descentralizado
   - Verificação pública via Etherscan
   - Prova criptográfica de autoria

---

## 🔄 Fluxo de Funcionamento

### Passo a Passo:

1. **Conexão da Carteira**
   - Usuário acessa o site
   - Clica em "Conectar MetaMask"
   - MetaMask solicita autorização
   - Sistema verifica se está na rede Sepolia

2. **Criação do Prompt**
   - Usuário digita seu prompt de IA no campo de texto
   - Sistema valida o conteúdo

3. **Geração do Hash**
   - Frontend gera hash SHA-256 do texto usando `keccak256`
   - Hash é exibido para o usuário

4. **Registro na Blockchain**
   - Usuário clica em "Registrar Autoria"
   - Sistema verifica se o hash já existe
   - Transação é enviada via MetaMask
   - Smart contract registra: hash + endereço + timestamp

5. **Confirmação**
   - Usuário aguarda confirmação na rede
   - Sistema exibe hash da transação
   - Link para Sepolia Etherscan é fornecido

---

## 📁 Estrutura de Arquivos

```
Mini projeto WEB3/
│
├── contract/
│   └── PromptChain.sol          # Smart contract em Solidity
│
├── app/
│   ├── globals.css              # Estilos globais
│   ├── layout.tsx               # Layout principal
│   └── page.tsx                 # Página inicial
│
├── components/
│   ├── WalletConnect.tsx        # Componente de conexão com MetaMask
│   └── PromptForm.tsx           # Formulário de registro de prompts
│
├── config/
│   └── contract.ts              # ABI e endereço do contrato
│
├── types/
│   └── ethereum.d.ts            # Tipagens TypeScript
│
├── package.json                 # Dependências do projeto
├── tsconfig.json                # Configuração TypeScript
├── next.config.js               # Configuração Next.js
├── tailwind.config.js           # Configuração Tailwind CSS
└── README.md                    # Este arquivo
```

---

## 🚀 Passo 1: Deploy do Smart Contract

### Usando o Remix IDE:

1. **Acesse o Remix:**
   - Abra https://remix.ethereum.org

2. **Crie o Arquivo:**
   - No painel esquerdo, clique em "File Explorer"
   - Crie um novo arquivo: `PromptChain.sol`
   - Cole o código do arquivo `contract/PromptChain.sol`

3. **Compile o Contrato:**
   - Vá para a aba "Solidity Compiler"
   - Selecione a versão `0.8.20` ou superior
   - Clique em "Compile PromptChain.sol"
   - Verifique se não há erros

4. **Configure o MetaMask:**
   - Abra o MetaMask
   - Mude para a rede "Sepolia test network"
   - Se não tiver ETH Sepolia, obtenha no faucet:
     - https://sepoliafaucet.com/
     - https://www.alchemy.com/faucets/ethereum-sepolia

5. **Deploy na Sepolia:**
   - Vá para a aba "Deploy & Run Transactions"
   - Em "Environment", selecione "Injected Provider - MetaMask"
   - Confirme que está conectado à Sepolia
   - Clique em "Deploy"
   - Confirme a transação no MetaMask
   - Aguarde a confirmação na rede

6. **Copie o Endereço do Contrato:**
   - Após o deploy, o contrato aparecerá em "Deployed Contracts"
   - Clique no botão de copiar ao lado do endereço
   - Este endereço será usado no frontend

---

## 💻 Passo 2: Configurar o Frontend

### Instalação:

1. **Instale o Node.js:**
   - Baixe em https://nodejs.org (versão LTS recomendada)

2. **Abra o Terminal na Pasta do Projeto:**
   ```bash
   cd "d:\Edital e Cursos\Irede\Web3.0\Blockchain\Mini projeto WEB3"
   ```

3. **Instale as Dependências:**
   ```bash
   npm install
   ```

4. **Configure o Endereço do Contrato:**
   - Abra o arquivo `config/contract.ts`
   - Substitua o endereço `0x0000...` pelo endereço do seu contrato
   ```typescript
   export const PROMPTCHAIN_ADDRESS = '0xSEU_ENDERECO_AQUI'
   ```

5. **Inicie o Servidor de Desenvolvimento:**
   ```bash
   npm run dev
   ```

6. **Acesse o Site:**
   - Abra o navegador em: http://localhost:3000

---

## 🎯 Passo 3: Executar uma Transação

### No Site:

1. **Conecte a Carteira:**
   - Clique em "🦊 Conectar MetaMask"
   - Autorize a conexão no MetaMask
   - Verifique se está na rede Sepolia

2. **Digite um Prompt:**
   - No campo de texto, escreva um prompt de IA
   - Exemplo: "Crie uma imagem de um gato astronauta flutuando no espaço com planetas ao fundo"

3. **Gere o Hash:**
   - Clique em "🔐 Gerar Hash SHA-256"
   - O hash criptográfico será exibido

4. **Registre na Blockchain:**
   - Clique em "⛓️ Registrar Autoria na Blockchain"
   - Revise os detalhes no MetaMask
   - Confirme a transação
   - Aguarde a confirmação (15-30 segundos)

5. **Visualize o Resultado:**
   - O hash da transação será exibido
   - Clique no link para ver no Etherscan

---

## 🔍 Passo 4: Localizar Transação no Sepolia Etherscan

### Método 1 - Pelo Site:

Após registrar o prompt, clique no link fornecido pelo site.

### Método 2 - Busca Manual:

1. **Acesse o Sepolia Etherscan:**
   - https://sepolia.etherscan.io

2. **Busque por Endereço do Contrato:**
   - Cole o endereço do seu contrato na barra de busca
   - Clique em "Transactions"
   - Veja todas as transações do contrato

3. **Informações Disponíveis:**
   - **Transaction Hash:** Identificador único da transação
   - **Block:** Número do bloco que incluiu a transação
   - **From:** Endereço da sua carteira
   - **To:** Endereço do contrato
   - **Value:** 0 ETH (só registramos dados)
   - **Transaction Fee:** Gas pago pela transação

4. **Ver Eventos Emitidos:**
   - Clique na aba "Logs"
   - Veja o evento `PromptRegistrado` com:
     - Hash do prompt
     - Endereço do autor
     - Timestamp do registro

---

## 🔐 Como Funciona a Tecnologia

### Hash Criptográfico (SHA-256):

- **O que é:** Uma função matemática que transforma qualquer texto em uma sequência única de 64 caracteres hexadecimais.
- **Propriedades:**
  - **Determinístico:** O mesmo texto sempre gera o mesmo hash
  - **Unidirecional:** Impossível reverter o hash para obter o texto original
  - **Sensível:** Qualquer mudança no texto gera um hash completamente diferente

### Smart Contract:

- **Código imutável** executado na blockchain
- **Função principal:** `registrarPrompt(bytes32 hashPrompt)`
  - Verifica se o hash já existe
  - Armazena: hash + endereço da carteira + timestamp
  - Emite evento `PromptRegistrado`
- **Funções auxiliares:**
  - `verificarExistencia()` - Checa se um hash já foi registrado
  - `obterDetalhes()` - Retorna autor e data de um registro
  - `totalRegistros()` - Conta quantos prompts foram registrados

### Blockchain:

- **Imutabilidade:** Uma vez registrado, o dado não pode ser alterado
- **Descentralização:** Múltiplos nós validam e armazenam os dados
- **Transparência:** Qualquer pessoa pode verificar os registros
- **Timestamp confiável:** Fornecido pela própria rede Ethereum

### Privacidade:

⚠️ **IMPORTANTE:** Apenas o **hash** é armazenado na blockchain, não o conteúdo do prompt. Isso significa:
- **Ninguém pode ver seu prompt** olhando a blockchain
- **Você pode provar autoria** mostrando que seu texto gera aquele hash
- **É impossível recuperar** o texto original apenas com o hash

---

## 🛠️ Tecnologias Utilizadas

### Frontend:
- **Next.js 14** - Framework React para aplicações web
- **React 18** - Biblioteca para interfaces de usuário
- **TypeScript** - Superset do JavaScript com tipagem estática
- **Tailwind CSS** - Framework CSS utility-first
- **ethers.js 6** - Biblioteca para interação com Ethereum

### Smart Contract:
- **Solidity 0.8.20** - Linguagem para smart contracts
- **Remix IDE** - Ambiente de desenvolvimento online

### Blockchain:
- **Ethereum Sepolia Testnet** - Rede de testes do Ethereum
- **MetaMask** - Carteira cripto para navegador

---

## 📊 Custos e Requisitos

### Requisitos:

1. **MetaMask instalado** no navegador
2. **ETH Sepolia** na carteira (obtido gratuitamente em faucets)
3. **Node.js** instalado (versão 18 ou superior)

### Custos:

- **Frontend:** Gratuito (rodando localmente)
- **Smart Contract:** ~0.001 ETH Sepolia (testnet, sem valor real)
- **Por registro:** ~0.00005 ETH Sepolia (taxa de gas)

### Tempo:

- **Setup inicial:** 15-20 minutos
- **Deploy do contrato:** 30 segundos
- **Cada registro:** 15-30 segundos

---

## 🎓 Conceitos Aprendidos

Este projeto demonstra:

1. **Integração Web3:** Conexão entre site tradicional e blockchain
2. **Interação com Smart Contracts:** Chamadas de funções via ethers.js
3. **Eventos na Blockchain:** Emissão e leitura de logs
4. **Hashing Criptográfico:** Uso de SHA-256 para prova de autoria
5. **Carteiras Cripto:** Integração com MetaMask
6. **Transações Ethereum:** Envio, confirmação e verificação
7. **Testnets:** Desenvolvimento sem custos reais

---

## 🔄 Melhorias Futuras

Possíveis expansões do projeto:

- **Histórico de registros:** Listar todos os prompts do usuário
- **Verificação pública:** Interface para verificar autoria de um prompt
- **NFT dos prompts:** Transformar registros em tokens não-fungíveis
- **IPFS:** Armazenar o prompt completo de forma descentralizada
- **Multi-chain:** Deploy em outras redes (Polygon, BSC, etc)
- **Sistema de disputa:** Resolver conflitos de autoria
- **Marketplace:** Venda de prompts registrados

---

## 📝 Notas Importantes

### Segurança:

- **Nunca compartilhe** sua seed phrase ou chave privada
- **Use apenas testnets** para aprendizado
- **Verifique sempre** o endereço do contrato antes de interagir
- **Revise transações** no MetaMask antes de confirmar

### Limitações:

- Este é um projeto educacional simplificado
- Não substitui sistemas jurídicos de registro de autoria
- A prova de autoria depende de você guardar o texto original
- O hash sozinho não prova o conteúdo do prompt

### Mainnet (Rede Principal):

Para usar na Ethereum mainnet:
1. Deploy o contrato na rede principal
2. Tenha ETH real para pagar gas
3. Considere auditar o contrato profissionalmente
4. Implemente medidas de segurança adicionais

---

## 📚 Recursos Adicionais

### Documentação:

- **Ethereum:** https://ethereum.org/pt/developers/docs/
- **Solidity:** https://docs.soliditylang.org/
- **ethers.js:** https://docs.ethers.org/
- **Next.js:** https://nextjs.org/docs

### Ferramentas:

- **Remix:** https://remix.ethereum.org
- **Sepolia Faucet:** https://sepoliafaucet.com/
- **Sepolia Etherscan:** https://sepolia.etherscan.io
- **MetaMask:** https://metamask.io/

---

## 🤝 Contribuições

Este projeto foi desenvolvido como material educacional para demonstrar conceitos de Web3.

**Desenvolvido por:** Natália Ramos Alcântara Vieira

---

## 📄 Licença

MIT License - Livre para uso educacional e modificação.

---

## ✅ Checklist de Implementação

- [x] Smart contract funcional que registra hashes
- [x] Frontend em Next.js + React + TypeScript
- [x] Integração com MetaMask via ethers.js
- [x] Geração de hash SHA-256
- [x] Interface para registro de prompts
- [x] Instruções de deploy via Remix
- [x] Instruções de execução de transações
- [x] Instruções para localizar no Etherscan
- [x] Documentação consolidada explicando o projeto

---

**🎉 Projeto Completo e Funcional!**
