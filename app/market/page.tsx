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

  const isResolvable = (endTime: string) => {
    return parseInt(endTime) * 1000 < Date.now();
  };

  const getTimeRemaining = (endTime: string) => {
    const end = parseInt(endTime) * 1000;
    const now = Date.now();
    const diff = end - now;

    if (diff <= 0) return null;

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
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
                      {isResolvable(nft.endTime) ? (
                        <>
                          <p className="text-xs text-green-400 mb-1">Ready to Resolve</p>
                          <p className="text-sm text-green-300 font-medium">Resolution available now</p>
                        </>
                      ) : (
                        <>
                          <p className="text-xs text-yellow-400 mb-1">Time Remaining</p>
                          <p className="text-sm text-white font-medium">{getTimeRemaining(nft.endTime)}</p>
                        </>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>by {formatAddress(nft.creator)}</span>
                    <a
                      href={`https://testnet.snowscan.xyz/nft/0xF106F161103154B232187C730b0d403A130a16a1/${nft.tokenId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-purple-400 hover:text-purple-300 flex items-center gap-1"
                    >
                      Explorer
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Detail Modal */}
        {selectedNFT && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedNFT(null)}
          >
            <div
              className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto bg-slate-900 border border-white/10 rounded-2xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header with gradient */}
              <div className={`h-24 bg-gradient-to-br ${getCategoryColor(selectedNFT.record.category)} relative`}>
                <button
                  onClick={() => setSelectedNFT(null)}
                  className="absolute top-3 right-3 p-2 bg-black/30 rounded-full text-white/80 hover:text-white hover:bg-black/50 transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                {/* Token badge */}
                <div className="absolute -bottom-5 left-6">
                  <div className="w-14 h-14 bg-slate-800 border-4 border-slate-900 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-lg">#{selectedNFT.tokenId}</span>
                  </div>
                </div>
              </div>

              {loadingDetail ? (
                <div className="flex justify-center items-center py-16">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-500" />
                </div>
              ) : (
                <div className="p-6 pt-10">
                  {/* Tags */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full bg-gradient-to-r ${getCategoryColor(selectedNFT.record.category)} text-white`}>
                      {selectedNFT.record.category}
                    </span>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                      selectedNFT.record.status === "Resolved"
                        ? "bg-green-500/20 text-green-400"
                        : "bg-yellow-500/20 text-yellow-400"
                    }`}>
                      {selectedNFT.record.status}
                    </span>
                  </div>

                  {/* Title */}
                  <h2 className="text-xl font-bold text-white mb-4 leading-tight">
                    {selectedNFT.record.title}
                  </h2>

                  {/* Meta info */}
                  <div className="flex items-center gap-4 text-xs text-gray-400 mb-6">
                    <div className="flex items-center gap-1.5">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>{formatAddress(selectedNFT.record.creator)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>{formatDate(selectedNFT.record.createdAt)}</span>
                    </div>
                  </div>

                  {selectedNFT.record.status === "Resolved" ? (
                    <>
                      {/* Answer Card */}
                      <div className="mb-4 p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-xs text-green-400 mb-1">AI Answer</p>
                            <p className="text-white font-semibold">{selectedNFT.record.winningOption}</p>
                          </div>
                        </div>
                      </div>

                      {/* AI Info */}
                      <div className="mb-4 p-4 bg-white/5 border border-white/10 rounded-xl">
                        <div className="flex items-center gap-2 mb-3">
                          <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                          <span className="text-sm text-purple-400 font-medium">AI Oracle</span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <p className="text-gray-500 text-xs">Provider</p>
                            <p className="text-white">{selectedNFT.record.aiProvider}</p>
                          </div>
                          <div>
                            <p className="text-gray-500 text-xs">Model</p>
                            <p className="text-white text-sm">{selectedNFT.record.aiModel}</p>
                          </div>
                        </div>
                      </div>

                      {/* Reasoning */}
                      <div className="mb-4">
                        <p className="text-xs text-gray-400 mb-2 flex items-center gap-1.5">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Reasoning
                        </p>
                        <div className="p-3 bg-white/5 border border-white/10 rounded-lg">
                          <p className="text-gray-300 text-sm leading-relaxed">
                            {selectedNFT.record.aiReasoning}
                          </p>
                        </div>
                      </div>

                      {/* Verification & Explorer */}
                      <div className="space-y-3">
                        <div className="p-3 bg-slate-800/50 rounded-lg">
                          <p className="text-xs text-gray-500 mb-1">Verification Hash</p>
                          <p className="text-xs text-gray-400 font-mono truncate">
                            {selectedNFT.record.verificationHash}
                          </p>
                        </div>
                        <Link
                          href={`/preview/${selectedNFT.tokenId}`}
                          className="flex items-center justify-center gap-2 p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-lg text-green-400 hover:text-green-300 hover:from-green-500/20 hover:to-emerald-500/20 transition-all"
                        >
                          <span className="text-sm font-medium">View Full Market</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                        </Link>
                        <a
                          href={`https://testnet.snowscan.xyz/nft/0xF106F161103154B232187C730b0d403A130a16a1/${selectedNFT.tokenId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg text-purple-400 hover:text-purple-300 hover:bg-purple-500/20 transition-all"
                        >
                          <span className="text-sm">View on Explorer</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* Pending State */}
                      <div className="mb-6">
                        {isResolvable(selectedNFT.record.endTime) ? (
                          <div className="p-6 bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl">
                            <div className="flex items-center justify-center gap-3 mb-4">
                              <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center">
                                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                            </div>
                            <p className="text-center text-green-300 font-medium mb-2">
                              Ready for Resolution
                            </p>
                            <p className="text-center text-gray-400 text-sm mb-5">
                              Time has passed. This market can now be resolved by AI Oracle.
                            </p>

                            {isConnected ? (
                              <button
                                onClick={() => handleResolve(selectedNFT.tokenId, selectedNFT.record.title)}
                                disabled={resolving}
                                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold rounded-xl hover:from-green-400 hover:to-emerald-400 transition-all disabled:opacity-50 shadow-lg shadow-green-500/20"
                              >
                                {resolving ? (
                                  <>
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    <span>{resolveStep}</span>
                                  </>
                                ) : (
                                  <>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                    <span>Resolve Now</span>
                                    <span className="px-2 py-0.5 bg-white/20 rounded text-xs">$0.001</span>
                                  </>
                                )}
                              </button>
                            ) : (
                              <div className="text-center p-3 bg-white/5 rounded-lg">
                                <p className="text-gray-400 text-sm">Connect wallet to resolve</p>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="p-6 bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 rounded-xl">
                            <div className="flex items-center justify-center gap-3 mb-4">
                              <div className="w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center">
                                <svg className="w-6 h-6 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                            </div>
                            <p className="text-center text-yellow-300 font-medium mb-2">
                              Waiting Period
                            </p>
                            <p className="text-center text-gray-400 text-sm mb-4">
                              Resolution will be available after the waiting period ends
                            </p>
                            <div className="text-center p-4 bg-yellow-500/10 rounded-lg mb-4">
                              <p className="text-xs text-yellow-400 mb-1">Time Remaining</p>
                              <p className="text-2xl font-bold text-white">{getTimeRemaining(selectedNFT.record.endTime)}</p>
                            </div>
                            <button
                              disabled
                              className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-gray-600 text-gray-400 font-bold rounded-xl cursor-not-allowed"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                              </svg>
                              <span>Resolution Locked</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Resolution info & Explorer link */}
                      <div className="space-y-3">
                        <div className="p-3 bg-slate-800/50 rounded-lg flex items-center justify-between">
                          <span className="text-xs text-gray-500">Resolution Available</span>
                          <span className="text-sm text-white">{formatDate(selectedNFT.record.endTime)}</span>
                        </div>
                        <Link
                          href={`/preview/${selectedNFT.tokenId}`}
                          className="flex items-center justify-center gap-2 p-3 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-lg text-green-400 hover:text-green-300 hover:from-green-500/20 hover:to-emerald-500/20 transition-all"
                        >
                          <span className="text-sm font-medium">View Full Market</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                        </Link>
                        <a
                          href={`https://testnet.snowscan.xyz/nft/0xF106F161103154B232187C730b0d403A130a16a1/${selectedNFT.tokenId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 p-3 bg-purple-500/10 border border-purple-500/20 rounded-lg text-purple-400 hover:text-purple-300 hover:bg-purple-500/20 transition-all"
                        >
                          <span className="text-sm">View on Explorer</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </a>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
