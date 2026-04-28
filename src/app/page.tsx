"use client";
import Link from "next/link";
import { Leaf, ArrowRight, Shield, Zap, TrendingUp } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-mongo-bg font-sans text-white overflow-hidden">
      {/* Subtle radial glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-mongo-green/5 rounded-full blur-3xl" />
      </div>

      {/* Nav */}
      <nav className="relative z-10 border-b border-mongo-border">
        <div className="max-w-7xl mx-auto px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-mongo-green rounded-md flex items-center justify-center">
              <Leaf className="w-4 h-4 text-mongo-bg" />
            </div>
            <span className="font-bold text-white tracking-tight">ZeroWaste</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth" className="btn-ghost text-mongo-muted">Sign In</Link>
            <Link href="/auth?mode=signup" className="btn-primary py-2 px-5">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-8 py-28 grid md:grid-cols-2 gap-16 items-center">
        {/* Left */}
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 border border-mongo-green/30 bg-mongo-green/5 text-mongo-green text-xs font-semibold px-4 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-mongo-green pulse-green" />
            Live — 4 active listings near you
          </div>

          <h1 className="text-5xl md:text-6xl font-extrabold leading-[1.1] tracking-tight">
            Food rescue,{" "}
            <span className="text-mongo-green">coordinated</span>{" "}
            in real-time.
          </h1>

          <p className="text-lg text-mongo-muted leading-relaxed max-w-md">
            A geolocation-aware marketplace connecting restaurants, NGOs and drivers —
            before surplus food expires.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link href="/auth?mode=signup&role=donor" className="btn-primary flex items-center gap-2 py-3 px-7 text-base">
              Post Surplus Food <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/auth?mode=signup&role=collector" className="btn-secondary flex items-center gap-2 py-3 px-7 text-base">
              Find Food Nearby
            </Link>
          </div>

          {/* Stats row */}
          <div className="flex gap-8 pt-2 border-t border-mongo-border">
            {[["2,847 kg", "Food Rescued"], ["8,540", "People Fed"], ["342", "Pickups Done"]].map(([v, l]) => (
              <div key={l}>
                <div className="text-2xl font-extrabold text-mongo-green">{v}</div>
                <div className="text-xs text-mongo-muted mt-0.5">{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: isometric SVG */}
        <div className="flex justify-center">
          <MongoIsoIllustration />
        </div>
      </section>

      {/* Feature grid */}
      <section className="relative z-10 border-t border-mongo-border bg-mongo-surface">
        <div className="max-w-7xl mx-auto px-8 py-20">
          <p className="text-xs font-semibold uppercase tracking-widest text-mongo-green mb-4">Why ZeroWaste</p>
          <h2 className="text-3xl font-bold text-white mb-14">Built for speed. Designed for trust.</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: <Shield className="w-6 h-6 text-mongo-green" />, title: "Reliable", desc: "Trust Scores, verified profiles, and 1–5 star ratings ensure only dependable users participate in every handoff." },
              { icon: <Zap className="w-6 h-6 text-mongo-green" />, title: "Efficient", desc: "30-minute claim locks, live map, and expiry-aware alerts compress coordination from hours to minutes." },
              { icon: <TrendingUp className="w-6 h-6 text-mongo-green" />, title: "Fast", desc: "Push notifications fire the moment a listing goes live. Drivers get turn-by-turn navigation to every pickup." },
            ].map((f) => (
              <div key={f.title} className="card p-8 space-y-4 hover:border-mongo-green/30 transition-colors">
                <div className="w-12 h-12 bg-mongo-green/10 border border-mongo-green/20 rounded-xl flex items-center justify-center">
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold text-white">{f.title}</h3>
                <p className="text-sm text-mongo-muted leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 max-w-7xl mx-auto px-8 py-20">
        <p className="text-xs font-semibold uppercase tracking-widest text-mongo-green mb-4">How it works</p>
        <h2 className="text-3xl font-bold text-white mb-12">Three roles, one platform.</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { role: "Donor", color: "text-mongo-green border-mongo-green/30", steps: ["Post listing: food type, quantity, pickup window", "Get notified when claimed by a collector", "Track impact — kg donated, pickups completed"] },
            { role: "Collector", color: "text-blue-400 border-blue-400/30", steps: ["Browse live map for listings near you", "Claim and lock a listing for 30 minutes", "Coordinate pickup with the assigned driver"] },
            { role: "Driver", color: "text-amber-400 border-amber-400/30", steps: ["Accept assigned pickup from your queue", "Navigate via built-in Google Maps link", "Mark complete — all parties notified instantly"] },
          ].map((r) => (
            <div key={r.role} className="card p-7 space-y-5">
              <span className={`text-sm font-bold border rounded-full px-3 py-1 ${r.color}`}>{r.role}</span>
              <ul className="space-y-3">
                {r.steps.map((s, i) => (
                  <li key={i} className="flex gap-3 text-sm text-mongo-muted">
                    <span className="w-5 h-5 flex-shrink-0 rounded-full bg-mongo-surface-2 border border-mongo-border text-xs text-white font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 border-t border-mongo-border bg-mongo-surface py-20">
        <div className="max-w-3xl mx-auto px-8 text-center space-y-6">
          <h2 className="text-4xl font-extrabold">Start reducing waste today.</h2>
          <p className="text-mongo-muted">Join donors, collectors, and drivers already on the platform.</p>
          <Link href="/auth?mode=signup" className="btn-primary inline-flex items-center gap-2 py-3 px-10 text-base">
            Join Free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="relative z-10 border-t border-mongo-border py-6 text-center text-xs text-mongo-muted">
        © 2025 Zero-Waste Marketplace · Built for a hunger-free world
      </footer>
    </div>
  );
}

function MongoIsoIllustration() {
  return (
    <svg viewBox="0 0 480 400" className="w-full max-w-lg" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="240" cy="340" rx="180" ry="24" fill="#00ED64" opacity="0.06" />

      {/* Platform */}
      <polygon points="240,290 380,210 240,130 100,210" fill="#112733" />
      <polygon points="100,210 100,270 240,350 240,290" fill="#0C2030" />
      <polygon points="380,210 380,270 240,350 240,290" fill="#1C3D4A" />

      {/* Building 1 */}
      <polygon points="130,200 170,178 170,120 130,142" fill="#1C3D4A" />
      <polygon points="170,178 210,200 210,142 170,120" fill="#112733" />
      <polygon points="130,142 170,120 210,142 170,164" fill="#0C2030" />
      {[150, 165].map((y, i) => (
        <rect key={i} x={135 + i * 20} y={y} width="7" height="7" rx="1" fill="#00ED64" opacity="0.5" />
      ))}

      {/* Building 2 (center tall) */}
      <polygon points="215,215 240,200 240,70 215,85" fill="#00684A" />
      <polygon points="240,200 265,215 265,85 240,70" fill="#004D36" />
      <polygon points="215,85 240,70 265,85 240,100" fill="#00ED64" opacity="0.8" />
      {[95, 115, 135, 155, 175].map((y, i) => (
        <g key={i}>
          <rect x={220} y={y} width="6" height="6" rx="1" fill="#00ED64" opacity={0.7 - i * 0.1} />
          <rect x={249} y={y + 4} width="6" height="6" rx="1" fill="#00ED64" opacity={0.6 - i * 0.1} />
        </g>
      ))}

      {/* Building 3 */}
      <polygon points="300,210 330,193 330,148 300,165" fill="#1C3D4A" />
      <polygon points="330,193 360,210 360,165 330,148" fill="#112733" />
      <polygon points="300,165 330,148 360,165 330,182" fill="#0C2030" />
      <rect x="307" y="172" width="7" height="7" rx="1" fill="#00ED64" opacity="0.5" />
      <rect x="341" y="175" width="7" height="7" rx="1" fill="#00ED64" opacity="0.5" />

      {/* Connection lines */}
      <line x1="170" y1="165" x2="215" y2="192" stroke="#00ED64" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
      <line x1="265" y1="192" x2="300" y2="178" stroke="#00ED64" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />

      {/* Ping dots */}
      <circle cx="170" cy="165" r="5" fill="#00ED64" />
      <circle cx="170" cy="165" r="11" stroke="#00ED64" strokeWidth="1" opacity="0.25" />
      <circle cx="300" cy="178" r="5" fill="#00ED64" />
      <circle cx="300" cy="178" r="11" stroke="#00ED64" strokeWidth="1" opacity="0.25" />

      {/* Floating card */}
      <rect x="308" y="55" width="120" height="56" rx="8" fill="#112733" stroke="#1C3D4A" strokeWidth="1" filter="url(#s)" />
      <rect x="316" y="63" width="60" height="4" rx="2" fill="#00ED64" opacity="0.7" />
      <rect x="316" y="73" width="80" height="3" rx="2" fill="#1C3D4A" />
      <rect x="316" y="81" width="50" height="3" rx="2" fill="#1C3D4A" />
      <rect x="316" y="94" width="40" height="10" rx="4" fill="#00ED64" opacity="0.15" />
      <text x="320" y="103" fontSize="8" fill="#00ED64" fontWeight="bold">Claim →</text>

      {/* Map pin badge */}
      <circle cx="78" cy="128" r="18" fill="#112733" stroke="#1C3D4A" strokeWidth="1" filter="url(#s)" />
      <text x="78" y="133" fontSize="14" textAnchor="middle">📍</text>

      <defs>
        <filter id="s" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#00000040" />
        </filter>
      </defs>
    </svg>
  );
}
