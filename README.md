# QueryMint

**AI Oracle on Avalanche** - Pay-per-query AI oracle with NFT-minted responses

> Hack2Build: Payments x402 Hackathon (December 2025)

## Overview

QueryMint is a decentralized AI Oracle that allows users to query AI models and receive verifiable, on-chain recorded answers as NFTs. Each query is processed through Flock.io's AI infrastructure and permanently recorded on the Avalanche Fuji testnet.

### Key Features

- **Prediction Market**: Create markets for free, resolve later with AI
- **x402 Payment Protocol**: Pay 0.001 USDC per resolution via x402 standard
- **AI Oracle**: Powered by Flock.io (Qwen3 30B model)
- **NFT Minting**: Every query is minted as an NFT (Pending or Resolved)
- **On-chain Verification**: AI provider, model, reasoning, and verification hash stored on-chain
- **Dual Market View**: Browse Pending and Resolved markets separately

## Tech Stack

- **Frontend**: Next.js 16, React, TailwindCSS
- **Blockchain**: Avalanche Fuji Testnet
- **Wallet**: MetaMask (wagmi v2)
- **AI Provider**: Flock.io (Qwen3 30B A3b Instruct)
- **Payment**: x402 Protocol with USDC
- **Smart Contract**: Solidity (Hardhat)

## Project Structure

```
querymint/
├── app/
│   ├── api/
│   │   ├── nfts/          # NFT listing API
│   │   └── query/         # AI Oracle query API (x402)
│   ├── market/            # Market page (NFT gallery)
│   ├── layout.tsx
│   ├── page.tsx           # Main query page
│   └── providers.tsx      # Wagmi provider
├── components/
│   ├── ConnectButton.tsx  # MetaMask connection
│   ├── Header.tsx         # Navigation header
│   └── Footer.tsx
├── contracts/
│   └── QueryMintNFT.sol   # NFT smart contract
├── lib/
│   ├── contract.ts        # Contract interaction
│   ├── flock-ai.ts        # Flock.io AI integration
│   ├── wagmi-config.ts    # Wallet configuration
│   └── x402-config.ts     # Payment configuration
└── scripts/
    └── deploy.cjs         # Contract deployment
```

## Smart Contract

**Deployed on Avalanche Fuji**: `0xFc7bEdeF0adB990A4159aa338C7BC5206062685d`

The QueryMintNFT contract stores:
- Query title & category
- AI answer & reasoning
- AI provider & model info
- Verification hash
- Creator address & timestamp

## How It Works

1. **Connect Wallet**: Connect MetaMask to Avalanche Fuji
2. **Submit Query**: Enter a question with Yes/No options
3. **Pay with USDC**: Pay 0.001 USDC via x402 protocol
4. **AI Processing**: Flock.io AI analyzes and answers
5. **NFT Minting**: Response is minted as an NFT on Avalanche
6. **View on Market**: Browse all minted query NFTs

## Getting Started

### Prerequisites

- Node.js 18+
- MetaMask wallet
- Avalanche Fuji testnet AVAX & USDC

### Installation

```bash
npm install
```

### Environment Variables

Create `.env.local`:

```env
FLOCK_API_KEY=your_flock_api_key
PRIVATE_KEY=your_wallet_private_key
NEXT_PUBLIC_AVALANCHE_FUJI_RPC=https://api.avax-test.network/ext/bc/C/rpc
NEXT_PUBLIC_CHAIN_ID=43113
NEXT_PUBLIC_CONTRACT_ADDRESS=0xFc7bEdeF0adB990A4159aa338C7BC5206062685d
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Deploy Contract (Optional)

```bash
npx hardhat run scripts/deploy.cjs --network fuji
```

## Links

- **Live Demo**: [Coming Soon]
- **Contract Explorer**: [View on Snowtrace](https://subnets-test.avax.network/c-chain/address/0xFc7bEdeF0adB990A4159aa338C7BC5206062685d)

## License

MIT
