"use client";

import { useState } from "react";
import Link from "next/link";

interface ReleaseItem {
  id: string;
  title: string;
  artist: string;
  tag: string;
  date: string;
  image: string;
  news: string;
  link: string;
}

const RELEASES: ReleaseItem[] = [
    {
        id: "rel-1",
        title: "LIVE SHOWS",
        artist: "Larry June",
        tag: "Tiny Desk",
        date: "OUT NOW",
        image: "/releases/10-larry-june-tiny-desk-webp-5000x3000.png",
        news: "Larry June has a stellar performance at Tiny Desk",
        link: "https://www.youtube.com/watch?v=UTS64O3LIAM&list=RDUTS64O3LIAM&start_radio=1",
        accentA: "#22d3ee",
        accentB: "#a855f7",
        blend: "screen",
    },
    {
        id: "rel-2",
        title: "BATTLE RAP",
        artist: "NJ TWORK vs OSOLO",
        tag: "SPOTLIGHT",
        date: "HOT RELEASE",
        image: "/releases/TwerkvsOSolo.jpg",
        news: "NJ TWORK vs OSOLO.",
        link: "https://www.youtube.com/watch?v=rQL9gpZeda0",
        accentA: "#ef4444",
        accentB: "#f59e0b",
        blend: "hard-light",
    },
    {
        id: "rel-3",
        title: "Emerging Smoke",
        artist: "Bossman Dlow",
        tag: "EP DROP",
        date: "THIS WEEK",
        image: "/releases/BossmanDlowjiff-3000x3000.png",
        news: "Bossman Dlow kicks it of this week for Emerging Smoke.",
        link: "https://open.spotify.com/playlist/77Rulvmv3bI5BPVp2AfQ9u?si=c3c58d607b994086",
        accentA: "#3b82f6",
        accentB: "#ec4899",
        blend: "overlay",
    },
    {
        id: "rel-4",
        title: "Modern R&B",
        artist: "Chase Shakur",
        tag: "COMPILATION",
        date: "TRENDING",
        image: "/releases/chaseshakur.jpg",
        news: "Strong month for R&B featuring Chase Shakur on Modern R&B.",
        link: "https://open.spotify.com/playlist/3vLecP1QWpcEf3bwRgxitX?si=b3f2a8849e2e42c4",
        accentA: "#10b981",
        accentB: "#eab308",
        blend: "color-dodge",
    },
    {
        id: "rel-5",
        title: "TOP FINDS 2026",
        artist: "Marko Stat$",
        tag: "CURATED",
        date: "FRESH FINDS",
        image: "/releases/Marko Stat$.jpg",
        news: "Marko Stat$ leads the charge this week on Top Finds with a cozy tune!",
        link: "https://open.spotify.com/playlist/5UYIJPJQXW70iCJUUfD00K?si=8edd522c32a64f1d",
        accentA: "#f43f5e",
        accentB: "#8b5cf6",
        blend: "difference",
    },
];

const HOT_TOPICS = [
    "ILLMG Artist Placement Hits Peak Monthly Listeners",
    "New Wave of Underground Producers Redefining 2026 Sound",
    "Spotify Curators Spotlight Independent Hip-Hop Releases",
    "Top Finds Playlist Surpasses 2K Saves This Quarter",
    "Global Afrobeat x Rap Collaborations Dominate Streaming Charts",
    "Submit Your Track Before Friday's Editorial Lock",
];

