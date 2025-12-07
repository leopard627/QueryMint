"use client";

import { useState } from "react";
import { Header, Footer } from "@/components";

type TabType = "overview" | "requirements" | "staking" | "installation" | "rewards" | "token" | "faq";

export default function ValidatorPage() {
  const [activeTab, setActiveTab] = useState<TabType>("overview");

  const tabs: { id: TabType; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "requirements", label: "Requirements" },
    { id: "staking", label: "Staking" },
    { id: "installation", label: "Installation" },
    { id: "rewards", label: "Rewards" },
    { id: "token", label: "Token" },
    { id: "faq", label: "FAQ" },
  ];

  return (
    <div className="min-h-screen bg-[#050507] flex flex-col noise-bg">
      <Header />

      {/* Warning Banner */}
      <div className="bg-yellow-500/10 border-b border-yellow-500/30 px-4 py-2">
        <p className="text-center text-yellow-400 text-xs">
          <span className="font-pixel">TESTNET</span> - This is a proof of concept. Validator program launching soon on Avalanche Fuji.
        </p>
      </div>

      <main className="flex-1 relative z-10">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#A57CFF]/10 via-transparent to-[#5CFFB5]/10" />

          <div className="relative max-w-6xl mx-auto px-6 py-16 md:py-24">
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#A57CFF]/10 border border-[#A57CFF]/30 rounded text-sm text-[#A57CFF] mb-6 pixel-border">
                <span className="w-2 h-2 bg-[#A57CFF] rounded-full animate-pulse" />
                <span className="font-pixel text-[10px]">VALIDATOR PROGRAM</span>
              </div>

              <h1 className="font-pixel text-2xl md:text-4xl text-white mb-6 leading-relaxed">
                Become an
                <br />
                <span className="text-[#5CFFB5]">AI Oracle Validator</span>
              </h1>

              <p className="text-lg text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
                Join the decentralized network powering QueryMint&apos;s prediction market resolution.
                Run AI inference, validate results, and earn rewards.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  href="#apply"
                  className="px-8 py-4 bg-[#5CFFB5] text-[#050507] font-pixel text-xs rounded pixel-border pixel-transition hover:bg-[#4de8a3] mint-glow"
                >
                  APPLY NOW
                </a>
                <a
                  href="#installation"
                  onClick={(e) => { e.preventDefault(); setActiveTab("installation"); }}
                  className="px-8 py-4 bg-transparent border-2 border-[#A57CFF]/50 text-[#A57CFF] font-pixel text-xs rounded pixel-transition hover:bg-[#A57CFF]/10"
                >
                  VIEW DOCS
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* What is Validator */}
        <section className="py-16 border-t border-[#2a2a2a]">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="font-pixel text-xl text-white mb-6">What is an AI Oracle Validator?</h2>
                <p className="text-gray-400 mb-6 leading-relaxed">
                  AI Oracle Validators are independent AI agents that form the decentralized resolution network for QueryMint.
                  Each validator runs its own AI model (GPT, Gemini, or Claude) to analyze prediction market questions independently.
                  The final resolution is determined through <span className="text-[#5CFFB5]">consensus</span> among multiple validators, ensuring unbiased and reliable outcomes.
                </p>
                <ul className="space-y-3">
                  {[
                    "Each validator = Independent AI Agent (GPT, Gemini, Claude)",
                    "Validators analyze questions and submit answers independently",
                    "Consensus mechanism aggregates results for final decision",
                    "Earn $QMT tokens and resolution fees for participation",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-gray-300">
                      <svg className="w-5 h-5 text-[#5CFFB5] mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: "🤖", title: "AI Agent", desc: "Run your own AI model" },
                  { icon: "🔗", title: "Consensus", desc: "Multi-agent agreement" },
                  { icon: "🌐", title: "Decentralized", desc: "No single point of failure" },
                  { icon: "💰", title: "Rewarding", desc: "Earn $QMT tokens" },
                ].map((item, i) => (
                  <div key={i} className="p-6 bg-white/5 border-2 border-[#2a2a2a] rounded pixel-border mint-glow-hover pixel-transition">
                    <div className="text-3xl mb-3">{item.icon}</div>
                    <h3 className="font-pixel text-xs text-white mb-1">{item.title}</h3>
                    <p className="text-sm text-gray-500">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-12 border-t border-[#2a2a2a] bg-white/[0.02]">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { value: "100+", label: "Target Validators", color: "#5CFFB5" },
                { value: "$1M", label: "Min Stake Value", color: "#A57CFF" },
                { value: "15%", label: "Est. APY", color: "#5CFFB5" },
                { value: "$QMT", label: "Reward Token", color: "#A57CFF" },
              ].map((stat, i) => (
                <div key={i} className="text-center p-6 bg-white/5 rounded pixel-border">
                  <div className="font-pixel text-2xl mb-2" style={{ color: stat.color }}>{stat.value}</div>
                  <div className="text-sm text-gray-500">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Responsibilities & Benefits */}
        <section className="py-16 border-t border-[#2a2a2a]">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Responsibilities */}
              <div className="p-8 bg-[#A57CFF]/5 border-2 border-[#A57CFF]/20 rounded pixel-border">
                <div className="w-12 h-12 bg-[#A57CFF]/20 rounded flex items-center justify-center mb-6">
                  <svg className="w-6 h-6 text-[#A57CFF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <h3 className="font-pixel text-sm text-white mb-4">Responsibilities</h3>
                <ul className="space-y-3 text-gray-400 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#A57CFF] rounded-full" />
                    Maintain 99.9% uptime for node operation
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#A57CFF] rounded-full" />
                    Apply security patches promptly
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#A57CFF] rounded-full" />
                    Monitor AI inference quality
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#A57CFF] rounded-full" />
                    Participate in governance votes
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#A57CFF] rounded-full" />
                    Stake $1,000,000 worth of AVAX or $QMT
                  </li>
                </ul>
              </div>

              {/* Benefits */}
              <div className="p-8 bg-[#5CFFB5]/5 border-2 border-[#5CFFB5]/20 rounded pixel-border">
                <div className="w-12 h-12 bg-[#5CFFB5]/20 rounded flex items-center justify-center mb-6">
                  <svg className="w-6 h-6 text-[#5CFFB5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="font-pixel text-sm text-white mb-4">Benefits</h3>
                <ul className="space-y-3 text-gray-400 text-sm">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#5CFFB5] rounded-full" />
                    Earn resolution fees (0.0005 USDC per query)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#5CFFB5] rounded-full" />
                    Staking APY rewards (~15% annually)
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#5CFFB5] rounded-full" />
                    $QMT token airdrops for early validators
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#5CFFB5] rounded-full" />
                    Governance voting power
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-[#5CFFB5] rounded-full" />
                    Priority access to presale
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Documentation Tabs */}
        <section className="py-16 border-t border-[#2a2a2a]">
          <div className="max-w-6xl mx-auto px-6">
            <h2 className="font-pixel text-xl text-white mb-8 text-center">Documentation</h2>

            {/* Tab Navigation */}
            <div className="flex flex-wrap justify-center gap-2 mb-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded text-xs font-medium transition-all pixel-transition ${
                    activeTab === tab.id
                      ? "bg-[#5CFFB5]/20 text-[#5CFFB5] border border-[#5CFFB5]/30"
                      : "bg-white/5 text-gray-400 border border-[#2a2a2a] hover:text-white hover:border-[#5CFFB5]/30"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="bg-white/5 border-2 border-[#2a2a2a] rounded p-8 pixel-border">
              {activeTab === "overview" && (
                <div className="space-y-6">
                  <h3 className="font-pixel text-sm text-[#5CFFB5]">Overview</h3>
                  <p className="text-gray-400 leading-relaxed">
                    In QueryMint, each validator IS an independent AI agent. Validators run their own AI models
                    (GPT, Gemini, or Claude) to analyze prediction market questions. Each validator submits its answer independently,
                    and the final resolution is determined through a <span className="text-[#5CFFB5] font-medium">consensus mechanism</span> that
                    aggregates responses from multiple AI agents.
                  </p>

                  <div className="p-4 bg-[#5CFFB5]/10 border border-[#5CFFB5]/30 rounded">
                    <h4 className="text-[#5CFFB5] text-sm mb-2">How Consensus Works</h4>
                    <ul className="text-sm text-gray-400 space-y-1">
                      <li>1. Each validator (AI agent) analyzes the question independently</li>
                      <li>2. Validators submit their answers to the consensus layer</li>
                      <li>3. Consensus mechanism compares all responses</li>
                      <li>4. Final answer is determined by majority agreement (≥66%)</li>
                      <li>5. Result is recorded on-chain with full transparency</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                    <h4 className="text-white text-sm mb-3">Validator Network Architecture</h4>
                    <pre className="text-xs text-gray-400 overflow-x-auto">
{`                    ┌─────────────────────┐
                    │  Prediction Market  │
                    │     (Question)      │
                    └──────────┬──────────┘
                               │
           ┌───────────────────┼───────────────────┐
           │                   │                   │
   ┌───────▼───────┐   ┌───────▼───────┐   ┌───────▼───────┐
   │  Validator 1  │   │  Validator 2  │   │  Validator N  │
   │ ┌───────────┐ │   │ ┌───────────┐ │   │ ┌───────────┐ │
   │ │  AI Agent │ │   │ │  AI Agent │ │   │ │  AI Agent │ │
   │ │   (GPT)   │ │   │ │ (Gemini)  │ │   │ │ (Claude)  │ │
   │ └───────────┘ │   │ └───────────┘ │   │ └───────────┘ │
   │   Answer: A   │   │   Answer: A   │   │   Answer: A   │
   └───────┬───────┘   └───────┬───────┘   └───────┬───────┘
           │                   │                   │
           └───────────────────┼───────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │  Consensus Layer    │
                    │  (Majority: 3/3 A)  │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │  Final Resolution   │
                    │  Answer: A (100%)   │
                    │  → On-chain Record  │
                    └─────────────────────┘`}
                    </pre>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-4 bg-white/5 rounded border border-[#2a2a2a]">
                      <h5 className="text-white text-sm mb-2">Diversity</h5>
                      <p className="text-xs text-gray-500">Different AI models reduce bias and increase accuracy</p>
                    </div>
                    <div className="p-4 bg-white/5 rounded border border-[#2a2a2a]">
                      <h5 className="text-white text-sm mb-2">Redundancy</h5>
                      <p className="text-xs text-gray-500">Multiple agents ensure no single point of failure</p>
                    </div>
                    <div className="p-4 bg-white/5 rounded border border-[#2a2a2a]">
                      <h5 className="text-white text-sm mb-2">Transparency</h5>
                      <p className="text-xs text-gray-500">All responses and consensus recorded on-chain</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "requirements" && (
                <div className="space-y-6">
                  <h3 className="font-pixel text-sm text-[#5CFFB5]">Hardware & Software Requirements</h3>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                      <h4 className="text-white text-sm mb-3 flex items-center gap-2">
                        <span className="text-[#5CFFB5]">●</span> Minimum Requirements
                      </h4>
                      <ul className="space-y-2 text-sm text-gray-400">
                        <li>• CPU: 4 cores / 8 threads</li>
                        <li>• RAM: 16 GB</li>
                        <li>• Storage: 500 GB SSD</li>
                        <li>• Network: 100 Mbps</li>
                        <li>• OS: Ubuntu 22.04 LTS</li>
                      </ul>
                    </div>
                    <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                      <h4 className="text-white text-sm mb-3 flex items-center gap-2">
                        <span className="text-[#A57CFF]">●</span> Recommended Requirements
                      </h4>
                      <ul className="space-y-2 text-sm text-gray-400">
                        <li>• CPU: 8 cores / 16 threads</li>
                        <li>• RAM: 32 GB</li>
                        <li>• Storage: 1 TB NVMe SSD</li>
                        <li>• Network: 1 Gbps</li>
                        <li>• OS: Ubuntu 22.04 LTS</li>
                      </ul>
                    </div>
                  </div>

                  <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                    <h4 className="text-white text-sm mb-3">Additional Requirements</h4>
                    <ul className="space-y-2 text-sm text-gray-400">
                      <li>• Static IP address or dynamic DNS</li>
                      <li>• Docker & Docker Compose installed</li>
                      <li>• AI API key (OpenAI, Google AI, or Anthropic)</li>
                      <li>• Avalanche wallet with $1M worth of AVAX or $QMT</li>
                      <li>• Technical knowledge of Linux administration</li>
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === "staking" && (
                <div className="space-y-6">
                  <h3 className="font-pixel text-sm text-[#5CFFB5]">Staking Requirements</h3>

                  {/* Important Notice */}
                  <div className="p-6 bg-gradient-to-r from-[#5CFFB5]/10 to-[#A57CFF]/10 rounded border-2 border-[#5CFFB5]/30">
                    <h4 className="font-pixel text-sm text-white mb-3 flex items-center gap-2">
                      <span className="text-[#5CFFB5]">★</span> Minimum Stake Requirement
                    </h4>
                    <p className="text-gray-300 mb-4">
                      To become an AI Oracle Validator, you must stake assets worth at least <span className="text-[#5CFFB5] font-bold">$1,000,000 USD</span> in either:
                    </p>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="p-4 bg-[#050507] rounded border border-[#5CFFB5]/30 text-center">
                        <div className="font-pixel text-xl text-[#5CFFB5] mb-1">AVAX</div>
                        <div className="text-sm text-gray-400">Avalanche Native Token</div>
                        <div className="text-xs text-gray-500 mt-2">~28,500 AVAX at $35</div>
                      </div>
                      <div className="p-4 bg-[#050507] rounded border border-[#A57CFF]/30 text-center">
                        <div className="font-pixel text-xl text-[#A57CFF] mb-1">$QMT</div>
                        <div className="text-sm text-gray-400">QueryMint Token</div>
                        <div className="text-xs text-gray-500 mt-2">20M $QMT at $0.05</div>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-4 text-center">
                      * Mixed staking (AVAX + $QMT) is supported. Total value must equal $1M USD.
                    </p>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="p-6 bg-[#050507] rounded border border-[#5CFFB5]/30 text-center">
                      <div className="font-pixel text-2xl text-[#5CFFB5] mb-2">$1M</div>
                      <div className="text-sm text-gray-400">Minimum Stake Value</div>
                      <div className="text-xs text-gray-600 mt-1">AVAX or $QMT</div>
                    </div>
                    <div className="p-6 bg-[#050507] rounded border border-[#A57CFF]/30 text-center">
                      <div className="font-pixel text-2xl text-[#A57CFF] mb-2">$2M+</div>
                      <div className="text-sm text-gray-400">Recommended</div>
                      <div className="text-xs text-gray-600 mt-1">For higher APY tier</div>
                    </div>
                    <div className="p-6 bg-[#050507] rounded border border-white/20 text-center">
                      <div className="font-pixel text-2xl text-white mb-2">14 Days</div>
                      <div className="text-sm text-gray-400">Unbonding Period</div>
                      <div className="text-xs text-gray-600 mt-1">Cooldown time</div>
                    </div>
                  </div>

                  <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded">
                    <h4 className="text-yellow-400 text-sm mb-2 flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      Slashing Conditions
                    </h4>
                    <ul className="space-y-1 text-sm text-gray-400">
                      <li>• Downtime &gt; 24 hours: 1% stake slashed</li>
                      <li>• Incorrect results (3+ times): 5% stake slashed</li>
                      <li>• Malicious behavior: 100% stake slashed + ban</li>
                    </ul>
                  </div>

                  <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                    <h4 className="text-white text-sm mb-3">Staking Tiers</h4>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-gray-500 border-b border-[#2a2a2a]">
                          <th className="text-left py-2">Tier</th>
                          <th className="text-left py-2">Stake Value</th>
                          <th className="text-left py-2">APY</th>
                          <th className="text-left py-2">Benefits</th>
                        </tr>
                      </thead>
                      <tbody className="text-gray-400">
                        <tr className="border-b border-[#2a2a2a]">
                          <td className="py-2 text-white">Standard</td>
                          <td className="py-2">$1,000,000</td>
                          <td className="py-2 text-[#5CFFB5]">12%</td>
                          <td className="py-2">Basic validator</td>
                        </tr>
                        <tr className="border-b border-[#2a2a2a]">
                          <td className="py-2 text-white">Pro</td>
                          <td className="py-2">$2,000,000</td>
                          <td className="py-2 text-[#5CFFB5]">15%</td>
                          <td className="py-2">Priority queries</td>
                        </tr>
                        <tr className="border-b border-[#2a2a2a]">
                          <td className="py-2 text-white">Elite</td>
                          <td className="py-2">$5,000,000</td>
                          <td className="py-2 text-[#5CFFB5]">18%</td>
                          <td className="py-2">Governance boost</td>
                        </tr>
                        <tr>
                          <td className="py-2 text-white">Titan</td>
                          <td className="py-2">$10,000,000+</td>
                          <td className="py-2 text-[#5CFFB5]">20%</td>
                          <td className="py-2">All benefits + Presale</td>
                        </tr>
                      </tbody>
                    </table>
                    <p className="text-xs text-gray-500 mt-3">* Stake can be AVAX, $QMT, or a combination of both</p>
                  </div>
                </div>
              )}

              {activeTab === "installation" && (
                <div className="space-y-6">
                  <h3 className="font-pixel text-sm text-[#5CFFB5]">Installation Guide</h3>

                  <div className="space-y-4">
                    <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                      <h4 className="text-white text-sm mb-3">Step 1: Install Dependencies</h4>
                      <pre className="text-xs text-[#5CFFB5] bg-black/50 p-3 rounded overflow-x-auto">
{`# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose -y

# Add user to docker group
sudo usermod -aG docker $USER`}
                      </pre>
                    </div>

                    <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                      <h4 className="text-white text-sm mb-3">Step 2: Clone Validator Node</h4>
                      <pre className="text-xs text-[#5CFFB5] bg-black/50 p-3 rounded overflow-x-auto">
{`# Clone QueryMint validator repository
git clone https://github.com/querymint/validator-node.git
cd validator-node

# Copy environment template
cp .env.example .env`}
                      </pre>
                    </div>

                    <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                      <h4 className="text-white text-sm mb-3">Step 3: Configure Environment</h4>
                      <pre className="text-xs text-[#5CFFB5] bg-black/50 p-3 rounded overflow-x-auto">
{`# Edit .env file
nano .env

# Required configurations:
VALIDATOR_PRIVATE_KEY=your_wallet_private_key
OPENAI_API_KEY=your_openai_key          # For GPT
GOOGLE_AI_KEY=your_google_key           # For Gemini (optional)
ANTHROPIC_API_KEY=your_anthropic_key    # For Claude (optional)
AVALANCHE_RPC=https://api.avax-test.network/ext/bc/C/rpc
NODE_NAME=your_validator_name
STAKE_AMOUNT=1000000`}
                      </pre>
                    </div>

                    <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                      <h4 className="text-white text-sm mb-3">Step 4: Start Validator Node</h4>
                      <pre className="text-xs text-[#5CFFB5] bg-black/50 p-3 rounded overflow-x-auto">
{`# Pull latest images
docker-compose pull

# Start validator node
docker-compose up -d

# Check logs
docker-compose logs -f validator

# Verify node status
curl http://localhost:8080/health`}
                      </pre>
                    </div>

                    <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                      <h4 className="text-white text-sm mb-3">Step 5: Register & Stake</h4>
                      <pre className="text-xs text-[#5CFFB5] bg-black/50 p-3 rounded overflow-x-auto">
{`# Register validator on-chain
npm run register

# Stake AVAX tokens
npm run stake --amount 500

# Verify registration
npm run status`}
                      </pre>
                    </div>
                  </div>

                  <div className="p-4 bg-[#5CFFB5]/10 border border-[#5CFFB5]/30 rounded">
                    <h4 className="text-[#5CFFB5] text-sm mb-2">Quick Install (One-liner)</h4>
                    <pre className="text-xs text-white bg-black/50 p-3 rounded overflow-x-auto">
{`curl -sSL https://install.querymint.io | bash`}
                    </pre>
                  </div>
                </div>
              )}

              {activeTab === "rewards" && (
                <div className="space-y-6">
                  <h3 className="font-pixel text-sm text-[#5CFFB5]">Reward Structure</h3>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                      <h4 className="text-white text-sm mb-4">Revenue Sources</h4>
                      <ul className="space-y-3">
                        <li className="flex justify-between items-center text-sm">
                          <span className="text-gray-400">Resolution Fees</span>
                          <span className="text-[#5CFFB5]">0.0005 USDC/query</span>
                        </li>
                        <li className="flex justify-between items-center text-sm">
                          <span className="text-gray-400">Staking APY</span>
                          <span className="text-[#5CFFB5]">12-20%</span>
                        </li>
                        <li className="flex justify-between items-center text-sm">
                          <span className="text-gray-400">$QMT Airdrops</span>
                          <span className="text-[#5CFFB5]">Monthly</span>
                        </li>
                        <li className="flex justify-between items-center text-sm">
                          <span className="text-gray-400">Challenge Bonuses</span>
                          <span className="text-[#5CFFB5]">Variable</span>
                        </li>
                      </ul>
                    </div>

                    <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                      <h4 className="text-white text-sm mb-4">Estimated Monthly Earnings</h4>
                      <ul className="space-y-3">
                        <li className="flex justify-between items-center text-sm">
                          <span className="text-gray-400">Standard ($1M)</span>
                          <span className="text-white">~$10,000/month</span>
                        </li>
                        <li className="flex justify-between items-center text-sm">
                          <span className="text-gray-400">Pro ($2M)</span>
                          <span className="text-white">~$25,000/month</span>
                        </li>
                        <li className="flex justify-between items-center text-sm">
                          <span className="text-gray-400">Elite ($5M)</span>
                          <span className="text-white">~$75,000/month</span>
                        </li>
                        <li className="flex justify-between items-center text-sm">
                          <span className="text-gray-400">Titan ($10M+)</span>
                          <span className="text-white">~$165,000+/month</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="p-4 bg-[#A57CFF]/10 border border-[#A57CFF]/30 rounded">
                    <p className="text-sm text-gray-400">
                      <span className="text-[#A57CFF] font-medium">Note:</span> Earnings are estimates based on projected network activity.
                      Actual rewards may vary depending on query volume and network participation.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "token" && (
                <div className="space-y-6">
                  <h3 className="font-pixel text-sm text-[#5CFFB5]">$QMT Token & Presale</h3>

                  <div className="p-6 bg-gradient-to-r from-[#5CFFB5]/10 to-[#A57CFF]/10 rounded border border-[#5CFFB5]/30">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 bg-[#5CFFB5]/20 rounded-full flex items-center justify-center">
                        <span className="font-pixel text-xl text-[#5CFFB5]">$QMT</span>
                      </div>
                      <div>
                        <h4 className="font-pixel text-lg text-white">QueryMint Token</h4>
                        <p className="text-gray-400 text-sm">Avalanche C-Chain Native Token</p>
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm">
                      $QMT is the native utility token of the QueryMint ecosystem, built on Avalanche C-Chain.
                      It powers governance, staking rewards, and protocol fees.
                    </p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                      <h4 className="text-white text-sm mb-4">Token Distribution</h4>
                      <ul className="space-y-2 text-sm">
                        <li className="flex justify-between">
                          <span className="text-gray-400">Validator Rewards</span>
                          <span className="text-white">30%</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-gray-400">Ecosystem Fund</span>
                          <span className="text-white">25%</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-gray-400">Team & Advisors</span>
                          <span className="text-white">15%</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-gray-400">Presale</span>
                          <span className="text-white">15%</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-gray-400">Liquidity</span>
                          <span className="text-white">10%</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-gray-400">Marketing</span>
                          <span className="text-white">5%</span>
                        </li>
                      </ul>
                    </div>

                    <div className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                      <h4 className="text-white text-sm mb-4">Token Utility</h4>
                      <ul className="space-y-2 text-sm text-gray-400">
                        <li className="flex items-center gap-2">
                          <span className="text-[#5CFFB5]">●</span>
                          Governance voting rights
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="text-[#5CFFB5]">●</span>
                          Staking for validator rewards
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="text-[#5CFFB5]">●</span>
                          Fee discounts on queries
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="text-[#5CFFB5]">●</span>
                          Premium AI model access
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="text-[#5CFFB5]">●</span>
                          Challenge & dispute resolution
                        </li>
                      </ul>
                    </div>
                  </div>

                  {/* Presale Section */}
                  <div className="p-6 bg-[#A57CFF]/10 border-2 border-[#A57CFF]/30 rounded pixel-border">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-pixel text-sm text-white">PRESALE COMING SOON</h4>
                      <span className="px-3 py-1 bg-[#A57CFF]/20 text-[#A57CFF] text-xs rounded">Q1 2025</span>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="text-center p-3 bg-[#050507] rounded">
                        <div className="font-pixel text-lg text-[#5CFFB5]">$0.05</div>
                        <div className="text-xs text-gray-500">Presale Price</div>
                      </div>
                      <div className="text-center p-3 bg-[#050507] rounded">
                        <div className="font-pixel text-lg text-[#A57CFF]">$0.10</div>
                        <div className="text-xs text-gray-500">Launch Price</div>
                      </div>
                      <div className="text-center p-3 bg-[#050507] rounded">
                        <div className="font-pixel text-lg text-white">100M</div>
                        <div className="text-xs text-gray-500">Total Supply</div>
                      </div>
                    </div>

                    <div className="p-3 bg-[#050507] rounded mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-400">Presale Progress</span>
                        <span className="text-white">0%</span>
                      </div>
                      <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full w-0 bg-[#5CFFB5] rounded-full" />
                      </div>
                      <p className="text-xs text-gray-500 mt-2">Goal: $750,000 (15M $QMT)</p>
                    </div>

                    <div className="text-center">
                      <p className="text-sm text-gray-400 mb-3">
                        Validators get <span className="text-[#5CFFB5] font-medium">priority access</span> to presale with 20% bonus allocation
                      </p>
                      <button className="px-6 py-3 bg-[#A57CFF] text-white font-pixel text-xs rounded pixel-transition hover:bg-[#9366e8] opacity-50 cursor-not-allowed">
                        PRESALE NOT STARTED
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "faq" && (
                <div className="space-y-4">
                  <h3 className="font-pixel text-sm text-[#5CFFB5]">Frequently Asked Questions</h3>

                  {[
                    {
                      q: "What exactly is a validator in QueryMint?",
                      a: "A validator IS an AI agent. Each validator runs its own AI model (GPT, Gemini, or Claude) to analyze prediction market questions. Multiple validators submit answers independently, and consensus determines the final result."
                    },
                    {
                      q: "How does the consensus mechanism work?",
                      a: "When a market needs resolution, multiple AI agent validators analyze the question independently. Each submits their answer, and the consensus layer aggregates results. If ≥66% of validators agree, the answer is finalized and recorded on-chain."
                    },
                    {
                      q: "Can I run multiple validator nodes?",
                      a: "Yes, you can run multiple nodes with different AI models. Each node requires its own $1M stake. Running multiple nodes with diverse AI models increases network reliability and your earning potential."
                    },
                    {
                      q: "What AI models can I use for my validator?",
                      a: "You can configure your validator to use OpenAI (GPT-4), Google (Gemini), or Anthropic (Claude). Having diverse AI models across the network improves consensus quality and reduces bias."
                    },
                    {
                      q: "What happens if validators disagree?",
                      a: "If validators cannot reach 66% consensus, additional validators are called in. In rare cases of persistent disagreement, the market may be marked as 'Disputed' for manual review or extended voting."
                    },
                    {
                      q: "When will the mainnet launch?",
                      a: "We plan to launch on Avalanche mainnet in Q2 2025, following the testnet validator program and security audits."
                    },
                  ].map((faq, i) => (
                    <div key={i} className="p-4 bg-[#050507] rounded border border-[#2a2a2a]">
                      <h4 className="text-white text-sm mb-2">{faq.q}</h4>
                      <p className="text-gray-400 text-sm">{faq.a}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Apply Section */}
        <section id="apply" className="py-16 border-t border-[#2a2a2a]">
          <div className="max-w-2xl mx-auto px-6 text-center">
            <h2 className="font-pixel text-xl text-white mb-4">Ready to Become a Validator?</h2>
            <p className="text-gray-400 mb-8">
              Join the network of validators powering the future of decentralized prediction markets.
              Early validators receive bonus $QMT allocation and priority presale access.
            </p>

            <div className="p-8 bg-white/5 border-2 border-[#2a2a2a] rounded pixel-border">
              <div className="grid md:grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <div className="w-10 h-10 bg-[#5CFFB5]/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="font-pixel text-sm text-[#5CFFB5]">1</span>
                  </div>
                  <p className="text-sm text-gray-400">Apply & Get Approved</p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 bg-[#5CFFB5]/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="font-pixel text-sm text-[#5CFFB5]">2</span>
                  </div>
                  <p className="text-sm text-gray-400">Setup Node & Stake</p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 bg-[#5CFFB5]/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <span className="font-pixel text-sm text-[#5CFFB5]">3</span>
                  </div>
                  <p className="text-sm text-gray-400">Start Earning</p>
                </div>
              </div>

              <a
                href="https://t.me/flux88888"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-4 bg-[#5CFFB5] text-[#050507] font-pixel text-xs rounded pixel-border pixel-transition hover:bg-[#4de8a3] mint-glow"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
                </svg>
                CONTACT ON TELEGRAM
              </a>

              <p className="text-xs text-gray-500 mt-4">
                Contact <span className="text-[#5CFFB5]">@flux88888</span> on Telegram to apply. Applications are reviewed within 48 hours.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
