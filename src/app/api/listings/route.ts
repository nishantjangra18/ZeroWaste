import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/mongodb";
import Listing from "@/models/Listing";
import { verifyToken } from "@/lib/auth";
import { addHours } from "date-fns";

// GET /api/listings — public, with optional filters
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const foodType = searchParams.get("foodType");
    const donorId = searchParams.get("donorId");

    // Auto-expire listings
    await Listing.updateMany(
      { status: "active", pickupExpiry: { $lte: new Date() } },
      { $set: { status: "expired" } }
    );

    const filter: Record<string, any> = {};
    if (status && status !== "all") filter.status = status;
    if (foodType) filter.foodType = foodType;
    if (donorId) filter.donorId = donorId;

    const listings = await Listing.find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({ listings });
  } catch (err) {
    console.error("[listings GET]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/listings — donors only
export async function POST(req: NextRequest) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload || payload.role !== "donor") {
      return NextResponse.json({ error: "Donors only" }, { status: 403 });
    }

    const body = await req.json();
    const {
      title, description, foodType, quantity, dietaryTags, allergens,
      pickupStart, pickupExpiry, location,
    } = body;

    if (!title || !foodType || !quantity || !pickupStart || !pickupExpiry || !location) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await connectDB();

    const listing = await Listing.create({
      donorId: payload.userId,
      donorName: payload.name,
      donorTrustScore: 5.0,
      title,
      description: description || "",
      foodType,
      quantity,
      dietaryTags: dietaryTags || [],
      allergens: allergens || [],
      pickupStart: new Date(pickupStart),
      pickupExpiry: new Date(pickupExpiry),
      location,
      status: "active",
    });

    return NextResponse.json({ listing }, { status: 201 });
  } catch (err) {
    console.error("[listings POST]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
