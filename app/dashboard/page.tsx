// Dashboard home page - shows a quick summary of key stats

"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import { ShoppingCart, DollarSign, AlertTriangle, TrendingUp } from "lucide-react";
import Link from "next/link";

interface Stats {
  totalOrders: number;
  totalRevenue: number;
  topSellingItems: { name: string; count: number }[];
  ordersByStatus: { status: string; count: number }[];
}

export default function DashboardPage() {
  const { token, user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [lowStockCount, setLowStockCount] = useState(0);

  useEffect(() => {
    if (!token) return;

    const headers = { Authorization: `Bearer ${token}` };

    // Fetch analytics and low stock count in parallel
    Promise.all([
      fetch("/api/analytics", { headers }).then((r) => r.json()),
      fetch("/api/inventory?filter=low-stock", { headers }).then((r) => r.json()),
    ]).then(([analyticsData, lowStockData]) => {
      setStats(analyticsData);
      setLowStockCount(Array.isArray(lowStockData) ? lowStockData.length : 0);
    });
  }, [token]);

  // Get count of pending orders
  const pendingOrders = stats?.ordersByStatus.find((s) => s.status === "PENDING")?.count ?? 0;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">
          Good day, {user?.name} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here&apos;s what&apos;s happening today</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Orders"
          value={String(stats?.totalOrders ?? 0)}
          icon={<ShoppingCart size={20} className="text-blue-500" />}
          bg="bg-blue-50"
          href="/dashboard/orders"
        />
        <StatCard
          title="Total Revenue"
          value={formatCurrency(stats?.totalRevenue ?? 0)}
          icon={<DollarSign size={20} className="text-green-500" />}
          bg="bg-green-50"
          href="/dashboard/analytics"
        />
        <StatCard
          title="Pending Orders"
          value={String(pendingOrders)}
          icon={<TrendingUp size={20} className="text-orange-500" />}
          bg="bg-orange-50"
          href="/dashboard/orders"
        />
        <StatCard
          title="Low Stock Items"
          value={String(lowStockCount)}
          icon={<AlertTriangle size={20} className="text-red-500" />}
          bg="bg-red-50"
          href="/dashboard/inventory/low-stock"
        />
      </div>

      {/* Top selling items */}
      {stats?.topSellingItems && stats.topSellingItems.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Top Selling Items</h2>
          <div className="space-y-3">
            {stats.topSellingItems.map((item, i) => (
              <div key={item.name} className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-400 w-5">{i + 1}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{item.name}</span>
                    <span className="text-gray-500">{item.count} sold</span>
                  </div>
                  {/* Progress bar */}
                  <div className="h-1.5 bg-gray-100 rounded-full">
                    <div
                      className="h-1.5 bg-orange-400 rounded-full"
                      style={{
                        width: `${(item.count / (stats.topSellingItems[0]?.count || 1)) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Small reusable stat card component
function StatCard({
  title,
  value,
  icon,
  bg,
  href,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  bg: string;
  href: string;
}) {
  return (
    <Link href={href}>
      <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow cursor-pointer">
        <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}>{icon}</div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-sm text-gray-500 mt-0.5">{title}</p>
      </div>
    </Link>
  );
}
