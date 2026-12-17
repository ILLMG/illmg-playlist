"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

interface Track {
  id: string;
  trackName: string;
  artistName: string;
  albumName: string;
  external_url: string;
}

interface PlaylistOption {
  id: string;
  name: string;
  image: string;
  description: string;
}

// ============================================================================
// SPOTIFY EMBED <iframe> CODES
// ============================================================================
const SPOTIFY_EMBED_1 = (
  <iframe
    data-testid="embed-iframe"
    style={{ borderRadius: "12px" }}
    src="https://open.spotify.com/embed/playlist/77Rulvmv3bI5BPVp2AfQ9u?utm_source=generator&si=d8c1ad6cc0e44b63"
    width="100%"
    height="352"
    frameBorder="0"
    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
    loading="lazy"
  ></iframe>
);

const SPOTIFY_EMBED_2 = (
  <iframe
    data-testid="embed-iframe"
    style={{ borderRadius: "12px" }}
    src="https://open.spotify.com/embed/playlist/3vLecP1QWpcEf3bwRgxitX?utm_source=generator&theme=0&si=32fd8580036d4107"
    width="100%"
    height="352"
    frameBorder="0"
    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
    loading="lazy"
  ></iframe>
);

const PLAYLISTS: PlaylistOption[] = [
  {
    id: "emerging",
    name: "Emerging Smoke",
    image: "/playlists/Emerging Smoke.png",
    description:
      "Featuring artists like BossMan Dlow, Don Toliver, Sexy Red, Glorilla, and more...",
  },
  {
    id: "quirky",
    name: "Quirky Bars",
    image: "/playlists/Quirky Bars.png",
    description:
      "Featuring artists like Earl Sweatshirt, MIKE, JID, Mac Miller, Smino and more...",
  },
  {
    id: "afrolab",
    name: "AfroLAB",
    image: "/playlists/AfroLAB.jpg",
    description:
      "Afrobeat, Latin Pop, Dancehall, featuring acts like Burna Boy, Wiz Kid, Tems, J Balvin",
  },
  {
    id: "modern",
    name: "Modern R&B",
    image: "/playlists/Modern RB.png",
    description: "Independent creators & alternative",
  },
  {
    id: "hiphop",
    name: "Rappinease",
    image: "/playlists/Rappinease.png",
    description:
      "Hip Hop, Rap, featuring artists like Boldy James, Benny The Butcher, Clipse",
  },
  {
    id: "TopFinds",
    name: "Top Finds",
    image: "/playlists/Top Finds.png",
    description: "Indie, underground, emerging artist",
  },
];

function SideSpeaker({ side }: { side: "left" | "right" }) {
  const bars = Array.from({ length: 9 });

  return (
    <div
      className={`hidden lg:flex flex-col items-center justify-center gap-3 px-4 py-6 rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl shadow-[0_0_40px_rgba(34,211,238,0.08)] relative overflow-hidden group hover:border-cyan-400/40 transition-all duration-500`}
    >
      <div className="absolute top-3 left-3 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee] animate-pulse" />
      <div className="absolute bottom-3 right-3 w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_10px_#a855f7] animate-pulse" />

      <div className="w-16 h-16 rounded-full border-2 border-cyan-400/30 bg-gradient-to-br from-black to-gray-900 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform">
        <div className="w-8 h-8 rounded-full border border-cyan-300/40 bg-cyan-950/40 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-cyan-400/80 shadow-[0_0_12px_#22d3ee]" />
        </div>
      </div>

      <div className="w-20 h-28 rounded-2xl border border-white/15 bg-black/60 p-2 flex flex-col justify-between items-center relative overflow-hidden">
        <div className="w-full h-full rounded-xl border border-purple-500/30 bg-gradient-to-b from-purple-950/40 to-black flex flex-col items-center justify-center gap-1.5">
          <div className="flex items-end gap-1 h-10">
            {bars.slice(0, 5).map((_, i) => (
              <span
                key={i}
                className="w-1.5 bg-gradient-to-t from-cyan-400 to-purple-400 rounded-full animate-pulse"
                style={{
                  height: `${20 + ((i * 13) % 24)}px`,
                  animationDuration: `${0.6 + (i % 4) * 0.2}s`,
                }}
              />
            ))}
          </div>
          <div className="w-8 h-8 rounded-full border border-white/20 bg-black shadow-[0_0_15px_rgba(168,85,247,0.35)]" />
        </div>
      </div>

      <div className="flex items-end gap-1 h-6">
        {bars.map((_, i) => (
          <span
            key={i}
            className="w-1 bg-cyan-400/70 rounded-full animate-pulse"
            style={{
              height: `${8 + ((i * 7) % 16)}px`,
              animationDuration: `${0.5 + (i % 3) * 0.25}s`,
            }}
          />
        ))}
      </div>

      <span className="text-[10px] uppercase tracking-[0.25em] text-white/40 font-bold mt-1">
        {side === "left" ? "L-CHANNEL" : "R-CHANNEL"}
      </span>
    </div>
  );
}

