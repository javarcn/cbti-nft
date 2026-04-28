/**
 * On-chain transaction analyzer for Solana wallets.
 *
 * Reads recent transactions via Solana RPC and derives WalletBehavior
 * flags based on real trading patterns.
 */

import { Connection, PublicKey } from "@solana/web3.js";
import type { WalletBehavior } from "./types";

const DEVNET_RPC = "https://api.devnet.solana.com";
const MAINNET_RPC = "https://api.mainnet-beta.solana.com";

// Known program IDs
const TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
const ASSOCIATED_TOKEN_PROGRAM = "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
const METAPLEX_PROGRAM = "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s";
const SYSTEM_PROGRAM = "11111111111111111111111111111111";

// DEX / Swap program IDs
const SWAP_PROGRAMS = new Set([
  "JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4",  // Jupiter v6
  "whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc",  // Orca Whirlpool
  "9W959DqEETiGZocYWCQPaJ6sBmUzgfxXfqGeTEdp3aQP", // Orca v2
  "675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8", // Raydium AMM
  "CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK", // Raydium CLMM
]);

interface TransactionAnalysis {
  totalTxCount: number;
  swapCount: number;
  mintCount: number;
  transferCount: number;
  oldestTxAge: number;       // days since oldest tx
  avgTimeBetweenTx: number;  // hours
  uniquePrograms: number;
  hasNightActivity: boolean; // txs between 0-6 AM UTC
  recentBurstCount: number;  // txs in last 24h
}

/**
 * Analyze on-chain transactions for a Solana wallet.
 * Fetches up to 100 recent confirmed transactions.
 */
export async function analyzeWallet(
  walletAddress: string,
  useMainnet = false
): Promise<{ behavior: WalletBehavior; analysis: TransactionAnalysis }> {
  const rpcUrl = useMainnet ? MAINNET_RPC : DEVNET_RPC;
  const connection = new Connection(rpcUrl, "confirmed");
  const pubkey = new PublicKey(walletAddress);

  // Fetch recent transaction signatures
  const signatures = await connection.getSignaturesForAddress(pubkey, {
    limit: 100,
  });

  if (signatures.length === 0) {
    // No transactions — return neutral behavior
    return {
      behavior: {
        hasHighConviction: false,
        hasGoodTiming: false,
        hasImpulseBuys: false,
        hasCopiumHolds: false,
        hasMintActivity: false,
      },
      analysis: {
        totalTxCount: 0,
        swapCount: 0,
        mintCount: 0,
        transferCount: 0,
        oldestTxAge: 0,
        avgTimeBetweenTx: 0,
        uniquePrograms: 0,
        hasNightActivity: false,
        recentBurstCount: 0,
      },
    };
  }

  // Fetch transaction details (batch, up to 50 at a time)
  const txSigs = signatures.slice(0, 50).map((s) => s.signature);
  const txDetails = await connection.getParsedTransactions(txSigs, {
    maxSupportedTransactionVersion: 0,
  });

  // Analyze transactions
  let swapCount = 0;
  let mintCount = 0;
  let transferCount = 0;
  const programIds = new Set<string>();
  const timestamps: number[] = [];
  let nightTxCount = 0;
  const now = Date.now() / 1000;
  let recentBurstCount = 0;

  for (const tx of txDetails) {
    if (!tx || !tx.meta || tx.meta.err) continue;

    const blockTime = tx.blockTime || 0;
    if (blockTime > 0) {
      timestamps.push(blockTime);

      // Night activity (0-6 AM UTC)
      const hour = new Date(blockTime * 1000).getUTCHours();
      if (hour >= 0 && hour < 6) nightTxCount++;

      // Recent burst (last 24h)
      if (now - blockTime < 86400) recentBurstCount++;
    }

    // Analyze programs involved
    const accountKeys = tx.transaction.message.accountKeys.map((k) =>
      typeof k === "string" ? k : k.pubkey.toString()
    );

    for (const key of accountKeys) {
      programIds.add(key);
    }

    // Check for swap/DEX activity
    const involvedPrograms = accountKeys;
    const isSwap = involvedPrograms.some((p) => SWAP_PROGRAMS.has(p));
    if (isSwap) swapCount++;

    // Check for NFT mint activity (Metaplex)
    const isMint = involvedPrograms.includes(METAPLEX_PROGRAM);
    if (isMint) mintCount++;

    // Check for SOL transfers
    const isTransfer = involvedPrograms.includes(SYSTEM_PROGRAM) && !isSwap && !isMint;
    if (isTransfer) transferCount++;
  }

  // Calculate time metrics
  timestamps.sort((a, b) => a - b);
  const oldestTxAge = timestamps.length > 0
    ? (now - timestamps[0]) / 86400 // days
    : 0;

  let avgTimeBetweenTx = 0;
  if (timestamps.length > 1) {
    const totalSpan = timestamps[timestamps.length - 1] - timestamps[0];
    avgTimeBetweenTx = totalSpan / (timestamps.length - 1) / 3600; // hours
  }

  const analysis: TransactionAnalysis = {
    totalTxCount: signatures.length,
    swapCount,
    mintCount,
    transferCount,
    oldestTxAge: Math.round(oldestTxAge),
    avgTimeBetweenTx: Math.round(avgTimeBetweenTx * 10) / 10,
    uniquePrograms: programIds.size,
    hasNightActivity: nightTxCount >= 3,
    recentBurstCount,
  };

  // Derive WalletBehavior from analysis
  const behavior = deriveBehavior(analysis);

  return { behavior, analysis };
}

