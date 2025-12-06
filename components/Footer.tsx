"use client";

export function Footer() {
  return (
    <footer className="border-t-2 border-[#2a2a2a] bg-[#050507]">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Left - Branding */}
          <div className="flex items-center gap-3">
            <img
              src="https://s3.ap-northeast-2.amazonaws.com/alpsoft.io/manual/query-mint.png"
              alt="QueryMint"
              className="h-8 w-auto"
            />
            <div>
              <p className="font-pixel text-xs text-white">QueryMint</p>
              <p className="text-[10px] text-gray-500">Built for Avalanche Hackathon</p>
            </div>
          </div>

          {/* Center - Tech Stack */}
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2 py-1 bg-[#5CFFB5]/10 text-[#5CFFB5] rounded border border-[#5CFFB5]/20 pixel-transition hover:bg-[#5CFFB5]/20">
              x402
            </span>
            <span className="text-gray-600">+</span>
            <span className="px-2 py-1 bg-[#A57CFF]/10 text-[#A57CFF] rounded border border-[#A57CFF]/20 pixel-transition hover:bg-[#A57CFF]/20">
              Flock.io AI Agent
            </span>
            <span className="text-gray-600">+</span>
            <span className="px-2 py-1 bg-red-500/10 text-red-400 rounded border border-red-500/20 pixel-transition hover:bg-red-500/20">
              Avalanche
            </span>
          </div>

          {/* Right - Links */}
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <a
              href="https://testnet.snowscan.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#5CFFB5] transition-colors"
            >
              Explorer
            </a>
            <a
              href="https://faucet.avax.network/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#5CFFB5] transition-colors"
            >
              Faucet
            </a>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-6 pt-4 border-t border-[#2a2a2a] text-center text-[10px] text-gray-600">
          2025 QueryMint. AI Agent powered by Flock.io (GPT, Gemini, Claude & more)
        </div>
      </div>
    </footer>
  );
}
