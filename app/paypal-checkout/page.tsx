"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

declare global {
  interface Window {
    paypal?: any;
  }
}

function PayPalCheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const amountCents = Number(searchParams.get("amount") || 200);
  const track = searchParams.get("track") || "Selected Track";

  const [status, setStatus] = useState("Initializing PayPal...");
  const [error, setError] = useState("");

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;

    if (!clientId) {
      setError("Missing NEXT_PUBLIC_PAYPAL_CLIENT_ID");
      return;
    }

    const existingScript = document.querySelector(
      'script[src*="paypal.com/sdk/js"]'
    );
    if (existingScript && window.paypal) {
      renderButtons();
      return;
    }

    const script = document.createElement("script");
    script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(
      clientId
    )}&currency=USD&intent=capture`;
    script.async = true;

    script.onload = () => {
      setStatus("");
      renderButtons();
    };

    script.onerror = () => {
      setError("Failed to load PayPal SDK. Check your internet/blocker.");
    };

    document.body.appendChild(script);

    function renderButtons() {
      const container = document.getElementById("paypal-button-container");
      if (!container || !window.paypal) return;
      container.innerHTML = "";

      window.paypal
        .Buttons({
          style: {
            layout: "vertical",
            color: "blue",
            shape: "rect",
            label: "pay",
          },
          createOrder: async () => {
            const res = await fetch("/api/payment/paypal/create-order", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ amountCents }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Create order failed");
            return data.id;
          },
            onApprove: async (data: any) => {
                setStatus("Capturing payment...");

                const pendingRaw = sessionStorage.getItem("pendingSubmission");
                const submission = pendingRaw ? JSON.parse(pendingRaw) : null;

                const res = await fetch("/api/payment/paypal/capture-order", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        orderId: data.orderID,
                        submission,
                    }),
                });

                const result = await res.json();
                if (!res.ok || result.status !== "COMPLETED") {
                    setError("Payment capture failed. Please contact support.");
                    return;
                }

                sessionStorage.removeItem("pendingSubmission");
                router.push("/thank-you");
            },

          onError: (err: any) => {
            console.error("PayPal Button Error:", err);
            setError("PayPal encountered an error. Please try again.");
          },
        })
        .render("#paypal-button-container");
    }
  }, [amountCents, router]);

  return (
    <main className="min-h-screen bg-[#090a14] text-white flex flex-col items-center justify-center p-6">
      <div className="bg-white/5 border border-white/10 rounded-3xl p-8 max-w-md w-full text-center shadow-2xl">
        <h1 className="text-3xl font-black mb-2 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          PayPal Checkout
        </h1>
        <p className="text-white/60 text-sm mb-1">Track: {track}</p>
        <p className="text-cyan-300 font-bold text-xl mb-6">
          Total: ${(amountCents / 100).toFixed(2)}
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs font-semibold">
            {error}
          </div>
        )}

        {status && !error && (
          <p className="text-xs text-yellow-400 mb-4">{status}</p>
        )}

        <div id="paypal-button-container" className="min-h-[120px]" />

        <button
          type="button"
          onClick={() => router.push("/")}
          className="mt-6 text-xs text-white/50 hover:text-white underline"
        >
          ← Cancel and return to portal
        </button>
      </div>
    </main>
  );
}

export default function PayPalCheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#090a14]" />}>
      <PayPalCheckoutContent />
    </Suspense>
  );
}