export default function ReleasesPage() {
  const [activeFrame, setActiveFrame] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-[#070810] text-white font-sans overflow-x-hidden relative pb-16">
      {/* Ambient background glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] rounded-full bg-purple-700/20 blur-[130px]" />
        <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] rounded-full bg-red-600/15 blur-[130px]" />
      </div>

      {/* NAV */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <img
            src="/LOGO.jpg"
            alt="Logo"
            className="w-13 h-10 rounded-full object-cover border border-white/10"
          />
          <span className="font-bold tracking-wider text-sm uppercase text-white/80">
            ILLUSTR3US MUSIC GROUP
          </span>
        </Link>

        <nav className="hidden md:flex gap-6 text-xs font-semibold uppercase tracking-widest text-white/60">
          <Link href="/#stream-bays" className="hover:text-cyan-400 transition">
            Featured Playlists
          </Link>
          <Link href="/releases" className="text-cyan-400 underline">
            Releases
          </Link>
          <Link href="/" className="hover:text-cyan-400 transition">
            Playlist Portal
          </Link>
        </nav>
      </header>

      {/* HERO */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-8 pb-6 text-center">
        <p className="text-xs font-bold tracking-[0.3em] text-red-400 uppercase mb-3">
          Hip Hop News
        </p>
        <h1 className="text-4xl md:text-7xl font-black tracking-tight bg-gradient-to-r from-white via-red-100 to-purple-300 bg-clip-text text-transparent">
          Releases & Hot Topics
        </h1>
        <p className="mt-4 text-white/60 max-w-2xl mx-auto text-sm md:text-base">
          Explore our latest drops, artist movements, and trending hip-hop topics.
        </p>
      </section>

      {/* FRAMES MOBILE SHOWREEL CAROUSEL */}
      <section className="relative z-10 w-full overflow-hidden py-10">
        <div
          className="flex gap-8 px-6 w-max animate-showreel hover:[animation-play-state:paused]"
          onMouseEnter={() => setActiveFrame("paused")}
          onMouseLeave={() => setActiveFrame(null)}
        >
          {[...RELEASES, ...RELEASES].map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className={`relative w-[250px] md:w-[280px] shrink-0 rounded-[2.2rem] p-3 border transition-all duration-500 ${
                activeFrame === item.id
                  ? "border-cyan-400 shadow-[0_0_45px_rgba(34,211,238,0.35)] scale-105"
                  : "border-white/15 bg-white/[0.04] backdrop-blur-xl shadow-2xl"
              }`}
            >
              {/* Device frame top notch */}
              <div className="flex justify-center mb-2">
                <div className="w-16 h-1.5 rounded-full bg-white/20" />
              </div>

              {/* 9:16 Screen inside frame */}
              <div className="relative w-full aspect-[9/16] rounded-[1.5rem] overflow-hidden bg-black border border-white/10">
                <img
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

                {/* Tag pill */}
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-600 text-white shadow-lg">
                  {item.tag}
                </span>

                {/* Screen bottom info */}
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-[10px] font-bold text-cyan-300 uppercase tracking-widest">
                    {item.date}
                  </p>
                  <h3 className="text-base font-black leading-tight text-white truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-white/70 truncate">{item.artist}</p>
                </div>
              </div>

              {/* Device frame home bar */}
              <div className="flex justify-center mt-2">
                <div className="w-20 h-1 rounded-full bg-white/20" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HOT NEWS & RELEASES GRID */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 mt-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-black uppercase tracking-wide">
            Editorial Picks
          </h2>
          <span className="text-xs font-bold text-red-400 uppercase tracking-widest">
            Live Updates
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {RELEASES.map((item) => (
            <div
              key={item.id}
              className="group rounded-3xl p-[1px] bg-gradient-to-br from-white/15 via-red-500/30 to-purple-500/30 hover:from-cyan-400/60 hover:to-red-500/60 transition-all"
            >
              <div className="rounded-3xl bg-[#0c0e1a]/95 backdrop-blur-xl p-5 h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-300 uppercase">
                      {item.tag}
                    </span>
                    <span className="text-[10px] text-white/50 font-bold">
                      {item.date}
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-white group-hover:text-cyan-300 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs font-bold text-purple-300 mb-3">
                    {item.artist}
                  </p>
                  <p className="text-sm text-white/65 leading-relaxed">
                    {item.news}
                  </p>
                </div>

                <a
                  href={item.link}
                  className="mt-5 inline-block text-xs font-bold uppercase tracking-wider text-cyan-400 hover:underline"
                >
                  Read / Stream →
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BOTTOM SCROLLING NEWS TICKER: BLACK BACKGROUND + RED FONT */}
      <footer className="fixed bottom-0 left-0 w-full bg-black border-t-2 border-red-600 py-2.5 z-50 overflow-hidden">
        <div className="animate-ticker whitespace-nowrap text-sm md:text-base font-black uppercase tracking-widest text-red-500">
          {HOT_TOPICS.map((topic, i) => (
            <span key={i} className="mx-6">
              Today's Hot Hip-Hop Topics: {topic} ★
            </span>
          ))}
          {HOT_TOPICS.map((topic, i) => (
            <span key={`dup-${i}`} className="mx-6">
              Today's Hot Hip-Hop Topics: {topic} ★
            </span>
          ))}
        </div>
      </footer>

      {/* ANIMATIONS */}
      <style jsx>{`
        @keyframes showreel {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-showreel {
          animation: showreel 32s linear infinite;
        }

        @keyframes ticker {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-ticker {
          animation: ticker 22s linear infinite;
        }
      `}</style>
    </div>
  );
}