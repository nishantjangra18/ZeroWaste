import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type ListingStatus = "active" | "claimed" | "completed" | "expired" | "cancelled";
export type FoodType = "cooked" | "raw" | "packaged" | "bakery" | "beverages" | "produce" | "mixed";

export interface IListing extends Document {
  donorId: Types.ObjectId;
  donorName: string;
  donorTrustScore: number;
  title: string;
  description: string;
  foodType: FoodType;
  quantity: string;
  dietaryTags: string[];
  allergens: string[];
  pickupStart: Date;
  pickupExpiry: Date;
  location: { lat: number; lng: number; address: string };
  status: ListingStatus;
  claimedBy?: Types.ObjectId;
  claimedAt?: Date;
  claimExpiresAt?: Date;
  driverId?: Types.ObjectId;
  completedAt?: Date;
  createdAt: Date;
}

const ListingSchema = new Schema<IListing>(
  {
    donorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    donorName: { type: String, required: true },
    donorTrustScore: { type: Number, default: 5.0 },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    foodType: {
      type: String,
      enum: ["cooked", "raw", "packaged", "bakery", "beverages", "produce", "mixed"],
      required: true,
    },
    quantity: { type: String, required: true },
    dietaryTags: [{ type: String }],
    allergens: [{ type: String }],
    pickupStart: { type: Date, required: true },
    pickupExpiry: { type: Date, required: true },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      address: { type: String, required: true },
    },
    status: {
      type: String,
      enum: ["active", "claimed", "completed", "expired", "cancelled"],
      default: "active",
    },
    claimedBy: { type: Schema.Types.ObjectId, ref: "User" },
    claimedAt: Date,
    claimExpiresAt: Date,
    driverId: { type: Schema.Types.ObjectId, ref: "User" },
    completedAt: Date,
  },
  { timestamps: true }
);

ListingSchema.index({ status: 1, pickupExpiry: 1 });
ListingSchema.index({ donorId: 1 });
ListingSchema.index({ "location.lat": 1, "location.lng": 1 });

const Listing: Model<IListing> =
  mongoose.models.Listing || mongoose.model<IListing>("Listing", ListingSchema);

export default Listing;
