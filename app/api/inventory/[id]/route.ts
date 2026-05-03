// PUT /api/inventory/[id] - update stock quantity for an inventory item

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/server/middleware/auth.middleware";
import { updateInventory } from "@/server/services/inventory.service";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { id } = await params;
    const body = await req.json();
    const { quantity, lowStockAlert } = body;

    if (quantity === undefined || quantity < 0) {
      return NextResponse.json(
        { error: "Valid quantity is required" },
        { status: 400 }
      );
    }

    const updated = await updateInventory(id, { quantity, lowStockAlert });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Failed to update inventory" }, { status: 500 });
  }
}
