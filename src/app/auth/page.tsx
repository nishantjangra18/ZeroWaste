"use client";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Leaf, Store, Users, Truck, Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "@/lib/authContext";

const ROLES = [
  { id: "donor", label: "Donor", icon: <Store className="w-4 h-4" />, desc: "Restaurants, households, event organizers" },
  { id: "collector", label: "Collector", icon: <Users className="w-4 h-4" />, desc: "NGOs, volunteers, community groups" },
  { id: "driver", label: "Driver", icon: <Truck className="w-4 h-4" />, desc: "Handle pickup & delivery logistics" },
];

function AuthForm() {
  const params = useSearchParams();
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">(
    params.get("mode") === "signup" ? "signup" : "login"
  );
  const [role, setRole] = useState(params.get("role") || "donor");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(name, email, password, role);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-mongo-bg flex">
      {/* Left panel */}
      <div className="hidden md:flex w-[420px] bg-mongo-surface border-r border-mongo-border flex-col justify-between p-12 relative overflow-hidden flex-shrink-0">
        <div className="absolute top-0 left-0 right-0 h-1 bg-mongo-green" />
        <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-mongo-green/5 rounded-full blur-3xl" />

        <Link href="/" className="flex items-center gap-2">
          <div className="w-7 h-7 bg-mongo-green rounded-md flex items-center justify-center">
            <Leaf className="w-4 h-4 text-mongo-bg" />
          </div>
          <span className="font-bold text-white">ZeroWaste</span>
        </Link>

        <div className="space-y-6">
          <h2 className="text-3xl font-extrabold leading-tight text-white">
            Coordinate food rescue<br />
            <span className="text-mongo-green">in real-time.</span>
          </h2>
          <p className="text-mongo-muted text-sm leading-relaxed">
            Join donors, collectors, and drivers solving food waste through smart logistics.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {[["2,847kg", "Saved"], ["8,540", "Fed"], ["342", "Pickups"]].map(([v, l]) => (
              <div key={l} className="bg-mongo-bg border border-mongo-border rounded-xl p-4">
                <div className="text-xl font-extrabold text-mongo-green">{v}</div>
                <div className="text-[10px] text-mongo-muted mt-1">{l}</div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-mongo-muted/60">© 2025 Zero-Waste Marketplace</p>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-7">
          <div>
            <Link href="/" className="md:hidden flex items-center gap-2 mb-8 text-mongo-green">
              <Leaf className="w-5 h-5" /><span className="font-bold">ZeroWaste</span>
            </Link>
            <h1 className="text-2xl font-extrabold text-white">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="text-sm text-mongo-muted mt-1">
              {mode === "login" ? "Sign in to continue" : "Start making a difference today"}
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg px-4 py-3 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role picker — signup only */}
            {mode === "signup" && (
              <div>
                <span className="label">I am a</span>
                <div className="grid grid-cols-3 gap-2">
                  {ROLES.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id)}
                      className={`p-3 rounded-xl border-2 text-center transition-all ${role === r.id ? "border-mongo-green bg-mongo-green/10" : "border-mongo-border bg-mongo-surface hover:border-mongo-green/40"}`}
                    >
                      <div className={`flex justify-center mb-1 ${role === r.id ? "text-mongo-green" : "text-mongo-muted"}`}>{r.icon}</div>
                      <div className={`text-xs font-semibold ${role === r.id ? "text-white" : "text-mongo-muted"}`}>{r.label}</div>
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-mongo-muted mt-2">
                  {ROLES.find((r) => r.id === role)?.desc}
                </p>
              </div>
            )}

            {mode === "signup" && (
              <div>
                <label className="label">Full Name / Organization</label>
                <input className="input" placeholder="e.g. Sunrise Bistro" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            )}

            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  className="input pr-10"
                  type={showPw ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-mongo-muted hover:text-white" onClick={() => setShowPw(!showPw)}>
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm text-mongo-muted">
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <button
              className="text-mongo-green font-semibold hover:underline"
              onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(""); }}
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return <Suspense><AuthForm /></Suspense>;
}
