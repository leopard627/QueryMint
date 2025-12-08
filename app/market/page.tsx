"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAccount, useWalletClient, usePublicClient } from "wagmi";
import { parseUnits, encodeFunctionData } from "viem";
import { Header, Footer } from "@/components";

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
      setResolveStep("AI Agent processing...");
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
      Crypto: "bg-orange-500/20 text-orange-400 border-orange-500/30",
      Sports: "bg-green-500/20 text-green-400 border-green-500/30",
      Politics: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      Entertainment: "bg-pink-500/20 text-pink-400 border-pink-500/30",
      Technology: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
      Science: "bg-[#A57CFF]/20 text-[#A57CFF] border-[#A57CFF]/30",
      Finance: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      General: "bg-gray-500/20 text-gray-400 border-gray-500/30",
    };
    return colors[category] || colors.General;
  };

  return (
    <div className="min-h-screen bg-[#050507] flex flex-col noise-bg">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto px-6 py-12 w-full relative z-10">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="font-pixel text-2xl md:text-3xl text-white mb-4">
            Prediction <span className="text-[#5CFFB5]">Market</span>
          </h1>
          <p className="text-gray-400">
            Create markets & resolve with AI Oracle
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-white/5 border-2 border-[#2a2a2a] rounded p-1">
            <button
              onClick={() => setActiveTab("pending")}
              className={`px-6 py-3 rounded text-sm font-medium transition-all pixel-transition ${
                activeTab === "pending"
                  ? "bg-[#A57CFF]/20 text-[#A57CFF] border border-[#A57CFF]/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Pending
              <span className="ml-2 px-2 py-0.5 bg-[#A57CFF]/20 rounded text-xs">
                {pendingCount}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("resolved")}
              className={`px-6 py-3 rounded text-sm font-medium transition-all pixel-transition ${
                activeTab === "resolved"
                  ? "bg-[#5CFFB5]/20 text-[#5CFFB5] border border-[#5CFFB5]/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Resolved
              <span className="ml-2 px-2 py-0.5 bg-[#5CFFB5]/20 rounded text-xs">
                {resolvedCount}
              </span>
            </button>
          </div>
        </div>

        {/* Create Query CTA for Pending tab */}
        {activeTab === "pending" && (
          <div className="flex justify-center mb-8">
            <Link
              href="/create"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#5CFFB5] text-[#050507] font-pixel text-xs rounded pixel-border pixel-transition hover:bg-[#4de8a3] mint-glow"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create New Market
            </Link>
          </div>
        )}

        {/* Loading State - Skeleton */}
        {loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="bg-white/5 border-2 border-[#2a2a2a] rounded overflow-hidden pixel-border"
              >
                {/* Category bar skeleton */}
                <div className="h-1 skeleton-dark" />

                <div className="p-6">
                  {/* Header skeleton */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-4 w-8 rounded skeleton-dark" />
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-16 rounded skeleton-dark" />
                      <div className="h-6 w-14 rounded skeleton-dark" />
                    </div>
                  </div>

                  {/* Title skeleton */}
                  <div className="space-y-2 mb-3 h-10">
                    <div className="h-4 rounded w-full skeleton-dark" />
                    <div className="h-4 rounded w-3/4 skeleton-dark" />
                  </div>

                  {/* Status box skeleton */}
                  <div className="p-3 bg-[#0a0a0c] border border-[#2a2a2a] rounded h-16">
                    <div className="h-3 w-20 rounded mb-2 skeleton-dark" />
                    <div className="h-4 w-32 rounded skeleton-dark" />
                  </div>

                  {/* Footer skeleton */}
                  <div className="flex items-center justify-between mt-4">
                    <div className="h-3 w-24 rounded skeleton-dark" />
                    <div className="h-3 w-16 rounded skeleton-dark" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="text-center py-20">
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-red-500/20 border-2 border-red-500/30 rounded text-red-400">
              {error}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && nfts.length === 0 && (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-6 rounded bg-white/5 border-2 border-[#2a2a2a] flex items-center justify-center pixel-border">
              <svg className="w-10 h-10 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="font-pixel text-base text-white mb-2">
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
                className="group cursor-pointer bg-white/5 border-2 border-[#2a2a2a] rounded overflow-hidden hover:border-[#5CFFB5]/50 hover:bg-white/10 transition-all pixel-border mint-glow-hover pixel-transition"
              >
                <div className={`h-1 ${getCategoryColor(nft.category).split(' ')[0]}`} />

                <div className="p-6 flex flex-col h-full">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono text-gray-500">#{nft.tokenId}</span>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 text-xs font-medium rounded border ${getCategoryColor(nft.category)}`}>
                        {nft.category}
                      </span>
                      {nft.status === "Pending" && (
                        <span className="px-2 py-1 text-xs rounded bg-[#A57CFF]/20 text-[#A57CFF] border border-[#A57CFF]/30">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="text-sm font-semibold text-white mb-3 h-10 line-clamp-2 group-hover:text-[#5CFFB5] transition-colors">
                    {nft.title}
                  </h3>

                  <div className="flex-1">
                    {nft.status === "Resolved" ? (
                      <div className="p-3 bg-[#5CFFB5]/10 border border-[#5CFFB5]/20 rounded h-16 flex flex-col justify-center">
                        <p className="text-xs text-[#5CFFB5] mb-1">AI Answer</p>
                        <p className="font-pixel text-xs text-white truncate">
                          {nft.winningOption}
                        </p>
                      </div>
                    ) : (
                      <div className="p-3 bg-[#A57CFF]/10 border border-[#A57CFF]/20 rounded h-16 flex flex-col justify-center">
                        {isResolvable(nft.endTime) ? (
                          <>
                            <p className="text-xs text-[#5CFFB5] mb-1">Ready to Resolve</p>
                            <p className="font-pixel text-xs text-[#5CFFB5]">Resolution available now</p>
                          </>
                        ) : (
                          <>
                            <p className="text-xs text-[#A57CFF] mb-1">Time Remaining</p>
                            <p className="font-pixel text-xs text-white">{getTimeRemaining(nft.endTime)}</p>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500 mt-4">
                    <span>by {formatAddress(nft.creator)}</span>
                    <a
                      href={`https://testnet.snowscan.xyz/nft/0xF106F161103154B232187C730b0d403A130a16a1/${nft.tokenId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-[#5CFFB5] hover:text-[#4de8a3] flex items-center gap-1"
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
              className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto bg-[#0a0a0c] border-2 border-[#2a2a2a] rounded shadow-2xl pixel-border"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="h-16 bg-[#5CFFB5]/10 border-b-2 border-[#2a2a2a] relative">
                <button
                  onClick={() => setSelectedNFT(null)}
                  className="absolute top-3 right-3 p-2 bg-black/30 rounded text-white/80 hover:text-white hover:bg-black/50 transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>

                {/* Token badge */}
                <div className="absolute -bottom-5 left-6">
                  <div className="w-14 h-14 bg-[#050507] border-2 border-[#2a2a2a] rounded flex items-center justify-center shadow-lg">
                    <span className="text-white font-pixel text-xs">#{selectedNFT.tokenId}</span>
                  </div>
                </div>
              </div>

              {loadingDetail ? (
                <div className="p-6 pt-10">
                  {/* Tags skeleton */}
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-6 w-16 rounded skeleton-dark" />
                    <div className="h-6 w-20 rounded skeleton-dark" />
                  </div>

                  {/* Title skeleton */}
                  <div className="space-y-2 mb-4">
                    <div className="h-5 rounded w-full skeleton-dark" />
                    <div className="h-5 rounded w-2/3 skeleton-dark" />
                  </div>

                  {/* Meta skeleton */}
                  <div className="flex items-center gap-4 mb-6">
                    <div className="h-4 w-24 rounded skeleton-dark" />
                    <div className="h-4 w-28 rounded skeleton-dark" />
                  </div>

                  {/* Content box skeleton */}
                  <div className="p-4 bg-[#050507] border border-[#2a2a2a] rounded mb-4">
                    <div className="h-4 w-20 rounded mb-3 skeleton-dark" />
                    <div className="h-6 w-24 rounded mb-4 skeleton-dark" />
                    <div className="space-y-2">
                      <div className="h-4 rounded w-full skeleton-dark" />
                      <div className="h-4 rounded w-full skeleton-dark" />
                      <div className="h-4 rounded w-3/4 skeleton-dark" />
                    </div>
                  </div>

                  {/* AI Oracle skeleton */}
                  <div className="p-4 bg-[#050507] border border-[#2a2a2a] rounded mb-4">
                    <div className="h-4 w-24 rounded mb-3 skeleton-dark" />
                    <div className="grid grid-cols-2 gap-3">
                      <div className="h-12 rounded skeleton-dark" />
                      <div className="h-12 rounded skeleton-dark" />
                    </div>
                  </div>

                  {/* Button skeleton */}
                  <div className="h-12 rounded skeleton-dark" />
                </div>
              ) : (
                <div className="p-6 pt-10">
                  {/* Tags */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`px-3 py-1 text-xs font-medium rounded border ${getCategoryColor(selectedNFT.record.category)}`}>
                      {selectedNFT.record.category}
                    </span>
                    <span className={`px-3 py-1 text-xs font-medium rounded ${
                      selectedNFT.record.status === "Resolved"
                        ? "bg-[#5CFFB5]/20 text-[#5CFFB5] border border-[#5CFFB5]/30"
                        : "bg-[#A57CFF]/20 text-[#A57CFF] border border-[#A57CFF]/30"
                    }`}>
                      {selectedNFT.record.status}
                    </span>
                  </div>

                  {/* Title */}
                  <h2 className="font-pixel text-sm text-white mb-4 leading-relaxed">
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
                      <div className="mb-4 p-4 bg-[#5CFFB5]/10 border border-[#5CFFB5]/20 rounded">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-[#5CFFB5]/20 rounded flex items-center justify-center flex-shrink-0">
                            <svg className="w-5 h-5 text-[#5CFFB5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-xs text-[#5CFFB5] mb-1">AI Answer</p>
                            <p className="text-white font-semibold">{selectedNFT.record.winningOption}</p>
                          </div>
                        </div>
                      </div>

                      {/* AI Info */}
                      <div className="mb-4 p-4 bg-white/5 border border-[#2a2a2a] rounded">
                        <div className="flex items-center gap-2 mb-3">
                          <svg className="w-4 h-4 text-[#A57CFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                          <span className="text-sm text-[#A57CFF] font-medium">AI Agent</span>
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
                        <div className="p-3 bg-white/5 border border-[#2a2a2a] rounded">
                          <p className="text-gray-300 text-sm leading-relaxed">
                            {selectedNFT.record.aiReasoning}
                          </p>
                        </div>
                      </div>

                      {/* Verification & Explorer */}
                      <div className="space-y-3">
                        <div className="p-3 bg-[#050507] border border-[#2a2a2a] rounded">
                          <p className="text-xs text-gray-500 mb-1">Verification Hash</p>
                          <p className="text-xs text-gray-400 font-mono truncate">
                            {selectedNFT.record.verificationHash}
                          </p>
                        </div>
                        <Link
                          href={`/preview/${selectedNFT.tokenId}`}
                          className="flex items-center justify-center gap-2 p-3 bg-[#5CFFB5]/10 border border-[#5CFFB5]/20 rounded text-[#5CFFB5] hover:bg-[#5CFFB5]/20 transition-all pixel-transition"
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
                          className="flex items-center justify-center gap-2 p-3 bg-[#A57CFF]/10 border border-[#A57CFF]/20 rounded text-[#A57CFF] hover:bg-[#A57CFF]/20 transition-all pixel-transition"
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
                          <div className="p-6 bg-[#5CFFB5]/10 border border-[#5CFFB5]/20 rounded">
                            <div className="flex items-center justify-center gap-3 mb-4">
                              <div className="w-12 h-12 bg-[#5CFFB5]/20 rounded flex items-center justify-center">
                                <svg className="w-6 h-6 text-[#5CFFB5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                            </div>
                            <p className="text-center text-[#5CFFB5] font-pixel text-xs mb-2">
                              Ready for Resolution
                            </p>
                            <p className="text-center text-gray-400 text-sm mb-5">
                              Time has passed. This market can now be resolved by AI Oracle.
                            </p>

                            {isConnected ? (
                              <button
                                onClick={() => handleResolve(selectedNFT.tokenId, selectedNFT.record.title)}
                                disabled={resolving}
                                className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-[#5CFFB5] text-[#050507] font-bold rounded hover:bg-[#4de8a3] transition-all disabled:opacity-50 mint-glow pixel-transition"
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
                                    <span className="px-2 py-0.5 bg-black/20 rounded text-xs">$0.001</span>
                                  </>
                                )}
                              </button>
                            ) : (
                              <div className="text-center p-3 bg-white/5 rounded border border-[#2a2a2a]">
                                <p className="text-gray-400 text-sm">Connect wallet to resolve</p>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="p-6 bg-[#A57CFF]/10 border border-[#A57CFF]/20 rounded">
                            <div className="flex items-center justify-center gap-3 mb-4">
                              <div className="w-12 h-12 bg-[#A57CFF]/20 rounded flex items-center justify-center">
                                <svg className="w-6 h-6 text-[#A57CFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                            </div>
                            <p className="text-center text-[#A57CFF] font-pixel text-xs mb-2">
                              Waiting Period
                            </p>
                            <p className="text-center text-gray-400 text-sm mb-4">
                              Resolution will be available after the waiting period ends
                            </p>
                            <div className="text-center p-4 bg-[#A57CFF]/10 rounded border border-[#A57CFF]/20 mb-4">
                              <p className="text-xs text-[#A57CFF] mb-1">Time Remaining</p>
                              <p className="font-pixel text-xl text-white">{getTimeRemaining(selectedNFT.record.endTime)}</p>
                            </div>
                            <button
                              disabled
                              className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-gray-600 text-gray-400 font-bold rounded cursor-not-allowed"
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
                        <div className="p-3 bg-[#050507] border border-[#2a2a2a] rounded flex items-center justify-between">
                          <span className="text-xs text-gray-500">Resolution Available</span>
                          <span className="text-sm text-white">{formatDate(selectedNFT.record.endTime)}</span>
                        </div>
                        <Link
                          href={`/preview/${selectedNFT.tokenId}`}
                          className="flex items-center justify-center gap-2 p-3 bg-[#5CFFB5]/10 border border-[#5CFFB5]/20 rounded text-[#5CFFB5] hover:bg-[#5CFFB5]/20 transition-all pixel-transition"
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
                          className="flex items-center justify-center gap-2 p-3 bg-[#A57CFF]/10 border border-[#A57CFF]/20 rounded text-[#A57CFF] hover:bg-[#A57CFF]/20 transition-all pixel-transition"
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

      <Footer />
    </div>
  );
}
