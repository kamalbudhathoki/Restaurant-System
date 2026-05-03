// role.middleware.ts - checks if the user has the required role
// Used to protect admin-only routes

import { NextRequest, NextResponse } from "next/server";
import { getAuthUser } from "./auth.middleware";
import { JwtPayload, Role } from "@/types/user";

// Use this in API routes to require a specific role (e.g. "ADMIN")
export function requireRole(
  req: NextRequest,
  role: Role
): { user: JwtPayload } | NextResponse {
  const user = getAuthUser(req);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (user.role !== role) {
    return NextResponse.json(
      { error: "Forbidden: insufficient permissions" },
      { status: 403 }
    );
  }

  return { user };
}
