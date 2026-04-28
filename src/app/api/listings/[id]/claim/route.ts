import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/mongodb";
import Listing from "@/models/Listing";
import { verifyToken } from "@/lib/auth";
import { addMinutes } from "date-fns";

// POST /api/listings/[id]/claim — collectors only
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload || payload.role !== "collector") {
      return NextResponse.json({ error: "Collectors only" }, { status: 403 });
    }

    await connectDB();

    const listing = await Listing.findById(params.id);
    if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    if (listing.status !== "active") {
      return NextResponse.json({ error: "Listing is no longer available" }, { status: 409 });
    }

    const now = new Date();
    listing.status = "claimed";
    listing.claimedBy = payload.userId as any;
    listing.claimedAt = now;
    listing.claimExpiresAt = addMinutes(now, 30);
    await listing.save();

    return NextResponse.json({ listing });
  } catch (err) {
    console.error("[claim]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
