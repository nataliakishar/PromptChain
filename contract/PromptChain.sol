// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title PromptChain
 * @author Natália Ramos Alcântara Vieira
 * @notice Contrato para registro de autoria de prompts de IA na blockchain
 * @dev Registra o hash SHA-256 de prompts com timestamp e endereço do criador
 */
contract PromptChain {
    
    // Estrutura para armazenar dados de cada prompt registrado
    struct PromptRecord {
        bytes32 hashPrompt;      // Hash SHA-256 do prompt
        address autor;           // Endereço da carteira que registrou
        uint256 timestamp;       // Momento do registro
        bool existe;             // Flag para verificar se já existe
    }
    
    // Mapeamento: hash do prompt => dados do registro
    mapping(bytes32 => PromptRecord) public prompts;
    
    // Array para armazenar todos os hashes registrados
    bytes32[] public hashesRegistrados;
    
    // Evento emitido quando um prompt é registrado
    event PromptRegistrado(
        bytes32 indexed hashPrompt,
        address indexed autor,
        uint256 timestamp
    );
    
    /**
     * @notice Registra o hash de um prompt na blockchain
     * @param hashPrompt Hash SHA-256 do prompt a ser registrado
     * @dev Não permite registrar o mesmo hash duas vezes
     */
    function registrarPrompt(bytes32 hashPrompt) public {
        require(hashPrompt != bytes32(0), "Hash invalido");
        require(!prompts[hashPrompt].existe, "Prompt ja registrado");
        
        // Criar registro do prompt
        prompts[hashPrompt] = PromptRecord({
            hashPrompt: hashPrompt,
            autor: msg.sender,
            timestamp: block.timestamp,
            existe: true
        });
        
        // Adicionar ao array de hashes
        hashesRegistrados.push(hashPrompt);
        
        // Emitir evento
        emit PromptRegistrado(hashPrompt, msg.sender, block.timestamp);
    }
    
    /**
     * @notice Verifica se um hash já foi registrado
     * @param hashPrompt Hash a ser verificado
     * @return bool True se o hash já existe
     */
    function verificarExistencia(bytes32 hashPrompt) public view returns (bool) {
        return prompts[hashPrompt].existe;
    }
    
    /**
     * @notice Obtém detalhes de um prompt registrado
     * @param hashPrompt Hash do prompt
     * @return autor Endereço que registrou
     * @return timestamp Momento do registro
     */
    function obterDetalhes(bytes32 hashPrompt) public view returns (
        address autor,
        uint256 timestamp
    ) {
        require(prompts[hashPrompt].existe, "Prompt nao encontrado");
        PromptRecord memory record = prompts[hashPrompt];
        return (record.autor, record.timestamp);
    }
    
    /**
     * @notice Retorna o total de prompts registrados
     * @return uint256 Quantidade de prompts únicos
     */
    function totalRegistros() public view returns (uint256) {
        return hashesRegistrados.length;
    }
}
