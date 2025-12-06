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
    <header className="sticky top-0 z-50 border-b-2 border-[#2a2a2a] bg-[#050507]/95 backdrop-blur-sm">
      <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <img
              src="https://s3.ap-northeast-2.amazonaws.com/alpsoft.io/manual/query-mint.png"
              alt="QueryMint"
              className="h-10 w-auto"
            />
            <div>
              <h1 className="font-pixel text-sm text-white">QueryMint</h1>
              <p className="text-[10px] text-[#5CFFB5]">Prediction Market Maker</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden sm:flex items-center gap-1 ml-4">
            <Link
              href="/create"
              className={`px-4 py-2 rounded text-xs font-medium transition-colors pixel-transition ${
                pathname === "/create"
                  ? "bg-[#5CFFB5]/20 text-[#5CFFB5] border border-[#5CFFB5]/30"
                  : "text-gray-400 hover:text-[#5CFFB5] hover:bg-white/5"
              }`}
            >
              Create
            </Link>
            <Link
              href="/market"
              className={`px-4 py-2 rounded text-xs font-medium transition-colors pixel-transition ${
                pathname === "/market"
                  ? "bg-[#5CFFB5]/20 text-[#5CFFB5] border border-[#5CFFB5]/30"
                  : "text-gray-400 hover:text-[#5CFFB5] hover:bg-white/5"
              }`}
            >
              Market
            </Link>
            <Link
              href="/validator"
              className={`px-4 py-2 rounded text-xs font-medium transition-colors pixel-transition ${
                pathname === "/validator"
                  ? "bg-[#A57CFF]/20 text-[#A57CFF] border border-[#A57CFF]/30"
                  : "text-gray-400 hover:text-[#A57CFF] hover:bg-white/5"
              }`}
            >
              Validator
            </Link>
          </nav>
        </div>

        {/* Right side */}
        <div className="flex items-center gap-4">
          {/* Network Badge - only show after hydration */}
          {mounted && isConnected && (
            <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 border rounded ${
              isCorrectNetwork
                ? "bg-[#5CFFB5]/10 border-[#5CFFB5]/30"
                : "bg-yellow-500/10 border-yellow-500/30"
            }`}>
              <div className={`w-2 h-2 rounded-full ${
                isCorrectNetwork ? "bg-[#5CFFB5] animate-pulse" : "bg-yellow-500"
              }`} />
              <span className={`text-[10px] font-medium ${
                isCorrectNetwork ? "text-[#5CFFB5]" : "text-yellow-400"
              }`}>
                {chain?.name || "Wrong Network"}
              </span>
            </div>
          )}

          {mounted && !isConnected && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-[#2a2a2a] rounded">
              <div className="w-2 h-2 bg-gray-500 rounded-full" />
              <span className="text-[10px] text-gray-400 font-medium">Fuji Testnet</span>
            </div>
          )}

          {/* Placeholder for SSR */}
          {!mounted && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-[#2a2a2a] rounded">
              <div className="w-2 h-2 bg-gray-500 rounded-full" />
              <span className="text-[10px] text-gray-400 font-medium">Fuji Testnet</span>
            </div>
          )}

          {/* Connect Button */}
          <ConnectButton />
        </div>
      </div>
    </header>
  );
}
