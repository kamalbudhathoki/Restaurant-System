// analytics.service.ts - calculates stats for the analytics dashboard

import { prisma } from "@/lib/db";

export async function getAnalytics() {
  // Get all served orders (completed orders)
  const orders = await prisma.order.findMany({
    include: {
      items: {
        include: {
          menuItem: { select: { name: true, category: true } },
        },
      },
    },
  });

  // Total number of orders
  const totalOrders = orders.length;

  // Total revenue from all served orders
  const totalRevenue = orders
    .filter((o) => o.status === "SERVED")
    .reduce((sum, o) => sum + o.totalPrice, 0);

  // Count how many times each menu item was ordered
  const itemSalesMap = new Map<string, { name: string; count: number; revenue: number }>();

  for (const order of orders) {
    for (const item of order.items) {
      const name = item.menuItem.name;
      const existing = itemSalesMap.get(name) ?? { name, count: 0, revenue: 0 };
      itemSalesMap.set(name, {
        name,
        count: existing.count + item.quantity,
        revenue: existing.revenue + item.price * item.quantity,
      });
    }
  }

  // Sort by count to get top-selling items
  const topSellingItems = Array.from(itemSalesMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5); // top 5

  // Orders grouped by status (for a status breakdown chart)
  const statusCounts = await prisma.order.groupBy({
    by: ["status"],
    _count: { status: true },
  });

  const ordersByStatus = statusCounts.map((s) => ({
    status: s.status,
    count: s._count.status,
  }));

  // Revenue per day for the last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const recentOrders = orders.filter(
    (o) => o.status === "SERVED" && new Date(o.createdAt) >= sevenDaysAgo
  );

  // Group revenue by date
  const revenueByDay = new Map<string, number>();
  for (const order of recentOrders) {
    const day = new Date(order.createdAt).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    revenueByDay.set(day, (revenueByDay.get(day) ?? 0) + order.totalPrice);
  }

  const dailyRevenue = Array.from(revenueByDay.entries()).map(([date, revenue]) => ({
    date,
    revenue,
  }));

  return {
    totalOrders,
    totalRevenue,
    topSellingItems,
    ordersByStatus,
    dailyRevenue,
  };
}
