/**
 * x402 Payment Protocol Configuration
 *
 * Flow: x402 Payment → AI Oracle → Query → NFT Record
 */

// Avalanche Fuji USDC address (test token)
export const USDC_ADDRESS = "0x5425890298aed601595a70AB815c96711a31Bc65";

// Payment receiver address (your wallet)
export const PAYMENT_RECEIVER = process.env.NEXT_PUBLIC_PAYMENT_RECEIVER ||
  "0x1Fd0e803880C9A952d3751Eadfc7653927EcaE8F";

// x402 Facilitator URL for Avalanche
export const FACILITATOR_URL = "https://x402.org/facilitator";

// Price for AI Oracle query (in USDC - 6 decimals)
export const QUERY_PRICE_USDC = "1000"; // 0.001 USDC

// Network configuration
export const AVALANCHE_FUJI_CONFIG = {
  chainId: 43113,
  name: "Avalanche Fuji",
  rpcUrl: "https://api.avax-test.network/ext/bc/C/rpc",
  explorerUrl: "https://subnets-test.avax.network/c-chain",
};

/**
 * Generate x402 payment details
 */
export function getPaymentDetails() {
  return {
    scheme: "exact",
    network: "avalanche-fuji",
    maxAmountRequired: QUERY_PRICE_USDC,
    resource: "/api/query",
    description: "AI Oracle Query - QueryMint",
    mimeType: "application/json",
    payTo: PAYMENT_RECEIVER,
    maxTimeoutSeconds: 300,
    asset: `eip155:43113/erc20:${USDC_ADDRESS}`,
  };
}
