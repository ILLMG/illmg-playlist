import Link from "next/link";

export default function ThankYouPage() {
  return (
    <div className="min-h-screen bg-[#090a14] text-white flex flex-col items-center justify-center p-6">
      <div className="bg-white/5 border border-white/10 rounded-3xl p-10 max-w-lg w-full text-center">
        <h1 className="text-4xl font-black mb-4 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
          Thank You!
        </h1>
        <p className="text-white/70 mb-8">
          Your payment was received and your track submission has been logged.
          Our curation team will review it shortly.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-bold text-white"
        >
          Return to Portal
        </Link>
      </div>
    </div>
  );
}