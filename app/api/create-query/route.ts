import { NextRequest, NextResponse } from "next/server";
import { mintPendingQueryNFT } from "@/lib/contract";
import {
  USDC_ADDRESS,
  PAYMENT_RECEIVER,
  QUERY_PRICE_USDC,
} from "@/lib/x402-config";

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
      return true;
    }

    return false;
  } catch (error) {
    console.error("Payment verification error:", error);
    return false;
  }
}

/**
 * Create a pending query NFT
 * Requires x402 payment (0.001 USDC)
 */
export async function POST(request: NextRequest) {
  try {
    const paymentTxHeader = request.headers.get("X-PAYMENT-TX");

    // If no payment, return 402 Payment Required
    if (!paymentTxHeader) {
      return NextResponse.json(
        {
          x402Version: 1,
          error: "Payment required to create market",
          accepts: [
            {
              scheme: "exact",
              network: "avalanche-fuji",
              maxAmountRequired: QUERY_PRICE_USDC,
              resource: "/api/create-query",
              description: "Create Market - QueryMint",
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

    // Verify payment
    const isValid = await verifyPaymentTx(paymentTxHeader);
    if (!isValid) {
      return NextResponse.json(
        { error: "Payment verification failed" },
        { status: 402 }
      );
    }

    console.log("Payment verified for market creation:", paymentTxHeader);

    const body = await request.json();
    const { question, category, walletAddress, endTime } = body;

    // Validate input
    if (!question || typeof question !== "string" || question.trim().length === 0) {
      return NextResponse.json(
        { error: "Question is required" },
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

    // Check if contract is configured
    const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
    if (!contractAddress) {
      return NextResponse.json(
        { error: "Contract not configured" },
        { status: 503 }
      );
    }

    // Default end time: 7 days from now
    const queryEndTime = endTime || Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60;

    console.log("Creating pending query NFT...", { question, category, walletAddress });

    // Mint the pending query NFT
    const mintResult = await mintPendingQueryNFT(
      walletAddress,
      question,
      category,
      queryEndTime
    );

    console.log("Pending query NFT minted:", mintResult);

    return NextResponse.json({
      success: true,
      tokenId: mintResult.tokenId,
      txHash: mintResult.txHash,
      explorerUrl: `https://testnet.snowscan.xyz/tx/${mintResult.txHash}`,
      query: {
        question,
        category,
        endTime: queryEndTime,
        status: "Pending",
      },
    });
  } catch (error) {
    console.error("Create query error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create query" },
      { status: 500 }
    );
  }
}
