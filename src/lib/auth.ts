import { SignJWT, jwtVerify } from "jose";

export interface JWTPayload {
  userId: string;
  role: "donor" | "collector" | "driver";
  email: string;
  name: string;
}

export const ROLE_HOME: Record<string, string> = {
  donor: "/donor-dashboard",
  collector: "/collector-dashboard",
  driver: "/driver-dashboard",
};

const secret = () =>
  new TextEncoder().encode(
    process.env.JWT_SECRET || "zwm-fallback-secret-minimum-32-chars!!"
  );

export async function signToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as JWTPayload;
  } catch {
    return null;
  }
}
