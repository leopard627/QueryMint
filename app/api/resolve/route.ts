import { NextRequest, NextResponse } from "next/server";
import { queryFlockAI, generateVerificationHash } from "@/lib/flock-ai";
import { resolveQueryNFT, getQueryRecord } from "@/lib/contract";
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
 * Resolve a pending query with AI Oracle
 * Requires x402 payment
 */
export async function POST(request: NextRequest) {
  try {
    const paymentTxHeader = request.headers.get("X-PAYMENT-TX");

    // If no payment, return 402 Payment Required
    if (!paymentTxHeader) {
      return NextResponse.json(
        {
          x402Version: 1,
          error: "Payment required for AI Resolution",
          accepts: [
            {
              scheme: "exact",
              network: "avalanche-fuji",
              maxAmountRequired: QUERY_PRICE_USDC,
              resource: "/api/resolve",
              description: "AI Oracle Resolution - QueryMint",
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

    console.log("Payment verified for resolution:", paymentTxHeader);

    // Parse request body
    const body = await request.json();
    const { tokenId, options } = body;

    if (tokenId === undefined || tokenId === null) {
      return NextResponse.json(
        { error: "Token ID is required" },
        { status: 400 }
      );
    }

    if (!options || !Array.isArray(options) || options.length < 2) {
      return NextResponse.json(
        { error: "At least 2 options are required" },
        { status: 400 }
      );
    }

    // Get the query record
    const record = await getQueryRecord(tokenId);

    if (Number(record.status) !== 0) {
      return NextResponse.json(
        { error: "Query is already resolved or failed" },
        { status: 400 }
      );
    }

    // Check if resolution time has passed
    const endTime = Number(record.endTime) * 1000;
    const now = Date.now();
    if (now < endTime) {
      const remainingMs = endTime - now;
      const hours = Math.ceil(remainingMs / (1000 * 60 * 60));
      return NextResponse.json(
        { error: `Resolution not available yet. Please wait ${hours} more hour(s).` },
        { status: 400 }
      );
    }

    // Query the AI Oracle
    console.log("Resolving query with AI Oracle...", { tokenId, title: record.title });

    const aiResponse = await queryFlockAI(record.title, options, record.category);

    // Generate verification hash
    const timestamp = Math.floor(Date.now() / 1000);
    const verificationHash = generateVerificationHash(
      record.title,
      aiResponse.answer,
      aiResponse.reasoning,
      timestamp
    );

    // Update the NFT with resolution
    console.log("Updating NFT with resolution...");
    const resolveResult = await resolveQueryNFT(
      tokenId,
      aiResponse.answer,
      aiResponse.reasoning,
      verificationHash
    );

    console.log("Query resolved:", resolveResult);

    return NextResponse.json({
      success: true,
      tokenId,
      result: {
        answer: aiResponse.answer,
        reasoning: aiResponse.reasoning,
        confidence: aiResponse.confidence,
        verificationHash,
        timestamp,
      },
      txHash: resolveResult.txHash,
      explorerUrl: `https://testnet.snowscan.xyz/tx/${resolveResult.txHash}`,
      payment: {
        txHash: paymentTxHeader,
        amount: QUERY_PRICE_USDC,
      },
    });
  } catch (error) {
    console.error("Resolve API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to resolve query" },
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
      "Access-Control-Allow-Headers": "Content-Type, X-PAYMENT, X-PAYMENT-TX",
    },
  });
}
