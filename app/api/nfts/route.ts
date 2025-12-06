import { NextRequest, NextResponse } from "next/server";
import { getQueryRecord, getTotalSupply, getTokenURI } from "@/lib/contract";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const tokenId = searchParams.get("tokenId");
    const statusFilter = searchParams.get("status"); // "pending", "resolved", or "all"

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

      const statusCode = Number(record.status);
      return NextResponse.json({
        tokenId: id,
        record: {
          title: record.title,
          category: record.category,
          totalPool: record.totalPool.toString(),
          endTime: record.endTime.toString(),
          status: ["Pending", "Resolved", "Failed"][statusCode],
          statusCode,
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

    // Get all NFTs with optional status filter
    const totalSupply = await getTotalSupply();
    const nfts = [];
    let pendingCount = 0;
    let resolvedCount = 0;

    for (let i = 0; i < Math.min(totalSupply, 100); i++) {
      try {
        const record = await getQueryRecord(i);
        const statusCode = Number(record.status);
        const status = ["Pending", "Resolved", "Failed"][statusCode];

        // Count by status
        if (statusCode === 0) pendingCount++;
        if (statusCode === 1) resolvedCount++;

        // Filter by status if specified
        if (statusFilter) {
          if (statusFilter === "pending" && statusCode !== 0) continue;
          if (statusFilter === "resolved" && statusCode !== 1) continue;
        }

        nfts.push({
          tokenId: i,
          title: record.title,
          category: record.category,
          status,
          statusCode,
          winningOption: record.winningOption,
          endTime: record.endTime.toString(),
          creator: record.creator,
          createdAt: record.createdAt.toString(),
        });
      } catch {
        // Skip non-existent tokens
      }
    }

    return NextResponse.json({
      totalSupply,
      pendingCount,
      resolvedCount,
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
