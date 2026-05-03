// GET /api/admin/orders - admin-only route to get all orders with full details

import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/server/middleware/role.middleware";
import { getAllOrders } from "@/server/services/order.service";

export async function GET(req: NextRequest) {
  // Only admins can access this route
  const auth = requireRole(req, "ADMIN");
  if (auth instanceof NextResponse) return auth;

  try {
    const orders = await getAllOrders();
    return NextResponse.json(orders);
  } catch {
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
