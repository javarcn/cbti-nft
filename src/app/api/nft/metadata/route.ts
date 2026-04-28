import { NextRequest, NextResponse } from "next/server";
import archetypesData from "@/data/archetypes.json";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const name = searchParams.get("name") || "Zen Holder";
  const cv = searchParams.get("cv") || "0";
  const tm = searchParams.get("tm") || "0";
  const im = searchParams.get("im") || "0";
  const cp = searchParams.get("cp") || "0";
  const cu = searchParams.get("cu") || "0";
  const rarity = searchParams.get("rarity") || "Common";

  const archetype = archetypesData.find((a) => a.name === name);
  const cnName = archetype?.cnName || "";
  const oneLiner = archetype?.oneLiner || "";

  const imageParams = new URLSearchParams({
    name,
    cnName,
    oneLiner,
    cv,
    tm,
    im,
    cp,
    cu,
    rarity,
  });

  const baseUrl = request.nextUrl.origin;
  const imageUrl = `${baseUrl}/api/nft/image?${imageParams.toString()}`;

  // Metaplex NFT metadata standard
  const metadata = {
    name: `CBTI: ${name}`,
    symbol: "CBTI",
    description: `${cnName} — ${oneLiner}`,
    image: imageUrl,
    external_url: "https://cbti.app",
    attributes: [
      { trait_type: "Archetype", value: name },
      { trait_type: "Chinese Name", value: cnName },
      { trait_type: "Rarity", value: rarity },
      { trait_type: "Conviction (CV)", value: Number(cv) },
      { trait_type: "Timing (TM)", value: Number(tm) },
      { trait_type: "Impulse (IM)", value: Number(im) },
      { trait_type: "Copium (CP)", value: Number(cp) },
      { trait_type: "Curiosity (CU)", value: Number(cu) },
    ],
    properties: {
      category: "image",
      files: [{ uri: imageUrl, type: "image/png" }],
    },
  };

  return NextResponse.json(metadata);
}
