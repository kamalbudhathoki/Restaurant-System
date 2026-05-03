// auth.middleware.ts - checks if the request has a valid JWT token
// Used in API routes to protect them from unauthenticated access

import { NextRequest, NextResponse } from "next/server";
import { extractToken, verifyToken } from "@/lib/auth";
import { JwtPayload } from "@/types/user";

// Returns the decoded user from the token, or null if invalid
export function getAuthUser(req: NextRequest): JwtPayload | null {
  const authHeader = req.headers.get("authorization");
  const token = extractToken(authHeader);
  if (!token) return null;
  return verifyToken(token);
}

// Use this in API routes to require authentication
// Returns the user if valid, or sends a 401 response
export function requireAuth(
  req: NextRequest
): { user: JwtPayload } | NextResponse {
  const user = getAuthUser(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return { user };
}
