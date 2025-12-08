"use client";

import { useAccount, useConnect, useDisconnect, useSwitchChain, useChainId, useReadContract } from "wagmi";
import { avalancheFuji } from "wagmi/chains";
import { useState, useCallback, useEffect } from "react";
import { formatUnits } from "viem";
import Image from "next/image";

const USDC_ADDRESS = "0x5425890298aed601595a70AB815c96711a31Bc65";
const USDC_ABI = [
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

export function ConnectButton() {
  const { address, isConnected, chain } = useAccount();
  const chainId = useChainId();
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { data: usdcBalance } = useReadContract({
    address: USDC_ADDRESS,
    abi: USDC_ABI,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: !!address && isConnected,
      refetchInterval: 10000,
    },
  });

  const formattedBalance = usdcBalance
    ? parseFloat(formatUnits(usdcBalance, 6)).toFixed(4)
    : "0.0000";

  const hasLowBalance = !usdcBalance || usdcBalance < BigInt(1000); // less than 0.001 USDC

  useEffect(() => {
    setMounted(true);
  }, []);

  const currentChainId = chain?.id ?? chainId;
  const isCorrectNetwork = currentChainId === avalancheFuji.id;
  const isFullyConnected = isConnected && !!address;

  // Debug log
  console.log("ConnectButton state:", {
    isConnected,
    address,
    chainId: currentChainId,
    fujiId: avalancheFuji.id,
    isCorrectNetwork,
    isFullyConnected,
    mounted
  });

  const handleConnect = useCallback(async () => {
    const connector = connectors[0]; // injected connector
    if (connector) {
      try {
        await connect({ connector });
      } catch (err: any) {
        console.error("Connect error:", err);
        if (err.code !== 4001) {
          alert("MetaMask not found or connection failed. Please install MetaMask.");
          window.open("https://metamask.io/download/", "_blank");
        }
      }
    }
  }, [connectors, connect]);

  const handleSwitchNetwork = useCallback(async () => {
    setIsSwitching(true);
    try {
      await switchChain({ chainId: avalancheFuji.id });
    } catch (err: any) {
      console.error("Switch network error:", err);
    } finally {
      setIsSwitching(false);
    }
  }, [switchChain]);

  const handleDisconnect = useCallback(() => {
    disconnect();
    setShowDropdown(false);
  }, [disconnect]);

  // SSR placeholder
  if (!mounted) {
    return (
      <button
        disabled
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-sm font-medium rounded-xl opacity-50 shadow-lg shadow-purple-500/25"
      >
        <svg className="w-5 h-5" viewBox="0 0 40 40" fill="none">
          <path d="M20 40C31.0457 40 40 31.0457 40 20C40 8.9543 31.0457 0 20 0C8.9543 0 0 8.9543 0 20C0 31.0457 8.9543 40 20 40Z" fill="#F6851B"/>
          <path d="M33.5 16.5L29 13L20 8L11 13L6.5 16.5L11 20L6.5 23.5L11 27L20 32L29 27L33.5 23.5L29 20L33.5 16.5Z" fill="white"/>
        </svg>
        Connect MetaMask
      </button>
    );
  }

  // Not fully connected - show connect button
  if (!isFullyConnected) {
    return (
      <button
        onClick={handleConnect}
        disabled={isPending}
        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white text-sm font-medium rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/25"
      >
        {isPending ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Connecting...
          </>
        ) : (
          <>
            <svg className="w-5 h-5" viewBox="0 0 40 40" fill="none">
              <path d="M20 40C31.0457 40 40 31.0457 40 20C40 8.9543 31.0457 0 20 0C8.9543 0 0 8.9543 0 20C0 31.0457 8.9543 40 20 40Z" fill="#F6851B"/>
              <path d="M33.5 16.5L29 13L20 8L11 13L6.5 16.5L11 20L6.5 23.5L11 27L20 32L29 27L33.5 23.5L29 20L33.5 16.5Z" fill="white"/>
            </svg>
            Connect MetaMask
          </>
        )}
      </button>
    );
  }

  // Connected but wrong network - show switch button
  if (!isCorrectNetwork) {
    return (
      <button
        onClick={handleSwitchNetwork}
        disabled={isSwitching}
        className="flex items-center gap-2 px-4 py-2.5 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/30 text-yellow-400 text-sm font-medium rounded-xl transition-all disabled:opacity-50"
      >
        {isSwitching ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Switching...
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            Switch to Fuji
          </>
        )}
      </button>
    );
  }

  // Connected and correct network - show address dropdown
  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-colors"
      >
        <div className="w-2 h-2 bg-green-500 rounded-full" />
        <span className="text-sm text-gray-200 font-medium">
          {address.slice(0, 6)}...{address.slice(-4)}
        </span>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform ${showDropdown ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {showDropdown && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowDropdown(false)}
          />
          <div className="absolute right-0 top-full mt-2 w-56 bg-slate-800 border border-white/10 rounded-xl shadow-xl z-20 overflow-hidden">
            <div className="px-4 py-3 border-b border-white/10">
              <p className="text-xs text-gray-400">Connected</p>
              <p className="text-sm text-white font-mono truncate">{address}</p>
            </div>
            <div className="px-4 py-3 border-b border-white/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Image
                    src="/usd-coin-usdc-logo.svg"
                    alt="USDC"
                    width={20}
                    height={20}
                  />
                  <span className="text-xs text-gray-400">USDC Balance</span>
                </div>
                <span className="text-sm text-white font-medium">{formattedBalance}</span>
              </div>
              {hasLowBalance && (
                <a
                  href="https://faucet.circle.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex items-center gap-1.5 text-xs text-[#5CFFB5] hover:text-[#7CFFCB] transition-colors"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Get test USDC from Faucet
                </a>
              )}
            </div>
            <button
              onClick={handleDisconnect}
              className="w-full px-4 py-3 text-left text-sm text-red-400 hover:bg-white/5 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Disconnect
            </button>
          </div>
        </>
      )}
    </div>
  );
}
