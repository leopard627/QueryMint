# QueryMint

**Prediction Market Maker with AI Oracle Resolution on Avalanche**

> Hack2Build: Payments x402 Hackathon (December 2025)

---

## Problem

Traditional prediction markets face two major challenges:
1. **High barrier to entry** - Creating markets requires significant capital and technical knowledge
2. **Centralized resolution** - Markets rely on centralized oracles, creating trust issues and single points of failure

## Solution

QueryMint is a **Prediction Market Maker** that democratizes market creation:
- Anyone can create prediction markets with just 0.001 USDC
- **AI Oracle** (Flock.io) provides transparent, unbiased resolution with on-chain reasoning
- Every market and resolution is permanently recorded as an NFT on Avalanche
- x402 protocol enables frictionless micropayments for market creation and resolution

---

## Key Features

| Feature | Description |
|---------|-------------|
| **Market Maker** | Create prediction markets instantly with just 0.001 USDC |
| **Flexible Resolution** | Set resolution periods from 1 hour to 1 year |
| **AI Oracle Resolution** | Flock.io's Qwen3 30B model provides unbiased, transparent decisions |
| **On-chain Proof** | Every market & resolution minted as NFT with verifiable metadata |
| **x402 Micropayments** | Seamless pay-per-action via x402 protocol |
| **Market Preview** | Polymarket-style UI with price charts and trading interface |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (Next.js)                       │
├─────────────────────────────────────────────────────────────────┤
│  Create Market  │  Market Browser  │  Preview Page  │  Resolve  │
└────────┬────────┴────────┬─────────┴───────┬────────┴─────┬─────┘
         │                 │                 │              │
         ▼                 ▼                 ▼              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        API Routes                                │
│  /api/create-query  │  /api/nfts  │  /api/resolve  │  /api/query │
└────────┬────────────┴──────┬──────┴───────┬────────┴──────┬─────┘
         │                   │              │               │
         │                   │              │        ┌──────▼──────┐
         │                   │              │        │  Flock.io   │
         │                   │              │        │  AI Oracle  │
         │                   │              │        └──────┬──────┘
         ▼                   ▼              ▼               │
┌─────────────────────────────────────────────────────────────────┐
│                    Avalanche Fuji Testnet                        │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              QueryMintNFT Smart Contract                   │  │
│  │  • mintQuery()  • resolveQuery()  • getQueryRecord()      │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
         ▲
         │
┌────────┴────────┐
│  x402 Protocol  │
│  USDC Payments  │
└─────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 15, React 19, TailwindCSS |
| Blockchain | Avalanche Fuji Testnet |
| Wallet | MetaMask (wagmi v2) |
| AI Provider | Flock.io (Qwen3 30B A3b Instruct) |
| Payment | x402 Protocol with USDC |
| Smart Contract | Solidity 0.8.24 (OpenZeppelin, Hardhat) |

---

## User Flow

```
1. Connect Wallet     →  MetaMask on Avalanche Fuji
         ↓
2. Create Market      →  Set title, category, resolution period
         ↓
3. Pay 0.001 USDC     →  x402 payment protocol
         ↓
4. NFT Minted         →  Market recorded on-chain (Pending)
         ↓
5. Wait for Resolution Period
         ↓
6. Resolve Market     →  Pay 0.001 USDC, AI analyzes & decides
         ↓
7. NFT Updated        →  Answer, reasoning, hash stored on-chain
```

---

## Smart Contract

**Deployed**: [`0xF106F161103154B232187C730b0d403A130a16a1`](https://testnet.snowscan.xyz/address/0xF106F161103154B232187C730b0d403A130a16a1)

```solidity
struct QueryRecord {
    string title;
    string category;
    uint256 totalPool;
    uint256 endTime;
    QueryStatus status;      // Pending, Resolved, Failed
    string winningOption;
    string aiProvider;
    string aiModel;
    uint256 resolutionTime;
    bytes32 verificationHash;
    string aiReasoning;
    address creator;
    uint256 createdAt;
}
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MetaMask wallet
- Avalanche Fuji testnet AVAX & USDC

> **Testing requires testnet USDC!**
> Get free test USDC from [Circle Faucet](https://faucet.circle.com/) (select Avalanche Fuji)

### Installation

```bash
git clone https://github.com/your-repo/querymint.git
cd querymint
npm install
```

### Environment Variables

Create `.env.local`:

```env
FLOCK_API_KEY=your_flock_api_key
PRIVATE_KEY=your_wallet_private_key
NEXT_PUBLIC_AVALANCHE_FUJI_RPC=https://api.avax-test.network/ext/bc/C/rpc
NEXT_PUBLIC_CHAIN_ID=43113
NEXT_PUBLIC_CONTRACT_ADDRESS=0xF106F161103154B232187C730b0d403A130a16a1
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Links

| Resource | URL |
|----------|-----|
| Live Demo | [Coming Soon] |
| Smart Contract | [Snowscan](https://testnet.snowscan.xyz/address/0xF106F161103154B232187C730b0d403A130a16a1) |
| Flock.io | [flock.io](https://flock.io) |
| x402 Protocol | [x402.org](https://x402.org) |

---

## Hackathon Tracks

- **x402 Payment Integration**: Micropayments for market creation & AI resolution
- **Prediction Market Innovation**: Democratized market making with minimal cost
- **AI Oracle**: On-chain verifiable AI reasoning with Flock.io

---

## License

MIT
