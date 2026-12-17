import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const PAYPAL_API =
  process.env.PAYPAL_API_BASE || "https://api-m.sandbox.paypal.com";
const resend = new Resend(process.env.RESEND_API_KEY);

async function getPayPalAccessToken() {
  const clientId =
    process.env.PAYPAL_CLIENT_ID || process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET!;
  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

  const res = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  const data = await res.json();
  return data.access_token;
}

export async function POST(request: NextRequest) {
  try {
    const { orderId, submission } = await request.json();
    if (!orderId) {
      return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
    }

    const token = await getPayPalAccessToken();

    const res = await fetch(`${PAYPAL_API}/v2/checkout/orders/${orderId}/capture`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();
    if (!res.ok || data.status !== "COMPLETED") {
      console.error("PayPal capture error:", data);
      return NextResponse.json({ error: "Capture failed" }, { status: 502 });
    }

    // Send email only after payment is COMPLETED
    if (submission && process.env.SUBMISSION_EMAIL) {
      const total =
        submission.totalCents != null
          ? (submission.totalCents / 100).toFixed(2)
          : "0.00";

      await resend.emails.send({
        from: "Playlist Portal <no-reply@yourdomain.com>",
        to: [process.env.SUBMISSION_EMAIL],
        replyTo: submission.email || undefined,
        subject: `PAID Submission: ${submission.trackName} — ${submission.artistName}`,
        html: `
          <h3>Paid Playlist Submission (PayPal)</h3>
          <p><strong>Email:</strong> ${submission.email}</p>
          <p><strong>Artist:</strong> ${submission.artistName}</p>
          <p><strong>Track:</strong> ${submission.trackName}</p>
          <p><strong>Link:</strong> ${submission.spotifyLink}</p>
          <p><strong>Playlist:</strong> ${submission.playlistChoice}</p>
          <p><strong>Track ID:</strong> ${submission.spotifyTrackId}</p>
          <p><strong>Tip:</strong> $${submission.tipAmount}</p>
          <p><strong>Total Paid:</strong> $${total}</p>
          <p><strong>Payment Method:</strong> paypal</p>
          <p><strong>PayPal Order ID:</strong> ${orderId}</p>
        `,
      });
    }

    return NextResponse.json({ status: data.status });
  } catch (err: any) {
    console.error("Capture error:", err);
    return NextResponse.json({ error: "Capture failed" }, { status: 500 });
  }
}