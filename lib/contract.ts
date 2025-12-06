import { ethers } from "ethers";

// Contract ABI - minimal interface for the functions we need
export const QUERYMINT_ABI = [
  "function mintQuery(address to, string memory title, string memory category, uint256 endTime) public returns (uint256)",
  "function mintResolvedQuery(address to, string memory title, string memory category, string memory winningOption, string memory aiReasoning, bytes32 verificationHash) public returns (uint256)",
  "function resolveQuery(uint256 tokenId, string memory winningOption, string memory aiReasoning, bytes32 verificationHash) public",
  "function getQueryRecord(uint256 tokenId) public view returns (tuple(string title, string category, uint256 totalPool, uint256 endTime, uint8 status, string winningOption, string aiProvider, string aiModel, uint256 resolutionTime, bytes32 verificationHash, string aiReasoning, address creator, uint256 createdAt))",
  "function totalSupply() public view returns (uint256)",
  "function tokenURI(uint256 tokenId) public view returns (string memory)",
  "function ownerOf(uint256 tokenId) public view returns (address)",
  "function balanceOf(address owner) public view returns (uint256)",
  "event QueryMinted(uint256 indexed tokenId, address indexed creator, string title, string category)",
  "event QueryResolved(uint256 indexed tokenId, string winningOption, string aiReasoning, bytes32 verificationHash)",
];

export interface QueryRecord {
  title: string;
  category: string;
  totalPool: bigint;
  endTime: bigint;
  status: number;
  winningOption: string;
  aiProvider: string;
  aiModel: string;
  resolutionTime: bigint;
  verificationHash: string;
  aiReasoning: string;
  creator: string;
  createdAt: bigint;
}

/**
 * Get provider for Avalanche Fuji testnet
 */
export function getProvider() {
  const rpcUrl = process.env.NEXT_PUBLIC_AVALANCHE_FUJI_RPC || "https://api.avax-test.network/ext/bc/C/rpc";
  return new ethers.JsonRpcProvider(rpcUrl);
}

/**
 * Get signer for contract interactions (server-side only)
 */
export function getSigner() {
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) {
    throw new Error("PRIVATE_KEY not configured");
  }
  const provider = getProvider();
  return new ethers.Wallet(privateKey, provider);
}

/**
 * Get contract instance (read-only)
 */
export function getContract() {
  const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
  if (!contractAddress) {
    throw new Error("Contract address not configured");
  }
  const provider = getProvider();
  return new ethers.Contract(contractAddress, QUERYMINT_ABI, provider);
}

/**
 * Get contract instance with signer (for write operations)
 */
export function getContractWithSigner() {
  const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
  if (!contractAddress) {
    throw new Error("Contract address not configured");
  }
  const signer = getSigner();
  return new ethers.Contract(contractAddress, QUERYMINT_ABI, signer);
}

/**
 * Mint a pending query as NFT (for later resolution)
 */
export async function mintPendingQueryNFT(
  to: string,
  title: string,
  category: string,
  endTime: number
): Promise<{ tokenId: number; txHash: string }> {
  const contract = getContractWithSigner();

  const tx = await contract.mintQuery(to, title, category, endTime);
  const receipt = await tx.wait();

  // Parse the QueryMinted event to get tokenId
  const mintEvent = receipt.logs.find((log: ethers.Log) => {
    try {
      const parsed = contract.interface.parseLog({
        topics: log.topics as string[],
        data: log.data,
      });
      return parsed?.name === "QueryMinted";
    } catch {
      return false;
    }
  });

  let tokenId = 0;
  if (mintEvent) {
    const parsed = contract.interface.parseLog({
      topics: mintEvent.topics as string[],
      data: mintEvent.data,
    });
    tokenId = Number(parsed?.args[0] || 0);
  }

  return {
    tokenId,
    txHash: receipt.hash,
  };
}

/**
 * Resolve a pending query with AI oracle result
 */
export async function resolveQueryNFT(
  tokenId: number,
  winningOption: string,
  aiReasoning: string,
  verificationHash: string
): Promise<{ txHash: string }> {
  const contract = getContractWithSigner();

  const tx = await contract.resolveQuery(
    tokenId,
    winningOption,
    aiReasoning,
    verificationHash
  );

  const receipt = await tx.wait();

  return {
    txHash: receipt.hash,
  };
}

/**
 * Mint a resolved query as NFT
 */
export async function mintResolvedQueryNFT(
  to: string,
  title: string,
  category: string,
  winningOption: string,
  aiReasoning: string,
  verificationHash: string
): Promise<{ tokenId: number; txHash: string }> {
  const contract = getContractWithSigner();

  const tx = await contract.mintResolvedQuery(
    to,
    title,
    category,
    winningOption,
    aiReasoning,
    verificationHash
  );

  const receipt = await tx.wait();

  // Parse the QueryMinted event to get tokenId
  const mintEvent = receipt.logs.find((log: ethers.Log) => {
    try {
      const parsed = contract.interface.parseLog({
        topics: log.topics as string[],
        data: log.data,
      });
      return parsed?.name === "QueryMinted";
    } catch {
      return false;
    }
  });

  let tokenId = 0;
  if (mintEvent) {
    const parsed = contract.interface.parseLog({
      topics: mintEvent.topics as string[],
      data: mintEvent.data,
    });
    tokenId = Number(parsed?.args[0] || 0);
  }

  return {
    tokenId,
    txHash: receipt.hash,
  };
}

/**
 * Get query record by token ID
 */
export async function getQueryRecord(tokenId: number): Promise<QueryRecord> {
  const contract = getContract();
  const record = await contract.getQueryRecord(tokenId);
  return {
    title: record[0],
    category: record[1],
    totalPool: record[2],
    endTime: record[3],
    status: record[4],
    winningOption: record[5],
    aiProvider: record[6],
    aiModel: record[7],
    resolutionTime: record[8],
    verificationHash: record[9],
    aiReasoning: record[10],
    creator: record[11],
    createdAt: record[12],
  };
}

/**
 * Get total supply of minted NFTs
 */
export async function getTotalSupply(): Promise<number> {
  const contract = getContract();
  const supply = await contract.totalSupply();
  return Number(supply);
}

/**
 * Get token URI (metadata)
 */
export async function getTokenURI(tokenId: number): Promise<string> {
  const contract = getContract();
  return await contract.tokenURI(tokenId);
}
