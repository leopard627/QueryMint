"use client";

import { useState, useCallback, useEffect } from "react";
import { useAccount, useWalletClient, usePublicClient } from "wagmi";
import { Header, Footer } from "@/components";

interface QueryResult {
  success: boolean;
  query: {
    question: string;
    category: string;
    options: string[];
  };
  result: {
    answer: string;
    reasoning: string;
    confidence: number;
    verificationHash: string;
    timestamp: number;
  };
  nft: {
    tokenId: number;
    txHash: string;
    explorerUrl: string;
  } | null;
}

interface PaymentRequirement {
  scheme: string;
  network: string;
  maxAmountRequired: string;
  resource: string;
  description: string;
  payTo: string;
  asset: string;
}

const CATEGORIES = [
  "Crypto",
  "Technology",
  "Science",
  "Sports",
  "Politics",
  "Entertainment",
  "Finance",
  "General",
];

const QUERY_PRICE = "$0.001 USDC";

type QueryMode = "instant" | "create";

const RESOLUTION_PERIODS = [
  { label: "1 Hour", value: 60 * 60 },
  { label: "6 Hours", value: 6 * 60 * 60 },
  { label: "24 Hours", value: 24 * 60 * 60 },
  { label: "7 Days", value: 7 * 24 * 60 * 60 },
  { label: "30 Days", value: 30 * 24 * 60 * 60 },
  { label: "3 Months", value: 90 * 24 * 60 * 60 },
  { label: "6 Months", value: 180 * 24 * 60 * 60 },
  { label: "1 Year", value: 365 * 24 * 60 * 60 },
];

interface CreateResult {
  success: boolean;
  tokenId: number;
  txHash: string;
  explorerUrl: string;
}

