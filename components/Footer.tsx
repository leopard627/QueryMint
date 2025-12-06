"use client";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-900/50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Left - Branding */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">Q</span>
            </div>
            <div>
              <p className="text-sm font-medium text-white">QueryMint</p>
              <p className="text-xs text-gray-500">Built for Avalanche Hackathon</p>
            </div>
          </div>

          {/* Center - Tech Stack */}
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2 py-1 bg-purple-500/10 text-purple-400 rounded-md border border-purple-500/20">
              x402
            </span>
            <span className="text-gray-600">+</span>
            <span className="px-2 py-1 bg-pink-500/10 text-pink-400 rounded-md border border-pink-500/20">
              Flock.io
            </span>
            <span className="text-gray-600">+</span>
            <span className="px-2 py-1 bg-red-500/10 text-red-400 rounded-md border border-red-500/20">
              Avalanche
            </span>
          </div>

          {/* Right - Links */}
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <a
              href="https://subnets-test.avax.network/c-chain"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Explorer
            </a>
            <a
              href="https://faucet.avax.network/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Faucet
            </a>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-6 pt-4 border-t border-white/5 text-center text-xs text-gray-600">
          2025 QueryMint. Powered by Qwen3-30B AI Oracle.
        </div>
      </div>
    </footer>
  );
}
