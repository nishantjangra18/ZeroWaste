"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf, Bell, LogOut, LayoutDashboard, Store, Users, Truck, ChevronDown } from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { useState } from "react";

const ROLE_HOME: Record<string, string> = {
  donor: "/donor-dashboard",
  collector: "/collector-dashboard",
  driver: "/driver-dashboard",
};

const ROLE_ICON: Record<string, React.ReactNode> = {
  donor: <Store className="w-3.5 h-3.5" />,
  collector: <Users className="w-3.5 h-3.5" />,
  driver: <Truck className="w-3.5 h-3.5" />,
};

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  const navLinks = [
    { href: "/dashboard", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    ...(user?.role === "donor" ? [{ href: "/donor-dashboard", label: "My Listings", icon: <Store className="w-4 h-4" /> }] : []),
    ...(user?.role === "collector" ? [{ href: "/collector-dashboard", label: "Find Food", icon: <Users className="w-4 h-4" /> }] : []),
    ...(user?.role === "driver" ? [{ href: "/driver-dashboard", label: "Pickups", icon: <Truck className="w-4 h-4" /> }] : []),
  ];

  return (
    <nav className="sticky top-0 z-50 bg-mongo-bg/95 backdrop-blur-md border-b border-mongo-border">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href={user ? (ROLE_HOME[user.role] || "/dashboard") : "/"} className="flex items-center gap-2 flex-shrink-0">
          <div className="w-7 h-7 bg-mongo-green rounded-md flex items-center justify-center">
            <Leaf className="w-4 h-4 text-mongo-bg" />
          </div>
          <span className="font-bold text-white text-sm tracking-tight">ZeroWaste</span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-1 flex-1 justify-center">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={pathname === l.href ? "nav-link-active" : "nav-link"}
            >
              {l.icon} {l.label}
            </Link>
          ))}
        </div>

        {/* Right: user menu */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-mongo-border hover:border-mongo-green/40 bg-mongo-surface transition-all"
              >
                <div className="w-6 h-6 rounded-md bg-mongo-green/10 border border-mongo-green/20 flex items-center justify-center text-mongo-green">
                  {ROLE_ICON[user.role]}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-white leading-tight max-w-28 truncate">{user.name}</p>
                  <p className="text-[10px] text-mongo-muted capitalize">{user.role}</p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-mongo-muted" />
              </button>

              {showMenu && (
                <div className="absolute right-0 top-10 w-48 card py-1 shadow-mongo-md z-50">
                  <div className="px-3 py-2 border-b border-mongo-border">
                    <p className="text-xs text-white font-semibold truncate">{user.email}</p>
                    <p className="text-[10px] text-mongo-muted capitalize mt-0.5">{user.role} · Score {user.trustScore.toFixed(1)}</p>
                  </div>
                  <button
                    onClick={() => { setShowMenu(false); logout(); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-mongo-surface-2 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/auth" className="btn-primary py-2 px-4">Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
