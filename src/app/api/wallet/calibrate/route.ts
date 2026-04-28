import { NextResponse } from "next/server";
import { calibrateScores } from "@/lib/walletCalibrator";
import { mapArchetype } from "@/lib/typeMapper";
import { analyzeWallet, analyzeEVMWallet } from "@/lib/onchainAnalyzer";
import type { DimensionScores, Archetype } from "@/lib/types";
import archetypesData from "@/data/archetypes.json";

const BASE58_REGEX = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const EVM_REGEX = /^0x[0-9a-fA-F]{40}$/;

function isValidWalletAddress(address: string): boolean {
  return BASE58_REGEX.test(address) || EVM_REGEX.test(address);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { walletAddress, scores } = body as {
      walletAddress: string;
      scores: DimensionScores;
    };

    if (!walletAddress || !isValidWalletAddress(walletAddress)) {
      return NextResponse.json(
        { error: "Invalid wallet address format." },
        { status: 400 }
      );
    }

    if (!scores || typeof scores !== "object") {
      return NextResponse.json(
        { error: "Invalid scores object" },
        { status: 400 }
      );
    }

    try {
      // Analyze real on-chain transactions
      let result;
      if (BASE58_REGEX.test(walletAddress)) {
        // Solana wallet — read real transactions from devnet
        result = await analyzeWallet(walletAddress, false);
      } else {
        // EVM wallet — fallback to hash-based analysis
        result = analyzeEVMWallet(walletAddress);
      }

      const { behavior, analysis } = result;

      // Calibrate scores based on on-chain behavior
      const calibratedScores = calibrateScores(scores, behavior);

      // Remap archetype
      const archetypeName = mapArchetype(calibratedScores);
      const archetypeConfig = (archetypesData as Archetype[]).find(
        (a) => a.name === archetypeName
      );

      return NextResponse.json({
        calibratedScores,
        archetype: archetypeConfig,
        // Include analysis for transparency
        walletAnalysis: {
          totalTransactions: analysis.totalTxCount,
          swapTransactions: analysis.swapCount,
          mintTransactions: analysis.mintCount,
          walletAge: `${analysis.oldestTxAge} days`,
          behaviorFlags: behavior,
        },
      });
    } catch (err) {
      console.error("On-chain analysis failed:", err);
      return NextResponse.json(
        { error: "Failed to read on-chain data. Please try again." },
        { status: 502 }
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}
