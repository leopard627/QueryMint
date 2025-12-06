import { NextRequest, NextResponse } from "next/server";
import { mintPendingQueryNFT } from "@/lib/contract";

/**
 * Create a pending query NFT (free, only gas fees on server side)
 * This allows users to create queries that can be resolved later
 */
export async function POST(request: NextRequest) {
  try {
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
      explorerUrl: `https://subnets-test.avax.network/c-chain/tx/${mintResult.txHash}`,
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
