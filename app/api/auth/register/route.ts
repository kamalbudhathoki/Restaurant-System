// POST /api/auth/register - creates a new user account

import { NextRequest, NextResponse } from "next/server";
import { registerUser } from "@/server/services/auth.service";
import { requireRole } from "@/server/middleware/role.middleware";

export async function POST(req: NextRequest) {
  try {
    // Only admins can create new accounts
    const auth = requireRole(req, "ADMIN");
    if (auth instanceof NextResponse) return auth;

    const body = await req.json();
    const { name, email, password, role } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    const result = await registerUser(name, email, password, role);
    return NextResponse.json(result, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Registration failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
