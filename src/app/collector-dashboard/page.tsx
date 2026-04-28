"use client";
import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";
import ListingCard, { ListingData } from "@/components/ListingCard";
import { useAuth } from "@/lib/authContext";
import { Map, List, Filter, X, Search, Loader2 } from "lucide-react";

const MapView = dynamic(() => import("@/components/Map"), { ssr: false });

const FOOD_TYPES = ["cooked", "raw", "packaged", "bakery", "beverages", "produce", "mixed"];
const DIETARY_TAGS = ["vegan", "vegetarian", "gluten-free", "halal", "kosher", "nut-free", "dairy-free"];

function CollectorContent() {
  const { user } = useAuth();
  const [view, setView] = useState<"list" | "map">("list");
  const [listings, setListings] = useState<ListingData[]>([]);
  const [fetching, setFetching] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [claimError, setClaimError] = useState("");

  const [search, setSearch] = useState("");
  const [filterTypes, setFilterTypes] = useState<string[]>([]);
  const [filterDietary, setFilterDietary] = useState<string[]>([]);
  const [filterStatus, setFilterStatus] = useState("active");
  const [showFilters, setShowFilters] = useState(false);

  const fetchListings = useCallback(async () => {
    setFetching(true);
    try {
      const params = new URLSearchParams();
      if (filterStatus) params.set("status", filterStatus);
      const res = await fetch(`/api/listings?${params}`);
      const data = await res.json();
      setListings(data.listings || []);
    } finally {
      setFetching(false);
    }
  }, [filterStatus]);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const handleClaim = async (id: string) => {
    setClaimingId(id);
    setClaimError("");
    try {
      const res = await fetch(`/api/listings/${id}/claim`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to claim");
      setListings((prev) => prev.map((l) => l._id === id ? { ...l, status: "claimed" } : l));
    } catch (err: any) {
      setClaimError(err.message);
      setTimeout(() => setClaimError(""), 3000);
    } finally {
      setClaimingId(null);
    }
  };

  const filtered = listings.filter((l) => {
    if (filterTypes.length && !filterTypes.includes(l.foodType)) return false;
    if (filterDietary.length && !filterDietary.some((t) => l.dietaryTags.includes(t))) return false;
    if (search && !l.title.toLowerCase().includes(search.toLowerCase()) && !l.donorName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const hasFilters = filterTypes.length > 0 || filterDietary.length > 0 || search;
  const clearFilters = () => { setFilterTypes([]); setFilterDietary([]); setSearch(""); };
  const toggleType = (t: string) => setFilterTypes((p) => p.includes(t) ? p.filter((x) => x !== t) : [...p, t]);
  const toggleDietary = (t: string) => setFilterDietary((p) => p.includes(t) ? p.filter((x) => x !== t) : [...p, t]);

  return (
    <div className="min-h-screen bg-mongo-bg">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Collector Dashboard</h1>
            <p className="text-sm text-mongo-muted mt-1">{user?.name} · Find and claim nearby food listings</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="badge-green text-xs">{filtered.filter(l => l.status === "active").length} available</span>
          </div>
        </div>

        {claimError && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-4 py-3 text-sm">{claimError}</div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mongo-muted" />
            <input className="input pl-9 h-10" placeholder="Search listings..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          {/* Status filter */}
          <select
            className="input h-10 w-auto px-3 text-xs"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="active">Active only</option>
            <option value="claimed">Claimed</option>
            <option value="completed">Completed</option>
            <option value="">All</option>
          </select>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 h-10 px-4 rounded-lg border text-xs font-semibold transition-all ${showFilters || hasFilters ? "border-mongo-green bg-mongo-green/10 text-mongo-green" : "border-mongo-border text-mongo-muted hover:border-mongo-green/40"}`}
          >
            <Filter className="w-4 h-4" /> Filters
            {hasFilters && <span className="w-1.5 h-1.5 rounded-full bg-mongo-green" />}
          </button>

          <div className="flex bg-mongo-surface border border-mongo-border rounded-xl p-1 gap-1">
            {(["list", "map"] as const).map((v) => (
              <button key={v} onClick={() => setView(v)}
                className={`px-4 h-8 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${view === v ? "bg-mongo-green text-mongo-bg" : "text-mongo-muted"}`}>
                {v === "list" ? <List className="w-3.5 h-3.5" /> : <Map className="w-3.5 h-3.5" />}
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {showFilters && (
          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">Advanced Filters</span>
              {hasFilters && <button onClick={clearFilters} className="btn-danger text-xs py-1 px-3 flex items-center gap-1"><X className="w-3 h-3" /> Clear</button>}
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="label">Food Type</label>
                <div className="flex flex-wrap gap-2">
                  {FOOD_TYPES.map((t) => (
                    <button key={t} type="button" onClick={() => toggleType(t)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all capitalize ${filterTypes.includes(t) ? "border-mongo-green bg-mongo-green/10 text-mongo-green" : "border-mongo-border text-mongo-muted"}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Dietary Needs</label>
                <div className="flex flex-wrap gap-2">
                  {DIETARY_TAGS.map((t) => (
                    <button key={t} type="button" onClick={() => toggleDietary(t)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${filterDietary.includes(t) ? "border-mongo-green bg-mongo-green/10 text-mongo-green" : "border-mongo-border text-mongo-muted"}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        <p className="text-xs text-mongo-muted">{filtered.length} listing{filtered.length !== 1 ? "s" : ""} found</p>

        {view === "map" && (
          fetching ? <div className="skeleton h-[480px] rounded-xl" /> : <MapView listings={filtered} height="480px" />
        )}

        {view === "list" && (
          fetching ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-56 rounded-xl" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="card p-12 text-center space-y-2">
              <p className="text-mongo-muted">No listings match your filters.</p>
              {hasFilters && <button onClick={clearFilters} className="text-mongo-green text-xs hover:underline">Clear filters</button>}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((l) => (
                <ListingCard
                  key={l._id}
                  listing={l}
                  onClaim={handleClaim}
                  userRole="collector"
                  claiming={claimingId === l._id}
                />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default function CollectorDashboardPage() {
  return <AuthGuard allowedRole="collector"><CollectorContent /></AuthGuard>;
}
