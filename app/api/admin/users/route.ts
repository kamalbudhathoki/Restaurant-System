// GET /api/admin/users - admin-only route to list all users

import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/server/middleware/role.middleware";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const auth = requireRole(req, "ADMIN");
  if (auth instanceof NextResponse) return auth;

  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        // never return the password!
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(users);
  } catch {
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 });
  }
}
