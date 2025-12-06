"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Header, Footer } from "@/components";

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

// Category-based comments
const COMMENTS_BY_CATEGORY: Record<string, Array<{ user: string; text: string; time: string; likes: number }>> = {
  Crypto: [
    { user: "0x3a4f...8b2c", text: "Based on on-chain metrics and institutional flows, I'm bullish on this", time: "2h ago", likes: 24 },
    { user: "0x9c2e...1d4a", text: "The macro environment doesn't support this prediction right now", time: "5h ago", likes: 12 },
    { user: "0x7f1b...5e3d", text: "Whale wallets have been accumulating. Something's brewing", time: "1d ago", likes: 18 },
    { user: "0x2d8a...9c6f", text: "Let's see what the AI Oracle says!", time: "2d ago", likes: 8 },
  ],
  Sports: [
    { user: "0x3a4f...8b2c", text: "Looking at recent performance stats, this is a likely outcome", time: "2h ago", likes: 15 },
    { user: "0x9c2e...1d4a", text: "Injuries and team dynamics could change everything", time: "5h ago", likes: 9 },
    { user: "0x7f1b...5e3d", text: "Historical data supports this prediction", time: "1d ago", likes: 6 },
    { user: "0x2d8a...9c6f", text: "Exciting match ahead!", time: "2d ago", likes: 11 },
  ],
  Politics: [
    { user: "0x3a4f...8b2c", text: "Polling data is very clear on this one", time: "2h ago", likes: 32 },
    { user: "0x9c2e...1d4a", text: "Don't trust the polls, 2016 taught us that", time: "5h ago", likes: 28 },
    { user: "0x7f1b...5e3d", text: "Ground game and turnout will be the deciding factors", time: "1d ago", likes: 14 },
    { user: "0x2d8a...9c6f", text: "AI Oracle provides unbiased analysis", time: "2d ago", likes: 7 },
  ],
  Technology: [
    { user: "0x3a4f...8b2c", text: "The tech fundamentals are strong for this outcome", time: "2h ago", likes: 19 },
    { user: "0x9c2e...1d4a", text: "Competition is fierce, wouldn't bet on it", time: "5h ago", likes: 11 },
    { user: "0x7f1b...5e3d", text: "Industry insiders seem confident about this", time: "1d ago", likes: 8 },
    { user: "0x2d8a...9c6f", text: "Interesting prediction to follow", time: "2d ago", likes: 5 },
  ],
  General: [
    { user: "0x3a4f...8b2c", text: "This is definitely going to happen based on current trends", time: "2h ago", likes: 12 },
    { user: "0x9c2e...1d4a", text: "I'm skeptical, the data doesn't support this outcome", time: "5h ago", likes: 8 },
    { user: "0x7f1b...5e3d", text: "Interesting market. Following for updates.", time: "1d ago", likes: 3 },
    { user: "0x2d8a...9c6f", text: "AI Oracle will give us the truth!", time: "2d ago", likes: 15 },
  ],
};

// Category-based related markets
const RELATED_BY_CATEGORY: Record<string, Array<{ title: string; probability: number; volume: number }>> = {
  Crypto: [
    { title: "Will ETH reach $5,000 by end of 2025?", probability: 67, volume: 125000 },
    { title: "Will Bitcoin ETF inflows exceed $1B in Q1 2026?", probability: 72, volume: 89000 },
    { title: "Will Solana flip Ethereum by market cap?", probability: 15, volume: 45000 },
  ],
  Sports: [
    { title: "Will the Lakers make the playoffs in 2026?", probability: 58, volume: 67000 },
    { title: "Will Messi win another Ballon d'Or?", probability: 23, volume: 112000 },
    { title: "Will there be a perfect NFL season?", probability: 3, volume: 34000 },
  ],
  Politics: [
    { title: "Will there be a government shutdown in 2026?", probability: 41, volume: 156000 },
    { title: "Will the Fed cut rates in Q1 2026?", probability: 78, volume: 234000 },
    { title: "Will a new trade agreement be signed?", probability: 52, volume: 45000 },
  ],
  Technology: [
    { title: "Will Apple release AR glasses in 2026?", probability: 62, volume: 89000 },
    { title: "Will OpenAI achieve AGI?", probability: 12, volume: 312000 },
    { title: "Will self-driving cars be fully legal?", probability: 34, volume: 78000 },
  ],
  General: [
    { title: "Will global temperatures rise by 1.5°C?", probability: 71, volume: 56000 },
    { title: "Will a new pandemic emerge?", probability: 18, volume: 123000 },
    { title: "Will space tourism become mainstream?", probability: 45, volume: 67000 },
  ],
};

