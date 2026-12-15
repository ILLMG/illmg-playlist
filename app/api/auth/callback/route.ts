import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  const savedState = request.cookies.get("spotify_auth_state")?.value;
  const baseUrl =
    process.env.NODE_ENV === "production"
      ? request.nextUrl.origin
      : "http://127.0.0.1:3000";

  if (error || !code || !state || state !== savedState) {
    console.error("Auth callback error:", error || "State mismatch / missing code");
    return NextResponse.redirect(`${baseUrl}/?auth_error=1`);
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID!;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET!;
  const redirectUri =
    process.env.SPOTIFY_REDIRECT_URI || "http://127.0.0.1:3000/api/auth/callback";
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenRes.ok) {
    const errText = await tokenRes.text();
    console.error("Callback token exchange failed:", tokenRes.status, errText);
    return NextResponse.redirect(`${baseUrl}/?auth_error=1`);
  }

  const tokenData = await tokenRes.json();
  const expiresAt = Date.now() + (tokenData.expires_in - 60) * 1000;

  const response = NextResponse.redirect(`${baseUrl}/`);
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };

  response.cookies.set("spotify_access_token", tokenData.access_token, {
    ...cookieOptions,
    maxAge: tokenData.expires_in,
  });
  if (tokenData.refresh_token) {
    response.cookies.set("spotify_refresh_token", tokenData.refresh_token, {
      ...cookieOptions,
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  response.cookies.set("spotify_expires_at", String(expiresAt), {
    ...cookieOptions,
    maxAge: 60 * 60 * 24 * 30,
  });
  response.cookies.delete("spotify_auth_state");

  return response;
}