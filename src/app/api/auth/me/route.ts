import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get("auth_token")?.value;
    if (!token) return NextResponse.json({ user: null }, { status: 401 });

    const payload = await verifyToken(token);
    if (!payload) return NextResponse.json({ user: null }, { status: 401 });

    await connectDB();
    const user = await User.findById(payload.userId).select("-password");
    if (!user) return NextResponse.json({ user: null }, { status: 404 });

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        trustScore: user.trustScore,
        completedPickups: user.completedPickups,
        totalRatings: user.totalRatings,
      },
    });
  } catch {
    return NextResponse.json({ user: null }, { status: 500 });
  }
}
