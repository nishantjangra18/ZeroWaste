export type UserRole = "donor" | "collector" | "driver" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  trustScore: number;
  completedPickups: number;
  totalRatings: number;
  avatarUrl?: string;
  createdAt: string;
}

export type DietaryTag = "vegan" | "vegetarian" | "gluten-free" | "halal" | "kosher" | "nut-free" | "dairy-free";
export type FoodType = "cooked" | "raw" | "packaged" | "bakery" | "beverages" | "produce" | "mixed";
export type ListingStatus = "active" | "claimed" | "completed" | "expired" | "cancelled";

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface FoodListing {
  id: string;
  donorId: string;
  donorName: string;
  donorTrustScore: number;
  title: string;
  description: string;
  foodType: FoodType;
  quantity: string;
  dietaryTags: DietaryTag[];
  allergens: string[];
  pickupStart: string;
  pickupExpiry: string;
  location: Location;
  status: ListingStatus;
  claimedBy?: string;
  claimedAt?: string;
  claimExpiresAt?: string;
  driverId?: string;
  completedAt?: string;
  imageUrl?: string;
  createdAt: string;
}

export interface Claim {
  id: string;
  listingId: string;
  collectorId: string;
  collectorName: string;
  claimedAt: string;
  expiresAt: string;
  status: "pending" | "confirmed" | "completed" | "expired";
  driverId?: string;
}

export interface Rating {
  id: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  listingId: string;
  score: number;
  comment: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: "new_listing" | "claim_confirmed" | "expiry_warning" | "pickup_assigned" | "rating_received" | "claim_expired";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  listingId?: string;
}

export interface ImpactStats {
  totalFoodDonated: string;
  successfulPickups: number;
  peopleHelped: number;
  co2Saved: string;
  activeListings: number;
  activeDonors: number;
  activeCollectors: number;
  activeDrivers: number;
}
