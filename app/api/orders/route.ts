// GET /api/orders - get all orders
// POST /api/orders - create a new order

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/server/middleware/auth.middleware";
import { getAllOrders, createOrder } from "@/server/services/order.service";

// GET - fetch all orders
export async function GET(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const orders = await getAllOrders();
    return NextResponse.json(orders);
  } catch {
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

// POST - create a new order
export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await req.json();
    const { tableNumber, items } = body;

    if (!tableNumber || !items || items.length === 0) {
      return NextResponse.json(
        { error: "Table number and at least one item are required" },
        { status: 400 }
      );
    }

    const order = await createOrder({ tableNumber, items }, auth.user.userId);
    return NextResponse.json(order, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
