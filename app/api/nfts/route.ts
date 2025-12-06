import { NextRequest, NextResponse } from "next/server";
import { getQueryRecord, getTotalSupply, getTokenURI } from "@/lib/contract";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const tokenId = searchParams.get("tokenId");

    const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;
    if (!contractAddress) {
      return NextResponse.json(
        { error: "Contract not deployed yet" },
        { status: 503 }
      );
    }

    // Get single NFT by tokenId
    if (tokenId) {
      const id = parseInt(tokenId, 10);
      if (isNaN(id) || id < 0) {
        return NextResponse.json(
          { error: "Invalid token ID" },
          { status: 400 }
        );
      }

      const record = await getQueryRecord(id);
      const tokenURI = await getTokenURI(id);

      // Parse the base64 encoded JSON from tokenURI
      let metadata = null;
      if (tokenURI.startsWith("data:application/json;base64,")) {
        const base64 = tokenURI.replace("data:application/json;base64,", "");
        metadata = JSON.parse(Buffer.from(base64, "base64").toString());
      }

      return NextResponse.json({
        tokenId: id,
        record: {
          title: record.title,
          category: record.category,
          totalPool: record.totalPool.toString(),
          endTime: record.endTime.toString(),
          status: ["Pending", "Resolved", "Failed"][record.status],
          winningOption: record.winningOption,
          aiProvider: record.aiProvider,
          aiModel: record.aiModel,
          resolutionTime: record.resolutionTime.toString(),
          verificationHash: record.verificationHash,
          aiReasoning: record.aiReasoning,
          creator: record.creator,
          createdAt: record.createdAt.toString(),
        },
        metadata,
      });
    }

    // Get all NFTs
    const totalSupply = await getTotalSupply();
    const nfts = [];

    for (let i = 0; i < Math.min(totalSupply, 50); i++) {
      try {
        const record = await getQueryRecord(i);
        nfts.push({
          tokenId: i,
          title: record.title,
          category: record.category,
          status: ["Pending", "Resolved", "Failed"][record.status],
          winningOption: record.winningOption,
          creator: record.creator,
          createdAt: record.createdAt.toString(),
        });
      } catch {
        // Skip non-existent tokens
      }
    }

    return NextResponse.json({
      totalSupply,
      nfts,
    });
  } catch (error) {
    console.error("NFTs API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