export default function PlaylistPortal() {
  const router = useRouter();
  const [selectedPlaylist, setSelectedPlaylist] = useState<PlaylistOption | null>(null);
  const [query, setQuery] = useState("");
  const [tracks, setTracks] = useState<Track[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    artistName: "",
    trackName: "",
    spotifyLink: "",
    playlistChoice: "",
  });

  // === PAYMENT STATE ===
  const [tipAmount, setTipAmount] = useState(0); // in whole dollars
  const [paymentMethod, setPaymentMethod] = useState<"stripe" | "paypal">("stripe");
  const totalCents = 200 + tipAmount * 100; // $2.00 fixed review fee + optional tip

  const carouselRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || selectedPlaylist) return;
    const interval = setInterval(() => {
      setRotation((prev) => prev + 0.25);
    }, 16);
    return () => clearInterval(interval);
  }, [isPaused, selectedPlaylist]);

  const handleSelectPlaylist = (playlist: PlaylistOption) => {
    setSelectedPlaylist(playlist);
    setFormData((prev) => ({ ...prev, playlistChoice: playlist.name }));
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setShowResults(true);
    setErrorMsg("");

    try {
      const res = await fetch(`/api/spotify/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Search failed");
        setTracks([]);
        return;
      }
      setTracks(data.tracks || []);
    } catch {
      setErrorMsg("Network error while searching.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTrack = (track: Track) => {
    setSelectedTrack(track);
    setFormData((prev) => ({
      ...prev,
      artistName: track.artistName,
      trackName: track.trackName,
      spotifyLink: track.external_url,
    }));
    setShowResults(false);
  };

  // === UPDATED SUBMIT WITH PAYMENT FLOW (EMAIL SENT ONLY AFTER PAYMENT) ===
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const submissionPayload = {
      email: formData.email,
      artistName: formData.artistName,
      trackName: formData.trackName,
      spotifyLink: formData.spotifyLink,
      playlistChoice: selectedPlaylist?.name || formData.playlistChoice,
      spotifyTrackId: selectedTrack?.id,
      tipAmount,
      totalCents,
      paymentMethod,
    };

    try {
      if (paymentMethod === "stripe") {
        const res = await fetch("/api/payment/stripe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amountCents: totalCents,
            ...submissionPayload,
          }),
        });
        const data = await res.json();

        if (!res.ok || !data.url) {
          setErrorMsg(data.error || "Stripe checkout failed");
          setLoading(false);
          return;
        }

        window.location.href = data.url;
      } else {
        // Store submission for PayPal capture step
        sessionStorage.setItem(
          "pendingSubmission",
          JSON.stringify(submissionPayload)
        );
        router.push(
          `/paypal-checkout?amount=${totalCents}&email=${encodeURIComponent(
            formData.email
          )}&track=${encodeURIComponent(formData.trackName)}`
        );
      }
    } catch {
      setErrorMsg("Payment initialization failed");
      setLoading(false);
    }
  };

  const radius = 200;
  const count = PLAYLISTS.length;

  return (
    <div className="min-h-screen bg-[#090a14] text-white font-sans overflow-x-hidden relative selection:bg-cyan-500 selection:text-black">
      {/* Ambient glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-purple-700/20 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] rounded-full bg-cyan-500/15 blur-[120px]" />
      </div>

      {/* NAV */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/LOGO.jpg"
            alt="Logo"
            className="w-13 h-10 rounded-full object-cover border border-white/10"
          />
          <span className="font-bold tracking-wider text-sm uppercase text-white/80">
             ILLU$TR3U$ MUSIC
          </span>
        </div>

        <nav className="hidden md:flex gap-6 text-xs font-semibold uppercase tracking-widest text-white/60">
          <a href="#stream-bays" className="hover:text-cyan-400 transition">
            Featured Playlists
          </a>
          <a href="/releases" className="hover:text-cyan-400 transition">
            Releases
          </a>
          <a href="/about" className="hover:text-cyan-400 transition">
            About
          </a>
        </nav>
      </header>

      {!selectedPlaylist ? (
        <main className="relative z-10 max-w-7xl mx-auto px-6 pt-8 pb-16 flex flex-col items-center">
          <div className="text-center max-w-2xl">
            <p className="text-xs font-bold tracking-[0.25em] text-cyan-400 uppercase mb-3">
              Curated Spotify Placement
            </p>
            <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-none bg-gradient-to-r from-white via-cyan-100 to-purple-300 bg-clip-text text-transparent">
              Select Your Playlist
            </h1>
            <p className="mt-4 text-white/60 text-base md:text-lg">
              Click any rotating card to lock in your target playlist, then search your track to submit.
            </p>
          </div>

          <div className="mt-10 w-full flex items-center justify-center gap-4 xl:gap-8">
            <SideSpeaker side="left" />

            <div
              className="relative flex-1 max-w-3xl h-[420px] flex items-center justify-center"
              style={{ perspective: "1000px" }}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div
                ref={carouselRef}
                className="relative w-[1px] h-[1px]"
                style={{
                  transformStyle: "preserve-3d",
                  transform: `rotateY(${rotation}deg)`,
                }}
              >
                {PLAYLISTS.map((pl, idx) => {
                  const angle = (360 / count) * idx;
                  return (
                    <button
                      key={pl.id}
                      onClick={() => handleSelectPlaylist(pl)}
                      className="absolute -left-[80px] -top-[100px] w-[160px] h-[200px] rounded-2xl overflow-hidden border border-white/15 bg-white/5 backdrop-blur-md shadow-2xl group cursor-pointer hover:border-cyan-400 transition-all duration-300"
                      style={{
                        transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                        backfaceVisibility: "hidden",
                      }}
                    >
                      <img
                        src={pl.image}
                        alt={pl.name}
                        className="w-full h-36 object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="p-2 text-center bg-black/70">
                        <div className="text-xs font-bold text-white truncate">
                          {pl.name}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <SideSpeaker side="right" />
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {PLAYLISTS.map((pl) => (
              <button
                key={pl.id}
                onClick={() => handleSelectPlaylist(pl)}
                className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400 transition"
              >
                {pl.name}
              </button>
            ))}
          </div>

          <section id="stream-bays" className="w-full max-w-5xl mt-16">
            <div className="text-center mb-6">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-purple-400">
                Live Preview Bays
              </span>
              <h2 className="text-2xl font-bold mt-1">Stream Our Featured Playlists</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative rounded-3xl p-[1px] bg-gradient-to-br from-cyan-400/50 via-white/10 to-purple-500/50 shadow-[0_0_35px_rgba(34,211,238,0.12)]">
                <div className="rounded-3xl bg-[#0c0e1a]/90 backdrop-blur-xl p-5 h-full flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
                      Bay 01 // Featured Stream
                    </span>
                    <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                  </div>
                  <div className="rounded-xl overflow-hidden bg-black/60 border border-white/10 min-h-[152px] flex items-center justify-center">
                    {SPOTIFY_EMBED_1 ? (
                      <div className="w-full">{SPOTIFY_EMBED_1}</div>
                    ) : (
                      <div className="text-center p-6 text-white/40 text-xs">
                        <p className="font-bold text-white/70 mb-1">
                          SPOTIFY EMBED SLOT 1
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="relative rounded-3xl p-[1px] bg-gradient-to-br from-purple-500/50 via-white/10 to-cyan-400/50 shadow-[0_0_35px_rgba(168,85,247,0.12)]">
                <div className="rounded-3xl bg-[#0c0e1a]/90 backdrop-blur-xl p-5 h-full flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-purple-300">
                      Bay 02 // Featured Stream
                    </span>
                    <span className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_#a855f7]" />
                  </div>
                  <div className="rounded-xl overflow-hidden bg-black/60 border border-white/10 min-h-[152px] flex items-center justify-center">
                    {SPOTIFY_EMBED_2 ? (
                      <div className="w-full">{SPOTIFY_EMBED_2}</div>
                    ) : (
                      <div className="text-center p-6 text-white/40 text-xs">
                        <p className="font-bold text-white/70 mb-1">
                          SPOTIFY EMBED SLOT 2
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      ) : (
        /* SEARCH + FORM STAGE */
        <main className="relative z-10 max-w-3xl mx-auto px-6 py-12">
          <div className="mb-6 flex items-center justify-between">
            <button
              onClick={() => {
                setSelectedPlaylist(null);
                setSelectedTrack(null);
                setTracks([]);
              }}
              className="text-xs font-bold uppercase tracking-wider text-cyan-400 hover:underline"
            >
              ← Change Playlist
            </button>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200">
              Selected: {selectedPlaylist.name}
            </span>
          </div>

          {!selectedTrack ? (
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
              <h2 className="text-2xl font-bold mb-2">Find Your Track</h2>
              <p className="text-white/60 text-sm mb-6">
                Search for your song to auto-fill artist and track metadata.
              </p>

              <form onSubmit={handleSearch} className="flex gap-3">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Song or artist name..."
                  className="flex-1 px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-white placeholder-white/40 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-sm hover:opacity-90 transition disabled:opacity-50"
                >
                  {loading ? "Searching..." : "Search"}
                </button>
              </form>

              {errorMsg && (
                <p className="mt-3 text-xs font-semibold text-red-400 bg-red-950/40 p-3 rounded-lg border border-red-500/30">
                  {errorMsg}
                </p>
              )}

              {showResults && tracks.length > 0 && (
                <div className="mt-5 max-h-64 overflow-y-auto divide-y divide-white/10 border border-white/10 rounded-xl bg-black/40">
                  {tracks.map((track) => (
                    <button
                      key={track.id}
                      onClick={() => handleSelectTrack(track)}
                      className="w-full text-left p-3 hover:bg-cyan-500/10 transition flex flex-col"
                    >
                      <span className="font-bold text-sm text-white">
                        {track.trackName}
                      </span>
                      <span className="text-xs text-white/50">{track.artistName}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl space-y-4"
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <h2 className="text-xl font-bold">Complete Submission</h2>
                <button
                  type="button"
                  onClick={() => setSelectedTrack(null)}
                  className="text-xs text-cyan-400 hover:underline"
                >
                  Change Track
                </button>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-white/60 block mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-white/60 block mb-1">
                    Artist
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.artistName}
                    onChange={(e) =>
                      setFormData({ ...formData, artistName: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-white/60 block mb-1">
                    Track
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.trackName}
                    onChange={(e) =>
                      setFormData({ ...formData, trackName: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-white/60 block mb-1">
                  Music Link
                </label>
                <input
                  type="text"
                  required
                  value={formData.spotifyLink}
                  onChange={(e) =>
                    setFormData({ ...formData, spotifyLink: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-white text-sm"
                />
              </div>

              <div className="text-sm text-white/70">
                Target Playlist:{" "}
                <strong className="text-cyan-300">{selectedPlaylist.name}</strong>
              </div>

              {/* === PAYMENT UI === */}
              <div className="border-t border-white/10 pt-4 mt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-white/60 mb-2">
                  Review Fee: $2.00 (Fixed)
                </p>

                <div className="mb-3">
                  <label className="text-xs text-white/60 block mb-1">
                    Add a Tip (optional)
                  </label>
                  <div className="flex gap-2">
                    {[0, 1, 2, 5].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setTipAmount(amt)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                          tipAmount === amt
                            ? "bg-cyan-500/30 border-cyan-400 text-cyan-200"
                            : "bg-white/5 border-white/10 text-white/60 hover:border-white/30"
                        }`}
                      >
                        {amt === 0 ? "No Tip" : `+$${amt}`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-3">
                  <label className="text-xs text-white/60 block mb-1">
                    Payment Method
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("stripe")}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${
                        paymentMethod === "stripe"
                          ? "bg-purple-500/30 border-purple-400 text-purple-200"
                          : "bg-white/5 border-white/10 text-white/60"
                      }`}
                    >
                      Card (Stripe)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("paypal")}
                      className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${
                        paymentMethod === "paypal"
                          ? "bg-blue-500/30 border-blue-400 text-blue-200"
                          : "bg-white/5 border-white/10 text-white/60"
                      }`}
                    >
                      PayPal
                    </button>
                  </div>
                </div>

                <p className="text-sm font-bold text-cyan-300 mb-3">
                  Total: ${(totalCents / 100).toFixed(2)}
                </p>

                <a
                  href="https://buymeacoffee.com/YOUR_USERNAME"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-yellow-400 hover:underline block mb-3"
                >
                  ☕ Or buy me a coffee instead
                </a>
              </div>
              {/* === END PAYMENT UI === */}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 font-bold text-white hover:opacity-90 transition"
              >
                {loading
                  ? "Processing..."
                  : `Pay $${(totalCents / 100).toFixed(2)} & Submit`}
              </button>
            </form>
          )}
        </main>
      )}
    </div>
  );
}