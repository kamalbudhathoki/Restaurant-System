// GET /api/analytics - returns stats for the analytics dashboard

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/server/middleware/auth.middleware";
import { getAnalytics } from "@/server/services/analytics.service";

export async function GET(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const data = await getAnalytics();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
