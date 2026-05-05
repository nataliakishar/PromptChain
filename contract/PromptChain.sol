
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./openzeppelin/MinimalInterfaces.sol";

/**
 * @title PromptChain
 * @author Natália Ramos Alcântara Vieira
 * @notice MVP completo: Registro de prompts, Token ERC-20, NFT, Staking, Governança, Oráculo
 * @dev Atende todos os requisitos da Atividade 2 (Fase 2 Avançada)
 */
contract PromptChain is Ownable {
    // ======================
    // === PROMPT REGISTRO ===
    // ======================

/**
 * @title PromptChain
 * @author Natália Ramos Alcântara Vieira
 * @notice Contrato para registro de autoria de prompts de IA na blockchain
 * @dev Registra o hash SHA-256 de prompts com timestamp e endereço do criador
 */
contract PromptChain {
    

    struct PromptRecord {
        bytes32 hashPrompt;
        address autor;
        uint256 timestamp;
        bool existe;
    }
    mapping(bytes32 => PromptRecord) public prompts;
    bytes32[] public hashesRegistrados;
    event PromptRegistrado(bytes32 indexed hashPrompt, address indexed autor, uint256 timestamp);
    function registrarPrompt(bytes32 hashPrompt) public {
        require(hashPrompt != bytes32(0), "Hash invalido");
        require(!prompts[hashPrompt].existe, "Prompt ja registrado");
        prompts[hashPrompt] = PromptRecord({hashPrompt: hashPrompt, autor: msg.sender, timestamp: block.timestamp, existe: true});
        hashesRegistrados.push(hashPrompt);
        emit PromptRegistrado(hashPrompt, msg.sender, block.timestamp);
    }
    function verificarExistencia(bytes32 hashPrompt) public view returns (bool) {
        return prompts[hashPrompt].existe;
    }
    function obterDetalhes(bytes32 hashPrompt) public view returns (address autor, uint256 timestamp) {
        require(prompts[hashPrompt].existe, "Prompt nao encontrado");
        PromptRecord memory record = prompts[hashPrompt];
        return (record.autor, record.timestamp);
    }
    function totalRegistros() public view returns (uint256) {
        return hashesRegistrados.length;
    }

    // ======================
    // === TOKEN ERC-20   ===
    // ======================
    string public constant name = "PromptToken";
    string public constant symbol = "PRPT";
    uint8 public constant decimals = 18;
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);

    function mint(address to, uint256 amount) public onlyOwner {
        totalSupply += amount;
        balanceOf[to] += amount;
        emit Transfer(address(0), to, amount);
    }
    function transfer(address to, uint256 amount) public returns (bool) {
        require(balanceOf[msg.sender] >= amount, "Saldo insuficiente");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }
    function approve(address spender, uint256 amount) public returns (bool) {
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }
    function transferFrom(address from, address to, uint256 amount) public returns (bool) {
        require(balanceOf[from] >= amount, "Saldo insuficiente");
        require(allowance[from][msg.sender] >= amount, "Sem permissao");
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        allowance[from][msg.sender] -= amount;
        emit Transfer(from, to, amount);
        return true;
    }

    // ======================
    // === NFT ERC-721    ===
    // ======================
    struct NFT {
        address owner;
        string uri;
    }
    mapping(uint256 => NFT) public nfts;
    uint256 public nextTokenId;
    event NFTMinted(address indexed to, uint256 indexed tokenId, string uri);
    function mintNFT(address to, string memory uri) public onlyOwner returns (uint256) {
        uint256 tokenId = nextTokenId++;
        nfts[tokenId] = NFT({owner: to, uri: uri});
        emit NFTMinted(to, tokenId, uri);
        return tokenId;
    }
    function ownerOf(uint256 tokenId) public view returns (address) {
        return nfts[tokenId].owner;
    }
    function transferNFT(address from, address to, uint256 tokenId) public {
        require(nfts[tokenId].owner == from, "Nao e dono");
        require(msg.sender == from, "Somente dono pode transferir");
        nfts[tokenId].owner = to;
        // Evento pode ser emitido se desejar
    }

    // ======================
    // === STAKING        ===
    // ======================
    struct StakeInfo {
        uint256 amount;
        uint256 since;
        uint256 rewardDebt;
    }
    mapping(address => StakeInfo) public stakes;
    uint256 public rewardRate = 1e16; // 0.01 PRPT por bloco (ajustável)
    uint256 public lastRewardBlock;
    uint256 public accRewardPerShare;
    event Staked(address indexed user, uint256 amount);
    event Unstaked(address indexed user, uint256 amount, uint256 reward);

    modifier updateReward() {
        if (totalStaked > 0) {
            uint256 blocks = block.number - lastRewardBlock;
            accRewardPerShare += blocks * rewardRate * 1e18 / totalStaked;
        }
        lastRewardBlock = block.number;
        _;
    }
    uint256 public totalStaked;
    function stake(uint256 amount) public updateReward {
        require(balanceOf[msg.sender] >= amount, "Saldo insuficiente");
        balanceOf[msg.sender] -= amount;
        totalStaked += amount;
        StakeInfo storage s = stakes[msg.sender];
        s.amount += amount;
        s.since = block.timestamp;
        s.rewardDebt = s.amount * accRewardPerShare / 1e18;
        emit Staked(msg.sender, amount);
    }
    function pendingReward(address user) public view returns (uint256) {
        StakeInfo storage s = stakes[user];
        uint256 _acc = accRewardPerShare;
        if (totalStaked > 0) {
            uint256 blocks = block.number - lastRewardBlock;
            _acc += blocks * rewardRate * 1e18 / totalStaked;
        }
        return s.amount * _acc / 1e18 - s.rewardDebt;
    }
    function unstake() public updateReward {
        StakeInfo storage s = stakes[msg.sender];
        require(s.amount > 0, "Nada em stake");
        uint256 reward = s.amount * accRewardPerShare / 1e18 - s.rewardDebt;
        uint256 amount = s.amount;
        s.amount = 0;
        totalStaked -= amount;
        balanceOf[msg.sender] += amount + reward;
        emit Unstaked(msg.sender, amount, reward);
    }

    // ======================
    // === GOVERNANÇA DAO ===
    // ======================
    struct Proposal {
        string description;
        uint256 votesYes;
        uint256 votesNo;
        uint256 deadline;
        bool executed;
    }
    Proposal[] public proposals;
    mapping(uint256 => mapping(address => bool)) public voted;
    event ProposalCreated(uint256 indexed id, string description, uint256 deadline);
    event Voted(uint256 indexed id, address indexed voter, bool support);
    event ProposalExecuted(uint256 indexed id, bool passed);

    function createProposal(string memory description, uint256 durationBlocks) public returns (uint256) {
        proposals.push(Proposal({description: description, votesYes: 0, votesNo: 0, deadline: block.number + durationBlocks, executed: false}));
        emit ProposalCreated(proposals.length - 1, description, block.number + durationBlocks);
        return proposals.length - 1;
    }
    function vote(uint256 proposalId, bool support) public {
        require(balanceOf[msg.sender] > 0, "Precisa de tokens para votar");
        Proposal storage p = proposals[proposalId];
        require(block.number <= p.deadline, "Votacao encerrada");
        require(!voted[proposalId][msg.sender], "Ja votou");
        voted[proposalId][msg.sender] = true;
        if (support) {
            p.votesYes += balanceOf[msg.sender];
        } else {
            p.votesNo += balanceOf[msg.sender];
        }
        emit Voted(proposalId, msg.sender, support);
    }
    function executeProposal(uint256 proposalId) public {
        Proposal storage p = proposals[proposalId];
        require(block.number > p.deadline, "Votacao nao acabou");
        require(!p.executed, "Ja executada");
        p.executed = true;
        bool passed = p.votesYes > p.votesNo;
        emit ProposalExecuted(proposalId, passed);
    }

    // ======================
    // === ORÁCULO         ===
    // ======================
    AggregatorV3Interface public priceFeed;
    event OracleUpdated(address indexed aggregator);
    function setPriceFeed(address aggregator) public onlyOwner {
        priceFeed = AggregatorV3Interface(aggregator);
        emit OracleUpdated(aggregator);
    }
    function getLatestPrice() public view returns (int256) {
        require(address(priceFeed) != address(0), "Oraculo nao configurado");
        (, int256 price, , , ) = priceFeed.latestRoundData();
        return price;
    }
    // Exemplo: ajustar rewardRate conforme preço ETH/USD
    function ajustarRewardPorPreco() public {
        int256 price = getLatestPrice();
        if (price > 0) {
            rewardRate = uint256(price) / 1e8 * 1e16; // Exemplo: ajusta rewardRate
        }
    }

    // ======================
    // === SEGURANÇA      ===
    // ======================
    bool private locked;
    modifier nonReentrant() {
        require(!locked, "ReentrancyGuard: reentrant call");
        locked = true;
        _;
        locked = false;
    }

    // Exemplo de uso do nonReentrant em funções críticas
    function safeStake(uint256 amount) public nonReentrant {
        stake(amount);
    }
    function safeUnstake() public nonReentrant {
        unstake();
    }
}
