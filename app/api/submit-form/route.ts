import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { error } = await resend.emails.send({
      from: "Playlist Portal <info@illustr3usmusic.com>", // Replace with verified domain in production
      to: ["services@illustr3usmusic.com"], // Your dedicated mailbox
      subject: `New Submission: ${body.trackName} — ${body.artistName}`,
      html: `
        <h3>New Playlist Submission</h3>
        <p><strong>Email:</strong> ${body.email}</p>
        <p><strong>Artist:</strong> ${body.artistName}</p>
        <p><strong>Track:</strong> ${body.trackName}</p>
        <p><strong>Link:</strong> ${body.spotifyLink}</p>
        <p><strong>Playlist:</strong> ${body.playlistChoice}</p>
        <p><strong>Total:</strong> $${(body.totalCents / 100).toFixed(2)}</p>
        <p><strong>Payment:</strong> ${body.paymentMethod}</p>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error: "Email failed" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Submit error:", err);
    return NextResponse.json({ error: "Submit failed" }, { status: 500 });
  }
}