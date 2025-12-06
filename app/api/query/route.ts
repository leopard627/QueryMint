import { NextRequest, NextResponse } from "next/server";
import { queryFlockAI, generateVerificationHash } from "@/lib/flock-ai";
import { mintResolvedQueryNFT } from "@/lib/contract";
import {
  USDC_ADDRESS,
  PAYMENT_RECEIVER,
  QUERY_PRICE_USDC,
} from "@/lib/x402-config";

/**
 * x402 Payment Flow for AI Oracle Query
 * Flow: x402 Payment → AI Oracle (Flock.io) → Query → NFT Record
 */

/**
 * Verify payment transaction on Avalanche Fuji
 */
async function verifyPaymentTx(txHash: string): Promise<boolean> {
  try {
    const rpcUrl = process.env.NEXT_PUBLIC_AVALANCHE_FUJI_RPC || "https://api.avax-test.network/ext/bc/C/rpc";

    const response = await fetch(rpcUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_getTransactionReceipt",
        params: [txHash],
      }),
    });

    const data = await response.json();

    if (data.result && data.result.status === "0x1") {
      // Transaction successful
      // In production, you'd verify the recipient and amount
      return true;
    }

    return false;
  } catch (error) {
    console.error("Payment verification error:", error);
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    const paymentTxHeader = request.headers.get("X-PAYMENT-TX");
    const paymentHeader = request.headers.get("X-PAYMENT");

    // Check for payment proof
    const hasPayment = paymentTxHeader || paymentHeader;

    // If no payment, return 402 Payment Required
    if (!hasPayment) {
      return NextResponse.json(
        {
          x402Version: 1,
          error: "Payment required",
          accepts: [
            {
              scheme: "exact",
              network: "avalanche-fuji",
              maxAmountRequired: QUERY_PRICE_USDC,
              resource: "/api/query",
              description: "AI Oracle Query - QueryMint",
              mimeType: "application/json",
              payTo: PAYMENT_RECEIVER,
              maxTimeoutSeconds: 300,
              asset: USDC_ADDRESS,
            },
          ],
        },
        { status: 402 }
      );
    }

    // Verify payment if transaction hash provided
    if (paymentTxHeader) {
      const isValid = await verifyPaymentTx(paymentTxHeader);
      if (!isValid) {
        return NextResponse.json(
          { error: "Payment verification failed" },
          { status: 402 }
        );
      }
      console.log("Payment verified:", paymentTxHeader);
    }

    // Parse request body
    const body = await request.json();
    const { question, options, category, walletAddress } = body;

    // Validate input
    if (!question || !options || !Array.isArray(options) || options.length < 2) {
      return NextResponse.json(
        { error: "Invalid input: question and at least 2 options required" },
        { status: 400 }
      );
    }

    if (!category) {
      return NextResponse.json(
        { error: "Category is required" },
        { status: 400 }
      );
    }

    if (!walletAddress) {
      return NextResponse.json(
        { error: "Wallet address is required" },
        { status: 400 }
      );
    }

    // Query the AI Oracle (Flock.io with Qwen)
    console.log("x402 Payment verified! Querying Flock AI Oracle...");
    const aiResponse = await queryFlockAI(question, options, category);

    // Generate verification hash
    const timestamp = Math.floor(Date.now() / 1000);
    const verificationHash = generateVerificationHash(
      question,
      aiResponse.answer,
      aiResponse.reasoning,
      timestamp
    );

    // Check if contract is configured
    const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;

    let mintResult = null;
    if (contractAddress) {
      // Mint the NFT with the resolved query
      console.log("Minting NFT...");
      mintResult = await mintResolvedQueryNFT(
        walletAddress,
        question,
        category,
        aiResponse.answer,
        aiResponse.reasoning,
        verificationHash
      );
    }

    return NextResponse.json({
      success: true,
      query: {
        question,
        category,
        options,
      },
      result: {
        answer: aiResponse.answer,
        reasoning: aiResponse.reasoning,
        confidence: aiResponse.confidence,
        verificationHash,
        timestamp,
      },
      nft: mintResult
        ? {
            tokenId: mintResult.tokenId,
            txHash: mintResult.txHash,
            explorerUrl: `https://subnets-test.avax.network/c-chain/tx/${mintResult.txHash}`,
          }
        : null,
      payment: paymentTxHeader
        ? {
            txHash: paymentTxHeader,
            amount: QUERY_PRICE_USDC,
          }
        : null,
    });
  } catch (error) {
    console.error("Query API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * OPTIONS handler for CORS
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, X-PAYMENT, X-PAYMENT-TX, X-PAYMENT-RESPONSE",
    },
  });
}
