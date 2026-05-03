// inventory.service.ts - handles inventory and menu item operations

import { prisma } from "@/lib/db";
import { UpdateInventoryInput } from "@/types/inventory";

// Get all inventory records with their menu items
export async function getAllInventory() {
  return prisma.inventory.findMany({
    include: {
      menuItem: { select: { id: true, name: true, category: true, price: true, isAvailable: true } },
    },
    orderBy: { menuItem: { name: "asc" } },
  });
}

// Get only items that are low on stock
export async function getLowStockItems() {
  const allInventory = await prisma.inventory.findMany({
    include: {
      menuItem: { select: { id: true, name: true, category: true, price: true } },
    },
  });

  // Filter items where quantity is at or below the alert threshold
  return allInventory.filter((item) => item.quantity <= item.lowStockAlert);
}

// Update the stock quantity for an inventory item
export async function updateInventory(id: string, data: UpdateInventoryInput) {
  return prisma.inventory.update({
    where: { id },
    data: {
      quantity: data.quantity,
      ...(data.lowStockAlert !== undefined && { lowStockAlert: data.lowStockAlert }),
    },
    include: {
      menuItem: { select: { id: true, name: true, category: true } },
    },
  });
}

// Get all menu items (for the order creation form)
export async function getMenuItems() {
  return prisma.menuItem.findMany({
    where: { isAvailable: true },
    include: { inventory: true },
    orderBy: { category: "asc" },
  });
}