export default function CreatePage() {
  const { address, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const [mode, setMode] = useState<QueryMode>("create");
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState("Crypto");
  const [options, setOptions] = useState(["Yes", "No"]);
  const [resolutionPeriod, setResolutionPeriod] = useState(24 * 60 * 60); // Default 24 hours
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [result, setResult] = useState<QueryResult | null>(null);
  const [createResult, setCreateResult] = useState<CreateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paymentRequired, setPaymentRequired] = useState<PaymentRequirement | null>(null);

  const addOption = () => {
    if (options.length < 5) {
      setOptions([...options, ""]);
    }
  };

  const removeOption = (index: number) => {
    if (options.length > 2) {
      setOptions(options.filter((_, i) => i !== index));
    }
  };

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  };

  const processPayment = useCallback(async (requirement: PaymentRequirement): Promise<string | null> => {
    if (!walletClient) {
      throw new Error("Wallet not connected. Please reconnect your wallet.");
    }
    if (!address) {
      throw new Error("No wallet address found.");
    }
    if (!publicClient) {
      throw new Error("Network not ready. Please refresh and try again.");
    }

    console.log("Processing payment:", {
      asset: requirement.asset,
      payTo: requirement.payTo,
      amount: requirement.maxAmountRequired,
      chain: walletClient.chain?.name,
    });

    try {
      const erc20Abi = [
        {
          name: "transfer",
          type: "function",
          inputs: [
            { name: "to", type: "address" },
            { name: "amount", type: "uint256" }
          ],
          outputs: [{ name: "", type: "bool" }]
        }
      ] as const;

      const hash = await walletClient.writeContract({
        address: requirement.asset as `0x${string}`,
        abi: erc20Abi,
        functionName: "transfer",
        args: [requirement.payTo as `0x${string}`, BigInt(requirement.maxAmountRequired)],
        account: address,
        chain: walletClient.chain,
      });

      console.log("Payment tx sent:", hash);
      await publicClient.waitForTransactionReceipt({ hash });
      console.log("Payment confirmed!");
      return hash;
    } catch (err: unknown) {
      console.error("Payment error details:", err);
      if (err instanceof Error) {
        if (err.message.includes("user rejected") || err.message.includes("User denied")) {
          throw new Error("Transaction cancelled by user.");
        }
        if (err.message.includes("insufficient")) {
          throw new Error("Insufficient USDC balance.");
        }
        throw new Error(`Payment failed: ${err.message}`);
      }
      throw new Error("Payment failed. Check console for details.");
    }
  }, [walletClient, address, publicClient]);

  const handleCreateMarket = async () => {
    if (!isConnected || !address) {
      setError("Please connect your wallet first.");
      return;
    }

    if (!walletClient || !publicClient) {
      setError("Wallet not ready. Please ensure you're on Avalanche Fuji network.");
      return;
    }

    if (!question.trim()) {
      setError("Please enter a question");
      return;
    }

    setIsLoading(true);
    setError(null);
    setCreateResult(null);

    try {
      // Step 1: Process USDC payment
      setLoadingStep("Processing USDC payment...");

      const USDC_ADDRESS = "0x5425890298aed601595a70AB815c96711a31Bc65";
      const PAYMENT_RECEIVER = "0x1Fd0e803880C9A952d3751Eadfc7653927EcaE8F";
      const PAYMENT_AMOUNT = BigInt(1000); // 0.001 USDC (6 decimals)

      const erc20Abi = [
        {
          name: "transfer",
          type: "function",
          inputs: [
            { name: "to", type: "address" },
            { name: "amount", type: "uint256" }
          ],
          outputs: [{ name: "", type: "bool" }]
        }
      ] as const;

      const paymentTxHash = await walletClient.writeContract({
        address: USDC_ADDRESS as `0x${string}`,
        abi: erc20Abi,
        functionName: "transfer",
        args: [PAYMENT_RECEIVER as `0x${string}`, PAYMENT_AMOUNT],
        account: address,
        chain: walletClient.chain,
      });

      await publicClient.waitForTransactionReceipt({ hash: paymentTxHash });

      // Step 2: Create market with payment proof
      setLoadingStep("Creating market...");
      const endTime = Math.floor(Date.now() / 1000) + resolutionPeriod;
      const response = await fetch("/api/create-query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-PAYMENT-TX": paymentTxHash,
        },
        body: JSON.stringify({
          question: question.trim(),
          category,
          walletAddress: address,
          endTime,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to create market");
      }

      setLoadingStep("Complete!");
      setCreateResult({
        success: true,
        tokenId: data.tokenId,
        txHash: data.txHash,
        explorerUrl: data.explorerUrl,
      });
    } catch (err) {
      console.error("Create market error:", err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Failed to create market. Please try again.");
      }
    } finally {
      setIsLoading(false);
      setLoadingStep("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === "create") {
      await handleCreateMarket();
      return;
    }

    if (!isConnected || !address) {
      setError("Please connect your wallet first.");
      return;
    }

    if (!walletClient) {
      setError("Wallet not ready. Please ensure you're on Avalanche Fuji network.");
      return;
    }

    if (!question.trim()) {
      setError("Please enter a question");
      return;
    }

    const validOptions = options.filter((o) => o.trim());
    if (validOptions.length < 2) {
      setError("Please provide at least 2 options");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);
    setCreateResult(null);
    setPaymentRequired(null);

    try {
      const requestBody = {
        question: question.trim(),
        category,
        options: validOptions,
        walletAddress: address,
      };

      setLoadingStep("Checking payment requirement...");
      let response = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (response.status === 402) {
        const paymentData = await response.json();

        if (paymentData.accepts && paymentData.accepts.length > 0) {
          const requirement = paymentData.accepts[0] as PaymentRequirement;
          setPaymentRequired(requirement);
          setLoadingStep("Processing USDC payment...");

          const txHash = await processPayment(requirement);
          if (!txHash) {
            throw new Error("Payment failed");
          }

          setLoadingStep("Verifying payment...");
          response = await fetch("/api/query", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-PAYMENT-TX": txHash,
            },
            body: JSON.stringify(requestBody),
          });
        }
      }

      setLoadingStep("AI Agent processing...");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Query failed");
      }

      setLoadingStep("Complete!");
      setResult(data);
    } catch (err) {
      console.error("Query error:", err);
      if (err instanceof Error) {
        if (err.message.includes("rejected") || err.message.includes("denied")) {
          setError("Transaction was rejected. Please try again.");
        } else if (err.message.includes("insufficient")) {
          setError("Insufficient USDC balance. Get test USDC on Avalanche Fuji.");
        } else {
          setError(err.message);
        }
      } else {
        setError("An error occurred");
      }
    } finally {
      setIsLoading(false);
      setLoadingStep("");
      setPaymentRequired(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] flex flex-col noise-bg">
      <Header />

      <main className="flex-1 max-w-4xl mx-auto px-4 py-12 w-full relative z-10">
        {/* Hero */}
        <div className="text-center mb-8">
          <h2 className="font-pixel text-2xl md:text-3xl text-white mb-4 leading-relaxed">
            {mode === "instant" ? (
              <>Pay. Query. <span className="text-[#A57CFF]">Mint.</span></>
            ) : (
              <>Create. Predict. <span className="text-[#5CFFB5]">Resolve.</span></>
            )}
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            {mode === "instant"
              ? "Use x402 protocol to pay for AI Agent queries via Flock.io. Supports GPT, Gemini, Claude & more. Get verifiable answers minted as NFTs on Avalanche."
              : "Create prediction markets with x402 payment. Anyone can resolve them later using AI Oracle."}
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-white/5 border-2 border-[#2a2a2a] rounded p-1">
            <button
              type="button"
              onClick={() => { setMode("instant"); setError(null); setResult(null); setCreateResult(null); }}
              className={`px-6 py-3 rounded text-sm font-medium transition-all pixel-transition ${
                mode === "instant"
                  ? "bg-[#A57CFF]/20 text-[#A57CFF] border border-[#A57CFF]/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Instant Query
              <span className="ml-2 text-xs opacity-70">{QUERY_PRICE}</span>
            </button>
            <button
              type="button"
              onClick={() => { setMode("create"); setError(null); setResult(null); setCreateResult(null); }}
              className={`px-6 py-3 rounded text-sm font-medium transition-all pixel-transition ${
                mode === "create"
                  ? "bg-[#5CFFB5]/20 text-[#5CFFB5] border border-[#5CFFB5]/30"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              Create Market
              <span className="ml-2 text-xs opacity-70">{QUERY_PRICE}</span>
            </button>
          </div>
        </div>

        {/* Query Form */}
        <div className="bg-white/5 rounded border-2 border-[#2a2a2a] p-8 mb-8 pixel-border">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Your Question
              </label>
              <textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g., Did Bitcoin exist before 2010?"
                className="w-full px-4 py-3 bg-white/5 border-2 border-[#2a2a2a] rounded text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5CFFB5] focus:border-[#5CFFB5] resize-none"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border-2 border-[#2a2a2a] rounded text-white focus:outline-none focus:ring-2 focus:ring-[#5CFFB5] focus:border-[#5CFFB5]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#050507]">
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {mode === "create" && (
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Resolution Period
                  <span className="ml-2 text-xs text-gray-500">(when AI can resolve)</span>
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-4 gap-2">
                  {RESOLUTION_PERIODS.map((period) => (
                    <button
                      key={period.value}
                      type="button"
                      onClick={() => setResolutionPeriod(period.value)}
                      className={`px-3 py-2.5 rounded text-sm font-medium transition-all pixel-transition ${
                        resolutionPeriod === period.value
                          ? "bg-[#5CFFB5]/20 text-[#5CFFB5] border border-[#5CFFB5]/30"
                          : "bg-white/5 text-gray-400 border border-[#2a2a2a] hover:border-[#5CFFB5]/30 hover:text-[#5CFFB5]"
                      }`}
                    >
                      {period.label}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Resolution available: {new Date(Date.now() + resolutionPeriod * 1000).toLocaleString()}
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Answer Options
              </label>
              <div className="space-y-3">
                {options.map((option, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className="flex-1 px-4 py-3 bg-white/5 border-2 border-[#2a2a2a] rounded text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#5CFFB5] focus:border-[#5CFFB5]"
                    />
                    {options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(index)}
                        className="px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                ))}
              </div>
              {options.length < 5 && (
                <button
                  type="button"
                  onClick={addOption}
                  className="mt-3 text-sm text-[#5CFFB5] hover:text-[#4de8a3] transition-colors"
                >
                  + Add Option
                </button>
              )}
            </div>

            {error && (
              <div className="p-4 bg-red-500/10 border-2 border-red-500/20 rounded text-red-400 text-sm flex items-center gap-2">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {error}
              </div>
            )}

            {paymentRequired && (
              <div className="p-4 bg-[#5CFFB5]/10 border-2 border-[#5CFFB5]/20 rounded">
                <div className="flex items-center gap-2 text-[#5CFFB5] mb-2">
                  <svg className="w-5 h-5 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium">Payment Required</span>
                </div>
                <p className="text-gray-400 text-sm">
                  Please approve the USDC transfer in your wallet.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={!mounted || isLoading || !isConnected}
              className={`w-full py-4 font-medium rounded disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 pixel-transition ${
                mode === "instant"
                  ? "bg-[#A57CFF] text-[#050507] hover:bg-[#9366e8] mint-glow"
                  : "bg-[#5CFFB5] text-[#050507] hover:bg-[#4de8a3] mint-glow"
              }`}
            >
              {!mounted ? (
                "Connect Wallet to Continue"
              ) : isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  {loadingStep}
                </>
              ) : !isConnected ? (
                "Connect Wallet to Continue"
              ) : mode === "instant" ? (
                <>
                  Pay {QUERY_PRICE} & Query Oracle
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </>
              ) : (
                <>
                  Pay {QUERY_PRICE} & Create Market
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </>
              )}
            </button>

            <p className="text-center text-xs text-gray-500">
              {mode === "instant" ? (
                <>Powered by <span className="text-[#5CFFB5]">x402</span> payment protocol</>
              ) : (
                <>Pay {QUERY_PRICE} to create market NFT on Avalanche</>
              )}
            </p>
          </form>
        </div>

        {/* Result Display */}
        {result && (
          <div className="bg-white/5 rounded border-2 border-[#2a2a2a] p-8 mb-8 pixel-border">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#5CFFB5]/20 rounded flex items-center justify-center">
                <svg className="w-6 h-6 text-[#5CFFB5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="font-pixel text-sm text-white">Query Resolved!</h3>
                <p className="text-sm text-gray-400">x402 payment verified, AI Agent answered</p>
              </div>
            </div>

            <div className="mb-6 p-4 bg-[#A57CFF]/10 rounded border border-[#A57CFF]/20">
              <div className="text-sm text-gray-400 mb-1">Answer</div>
              <div className="text-2xl font-bold text-white">{result.result.answer}</div>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-sm text-gray-400">Confidence:</span>
                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#5CFFB5] rounded-full"
                    style={{ width: `${result.result.confidence}%` }}
                  />
                </div>
                <span className="text-sm font-medium text-white">{result.result.confidence}%</span>
              </div>
            </div>

            <div className="mb-6">
              <div className="text-sm text-gray-400 mb-2">AI Reasoning</div>
              <p className="text-gray-300 leading-relaxed">{result.result.reasoning}</p>
            </div>

            {result.nft && (
              <div className="p-4 bg-white/5 rounded border border-[#2a2a2a]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-sm text-gray-400">NFT Minted</div>
                    <div className="font-pixel text-sm text-white">QueryMint #{result.nft.tokenId}</div>
                  </div>
                  <a
                    href={result.nft.explorerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-[#5CFFB5]/20 text-[#5CFFB5] text-sm rounded hover:bg-[#5CFFB5]/30 transition-colors"
                  >
                    View on Explorer
                  </a>
                </div>
                <div className="text-xs text-gray-500 font-mono break-all">
                  TX: {result.nft.txHash}
                </div>
              </div>
            )}

            <div className="mt-4 text-xs text-gray-500">
              <span className="text-gray-400">Verification Hash:</span>{" "}
              <span className="font-mono">{result.result.verificationHash}</span>
            </div>
          </div>
        )}

        {/* Create Market Result */}
        {createResult && (
          <div className="bg-white/5 rounded border-2 border-[#2a2a2a] p-8 mb-8 pixel-border">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#5CFFB5]/20 rounded flex items-center justify-center">
                <svg className="w-6 h-6 text-[#5CFFB5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="font-pixel text-sm text-white">Market Created!</h3>
                <p className="text-sm text-gray-400">Pending NFT minted on Avalanche</p>
              </div>
            </div>

            <div className="mb-6 p-4 bg-[#5CFFB5]/10 rounded border border-[#5CFFB5]/20">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-400 mb-1">Token ID</p>
                  <p className="font-pixel text-xl text-white">#{createResult.tokenId}</p>
                </div>
                <div className="px-4 py-2 bg-[#A57CFF]/20 text-[#A57CFF] text-sm font-medium rounded border border-[#A57CFF]/30">
                  Pending Resolution
                </div>
              </div>
              <div className="pt-3 border-t border-[#5CFFB5]/20">
                <div className="flex items-center gap-2 text-sm">
                  <svg className="w-4 h-4 text-[#5CFFB5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-gray-400">Resolution available:</span>
                  <span className="text-white font-medium">
                    {new Date(Date.now() + resolutionPeriod * 1000).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white/5 rounded border border-[#2a2a2a]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-400">Transaction Hash</p>
                  <p className="text-sm text-white font-mono">{createResult.txHash.slice(0, 20)}...</p>
                </div>
                <a
                  href={createResult.explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-[#5CFFB5]/20 text-[#5CFFB5] text-sm rounded hover:bg-[#5CFFB5]/30 transition-colors"
                >
                  View on Explorer
                </a>
              </div>
            </div>

            <div className="mt-6 p-4 bg-[#A57CFF]/10 rounded border border-[#A57CFF]/20 text-center">
              <p className="text-[#A57CFF] text-sm mb-3">
                Anyone can resolve this market by paying {QUERY_PRICE}
              </p>
              <a
                href="/market"
                className="inline-flex items-center gap-2 px-6 py-2 bg-[#A57CFF]/20 text-[#A57CFF] rounded hover:bg-[#A57CFF]/30 transition-colors pixel-transition"
              >
                Go to Market
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>
            </div>
          </div>
        )}

        {/* Flow Cards */}
        <div className="grid md:grid-cols-4 gap-4">
          {[
            { num: "01", title: "x402 Pay", desc: "Pay 0.001 USDC via x402", color: "#A57CFF" },
            { num: "02", title: "AI Agent", desc: "Flock.io (GPT, Gemini, Claude)", color: "#5CFFB5" },
            { num: "03", title: "Query", desc: "Get verified answer", color: "#5CFFB5" },
            { num: "04", title: "NFT Mint", desc: "Recorded on Avalanche", color: "#A57CFF" },
          ].map((step) => (
            <div key={step.num} className="relative bg-white/5 border-2 border-[#2a2a2a] rounded p-5 pixel-border mint-glow-hover pixel-transition">
              <div
                className="absolute -top-3 -left-3 w-10 h-10 rounded flex items-center justify-center font-pixel text-xs text-[#050507]"
                style={{ backgroundColor: step.color }}
              >
                {step.num}
              </div>
              <div className="mt-4">
                <h3 className="font-pixel text-sm text-white mb-2">{step.title}</h3>
                <p className="text-gray-400 text-xs">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
