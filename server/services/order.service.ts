// order.service.ts - handles all order-related database operations

import { prisma } from "@/lib/db";
import { CreateOrderInput, OrderStatus } from "@/types/order";

// Get all orders (newest first)
export async function getAllOrders() {
  return prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: { select: { id: true, name: true } },
      items: {
        include: {
          menuItem: { select: { id: true, name: true, category: true } },
        },
      },
    },
  });
}

// Get a single order by ID
export async function getOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      createdBy: { select: { id: true, name: true } },
      items: {
        include: {
          menuItem: { select: { id: true, name: true, category: true } },
        },
      },
    },
  });
}

// Create a new order
export async function createOrder(data: CreateOrderInput, userId: string) {
  // Fetch all menu items to calculate total price
  const menuItemIds = data.items.map((i) => i.menuItemId);
  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: menuItemIds } },
  });

  // Build a map for quick price lookup
  const priceMap = new Map(menuItems.map((m) => [m.id, m.price]));

  // Calculate total price
  let totalPrice = 0;
  for (const item of data.items) {
    const price = priceMap.get(item.menuItemId) ?? 0;
    totalPrice += price * item.quantity;
  }

  // Create the order with all its items
  return prisma.order.create({
    data: {
      tableNumber: data.tableNumber,
      totalPrice,
      createdById: userId,
      items: {
        create: data.items.map((item) => ({
          quantity: item.quantity,
          price: priceMap.get(item.menuItemId) ?? 0,
          menuItemId: item.menuItemId,
        })),
      },
    },
    include: {
      createdBy: { select: { id: true, name: true } },
      items: {
        include: {
          menuItem: { select: { id: true, name: true, category: true } },
        },
      },
    },
  });
}

// Update the status of an order
export async function updateOrderStatus(id: string, status: OrderStatus) {
  return prisma.order.update({
    where: { id },
    data: { status },
    include: {
      createdBy: { select: { id: true, name: true } },
      items: {
        include: {
          menuItem: { select: { id: true, name: true, category: true } },
        },
      },
    },
  });
}
