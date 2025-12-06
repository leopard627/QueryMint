// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";
import "@openzeppelin/contracts/utils/Base64.sol";

/**
 * @title QueryMintNFT
 * @dev NFT contract for storing AI Oracle query results on Avalanche
 * Flow: x402 -> AI Oracle -> Query -> NFT Record
 */
contract QueryMintNFT is ERC721, ERC721URIStorage, Ownable {
    using Strings for uint256;

    uint256 private _tokenIdCounter;

    // Query status enum
    enum QueryStatus {
        Pending,
        Resolved,
        Failed
    }

    // Query record structure
    struct QueryRecord {
        string title;
        string category;
        uint256 totalPool;
        uint256 endTime;
        QueryStatus status;
        string winningOption;
        string aiProvider;
        string aiModel;
        uint256 resolutionTime;
        bytes32 verificationHash;
        string aiReasoning;
        address creator;
        uint256 createdAt;
    }

    // Mapping from token ID to query record
    mapping(uint256 => QueryRecord) public queryRecords;

    // Events
    event QueryMinted(
        uint256 indexed tokenId,
        address indexed creator,
        string title,
        string category
    );

    event QueryResolved(
        uint256 indexed tokenId,
        string winningOption,
        string aiReasoning,
        bytes32 verificationHash
    );

    constructor() ERC721("QueryMint", "QMINT") Ownable(msg.sender) {}

    /**
     * @dev Mint a new query NFT
     * @param to Address to mint the NFT to
     * @param title Query title
     * @param category Query category
     * @param endTime Query end time
     * @return tokenId The minted token ID
     */
    function mintQuery(
        address to,
        string memory title,
        string memory category,
        uint256 endTime
    ) public onlyOwner returns (uint256) {
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(to, tokenId);

        queryRecords[tokenId] = QueryRecord({
            title: title,
            category: category,
            totalPool: 0,
            endTime: endTime,
            status: QueryStatus.Pending,
            winningOption: "",
            aiProvider: "Flock.io",
            aiModel: "Qwen3 30B A3b Instruct 2507",
            resolutionTime: 0,
            verificationHash: bytes32(0),
            aiReasoning: "",
            creator: to,
            createdAt: block.timestamp
        });

        emit QueryMinted(tokenId, to, title, category);

        return tokenId;
    }

    /**
     * @dev Mint a query NFT with full resolution data (for pre-resolved queries)
     */
    function mintResolvedQuery(
        address to,
        string memory title,
        string memory category,
        string memory winningOption,
        string memory aiReasoning,
        bytes32 verificationHash
    ) public onlyOwner returns (uint256) {
        uint256 tokenId = _tokenIdCounter;
        _tokenIdCounter++;

        _safeMint(to, tokenId);

        queryRecords[tokenId] = QueryRecord({
            title: title,
            category: category,
            totalPool: 0,
            endTime: block.timestamp,
            status: QueryStatus.Resolved,
            winningOption: winningOption,
            aiProvider: "Flock.io",
            aiModel: "Qwen3 30B A3b Instruct 2507",
            resolutionTime: block.timestamp,
            verificationHash: verificationHash,
            aiReasoning: aiReasoning,
            creator: to,
            createdAt: block.timestamp
        });

        emit QueryMinted(tokenId, to, title, category);
        emit QueryResolved(tokenId, winningOption, aiReasoning, verificationHash);

        return tokenId;
    }

    /**
     * @dev Resolve a query with AI oracle result
     * @param tokenId Token ID to resolve
     * @param winningOption The winning option determined by AI
     * @param aiReasoning AI's reasoning for the decision
     * @param verificationHash Hash for verification
     */
    function resolveQuery(
        uint256 tokenId,
        string memory winningOption,
        string memory aiReasoning,
        bytes32 verificationHash
    ) public onlyOwner {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        require(
            queryRecords[tokenId].status == QueryStatus.Pending,
            "Query already resolved"
        );

        queryRecords[tokenId].status = QueryStatus.Resolved;
        queryRecords[tokenId].winningOption = winningOption;
        queryRecords[tokenId].aiReasoning = aiReasoning;
        queryRecords[tokenId].resolutionTime = block.timestamp;
        queryRecords[tokenId].verificationHash = verificationHash;

        emit QueryResolved(tokenId, winningOption, aiReasoning, verificationHash);
    }

    /**
     * @dev Update the total pool for a query
     */
    function updatePool(uint256 tokenId, uint256 amount) public onlyOwner {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        queryRecords[tokenId].totalPool += amount;
    }

    /**
     * @dev Get query record for a token
     */
    function getQueryRecord(uint256 tokenId) public view returns (QueryRecord memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");
        return queryRecords[tokenId];
    }

    /**
     * @dev Get total supply of minted tokens
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIdCounter;
    }

    // Default NFT image URL
    string private constant NFT_IMAGE_URL = "https://s3.ap-northeast-2.amazonaws.com/alpsoft.io/manual/query-mint.png";

    /**
     * @dev Generate on-chain metadata for the token
     */
    function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
        require(_ownerOf(tokenId) != address(0), "Token does not exist");

        QueryRecord memory record = queryRecords[tokenId];

        string memory statusStr = record.status == QueryStatus.Pending ? "Pending" :
                                  record.status == QueryStatus.Resolved ? "Resolved" : "Failed";

        string memory attributes = string(abi.encodePacked(
            '[',
            '{"trait_type":"Category","value":"', record.category, '"},',
            '{"trait_type":"Status","value":"', statusStr, '"},',
            '{"trait_type":"AI Provider","value":"', record.aiProvider, '"},',
            '{"trait_type":"AI Model","value":"', record.aiModel, '"},',
            '{"trait_type":"Total Pool","value":', record.totalPool.toString(), '},',
            '{"trait_type":"End Time","value":', record.endTime.toString(), '},',
            '{"trait_type":"Resolution Time","value":', record.resolutionTime.toString(), '},',
            '{"trait_type":"Winning Option","value":"', record.winningOption, '"},',
            '{"trait_type":"AI Reasoning","value":"', record.aiReasoning, '"},',
            '{"trait_type":"Verification Hash","value":"', _toHexString(record.verificationHash), '"}',
            ']'
        ));

        string memory json = string(abi.encodePacked(
            '{"name":"QueryMint #', tokenId.toString(), ': ', record.title, '",',
            '"description":"AI Oracle Query Result NFT - ', record.title, '",',
            '"image":"', NFT_IMAGE_URL, '",',
            '"attributes":', attributes, '}'
        ));

        return string(abi.encodePacked(
            "data:application/json;base64,",
            Base64.encode(bytes(json))
        ));
    }

    /**
     * @dev Generate SVG image for the NFT
     */
    function _generateSVG(uint256 tokenId, QueryRecord memory record) internal pure returns (string memory) {
        string memory statusColor = record.status == QueryStatus.Resolved ? "#22c55e" : "#eab308";
        string memory statusText = record.status == QueryStatus.Resolved ? "RESOLVED" : "PENDING";

        string memory svg = string(abi.encodePacked(
            '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">',
            '<defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">',
            '<stop offset="0%" style="stop-color:#1a1a2e;stop-opacity:1" />',
            '<stop offset="100%" style="stop-color:#16213e;stop-opacity:1" /></linearGradient></defs>',
            '<rect width="400" height="400" fill="url(#bg)"/>',
            '<text x="200" y="50" text-anchor="middle" fill="#e94560" font-size="24" font-weight="bold">QueryMint</text>',
            '<text x="200" y="80" text-anchor="middle" fill="#888" font-size="14">#', tokenId.toString(), '</text>',
            '<rect x="20" y="100" width="360" height="80" rx="10" fill="#0f3460"/>',
            '<text x="200" y="145" text-anchor="middle" fill="#fff" font-size="16">', _truncateString(record.title, 35), '</text>',
            '<rect x="150" y="200" width="100" height="30" rx="5" fill="', statusColor, '"/>',
            '<text x="200" y="220" text-anchor="middle" fill="#000" font-size="12" font-weight="bold">', statusText, '</text>',
            '<text x="200" y="270" text-anchor="middle" fill="#888" font-size="12">Category: ', record.category, '</text>',
            '<text x="200" y="300" text-anchor="middle" fill="#888" font-size="12">Answer: ', _truncateString(record.winningOption, 20), '</text>',
            '<text x="200" y="360" text-anchor="middle" fill="#e94560" font-size="10">Powered by Flock.io AI Oracle</text>',
            '<text x="200" y="380" text-anchor="middle" fill="#666" font-size="10">Avalanche Network</text>',
            '</svg>'
        ));

        return Base64.encode(bytes(svg));
    }

    /**
     * @dev Truncate string to specified length
     */
    function _truncateString(string memory str, uint256 maxLen) internal pure returns (string memory) {
        bytes memory strBytes = bytes(str);
        if (strBytes.length <= maxLen) {
            return str;
        }
        bytes memory result = new bytes(maxLen + 3);
        for (uint256 i = 0; i < maxLen; i++) {
            result[i] = strBytes[i];
        }
        result[maxLen] = '.';
        result[maxLen + 1] = '.';
        result[maxLen + 2] = '.';
        return string(result);
    }

    /**
     * @dev Convert bytes32 to hex string
     */
    function _toHexString(bytes32 data) internal pure returns (string memory) {
        bytes memory alphabet = "0123456789abcdef";
        bytes memory str = new bytes(66);
        str[0] = '0';
        str[1] = 'x';
        for (uint256 i = 0; i < 32; i++) {
            str[2 + i * 2] = alphabet[uint8(data[i] >> 4)];
            str[3 + i * 2] = alphabet[uint8(data[i] & 0x0f)];
        }
        return string(str);
    }

    // Required overrides
    function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721URIStorage) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
