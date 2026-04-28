"use client";
import { MapPin, Clock, Package, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { formatDistanceToNow, isPast, differenceInMinutes } from "date-fns";
import clsx from "clsx";

export interface ListingData {
  _id: string;
  donorName: string;
  donorTrustScore: number;
  title: string;
  description: string;
  foodType: string;
  quantity: string;
  dietaryTags: string[];
  allergens: string[];
  pickupStart: string;
  pickupExpiry: string;
  location: { lat: number; lng: number; address: string };
  status: "active" | "claimed" | "completed" | "expired" | "cancelled";
  createdAt: string;
}

interface Props {
  listing: ListingData;
  onClaim?: (id: string) => Promise<void>;
  onComplete?: (id: string) => Promise<void>;
  userRole?: string;
  claiming?: boolean;
}

const FOOD_ICONS: Record<string, string> = {
  cooked: "🍛", raw: "🥩", packaged: "📦", bakery: "🥐",
  beverages: "🥤", produce: "🥦", mixed: "🍱",
};

const STATUS_BADGE: Record<string, string> = {
  active: "badge-green",
  claimed: "badge-amber",
  completed: "badge-muted",
  expired: "badge-red",
  cancelled: "badge-red",
};

const DIETARY_COLORS: Record<string, string> = {
  vegan: "bg-mongo-green/10 text-mongo-green border-mongo-green/20",
  vegetarian: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  "gluten-free": "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  halal: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  kosher: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  "nut-free": "bg-orange-500/10 text-orange-400 border-orange-500/20",
  "dairy-free": "bg-sky-500/10 text-sky-400 border-sky-500/20",
};

function ExpiryText({ expiry }: { expiry: string }) {
  const expired = isPast(new Date(expiry));
  const mins = differenceInMinutes(new Date(expiry), new Date());
  const urgent = !expired && mins <= 60;
  return (
    <span className={clsx("flex items-center gap-1 text-xs", expired ? "text-red-400" : urgent ? "text-amber-400" : "text-mongo-muted")}>
      {urgent && <AlertTriangle className="w-3 h-3" />}
      <Clock className="w-3 h-3" />
      {expired ? "Expired" : `${formatDistanceToNow(new Date(expiry))} left`}
    </span>
  );
}

export default function ListingCard({ listing, onClaim, onComplete, userRole, claiming }: Props) {
  return (
    <div className="card-hover p-5 space-y-3.5 relative overflow-hidden">
      {/* Green top accent for active */}
      {listing.status === "active" && (
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-mongo-green" />
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-2 pt-1">
        <div className="flex items-center gap-2.5">
          <span className="text-xl">{FOOD_ICONS[listing.foodType] || "🍽️"}</span>
          <div>
            <h3 className="text-sm font-bold text-white leading-tight">{listing.title}</h3>
            <p className="text-xs text-mongo-muted mt-0.5">{listing.donorName}</p>
          </div>
        </div>
        <span className={STATUS_BADGE[listing.status] || "badge-muted"}>
          {listing.status}
        </span>
      </div>

      {listing.description && (
        <p className="text-xs text-mongo-muted leading-relaxed line-clamp-2">{listing.description}</p>
      )}

      {/* Tags */}
      {(listing.dietaryTags.length > 0 || listing.allergens.length > 0) && (
        <div className="flex flex-wrap gap-1.5">
          {listing.dietaryTags.map((tag) => (
            <span key={tag} className={clsx("badge text-[10px] border", DIETARY_COLORS[tag] || "bg-mongo-surface-2 text-mongo-muted border-mongo-border")}>
              {tag}
            </span>
          ))}
          {listing.allergens.length > 0 && (
            <span className="badge-red text-[10px]">⚠ {listing.allergens.join(", ")}</span>
          )}
        </div>
      )}

      {/* Meta */}
      <div className="grid grid-cols-2 gap-2 text-xs text-mongo-muted">
        <span className="flex items-center gap-1.5">
          <Package className="w-3.5 h-3.5 text-mongo-green/70" /> {listing.quantity}
        </span>
        <span className="flex items-center gap-1.5 truncate">
          <MapPin className="w-3.5 h-3.5 text-mongo-green/70 flex-shrink-0" />
          <span className="truncate">{listing.location.address.split(",")[0]}</span>
        </span>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-mongo-border">
        <ExpiryText expiry={listing.pickupExpiry} />
        <span className="text-[10px] text-mongo-muted">⭐ {listing.donorTrustScore.toFixed(1)}</span>
      </div>

      {/* Actions */}
      {userRole === "collector" && listing.status === "active" && onClaim && (
        <button
          onClick={() => onClaim(listing._id)}
          disabled={claiming}
          className="btn-primary w-full flex items-center justify-center gap-1.5 py-2"
        >
          {claiming ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5" />}
          Claim (30 min hold)
        </button>
      )}
      {userRole === "driver" && listing.status === "claimed" && onComplete && (
        <button
          onClick={() => onComplete(listing._id)}
          disabled={claiming}
          className="btn-secondary w-full flex items-center justify-center gap-1.5 py-2"
        >
          {claiming ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle className="w-3.5 h-3.5 text-mongo-green" />}
          Mark Complete
        </button>
      )}
    </div>
  );
}
