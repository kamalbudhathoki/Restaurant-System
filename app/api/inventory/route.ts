// GET /api/inventory - get all inventory items
// PUT /api/inventory/[id] is handled in [id]/route.ts

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/server/middleware/auth.middleware";
import { getAllInventory, getLowStockItems, getMenuItems } from "@/server/services/inventory.service";

export async function GET(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    // Check if we want low-stock items or menu items
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get("filter");

    if (filter === "low-stock") {
      const items = await getLowStockItems();
      return NextResponse.json(items);
    }

    if (filter === "menu") {
      const items = await getMenuItems();
      return NextResponse.json(items);
    }

    const inventory = await getAllInventory();
    return NextResponse.json(inventory);
  } catch {
    return NextResponse.json({ error: "Failed to fetch inventory" }, { status: 500 });
  }
}