// Generate activity based on title
const generateActivity = (title: string) => {
  const users = ["0x3a4f...8b2c", "0x9c2e...1d4a", "0x7f1b...5e3d", "0x2d8a...9c6f", "0x5e9c...3a7b"];
  const times = ["12m ago", "34m ago", "1h ago", "2h ago", "3h ago"];

  return users.map((user, i) => ({
    type: Math.random() > 0.4 ? "buy" : "sell",
    user,
    option: Math.random() > 0.5 ? "Yes" : "No",
    amount: Math.floor(Math.random() * 500) + 50,
    time: times[i],
  }));
};

const getComments = (category: string) => COMMENTS_BY_CATEGORY[category] || COMMENTS_BY_CATEGORY.General;
const getRelatedMarkets = (category: string) => RELATED_BY_CATEGORY[category] || RELATED_BY_CATEGORY.General;

// Simulated chart data with seeded randomness for consistency
const generateChartData = (days: number, resolved: boolean, yesWins?: boolean) => {
  const data = [];
  const now = Date.now();

  // More data points for longer periods
  const pointsPerDay = days <= 1 ? 24 : days <= 7 ? 4 : days <= 30 ? 2 : 1;
  const totalPoints = days * pointsPerDay;

  // Use a seeded starting value based on days for consistency
  let value = 45 + (days % 10) * 2;

  for (let i = totalPoints; i >= 0; i--) {
    const time = now - (i / pointsPerDay) * 24 * 60 * 60 * 1000;

    // Pseudo-random walk (more volatile for shorter timeframes)
    const volatility = days <= 1 ? 3 : days <= 7 ? 5 : days <= 30 ? 6 : 8;
    const seed = Math.sin(i * 12.9898 + days * 78.233) * 43758.5453;
    const random = seed - Math.floor(seed);
    value += (random - 0.48) * volatility;
    value = Math.max(15, Math.min(85, value));

    // If resolved, trend towards result near the end
    const endThreshold = Math.max(3, totalPoints * 0.1);
    if (resolved && i < endThreshold) {
      const progress = 1 - (i / endThreshold);
      value = yesWins
        ? value + (95 - value) * progress * 0.3
        : value - (value - 5) * progress * 0.3;
    }

    data.push({ time, value: Math.round(value) });
  }

  if (resolved) {
    data[data.length - 1].value = yesWins ? 100 : 0;
  }

  return data;
};