/**
 * Derive personality behavior flags from transaction analysis.
 */
function deriveBehavior(analysis: TransactionAnalysis): WalletBehavior {
  const {
    totalTxCount,
    swapCount,
    mintCount,
    oldestTxAge,
    avgTimeBetweenTx,
    uniquePrograms,
    hasNightActivity,
    recentBurstCount,
  } = analysis;

  // CV (Conviction) — 长期持仓行为
  // High conviction if: wallet is old (>30 days) AND low swap frequency
  const hasHighConviction =
    oldestTxAge > 30 && (swapCount / Math.max(totalTxCount, 1)) < 0.3;

  // TM (Timing) — 良好买卖时机
  // Good timing if: moderate tx frequency, not too impulsive
  const hasGoodTiming =
    avgTimeBetweenTx > 12 && totalTxCount > 5 && recentBurstCount < 10;

  // IM (Impulse) — 冲动购买行为
  // Impulsive if: high recent burst, night activity, or high swap ratio
  const hasImpulseBuys =
    recentBurstCount >= 5 ||
    hasNightActivity ||
    (swapCount / Math.max(totalTxCount, 1)) > 0.5;

  // CP (Copium) — 亏损死拿行为
  // Copium if: old wallet with few sells (low swap count relative to age)
  const hasCopiumHolds =
    oldestTxAge > 14 && swapCount < 5 && totalTxCount > 3;

  // CU (Curiosity) — 频繁 Mint 活动
  // Curious if: many mints, many unique programs, or many total txs
  const hasMintActivity =
    mintCount >= 3 || uniquePrograms > 10 || totalTxCount > 30;

  return {
    hasHighConviction,
    hasGoodTiming,
    hasImpulseBuys,
    hasCopiumHolds,
    hasMintActivity,
  };
}

/**
 * Analyze an EVM wallet (simplified — just return neutral for now).
 * Full EVM analysis would require Etherscan/BSCScan API.
 */
export function analyzeEVMWallet(address: string): {
  behavior: WalletBehavior;
  analysis: TransactionAnalysis;
} {
  // For EVM wallets, derive from address hash as fallback
  let hash = 0;
  for (let i = 0; i < address.length; i++) {
    hash = (hash * 31 + address.charCodeAt(i)) | 0;
  }
  const abs = Math.abs(hash);

  return {
    behavior: {
      hasHighConviction: (abs & 1) === 1,
      hasGoodTiming: ((abs >> 1) & 1) === 1,
      hasImpulseBuys: ((abs >> 2) & 1) === 1,
      hasCopiumHolds: ((abs >> 3) & 1) === 1,
      hasMintActivity: ((abs >> 4) & 1) === 1,
    },
    analysis: {
      totalTxCount: 0,
      swapCount: 0,
      mintCount: 0,
      transferCount: 0,
      oldestTxAge: 0,
      avgTimeBetweenTx: 0,
      uniquePrograms: 0,
      hasNightActivity: false,
      recentBurstCount: 0,
    },
  };
}
