import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();
  if (!q) return NextResponse.json({ error: "Missing q" }, { status: 400 });

  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=10`;
    const res = await fetch(url);

    if (!res.ok) {
      return NextResponse.json({ error: "iTunes search failed" }, { status: 502 });
    }

    const data = await res.json();

    // Map iTunes fields to your existing Track interface
    const tracks = (data.results || []).map((item: any) => ({
      id: String(item.trackId),
      trackName: item.trackName,
      artistName: item.artistName,
      albumName: item.collectionName,
      external_url: item.trackViewUrl, // Apple Music link
    }));

    return NextResponse.json({ tracks });
  } catch (err) {
    console.error("iTunes search error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}