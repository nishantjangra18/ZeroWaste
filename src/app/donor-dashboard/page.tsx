"use client";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/authContext";
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";
import ListingCard, { ListingData } from "@/components/ListingCard";
import { Plus, Package, History, BarChart2, Loader2, MapPin, AlertCircle, CheckCircle } from "lucide-react";
import { addHours } from "date-fns";

const FOOD_TYPES = ["cooked", "raw", "packaged", "bakery", "beverages", "produce", "mixed"];
const DIETARY_TAGS = ["vegan", "vegetarian", "gluten-free", "halal", "kosher", "nut-free", "dairy-free"];
const ALLERGENS = ["gluten", "dairy", "eggs", "nuts", "sesame", "soy", "shellfish"];

type Tab = "active" | "new" | "history" | "impact";

function DonorContent() {
  const { user } = useAuth();
  const [tab, setTab] = useState<Tab>("active");
  const [listings, setListings] = useState<ListingData[]>([]);
  const [fetching, setFetching] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "", description: "", foodType: "cooked", quantity: "",
    dietaryTags: [] as string[], allergens: [] as string[],
    startHours: 0, windowHours: 3, address: "", lat: 28.6139, lng: 77.2090,
  });

  const fetchListings = useCallback(async () => {
    if (!user) return;
    setFetching(true);
    try {
      const res = await fetch(`/api/listings?donorId=${user.id}`);
      const data = await res.json();
      setListings(data.listings || []);
    } finally {
      setFetching(false);
    }
  }, [user]);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const toggleTag = (tag: string, field: "dietaryTags" | "allergens") =>
    setForm((f) => ({ ...f, [field]: f[field].includes(tag) ? f[field].filter((t) => t !== tag) : [...f[field], tag] }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const now = new Date();
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title, description: form.description, foodType: form.foodType,
          quantity: form.quantity, dietaryTags: form.dietaryTags, allergens: form.allergens,
          pickupStart: addHours(now, form.startHours).toISOString(),
          pickupExpiry: addHours(now, form.startHours + form.windowHours).toISOString(),
          location: { lat: form.lat, lng: form.lng, address: form.address || "New Delhi, India" },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post listing");
      setSuccess(true);
      setTimeout(() => { setSuccess(false); setTab("active"); fetchListings(); }, 1500);
      setForm({ title: "", description: "", foodType: "cooked", quantity: "", dietaryTags: [], allergens: [], startHours: 0, windowHours: 3, address: "", lat: 28.6139, lng: 77.2090 });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const active = listings.filter((l) => l.status === "active");
  const history = listings.filter((l) => l.status !== "active");

  const TABS = [
    { id: "active" as Tab, label: "Active", icon: <Package className="w-4 h-4" />, count: active.length },
    { id: "new" as Tab, label: "Post New", icon: <Plus className="w-4 h-4" /> },
    { id: "history" as Tab, label: "History", icon: <History className="w-4 h-4" />, count: history.length },
    { id: "impact" as Tab, label: "Impact", icon: <BarChart2 className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-mongo-bg">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Donor Dashboard</h1>
            <p className="text-sm text-mongo-muted mt-1">{user?.name} · ⭐ {user?.trustScore.toFixed(1)} · {user?.completedPickups} pickups</p>
          </div>
          <button onClick={() => setTab("new")} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Post Food
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-mongo-surface border border-mongo-border rounded-xl p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all ${tab === t.id ? "bg-mongo-green text-mongo-bg" : "text-mongo-muted hover:text-white"}`}
            >
              {t.icon} {t.label}
              {"count" in t && t.count !== undefined && t.count > 0 && (
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${tab === t.id ? "bg-mongo-bg/20" : "bg-mongo-surface-2"}`}>{t.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Active */}
        {tab === "active" && (
          fetching ? (
            <div className="grid md:grid-cols-2 gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-48 rounded-xl" />)}</div>
          ) : active.length === 0 ? (
            <div className="card p-12 text-center space-y-3">
              <Package className="w-10 h-10 text-mongo-border mx-auto" />
              <p className="text-mongo-muted font-medium">No active listings</p>
              <button onClick={() => setTab("new")} className="btn-primary mx-auto">Post Your First Listing</button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {active.map((l) => <ListingCard key={l._id} listing={l} />)}
            </div>
          )
        )}

        {/* Post new */}
        {tab === "new" && (
          <form onSubmit={handleSubmit} className="card p-6 space-y-5">
            <h2 className="text-base font-bold text-white">Create Food Listing</h2>

            {success && (
              <div className="flex items-center gap-2 bg-mongo-green/10 border border-mongo-green/30 text-mongo-green rounded-lg px-4 py-3 text-sm">
                <CheckCircle className="w-4 h-4" /> Listing posted! Collectors have been notified.
              </div>
            )}
            {error && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-4 py-3 text-sm">
                <AlertCircle className="w-4 h-4" /> {error}
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="label">Title *</label>
                <input className="input" placeholder="e.g. Surplus Vegetarian Thali" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
              </div>
              <div className="md:col-span-2">
                <label className="label">Description</label>
                <textarea className="input resize-none" rows={2} placeholder="Describe the food..." value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
              </div>
              <div>
                <label className="label">Food Type *</label>
                <select className="input" value={form.foodType} onChange={(e) => setForm((f) => ({ ...f, foodType: e.target.value }))}>
                  {FOOD_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Quantity *</label>
                <input className="input" placeholder="e.g. 30 portions / 15 kg" value={form.quantity} onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))} required />
              </div>
              <div>
                <label className="label">Available in (hours)</label>
                <input className="input" type="number" min={0} max={12} step={0.5} value={form.startHours} onChange={(e) => setForm((f) => ({ ...f, startHours: +e.target.value }))} />
              </div>
              <div>
                <label className="label">Pickup window (hours)</label>
                <input className="input" type="number" min={1} max={24} step={0.5} value={form.windowHours} onChange={(e) => setForm((f) => ({ ...f, windowHours: +e.target.value }))} />
              </div>
              <div className="md:col-span-2">
                <label className="label">Pickup Address *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mongo-green/60" />
                  <input className="input pl-9" placeholder="Full address..." value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} required />
                </div>
              </div>
            </div>

            <div>
              <label className="label">Dietary Info</label>
              <div className="flex flex-wrap gap-2">
                {DIETARY_TAGS.map((tag) => (
                  <button key={tag} type="button" onClick={() => toggleTag(tag, "dietaryTags")}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${form.dietaryTags.includes(tag) ? "border-mongo-green bg-mongo-green/10 text-mongo-green" : "border-mongo-border text-mongo-muted hover:border-mongo-green/40"}`}>
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Allergens present</label>
              <div className="flex flex-wrap gap-2">
                {ALLERGENS.map((a) => (
                  <button key={a} type="button" onClick={() => toggleTag(a, "allergens")}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${form.allergens.includes(a) ? "border-red-500/40 bg-red-500/10 text-red-400" : "border-mongo-border text-mongo-muted hover:border-red-500/30"}`}>
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
              {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Posting...</> : <><Plus className="w-4 h-4" /> Post Listing</>}
            </button>
          </form>
        )}

        {/* History */}
        {tab === "history" && (
          <div className="space-y-4">
            {fetching ? <div className="skeleton h-40 rounded-xl" /> : history.length === 0 ? (
              <div className="card p-8 text-center text-mongo-muted text-sm">No history yet</div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {history.map((l) => <ListingCard key={l._id} listing={l} />)}
              </div>
            )}
          </div>
        )}

        {/* Impact */}
        {tab === "impact" && (
          <div className="card p-6 space-y-6">
            <h2 className="text-base font-bold text-white">Your Impact</h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Total Listings", value: listings.length },
                { label: "Successful Pickups", value: listings.filter((l) => l.status === "completed").length },
                { label: "Trust Score", value: user?.trustScore.toFixed(1) },
                { label: "Est. People Helped", value: listings.filter((l) => l.status === "completed").length * 15 },
              ].map((s) => (
                <div key={s.label} className="bg-mongo-surface-2 border border-mongo-border rounded-xl p-5 text-center">
                  <div className="text-3xl font-extrabold text-mongo-green">{s.value}</div>
                  <div className="text-xs text-mongo-muted mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DonorDashboardPage() {
  return <AuthGuard allowedRole="donor"><DonorContent /></AuthGuard>;
}
