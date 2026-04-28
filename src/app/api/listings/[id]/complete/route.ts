import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/mongodb";
import Listing from "@/models/Listing";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";

// POST /api/listings/[id]/complete — drivers only
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload || payload.role !== "driver") {
      return NextResponse.json({ error: "Drivers only" }, { status: 403 });
    }

    await connectDB();

    const listing = await Listing.findById(params.id);
    if (!listing) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (listing.status !== "claimed") {
      return NextResponse.json({ error: "Can only complete claimed listings" }, { status: 409 });
    }

    listing.status = "completed";
    listing.completedAt = new Date();
    listing.driverId = payload.userId as any;
    await listing.save();

    // Increment donor's completed pickups
    await User.findByIdAndUpdate(listing.donorId, { $inc: { completedPickups: 1 } });

    return NextResponse.json({ listing });
  } catch (err) {
    console.error("[complete]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
