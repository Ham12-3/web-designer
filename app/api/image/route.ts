import { NextRequest, NextResponse } from "next/server";

const PEXELS_KEY = process.env.PEXELS_API_KEY;

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const query = searchParams.get("q") || "nature";
  const w = searchParams.get("w") || "800";
  const h = searchParams.get("h") || "600";

  // If Pexels API key is available, use it for high-quality contextual images
  if (PEXELS_KEY) {
    try {
      const res = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=15&orientation=landscape`,
        { headers: { Authorization: PEXELS_KEY } }
      );

      if (res.ok) {
        const data = await res.json();
        if (data.photos?.length > 0) {
          // Pick a random photo from results for variety
          const photo = data.photos[Math.floor(Math.random() * data.photos.length)];
          const imageUrl = `${photo.src.original}?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`;
          return NextResponse.redirect(imageUrl, 302);
        }
      }
    } catch {
      // Fall through to fallback
    }
  }

  // Fallback: loremflickr — free keyword-based image search, no API key needed
  const flickrUrl = `https://loremflickr.com/${w}/${h}/${encodeURIComponent(query)}`;
  return NextResponse.redirect(flickrUrl, 302);
}
