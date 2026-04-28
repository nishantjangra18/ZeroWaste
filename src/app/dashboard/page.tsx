"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/authContext";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import ListingCard, { ListingData } from "@/components/ListingCard";
import { Store, Users, Truck, Leaf, Activity, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";

const MapView = dynamic(() => import("@/components/Map"), { ssr: false });

const ROLE_HOME: Record<string, string> = {
  donor: "/donor-dashboard",
  collector: "/collector-dashboard",
  driver: "/driver-dashboard",
};

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [listings, setListings] = useState<ListingData[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/auth");
  }, [user, authLoading, router]);

  useEffect(() => {
    fetch("/api/listings?status=active")
      .then((r) => r.json())
      .then((d) => setListings(d.listings || []))
      .finally(() => setFetching(false));
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-mongo-bg flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-mongo-green animate-spin" />
      </div>
    );
  }

  const activeCount = listings.length;

  return (
    <div className="min-h-screen bg-mongo-bg">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Platform Overview</h1>
            <p className="text-sm text-mongo-muted mt-1">
              Welcome back, <span className="text-white font-medium">{user?.name}</span>
            </p>
          </div>
          <Link href={user ? ROLE_HOME[user.role] : "#"} className="btn-primary flex items-center gap-2">
            My Dashboard <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Active Listings", value: activeCount, icon: <Activity className="w-5 h-5 text-mongo-green" />, bg: "bg-mongo-green/10" },
            { label: "Active Donors", value: "—", icon: <Store className="w-5 h-5 text-blue-400" />, bg: "bg-blue-500/10" },
            { label: "Active Collectors", value: "—", icon: <Users className="w-5 h-5 text-amber-400" />, bg: "bg-amber-500/10" },
            { label: "Active Drivers", value: "—", icon: <Truck className="w-5 h-5 text-purple-400" />, bg: "bg-purple-500/10" },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <div className={`stat-icon ${s.bg}`}>{s.icon}</div>
              <div>
                <div className="text-2xl font-extrabold text-white">{fetching ? <span className="skeleton inline-block w-8 h-6" /> : s.value}</div>
                <div className="text-xs text-mongo-muted">{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Map + Listings */}
        <div className="grid md:grid-cols-5 gap-6">
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-sm font-bold text-white">Live Map</h2>
            {fetching ? (
              <div className="skeleton h-[360px] rounded-xl" />
            ) : (
              <MapView listings={listings} height="360px" />
            )}
          </div>
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">Active Listings</h2>
              <span className="text-xs text-mongo-muted">{activeCount} total</span>
            </div>
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {fetching ? (
                Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-40 rounded-xl" />)
              ) : listings.length === 0 ? (
                <div className="card p-8 text-center text-mongo-muted text-sm">No active listings</div>
              ) : (
                listings.slice(0, 4).map((l) => <ListingCard key={l._id} listing={l} />)
              )}
            </div>
          </div>
        </div>

        {/* Role cards */}
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { role: "Donor", href: "/donor-dashboard", icon: <Store className="w-6 h-6" />, desc: "Post food, track listings & impact", gradient: "from-mongo-green-dark to-mongo-green" },
            { role: "Collector", href: "/collector-dashboard", icon: <Users className="w-6 h-6" />, desc: "Browse map, filter & claim listings", gradient: "from-blue-700 to-blue-500" },
            { role: "Driver", href: "/driver-dashboard", icon: <Truck className="w-6 h-6" />, desc: "View pickups, navigate, mark done", gradient: "from-amber-700 to-amber-500" },
          ].map((p) => (
            <Link
              key={p.role}
              href={user?.role === p.role.toLowerCase() ? p.href : "#"}
              className={`bg-gradient-to-br ${p.gradient} rounded-xl p-6 flex items-start gap-4 transition-opacity ${user?.role !== p.role.toLowerCase() ? "opacity-40 cursor-not-allowed" : "hover:opacity-90"}`}
            >
              <div className="w-12 h-12 bg-black/20 rounded-xl flex items-center justify-center text-white">{p.icon}</div>
              <div>
                <h3 className="font-bold text-white text-base">{p.role} Dashboard</h3>
                <p className="text-sm text-white/70 mt-1">{p.desc}</p>
                {user?.role === p.role.toLowerCase() && (
                  <span className="inline-flex items-center gap-1 mt-3 text-xs font-bold bg-black/20 text-white px-3 py-1 rounded-full">
                    Open <ArrowRight className="w-3 h-3" />
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
