"use client";

import { useState } from "react";
import { useCBTIStore } from "@/store/cbtiStore";
import WalletConnectModal from "@/components/WalletConnectModal";

export default function Navbar() {
  const { walletAddress, setWallet } = useCBTIStore();
  const [showModal, setShowModal] = useState(false);

  const shortAddress = walletAddress
    ? `${walletAddress.slice(0, 4)}...${walletAddress.slice(-4)}`
    : null;

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 py-3 sm:px-6">
        <span className="text-sm font-bold text-purple-400 tracking-wide">CBTI</span>

        {walletAddress ? (
          <button
            className="flex items-center gap-2 rounded-full bg-gray-800 border border-gray-700 px-4 py-2 text-sm font-medium text-purple-300 transition hover:border-purple-500 hover:bg-gray-750"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current text-purple-400" aria-hidden="true">
              <path d="M21 18v1a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M16 12h5v4h-5a2 2 0 010-4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="18" cy="14" r="0.5" fill="currentColor" stroke="currentColor" />
            </svg>
            {shortAddress}
          </button>
        ) : (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 rounded-full bg-purple-600 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-purple-500/20 transition hover:bg-purple-500 hover:scale-105 active:scale-95"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
              <path d="M21 18v1a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M16 12h5v4h-5a2 2 0 010-4z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="18" cy="14" r="0.5" fill="currentColor" stroke="currentColor" />
            </svg>
            连接钱包
          </button>
        )}
      </nav>

      <WalletConnectModal
        isOpen={showModal}
        onClose={(address) => {
          setShowModal(false);
          setWallet(address);
        }}
        onSkip={() => setShowModal(false)}
      />
    </>
  );
}
