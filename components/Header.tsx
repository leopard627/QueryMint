"use client";

import { useAccount } from "wagmi";
import { avalancheFuji } from "wagmi/chains";
import { ConnectButton } from "./ConnectButton";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const { chain, isConnected } = useAccount();
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  const isCorrectNetwork = chain?.id === avalancheFuji.id;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-900/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/25">
              <span className="text-white font-bold text-lg">Q</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">QueryMint</h1>
              <p className="text-xs text-gray-400">Prediction Market Maker</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden sm:flex items-center gap-1 ml-4">
            <Link
              href="/create"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === "/create"
                  ? "bg-white/10 text-white"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              Create
            </Link>
            <Link
              href="/market"
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === "/market"
                  ? "bg-white/10 text-white"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              Market
            </Link>
          </nav>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Network Badge - only show after hydration */}
          {mounted && isConnected && (
            <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 border rounded-full ${
              isCorrectNetwork
                ? "bg-green-500/10 border-green-500/20"
                : "bg-yellow-500/10 border-yellow-500/20"
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                isCorrectNetwork ? "bg-green-500 animate-pulse" : "bg-yellow-500"
              }`} />
              <span className={`text-xs font-medium ${
                isCorrectNetwork ? "text-green-400" : "text-yellow-400"
              }`}>
                {chain?.name || "Wrong Network"}
              </span>
            </div>
          )}

          {mounted && !isConnected && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-full">
              <div className="w-2 h-2 bg-gray-500 rounded-full" />
              <span className="text-xs text-gray-400 font-medium">Fuji Testnet</span>
            </div>
          )}

          {/* Placeholder for SSR */}
          {!mounted && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-full">
              <div className="w-2 h-2 bg-gray-500 rounded-full" />
              <span className="text-xs text-gray-400 font-medium">Fuji Testnet</span>
            </div>
          )}

          {/* Connect Button */}
          <ConnectButton />
        </div>
      </div>
    </header>
  );
}
