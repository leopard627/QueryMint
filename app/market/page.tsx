"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface NFTItem {
  tokenId: number;
  title: string;
  category: string;
  status: string;
  winningOption: string;
  creator: string;
  createdAt: string;
  aiProvider?: string;
  aiModel?: string;
  aiReasoning?: string;
}

interface NFTDetail extends NFTItem {
  record: {
    title: string;
    category: string;
    totalPool: string;
    endTime: string;
    status: string;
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

export default function MarketPage() {
  const [nfts, setNfts] = useState<NFTItem[]>([]);
  const [totalSupply, setTotalSupply] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedNFT, setSelectedNFT] = useState<NFTDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    fetchNFTs();
  }, []);

  const fetchNFTs = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/nfts");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch NFTs");
      }

      setNfts(data.nfts || []);
      setTotalSupply(data.totalSupply || 0);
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

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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
      {/* Header */}
      <header className="border-b border-white/10 backdrop-blur-sm bg-black/20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">Q</span>
            </div>
            <span className="text-xl font-bold text-white">QueryMint</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link
              href="/"
              className="text-gray-400 hover:text-white transition-colors"
            >
              Query
            </Link>
            <Link
              href="/market"
              className="text-white font-medium"
            >
              Market
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Title */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            Resolved Queries
          </h1>
          <p className="text-gray-400 text-lg">
            Browse all AI Oracle resolved queries minted as NFTs
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-gray-300">
              {totalSupply} Total NFTs Minted
            </span>
          </div>
        </div>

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
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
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
            <h3 className="text-xl font-semibold text-white mb-2">No NFTs Yet</h3>
            <p className="text-gray-400 mb-6">Be the first to query the AI Oracle!</p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white font-medium rounded-xl hover:from-pink-600 hover:to-purple-700 transition-all"
            >
              Create Query
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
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
                {/* Card Header */}
                <div className={`h-2 bg-gradient-to-r ${getCategoryColor(nft.category)}`} />

                <div className="p-6">
                  {/* Token ID & Category */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono text-gray-500">
                      #{nft.tokenId}
                    </span>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full bg-gradient-to-r ${getCategoryColor(nft.category)} text-white`}>
                      {nft.category}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-semibold text-white mb-3 line-clamp-2 group-hover:text-purple-300 transition-colors">
                    {nft.title}
                  </h3>

                  {/* Answer */}
                  <div className="mb-4 p-3 bg-green-500/10 border border-green-500/20 rounded-xl">
                    <p className="text-xs text-green-400 mb-1">AI Answer</p>
                    <p className="text-sm text-white font-medium truncate">
                      {nft.winningOption}
                    </p>
                  </div>

                  {/* Footer */}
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
              {/* Close Button */}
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
                  {/* Header */}
                  <div className={`h-2 -mx-8 -mt-8 mb-6 bg-gradient-to-r ${getCategoryColor(selectedNFT.record.category)}`} />

                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-sm font-mono text-gray-500">
                      Token #{selectedNFT.tokenId}
                    </span>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full bg-gradient-to-r ${getCategoryColor(selectedNFT.record.category)} text-white`}>
                      {selectedNFT.record.category}
                    </span>
                    <span className="px-3 py-1 text-xs font-medium rounded-full bg-green-500/20 text-green-400 border border-green-500/30">
                      {selectedNFT.record.status}
                    </span>
                  </div>

                  <h2 className="text-2xl font-bold text-white mb-6">
                    {selectedNFT.record.title}
                  </h2>

                  {/* Answer */}
                  <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
                    <p className="text-sm text-green-400 mb-2">AI Oracle Answer</p>
                    <p className="text-lg text-white font-semibold">
                      {selectedNFT.record.winningOption}
                    </p>
                  </div>

                  {/* AI Info */}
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

                  {/* Reasoning */}
                  <div className="mb-6">
                    <p className="text-sm text-gray-400 mb-2">AI Reasoning</p>
                    <div className="p-4 bg-white/5 border border-white/10 rounded-xl">
                      <p className="text-gray-300 text-sm leading-relaxed">
                        {selectedNFT.record.aiReasoning}
                      </p>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="p-3 bg-white/5 rounded-xl">
                      <p className="text-gray-500 mb-1">Creator</p>
                      <p className="text-white font-mono text-xs">
                        {selectedNFT.record.creator}
                      </p>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl">
                      <p className="text-gray-500 mb-1">Created At</p>
                      <p className="text-white">
                        {formatDate(selectedNFT.record.createdAt)}
                      </p>
                    </div>
                    <div className="col-span-2 p-3 bg-white/5 rounded-xl">
                      <p className="text-gray-500 mb-1">Verification Hash</p>
                      <p className="text-white font-mono text-xs break-all">
                        {selectedNFT.record.verificationHash}
                      </p>
                    </div>
                  </div>

                  {/* Explorer Link */}
                  <div className="mt-6 pt-6 border-t border-white/10">
                    <a
                      href={`https://subnets-test.avax.network/c-chain/address/${process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0xFc7bEdeF0adB990A4159aa338C7BC5206062685d'}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-purple-400 hover:text-purple-300 transition-colors"
                    >
                      View on Explorer
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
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
