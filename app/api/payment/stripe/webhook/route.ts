import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { Resend } from "resend";

function getStripe() {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    return new Stripe(key);
}

function getResend() {
    const key = process.env.RESEND_API_KEY;
    if (!key) throw new Error("RESEND_API_KEY is not set");
    return new Resend(key);
}

export async function POST(request: NextRequest) {
    const stripe = getStripe();
    const resend = getResend();

    const sig = request.headers.get("stripe-signature");
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!sig || !webhookSecret) {
        return NextResponse.json({ error: "Missing signature" }, { status: 400 });
    }
    const rawBody = await request.text();
    const signature: string = sig;
    const secret: string = webhookSecret;

  let event: Stripe.Event;
  try {
      event = stripe.webhooks.constructEvent(rawBody, signature, secret);;
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const m = session.metadata || {};
    const total = ((session.amount_total || 200) / 100).toFixed(2);

    await resend.emails.send({
      from: "Playlist Portal <no-reply@yourdomain.com>",
      to: [process.env.SUBMISSION_EMAIL!],
      replyTo: m.email || undefined,
      subject: `PAID Submission: ${m.trackName} — ${m.artistName}`,
      html: `
        <h3>Paid Playlist Submission (Stripe)</h3>
        <p><strong>Email:</strong> ${m.email}</p>
        <p><strong>Artist:</strong> ${m.artistName}</p>
        <p><strong>Track:</strong> ${m.trackName}</p>
        <p><strong>Link:</strong> ${m.spotifyLink}</p>
        <p><strong>Playlist:</strong> ${m.playlistChoice}</p>
        <p><strong>Track ID:</strong> ${m.spotifyTrackId}</p>
        <p><strong>Tip:</strong> $${m.tipAmount}</p>
        <p><strong>Total Paid:</strong> $${total}</p>
        <p><strong>Payment Method:</strong> stripe</p>
        <p><strong>Session ID:</strong> ${session.id}</p>
      `,
    });
  }

  return NextResponse.json({ received: true });
}