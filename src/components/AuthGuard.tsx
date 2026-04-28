"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/authContext";
import { Loader2 } from "lucide-react";

interface Props {
  allowedRole: "donor" | "collector" | "driver";
  children: React.ReactNode;
}

const ROLE_HOME: Record<string, string> = {
  donor: "/donor-dashboard",
  collector: "/collector-dashboard",
  driver: "/driver-dashboard",
};

export default function AuthGuard({ allowedRole, children }: Props) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/auth");
      return;
    }
    if (user.role !== allowedRole) {
      router.replace(ROLE_HOME[user.role] || "/dashboard");
    }
  }, [user, loading, allowedRole, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-mongo-bg flex items-center justify-center">
        <Loader2 className="w-6 h-6 text-mongo-green animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== allowedRole) return null;

  return <>{children}</>;
}
