"use client";

import Link from "next/link";
import { Header, Footer } from "@/components";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#050507] flex flex-col noise-bg">
      <Header />

      <main className="flex-1 relative z-10">
        {/* Hero Section */}
        <section className="relative overflow-hidden scanlines">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#5CFFB5]/5 via-transparent to-[#A57CFF]/5" />

          <div className="relative max-w-6xl mx-auto px-6 py-24 md:py-32">
            <div className="text-center max-w-4xl mx-auto">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#5CFFB5]/10 border border-[#5CFFB5]/30 rounded text-sm text-[#5CFFB5] mb-8 pixel-border">
                <span className="w-2 h-2 bg-[#5CFFB5] rounded-full animate-pulse" />
                <span className="font-pixel text-[10px]">LIVE ON AVALANCHE FUJI</span>
              </div>

              {/* Main headline */}
              <h1 className="font-pixel text-3xl md:text-5xl text-white mb-6 leading-relaxed tracking-wide">
                Prediction Market
                <br />
                <span className="text-[#5CFFB5]">
                  Powered by AI
                </span>
              </h1>

              <p className="text-lg text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                Create prediction markets instantly with just <span className="text-[#5CFFB5] font-semibold">0.001 USDC</span>.
                Let AI Oracle resolve outcomes with transparent, on-chain reasoning.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
                <Link
                  href="/create"
                  className="group px-8 py-4 bg-[#5CFFB5] text-[#050507] font-pixel text-xs rounded pixel-border pixel-transition hover:bg-[#4de8a3] flex items-center gap-3"
                >
                  LAUNCH APP
                  <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <Link
                  href="/market"
                  className="px-8 py-4 bg-transparent border-2 border-[#5CFFB5]/50 text-[#5CFFB5] font-pixel text-xs rounded pixel-transition hover:bg-[#5CFFB5]/10"
                >
                  BROWSE MARKETS
                </Link>
              </div>

              {/* Validator CTA */}
              <div className="mb-16">
                <Link
                  href="/validator"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#A57CFF]/20 border border-[#A57CFF]/50 text-[#A57CFF] font-pixel text-[10px] rounded pixel-transition hover:bg-[#A57CFF]/30"
                >
                  <span className="w-2 h-2 bg-[#A57CFF] rounded-full animate-pulse" />
                  BECOME A VALIDATOR - STAKE $1M & EARN REWARDS
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto">
                <div className="pixel-border bg-white/5 p-4 rounded">
                  <div className="font-pixel text-xl text-[#5CFFB5]">0.001</div>
                  <div className="text-xs text-gray-500 mt-1">USDC per market</div>
                </div>
                <div className="pixel-border bg-white/5 p-4 rounded">
                  <div className="font-pixel text-xl text-[#A57CFF]">AI</div>
                  <div className="text-xs text-gray-500 mt-1">Oracle resolution</div>
                </div>
                <div className="pixel-border bg-white/5 p-4 rounded">
                  <div className="font-pixel text-xl text-white">NFT</div>
                  <div className="text-xs text-gray-500 mt-1">On-chain proof</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem/Solution Section */}
        <section className="py-20 border-t border-[#2a2a2a]">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-12">
              {/* Problem */}
              <div className="p-8 bg-red-500/5 border-2 border-red-500/20 rounded pixel-border mint-glow-hover pixel-transition">
                <div className="w-12 h-12 bg-red-500/20 rounded flex items-center justify-center mb-6 pixel-border">
                  <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <h3 className="font-pixel text-lg text-white mb-4">THE PROBLEM</h3>
                <ul className="space-y-3 text-gray-400">
                  <li className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    High barrier to entry - Creating markets requires significant capital
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Centralized resolution - Trust issues with single points of failure
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    No transparency - Resolution decisions are opaque
                  </li>
                </ul>
              </div>

              {/* Solution */}
              <div className="p-8 bg-[#5CFFB5]/5 border-2 border-[#5CFFB5]/20 rounded pixel-border mint-glow-hover pixel-transition">
                <div className="w-12 h-12 bg-[#5CFFB5]/20 rounded flex items-center justify-center mb-6 pixel-border">
                  <svg className="w-6 h-6 text-[#5CFFB5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="font-pixel text-lg text-white mb-4">OUR SOLUTION</h3>
                <ul className="space-y-3 text-gray-400">
                  <li className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-[#5CFFB5] mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Democratized access - Create markets with just 0.001 USDC
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-[#5CFFB5] mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    AI Oracle resolution - AI Agent provides unbiased decisions
                  </li>
                  <li className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-[#5CFFB5] mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    On-chain proof - Every decision with reasoning stored as NFT
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section className="py-20 border-t border-[#2a2a2a]">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="font-pixel text-2xl text-white mb-4">HOW IT WORKS</h2>
              <p className="text-gray-400 max-w-2xl mx-auto">
                Create and resolve prediction markets in four simple steps
              </p>
            </div>

            <div className="grid md:grid-cols-4 gap-6">
              {[
                {
                  step: "01",
                  title: "Create Market",
                  desc: "Set your question, options, and resolution period",
                  color: "#A57CFF",
                },
                {
                  step: "02",
                  title: "Pay with USDC",
                  desc: "x402 micropayment of 0.001 USDC",
                  color: "#5CFFB5",
                },
                {
                  step: "03",
                  title: "NFT Minted",
                  desc: "Market recorded on Avalanche blockchain",
                  color: "#5CFFB5",
                },
                {
                  step: "04",
                  title: "AI Resolution",
                  desc: "AI Agent resolves with transparent reasoning",
                  color: "#A57CFF",
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="relative p-6 bg-white/5 border-2 border-[#2a2a2a] rounded pixel-border mint-glow-hover pixel-transition group"
                >
                  <div
                    className="absolute -top-3 -left-3 w-10 h-10 rounded flex items-center justify-center font-pixel text-xs text-[#050507]"
                    style={{ backgroundColor: item.color }}
                  >
                    {item.step}
                  </div>
                  <div className="mt-4">
                    <h3 className="font-pixel text-sm text-white mb-2">{item.title}</h3>
                    <p className="text-sm text-gray-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Tech Stack */}
        <section className="py-20 border-t border-[#2a2a2a]">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="font-pixel text-2xl text-white mb-4">BUILT WITH</h2>
              <p className="text-gray-400">Modern tech stack for reliable prediction markets</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { name: "Avalanche", desc: "Blockchain", color: "#E84142" },
                { name: "Flock.io", desc: "AI Agent", color: "#A57CFF" },
                { name: "x402", desc: "Payments", color: "#5CFFB5" },
                { name: "Next.js", desc: "Frontend", color: "#ffffff" },
              ].map((tech) => (
                <div
                  key={tech.name}
                  className="p-6 bg-white/5 border-2 border-[#2a2a2a] rounded text-center pixel-border mint-glow-hover pixel-transition"
                >
                  <div className="font-pixel text-base mb-1" style={{ color: tech.color }}>{tech.name}</div>
                  <div className="text-sm text-gray-500">{tech.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 border-t border-[#2a2a2a]">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="font-pixel text-xl md:text-2xl text-white mb-6 leading-relaxed">
              Ready to Create Your First Market?
            </h2>
            <p className="text-lg text-gray-400 mb-10">
              Join the future of prediction markets with AI-powered resolution
            </p>
            <Link
              href="/create"
              className="inline-flex items-center gap-3 px-10 py-5 bg-[#5CFFB5] text-[#050507] font-pixel text-sm rounded pixel-border pixel-transition hover:bg-[#4de8a3] mint-glow"
            >
              LAUNCH APP
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
