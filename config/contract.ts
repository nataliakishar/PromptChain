// Endereço do contrato implantado na rede Sepolia
// Contrato deployado com sucesso em 08/03/2026
export const PROMPTCHAIN_ADDRESS = '0x201CC15284eEc70DB398b28aEFa2788f165cceE4'

// ABI do contrato PromptChain
export const PROMPTCHAIN_ABI = [
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "bytes32",
        "name": "hashPrompt",
        "type": "bytes32"
      },
      {
        "indexed": true,
        "internalType": "address",
        "name": "autor",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "name": "PromptRegistrado",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "bytes32",
        "name": "",
        "type": "bytes32"
      }
    ],
    "name": "prompts",
    "outputs": [
      {
        "internalType": "bytes32",
        "name": "hashPrompt",
        "type": "bytes32"
      },
      {
        "internalType": "address",
        "name": "autor",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "existe",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "hashesRegistrados",
    "outputs": [
      {
        "internalType": "bytes32",
        "name": "",
        "type": "bytes32"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "bytes32",
        "name": "hashPrompt",
        "type": "bytes32"
      }
    ],
    "name": "registrarPrompt",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "bytes32",
        "name": "hashPrompt",
        "type": "bytes32"
      }
    ],
    "name": "verificarExistencia",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "bytes32",
        "name": "hashPrompt",
        "type": "bytes32"
      }
    ],
    "name": "obterDetalhes",
    "outputs": [
      {
        "internalType": "address",
        "name": "autor",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalRegistros",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
]