export default function PreviewPage() {
  const params = useParams();
  const tokenId = params.tokenId as string;

  const [nft, setNft] = useState<NFTDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOption, setSelectedOption] = useState<"yes" | "no">("yes");
  const [chartData, setChartData] = useState<Array<{ time: number; value: number }>>([]);
  const [chartPeriod, setChartPeriod] = useState<"1D" | "1W" | "1M" | "All">("1W");

  const getPeriodDays = (period: "1D" | "1W" | "1M" | "All") => {
    switch (period) {
      case "1D": return 1;
      case "1W": return 7;
      case "1M": return 30;
      case "All": return 90;
    }
  };

  useEffect(() => {
    if (tokenId) {
      fetchNFT();
    }
  }, [tokenId]);

  useEffect(() => {
    if (nft) {
      const isResolved = nft.record.statusCode === 1;
      const yesWins = nft.record.winningOption?.toLowerCase().includes("yes") ||
                      nft.record.winningOption?.includes("1");
      setChartData(generateChartData(getPeriodDays(chartPeriod), isResolved, yesWins));
    }
  }, [chartPeriod, nft]);

  const fetchNFT = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/nfts?tokenId=${tokenId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch NFT");
      }

      setNft(data);

      // Generate initial chart data
      const isResolved = data.record.statusCode === 1;
      const yesWins = data.record.winningOption?.toLowerCase().includes("yes") ||
                      data.record.winningOption?.includes("1");
      setChartData(generateChartData(getPeriodDays(chartPeriod), isResolved, yesWins));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load NFT");
    } finally {
      setLoading(false);
    }
  };

  const formatAddress = (addr: string) => `${addr.slice(0, 6)}...${addr.slice(-4)}`;

  const getTimeRemaining = (endTime: string) => {
    const end = parseInt(endTime) * 1000;
    const now = Date.now();
    const diff = end - now;

    if (diff <= 0) return "Ended";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days > 0) return `${days}d ${hours}h`;
    return `${hours}h`;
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

  // Simple SVG line chart
  const renderChart = () => {
    if (chartData.length === 0) return null;

    const width = 600;
    const height = 200;
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const maxValue = 100;
    const minValue = 0;

    const points = chartData.map((d, i) => {
      const x = padding + (i / (chartData.length - 1)) * chartWidth;
      const y = padding + (1 - (d.value - minValue) / (maxValue - minValue)) * chartHeight;
      return `${x},${y}`;
    }).join(" ");

    const areaPoints = `${padding},${height - padding} ${points} ${width - padding},${height - padding}`;

    const currentValue = chartData[chartData.length - 1]?.value || 50;

    return (
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48">
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map((val) => {
            const y = padding + (1 - val / 100) * chartHeight;
            return (
              <g key={val}>
                <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#333" strokeDasharray="4" />
                <text x={padding - 8} y={y + 4} textAnchor="end" fill="#666" fontSize="10">
                  {val}%
                </text>
              </g>
            );
          })}

          {/* Area fill */}
          <polygon points={areaPoints} fill="url(#gradient)" opacity="0.3" />

          {/* Line */}
          <polyline
            points={points}
            fill="none"
            stroke="#5CFFB5"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Current value dot */}
          <circle
            cx={width - padding}
            cy={padding + (1 - currentValue / 100) * chartHeight}
            r="6"
            fill="#5CFFB5"
          />

          {/* Gradient definition */}
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#5CFFB5" />
              <stop offset="100%" stopColor="#5CFFB5" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        {/* Current price label */}
        <div className="absolute top-4 right-4 bg-[#5CFFB5] text-[#050507] px-3 py-1 rounded text-sm font-bold">
          {currentValue}% Yes
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050507] noise-bg">
        <Header />
        <div className="flex items-center justify-center py-32">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#5CFFB5]" />
        </div>
      </div>
    );
  }

  if (error || !nft) {
    return (
      <div className="min-h-screen bg-[#050507] noise-bg">
        <Header />
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="text-center py-20">
            <h2 className="font-pixel text-xl text-white mb-4">Market Not Found</h2>
            <p className="text-gray-400 mb-6">{error}</p>
            <Link href="/market" className="text-[#5CFFB5] hover:text-[#4de8a3]">
              Back to Markets
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { record } = nft;
  const currentPrice = chartData[chartData.length - 1]?.value || 50;
  const volume = Math.floor(Math.random() * 50000 + 10000);
  const isResolved = record.statusCode === 1;

  return (
    <div className="min-h-screen bg-[#050507] flex flex-col noise-bg">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto px-6 py-8 w-full relative z-10">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link href="/market" className="text-gray-500 hover:text-[#5CFFB5] text-sm flex items-center gap-2 pixel-transition">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            All Markets
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Market Header */}
            <div className="bg-white/5 rounded border-2 border-[#2a2a2a] p-6 pixel-border">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded text-xs font-medium border ${getCategoryColor(record.category)}`}>
                    {record.category}
                  </span>
                  {isResolved ? (
                    <span className="px-3 py-1 rounded text-xs font-medium bg-[#5CFFB5]/20 text-[#5CFFB5] border border-[#5CFFB5]/30">
                      Resolved
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded text-xs font-medium bg-[#A57CFF]/20 text-[#A57CFF] border border-[#A57CFF]/30">
                      {getTimeRemaining(record.endTime)}
                    </span>
                  )}
                </div>
                <span className="text-gray-500 text-sm font-mono">#{tokenId}</span>
              </div>

              <h1 className="font-pixel text-sm text-white mb-4 leading-relaxed">
                {record.title}
              </h1>

              <div className="flex items-center gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  {formatAddress(record.creator)}
                </div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  {record.aiProvider}
                </div>
              </div>
            </div>

            {/* Chart */}
            <div className="bg-white/5 rounded border-2 border-[#2a2a2a] p-6 pixel-border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-pixel text-xs text-white">Price History</h2>
                <div className="flex gap-2">
                  {(["1D", "1W", "1M", "All"] as const).map((period) => (
                    <button
                      key={period}
                      onClick={() => setChartPeriod(period)}
                      className={`px-3 py-1 rounded text-xs transition-all pixel-transition ${
                        chartPeriod === period
                          ? "bg-[#5CFFB5]/20 text-[#5CFFB5] border border-[#5CFFB5]/30"
                          : "text-gray-500 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      {period}
                    </button>
                  ))}
                </div>
              </div>
              {renderChart()}
            </div>

            {/* Resolution Result */}
            {isResolved && (
              <div className="bg-white/5 rounded border-2 border-[#5CFFB5]/30 p-6 pixel-border">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-[#5CFFB5]/20 rounded flex items-center justify-center">
                    <svg className="w-5 h-5 text-[#5CFFB5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-[#5CFFB5] text-xs">Resolved by AI Oracle</p>
                    <p className="font-pixel text-sm text-white">{record.winningOption}</p>
                  </div>
                </div>
                {record.aiReasoning && (
                  <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a] mt-4">
                    <p className="text-xs text-gray-500 mb-2">AI Reasoning</p>
                    <p className="text-gray-300 text-sm leading-relaxed">{record.aiReasoning}</p>
                  </div>
                )}
              </div>
            )}

            {/* AI Oracle Info */}
            <div className="bg-white/5 rounded border-2 border-[#2a2a2a] p-6 pixel-border">
              <h2 className="font-pixel text-xs text-white mb-4">Resolution Info</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                  <p className="text-xs text-gray-500 mb-1">AI Provider</p>
                  <p className="text-white font-medium">{record.aiProvider}</p>
                </div>
                <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                  <p className="text-xs text-gray-500 mb-1">Model</p>
                  <p className="text-white text-sm">{record.aiModel}</p>
                </div>
              </div>
            </div>

            {/* Activity Feed */}
            <div className="bg-white/5 rounded border-2 border-[#2a2a2a] p-6 pixel-border">
              <h2 className="font-pixel text-xs text-white mb-4">Recent Activity</h2>
              <div className="space-y-3">
                {generateActivity(record.title).map((activity, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-[#2a2a2a] last:border-0">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded flex items-center justify-center ${
                        activity.type === "buy" ? "bg-[#5CFFB5]/20" : "bg-red-500/20"
                      }`}>
                        <svg className={`w-4 h-4 ${activity.type === "buy" ? "text-[#5CFFB5]" : "text-red-400"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={activity.type === "buy" ? "M5 10l7-7m0 0l7 7m-7-7v18" : "M19 14l-7 7m0 0l-7-7m7 7V3"} />
                        </svg>
                      </div>
                      <div>
                        <p className="text-white text-sm">
                          <span className="text-gray-400">{activity.user}</span>
                          {" "}{activity.type === "buy" ? "bought" : "sold"}{" "}
                          <span className={activity.option === "Yes" ? "text-[#5CFFB5]" : "text-red-400"}>{activity.option}</span>
                        </p>
                        <p className="text-gray-500 text-xs">{activity.time}</p>
                      </div>
                    </div>
                    <span className="text-white font-medium">${activity.amount}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Comments */}
            <div className="bg-white/5 rounded border-2 border-[#2a2a2a] p-6 pixel-border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-pixel text-xs text-white">Comments ({getComments(record.category).length})</h2>
              </div>
              <div className="space-y-4">
                {getComments(record.category).map((comment, i) => (
                  <div key={i} className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-400 text-sm font-mono">{comment.user}</span>
                      <span className="text-gray-600 text-xs">{comment.time}</span>
                    </div>
                    <p className="text-white text-sm mb-3">{comment.text}</p>
                    <div className="flex items-center gap-4">
                      <button className="flex items-center gap-1 text-gray-500 hover:text-[#5CFFB5] text-xs">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                        {comment.likes}
                      </button>
                      <button className="text-gray-500 hover:text-[#5CFFB5] text-xs">Reply</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-[#2a2a2a]">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  className="w-full px-4 py-3 bg-[#050507] border-2 border-[#2a2a2a] rounded text-white text-sm focus:outline-none focus:border-[#5CFFB5]"
                />
              </div>
            </div>

            {/* Related Markets */}
            <div className="bg-white/5 rounded border-2 border-[#2a2a2a] p-6 pixel-border">
              <h2 className="font-pixel text-xs text-white mb-4">Related Markets</h2>
              <div className="space-y-3">
                {getRelatedMarkets(record.category).map((market, i) => (
                  <div key={i} className="p-4 bg-[#050507] rounded border border-[#2a2a2a] hover:border-[#5CFFB5]/30 transition-all cursor-pointer mint-glow-hover pixel-transition">
                    <p className="text-white text-sm mb-2 line-clamp-1">{market.title}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[#5CFFB5] font-bold">{market.probability}%</span>
                        <span className="text-gray-500 text-xs">Yes</span>
                      </div>
                      <span className="text-gray-500 text-xs">${(market.volume / 1000).toFixed(0)}k Vol</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right - Trading Panel */}
          <div className="space-y-6">
            {/* Trading Card */}
            <div className="bg-white/5 rounded border-2 border-[#2a2a2a] p-6 pixel-border sticky top-6">
              {isResolved ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 bg-[#5CFFB5]/20 rounded flex items-center justify-center">
                    <svg className="w-8 h-8 text-[#5CFFB5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="font-pixel text-xs text-white mb-2">Market Resolved</p>
                  <p className="text-gray-400 text-sm">Winner: <span className="text-[#5CFFB5]">{record.winningOption}</span></p>
                </div>
              ) : (
                <>
                  {/* Option Selector */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <button
                      onClick={() => setSelectedOption("yes")}
                      className={`p-4 rounded border-2 transition-all pixel-transition ${
                        selectedOption === "yes"
                          ? "border-[#5CFFB5] bg-[#5CFFB5]/10"
                          : "border-[#2a2a2a] hover:border-[#5CFFB5]/50"
                      }`}
                    >
                      <p className={`font-pixel text-lg ${selectedOption === "yes" ? "text-[#5CFFB5]" : "text-white"}`}>
                        {currentPrice}%
                      </p>
                      <p className="text-sm text-gray-400">Yes</p>
                    </button>
                    <button
                      onClick={() => setSelectedOption("no")}
                      className={`p-4 rounded border-2 transition-all pixel-transition ${
                        selectedOption === "no"
                          ? "border-red-500 bg-red-500/10"
                          : "border-[#2a2a2a] hover:border-red-500/50"
                      }`}
                    >
                      <p className={`font-pixel text-lg ${selectedOption === "no" ? "text-red-400" : "text-white"}`}>
                        {100 - currentPrice}%
                      </p>
                      <p className="text-sm text-gray-400">No</p>
                    </button>
                  </div>

                  {/* Amount Input */}
                  <div className="mb-4">
                    <label className="text-sm text-gray-500 mb-2 block">Amount</label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="0.00"
                        className="w-full px-4 py-3 bg-[#050507] border-2 border-[#2a2a2a] rounded text-white text-lg focus:outline-none focus:border-[#5CFFB5]"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500">USDC</span>
                    </div>
                  </div>

                  {/* Quick amounts */}
                  <div className="grid grid-cols-4 gap-2 mb-6">
                    {["$10", "$25", "$50", "$100"].map((amount) => (
                      <button
                        key={amount}
                        className="py-2 bg-white/5 hover:bg-[#5CFFB5]/10 rounded border border-[#2a2a2a] text-sm text-gray-400 hover:text-[#5CFFB5] transition-all pixel-transition"
                      >
                        {amount}
                      </button>
                    ))}
                  </div>

                  {/* Potential Return */}
                  <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a] mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-500">Avg Price</span>
                      <span className="text-white">{selectedOption === "yes" ? currentPrice : 100 - currentPrice}%</span>
                    </div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-500">Shares</span>
                      <span className="text-white">0.00</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Potential Return</span>
                      <span className="text-[#5CFFB5]">$0.00 (0%)</span>
                    </div>
                  </div>

                  {/* Buy Button */}
                  <button
                    className={`w-full py-4 rounded font-bold transition-all pixel-transition ${
                      selectedOption === "yes"
                        ? "bg-[#5CFFB5] text-[#050507] hover:bg-[#4de8a3] mint-glow"
                        : "bg-red-500 text-white hover:bg-red-400"
                    }`}
                  >
                    Buy {selectedOption === "yes" ? "Yes" : "No"}
                  </button>
                </>
              )}
            </div>

            {/* Market Stats */}
            <div className="bg-white/5 rounded border-2 border-[#2a2a2a] p-6 pixel-border">
              <h3 className="font-pixel text-xs text-white mb-4">Market Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">Volume</span>
                  <span className="text-white text-sm">${volume.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">Liquidity</span>
                  <span className="text-white text-sm">${Math.floor(volume * 0.3).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 text-sm">Resolution</span>
                  <span className="text-white text-sm">AI Oracle</span>
                </div>
              </div>
            </div>

            {/* Explorer Link */}
            <a
              href={`https://testnet.snowscan.xyz/nft/0xF106F161103154B232187C730b0d403A130a16a1/${tokenId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 p-4 bg-white/5 rounded border-2 border-[#2a2a2a] text-gray-400 hover:text-[#5CFFB5] hover:border-[#5CFFB5]/30 transition-all pixel-border pixel-transition"
            >
              <span className="text-sm">View on Explorer</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
