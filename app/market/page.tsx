"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAccount, useWalletClient, usePublicClient } from "wagmi";
import { parseUnits, encodeFunctionData } from "viem";
import { Header } from "@/components";

interface NFTItem {
  tokenId: number;
  title: string;
  category: string;
  status: string;
  statusCode: number;
  winningOption: string;
  endTime: string;
  creator: string;
  createdAt: string;
}

interface NFTDetail {
  tokenId: number;
  record: {
    title: string;
    category: string;
    totalPool: string;
    endTime: string;
    status: string;
    statusCode: number;
    winningOption: string;
    aiProvider: string;
    aiModel: string;
    resolutionTime: string;
    verificationHash: string;
    aiReasoning: string;
    creator: string;
    createdAt: string;
  };
}

type TabType = "pending" | "resolved";

const USDC_ADDRESS = "0x5425890298aed601595a70AB815c96711a31Bc65";
const PAYMENT_RECEIVER = "0x1Fd0e803880C9A952d3751Eadfc7653927EcaE8F";
const USDC_ABI = [
  {
    name: "transfer",
    type: "function",
    inputs: [
      { name: "to", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [{ type: "bool" }],
  },
] as const;

export default function MarketPage() {
  const { address, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();

  const [activeTab, setActiveTab] = useState<TabType>("pending");
  const [nfts, setNfts] = useState<NFTItem[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [resolvedCount, setResolvedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedNFT, setSelectedNFT] = useState<NFTDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [resolveStep, setResolveStep] = useState("");

  useEffect(() => {
    fetchNFTs(activeTab);
  }, [activeTab]);

  const fetchNFTs = async (status: TabType) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/nfts?status=${status}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch NFTs");
      }

      setNfts(data.nfts || []);
      setPendingCount(data.pendingCount || 0);
      setResolvedCount(data.resolvedCount || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load NFTs");
    } finally {
      setLoading(false);
    }
  };

  const fetchNFTDetail = async (tokenId: number) => {
    try {
      setLoadingDetail(true);
      const response = await fetch(`/api/nfts?tokenId=${tokenId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch NFT details");
      }

      setSelectedNFT(data);
    } catch (err) {
      console.error("Failed to fetch NFT detail:", err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleResolve = useCallback(async (tokenId: number, title: string) => {
    if (!walletClient || !publicClient || !address) {
      alert("Please connect your wallet first");
      return;
    }

    setResolving(true);
    try {
      // Step 1: Payment
      setResolveStep("Processing USDC payment...");
      const amount = parseUnits("0.001", 6); // 0.001 USDC

      const txHash = await walletClient.sendTransaction({
        to: USDC_ADDRESS,
        data: encodeFunctionData({
          abi: USDC_ABI,
          functionName: "transfer",
          args: [PAYMENT_RECEIVER as `0x${string}`, amount],
        }),
      });

      await publicClient.waitForTransactionReceipt({ hash: txHash });

      // Step 2: Call resolve API
      setResolveStep("AI Oracle processing...");
      const response = await fetch("/api/resolve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-PAYMENT-TX": txHash,
        },
        body: JSON.stringify({
          tokenId,
          options: ["1. Yes", "2. No"], // Default options for resolution
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Resolution failed");
      }

      setResolveStep("Complete!");
      alert(`Query resolved!\n\nAnswer: ${data.result.answer}\n\nTx: ${data.txHash}`);

      // Refresh the list
      setSelectedNFT(null);
      fetchNFTs(activeTab);
    } catch (err) {
      console.error("Resolve error:", err);
      alert(err instanceof Error ? err.message : "Resolution failed");
    } finally {
      setResolving(false);
      setResolveStep("");
    }
  }, [walletClient, publicClient, address, activeTab]);

  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  const formatDate = (timestamp: string) => {
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const isExpired = (endTime: string) => {
    return parseInt(endTime) * 1000 < Date.now();
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Crypto: "from-orange-500 to-yellow-500",
      Sports: "from-green-500 to-emerald-500",
      Politics: "from-blue-500 to-indigo-500",
      Entertainment: "from-pink-500 to-rose-500",
      Technology: "from-cyan-500 to-blue-500",
      Science: "from-purple-500 to-violet-500",
      Finance: "from-emerald-500 to-teal-500",
      General: "from-gray-500 to-slate-500",
    };
    return colors[category] || colors.General;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Header />

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Prediction Market
          </h1>
          <p className="text-gray-400 text-lg">
            Create markets & resolve with AI Oracle
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-white/5 border border-white/10 rounded-xl p-1">
            <button
              onClick={() => setActiveTab("pending")}
              className={`px-6 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === "pending"
                  ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Pending
              <span className="ml-2 px-2 py-0.5 bg-yellow-500/20 rounded-full text-xs">
                {pendingCount}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("resolved")}
              className={`px-6 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === "resolved"
                  ? "bg-green-500/20 text-green-400 border border-green-500/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Resolved
              <span className="ml-2 px-2 py-0.5 bg-green-500/20 rounded-full text-xs">
                {resolvedCount}
              </span>
            </button>
          </div>
        </div>

        {/* Create Query CTA for Pending tab */}
        {activeTab === "pending" && (
          <div className="flex justify-center mb-8">
            <Link
              href="/?mode=create"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-medium rounded-xl hover:from-pink-600 hover:to-purple-700 transition-all shadow-lg shadow-purple-500/25"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create New Market
            </Link>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500" />
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-20">
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400">
              {error}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && nfts.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white/5 flex items-center justify-center">
              <svg className="w-10 h-10 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">
              No {activeTab === "pending" ? "Pending" : "Resolved"} Markets
            </h3>
            <p className="text-gray-400 mb-6">
              {activeTab === "pending"
                ? "Create a new market to get started!"
                : "No markets have been resolved yet."}
            </p>
          </div>
        )}

        {/* NFT Grid */}
        {!loading && !error && nfts.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {nfts.map((nft) => (
              <div
                key={nft.tokenId}
                onClick={() => fetchNFTDetail(nft.tokenId)}
                className="group cursor-pointer bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/50 hover:bg-white/10 transition-all duration-300"
              >
                <div className={`h-2 bg-gradient-to-r ${getCategoryColor(nft.category)}`} />

                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono text-gray-500">#{nft.tokenId}</span>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 text-xs font-medium rounded-full bg-gradient-to-r ${getCategoryColor(nft.category)} text-white`}>
                        {nft.category}
                      </span>
                      {nft.status === "Pending" && (
                        <span className="px-2 py-1 text-xs rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="text-lg font-semibold text-white mb-3 line-clamp-2 group-hover:text-purple-300 transition-colors">
                    {nft.title}
                  </h3>

                  {nft.status === "Resolved" ? (
                    <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-xl">
                      <p className="text-xs text-green-400 mb-1">AI Answer</p>
                      <p className="text-sm text-white font-medium truncate">
                        {nft.winningOption}
                      </p>
                    </div>
                  ) : (
                    <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                      <p className="text-xs text-yellow-400 mb-1">
                        {isExpired(nft.endTime) ? "Ready for Resolution" : "Awaiting Resolution"}
                      </p>
                      <p className="text-sm text-gray-300">
                        Ends: {formatDate(nft.endTime)}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>by {formatAddress(nft.creator)}</span>
                    <span>{formatDate(nft.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Detail Modal */}
        {selectedNFT && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-white/10 rounded-2xl">
              <button
                onClick={() => setSelectedNFT(null)}
                className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {loadingDetail ? (
                <div className="flex justify-center items-center py-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500" />
                </div>
              ) : (
                <div className="p-8">
                  <div className={`h-2 -mx-8 -mt-8 mb-6 bg-gradient-to-r ${getCategoryColor(selectedNFT.record.category)}`} />

                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-mono text-gray-500">#{selectedNFT.tokenId}</span>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full bg-gradient-to-r ${getCategoryColor(selectedNFT.record.category)} text-white`}>
                      {selectedNFT.record.category}
                    </span>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                      selectedNFT.record.status === "Resolved"
                        ? "bg-green-500/20 text-green-400 border border-green-500/30"
                        : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                    }`}>
                      {selectedNFT.record.status}
                    </span>
                  </div>

                  <h2 className="text-2xl font-bold text-white mb-6">
                    {selectedNFT.record.title}
                  </h2>

                  {selectedNFT.record.status === "Resolved" ? (
                    <>
                      <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                        <p className="text-sm text-green-400 mb-2">AI Oracle Answer</p>
                        <p className="text-lg text-white font-semibold">
                          {selectedNFT.record.winningOption}
                        </p>
                      </div>

                      <div className="mb-6 p-4 bg-purple-500/10 border border-purple-500/20 rounded-xl">
                        <p className="text-sm text-purple-400 mb-3">AI Provider</p>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Provider</p>
                            <p className="text-white font-medium">{selectedNFT.record.aiProvider}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Model</p>
                            <p className="text-white font-medium">{selectedNFT.record.aiModel}</p>
                          </div>
                        </div>
                      </div>

                      <div className="mb-6">
                        <p className="text-sm text-gray-400 mb-2">AI Reasoning</p>
                        <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
                          <p className="text-gray-300 text-sm leading-relaxed">
                            {selectedNFT.record.aiReasoning}
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="mb-6">
                      <div className="p-6 bg-yellow-500/10 border border-yellow-500/20 rounded-xl text-center">
                        <p className="text-yellow-400 mb-4">
                          This market is awaiting AI resolution
                        </p>
                        {isConnected ? (
                          <button
                            onClick={() => handleResolve(selectedNFT.tokenId, selectedNFT.record.title)}
                            disabled={resolving}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-semibold rounded-xl hover:from-yellow-400 hover:to-orange-400 transition-all disabled:opacity-50"
                          >
                            {resolving ? (
                              <>
                                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                {resolveStep}
                              </>
                            ) : (
                              <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                Resolve with AI ($0.001 USDC)
                              </>
                            )}
                          </button>
                        ) : (
                          <p className="text-gray-400 text-sm">
                            Connect wallet to resolve this market
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="p-3 bg-white/5 rounded-xl">
                      <p className="text-gray-500 mb-1">Creator</p>
                      <p className="text-white font-mono text-xs">{selectedNFT.record.creator}</p>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl">
                      <p className="text-gray-500 mb-1">Created</p>
                      <p className="text-white">{formatDate(selectedNFT.record.createdAt)}</p>
                    </div>
                    {selectedNFT.record.status === "Resolved" && (
                      <div className="col-span-2 p-3 bg-white/5 rounded-xl">
                        <p className="text-gray-500 mb-1">Verification Hash</p>
                        <p className="text-white font-mono text-xs break-all">
                          {selectedNFT.record.verificationHash}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
