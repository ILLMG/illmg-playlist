import { NextRequest, NextResponse } from "next/server";

async function refreshAccessToken(refreshToken: string) {
  const clientId = process.env.SPOTIFY_CLIENT_ID!;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET!;
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("Refresh token failed:", res.status, err);
    return null;
  }

  return res.json();
}

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();
  if (!q) return NextResponse.json({ error: "Missing q" }, { status: 400 });

  let accessToken = request.cookies.get("spotify_access_token")?.value;
  const refreshToken = request.cookies.get("spotify_refresh_token")?.value;
  const expiresAt = Number(request.cookies.get("spotify_expires_at")?.value || 0);

  let newTokenData: any = null;

  // Refresh if expired or missing
  if ((!accessToken || Date.now() >= expiresAt) && refreshToken) {
    newTokenData = await refreshAccessToken(refreshToken);
    if (newTokenData?.access_token) {
      accessToken = newTokenData.access_token;
    }
  }

  if (!accessToken) {
    return NextResponse.json(
      { error: "Not authenticated. Please connect Spotify first.", needsAuth: true },
      { status: 401 }
    );
  }

  const searchRes = await fetch(
    `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track&limit=10`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  if (!searchRes.ok) {
    const errText = await searchRes.text();
    console.error("SEARCH FAILED:", searchRes.status, errText);
    return NextResponse.json(
      { error: `Spotify search failed (${searchRes.status})`, details: errText },
      { status: searchRes.status }
    );
  }

  const data = await searchRes.json();
  const tracks = data.tracks.items.map((track: any) => ({
    id: track.id,
    trackName: track.name,
    artistName: track.artists.map((a: any) => a.name).join(", "),
    albumName: track.album.name,
    external_url: track.external_urls.spotify,
  }));

  const response = NextResponse.json({ tracks });

  if (newTokenData?.access_token) {
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
    };
    response.cookies.set("spotify_access_token", newTokenData.access_token, {
      ...cookieOptions,
      maxAge: newTokenData.expires_in,
    });
    if (newTokenData.refresh_token) {
      response.cookies.set("spotify_refresh_token", newTokenData.refresh_token, {
        ...cookieOptions,
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    response.cookies.set(
      "spotify_expires_at",
      String(Date.now() + (newTokenData.expires_in - 60) * 1000),
      { ...cookieOptions, maxAge: 60 * 60 * 24 * 30 }
    );
  }

  return response;
}