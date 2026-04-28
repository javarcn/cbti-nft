import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";

export const runtime = "edge";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const name = searchParams.get("name") || "Zen Holder";
  const cnName = searchParams.get("cnName") || "佛系持仓者";
  const oneLiner = searchParams.get("oneLiner") || "";
  const cv = Number(searchParams.get("cv") || 0);
  const tm = Number(searchParams.get("tm") || 0);
  const im = Number(searchParams.get("im") || 0);
  const cp = Number(searchParams.get("cp") || 0);
  const cu = Number(searchParams.get("cu") || 0);
  const rarity = searchParams.get("rarity") || "Common";

  const scores = [
    { label: "信仰 CV", value: cv, color: "#a855f7" },
    { label: "择时 TM", value: tm, color: "#3b82f6" },
    { label: "冲动 IM", value: im, color: "#ec4899" },
    { label: "Copium CP", value: cp, color: "#eab308" },
    { label: "好奇 CU", value: cu, color: "#22c55e" },
  ];
  const maxScore = Math.max(...scores.map((s) => s.value), 1);

  return new ImageResponse(
    (
      <div
        style={{
          width: "800px",
          height: "800px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(145deg, #0c0a1a 0%, #1a0e2e 30%, #0f172a 60%, #0c0a1a 100%)",
          fontFamily: "sans-serif",
          color: "white",
          padding: "50px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Border glow */}
        <div
          style={{
            position: "absolute",
            inset: "4px",
            borderRadius: "24px",
            border: "2px solid rgba(168, 85, 247, 0.3)",
            display: "flex",
          }}
        />

        {/* Top badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "12px",
          }}
        >
          <div
            style={{
              fontSize: "14px",
              color: "#6b7280",
              letterSpacing: "3px",
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            CBTI · 加密持仓者类型指数
          </div>
        </div>

        {/* Rarity badge */}
        <div
          style={{
            fontSize: "12px",
            padding: "4px 16px",
            borderRadius: "20px",
            background: rarity === "Rare" ? "rgba(168, 85, 247, 0.2)" : "rgba(107, 114, 128, 0.2)",
            border: `1px solid ${rarity === "Rare" ? "rgba(168, 85, 247, 0.5)" : "rgba(107, 114, 128, 0.3)"}`,
            color: rarity === "Rare" ? "#c084fc" : "#9ca3af",
            marginBottom: "20px",
            display: "flex",
          }}
        >
          {rarity === "Rare" ? "✦ RARE" : "◆ COMMON"}
        </div>

        {/* Archetype name */}
        <div
          style={{
            fontSize: "48px",
            fontWeight: 800,
            background: "linear-gradient(90deg, #c084fc, #ec4899, #facc15)",
            backgroundClip: "text",
            color: "transparent",
            marginBottom: "8px",
            display: "flex",
          }}
        >
          {name}
        </div>

        {/* Chinese name */}
        <div
          style={{
            fontSize: "32px",
            fontWeight: 700,
            color: "#e5e7eb",
            marginBottom: "20px",
            display: "flex",
          }}
        >
          {cnName}
        </div>

        {/* One-liner */}
        <div
          style={{
            fontSize: "16px",
            color: "#9ca3af",
            fontStyle: "italic",
            marginBottom: "40px",
            textAlign: "center",
            maxWidth: "600px",
            display: "flex",
          }}
        >
          &ldquo;{oneLiner}&rdquo;
        </div>

        {/* Dimension bars */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "14px",
            width: "550px",
          }}
        >
          {scores.map((s) => (
            <div
              key={s.label}
              style={{ display: "flex", alignItems: "center", gap: "12px" }}
            >
              <div
                style={{
                  width: "90px",
                  fontSize: "14px",
                  color: "#9ca3af",
                  display: "flex",
                }}
              >
                {s.label}
              </div>
              <div
                style={{
                  flex: 1,
                  height: "16px",
                  background: "#1f2937",
                  borderRadius: "8px",
                  overflow: "hidden",
                  display: "flex",
                }}
              >
                <div
                  style={{
                    width: `${(s.value / maxScore) * 100}%`,
                    height: "100%",
                    background: s.color,
                    borderRadius: "8px",
                    display: "flex",
                  }}
                />
              </div>
              <div
                style={{
                  width: "30px",
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "#e5e7eb",
                  textAlign: "right",
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                {s.value}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div
          style={{
            marginTop: "40px",
            fontSize: "12px",
            color: "#374151",
            display: "flex",
          }}
        >
          cbti.app · Solana NFT Identity Card
        </div>
      </div>
    ),
    { width: 800, height: 800 }
  );
}
