"use client";
import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";
import ListingCard, { ListingData } from "@/components/ListingCard";
import { useAuth } from "@/lib/authContext";
import {
  Truck, CheckCircle, Navigation, Map, List, Star, Loader2, AlertCircle
} from "lucide-react";

const MapView = dynamic(() => import("@/components/Map"), { ssr: false });

function DriverContent() {
  const { user } = useAuth();
  const [view, setView] = useState<"list" | "map">("list");
  const [listings, setListings] = useState<ListingData[]>([]);
  const [fetching, setFetching] = useState(true);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const fetchListings = useCallback(async () => {
    setFetching(true);
    try {
      const res = await fetch("/api/listings?status=claimed");
      const data = await res.json();
      setListings(data.listings || []);
    } finally {
      setFetching(false);
    }
  }, []);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const handleComplete = async (id: string) => {
    setCompletingId(id);
    setError("");
    try {
      const res = await fetch(`/api/listings/${id}/complete`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");
      setListings((prev) => prev.map((l) => l._id === id ? { ...l, status: "completed" } : l));
    } catch (err: any) {
      setError(err.message);
      setTimeout(() => setError(""), 3000);
    } finally {
      setCompletingId(null);
    }
  };

  const pending = listings.filter((l) => l.status === "claimed");
  const completed = listings.filter((l) => l.status === "completed");

  return (
    <div className="min-h-screen bg-mongo-bg">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Driver Dashboard</h1>
            <p className="text-sm text-mongo-muted mt-1">{user?.name} · ⭐ {user?.trustScore.toFixed(1)} · {user?.completedPickups} pickups</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Pending", value: pending.length, icon: <Truck className="w-5 h-5 text-amber-400" />, bg: "bg-amber-500/10" },
            { label: "Completed", value: completed.length, icon: <CheckCircle className="w-5 h-5 text-mongo-green" />, bg: "bg-mongo-green/10" },
            { label: "Trust Score", value: user?.trustScore.toFixed(1), icon: <Star className="w-5 h-5 text-yellow-400" />, bg: "bg-yellow-500/10" },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <div className={`stat-icon ${s.bg}`}>{s.icon}</div>
              <div>
                <div className="text-2xl font-extrabold text-white">{fetching ? "—" : s.value}</div>
                <div className="text-xs text-mongo-muted">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-4 py-3 text-sm">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {/* View toggle */}
        <div className="flex bg-mongo-surface border border-mongo-border rounded-xl p-1 w-fit gap-1">
          {(["list", "map"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)}
              className={`px-5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${view === v ? "bg-mongo-green text-mongo-bg" : "text-mongo-muted"}`}>
              {v === "list" ? <List className="w-3.5 h-3.5" /> : <Map className="w-3.5 h-3.5" />}
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>

        {view === "map" && (
          fetching ? <div className="skeleton h-[400px] rounded-xl" /> : <MapView listings={listings} height="400px" />
        )}

        {view === "list" && (
          <div className="space-y-6">
            {/* Pending pickups */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Truck className="w-4 h-4 text-amber-400" />
                <h2 className="text-sm font-bold text-white">Pending Pickups ({fetching ? "—" : pending.length})</h2>
              </div>
              {fetching ? (
                <div className="grid md:grid-cols-2 gap-4">{Array.from({ length: 2 }).map((_, i) => <div key={i} className="skeleton h-56 rounded-xl" />)}</div>
              ) : pending.length === 0 ? (
                <div className="card p-8 text-center text-mongo-muted text-sm">No pending pickups assigned</div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {pending.map((l) => (
                    <div key={l._id} className="space-y-2">
                      <ListingCard listing={l} onComplete={handleComplete} userRole="driver" claiming={completingId === l._id} />
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${l.location.lat},${l.location.lng}&travelmode=driving`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full py-2 bg-mongo-surface border border-mongo-border rounded-lg text-xs font-semibold text-white hover:border-mongo-green/40 transition-colors"
                      >
                        <Navigation className="w-3.5 h-3.5 text-mongo-green" /> Navigate to Pickup
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Completed */}
            {completed.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-4 h-4 text-mongo-green" />
                  <h2 className="text-sm font-bold text-white">Completed ({completed.length})</h2>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  {completed.map((l) => <ListingCard key={l._id} listing={l} />)}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Rating widget */}
        <div className="card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold text-white">Rate Last Pickup</h2>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} className="w-10 h-10 rounded-xl bg-mongo-surface-2 border border-mongo-border hover:border-amber-400/40 text-lg transition-colors">⭐</button>
            ))}
          </div>
          <textarea className="input resize-none text-xs" rows={2} placeholder="Leave a comment for the donor (optional)..." />
          <button className="btn-primary text-xs py-2 px-5">Submit Rating</button>
        </div>
      </div>
    </div>
  );
}

export default function DriverDashboardPage() {
  return <AuthGuard allowedRole="driver"><DriverContent /></AuthGuard>;
}
