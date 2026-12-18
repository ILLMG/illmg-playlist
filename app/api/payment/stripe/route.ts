import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

function getStripe() {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) {
        throw new Error("STRIPE_SECRET_KEY is not set");
    }
    return new Stripe(key);
}

export async function POST(request: NextRequest) {
    try {
        const stripe = getStripe();
        const body = await request.json();
    const {
      amountCents,
      email,
      artistName,
      trackName,
      spotifyLink,
      playlistChoice,
      spotifyTrackId,
      tipAmount,
      paymentMethod,
    } = body;

    if (!amountCents || amountCents < 200) {
      return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://127.0.0.1:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Playlist Review Fee",
              description: `${trackName} → ${playlistChoice}`,
            },
            unit_amount: amountCents,
          },
          quantity: 1,
        },
      ],
      metadata: {
        email: email || "",
        artistName: artistName || "",
        trackName: trackName || "",
        spotifyLink: spotifyLink || "",
        playlistChoice: playlistChoice || "",
        spotifyTrackId: spotifyTrackId || "",
        tipAmount: String(tipAmount ?? 0),
        paymentMethod: paymentMethod || "stripe",
      },
      success_url: `${baseUrl}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    console.error("Stripe session error:", err);
    return NextResponse.json(
      { error: "Stripe session failed" },
      { status: 500 }
    );
  }
}