// Analytics page - shows revenue, order stats, and top-selling items

"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { formatCurrency } from "@/lib/utils";
import { RevenueChart, OrderStatusChart } from "@/components/analytics/Chart";
import { TrendingUp, DollarSign, ShoppingCart, Star } from "lucide-react";

interface AnalyticsData {
  totalOrders: number;
  totalRevenue: number;
  topSellingItems: { name: string; count: number; revenue: number }[];
  ordersByStatus: { status: string; count: number }[];
  dailyRevenue: { date: string; revenue: number }[];
}

export default function AnalyticsPage() {
  const { token } = useAuth();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch("/api/analytics", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setIsLoading(false);
      });
  }, [token]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Analytics</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <SummaryCard
          title="Total Orders"
          value={String(data.totalOrders)}
          icon={<ShoppingCart size={20} className="text-blue-500" />}
          bg="bg-blue-50"
        />
        <SummaryCard
          title="Total Revenue"
          value={formatCurrency(data.totalRevenue)}
          icon={<DollarSign size={20} className="text-green-500" />}
          bg="bg-green-50"
        />
        <SummaryCard
          title="Top Item"
          value={data.topSellingItems[0]?.name ?? "N/A"}
          icon={<Star size={20} className="text-orange-500" />}
          bg="bg-orange-50"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Daily revenue chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp size={18} className="text-orange-500" />
            Revenue (Last 7 Days)
          </h2>
          {data.dailyRevenue.length > 0 ? (
            <RevenueChart data={data.dailyRevenue} />
          ) : (
            <p className="text-gray-400 text-sm text-center py-8">No revenue data yet</p>
          )}
        </div>

        {/* Order status pie chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Orders by Status</h2>
          {data.ordersByStatus.length > 0 ? (
            <OrderStatusChart data={data.ordersByStatus} />
          ) : (
            <p className="text-gray-400 text-sm text-center py-8">No orders yet</p>
          )}
        </div>
      </div>

      {/* Top selling items table */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-800 mb-4">Top Selling Items</h2>
        {data.topSellingItems.length === 0 ? (
          <p className="text-gray-400 text-sm">No sales data yet</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b">
                <th className="pb-2 font-medium">#</th>
                <th className="pb-2 font-medium">Item</th>
                <th className="pb-2 font-medium text-right">Units Sold</th>
                <th className="pb-2 font-medium text-right">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {data.topSellingItems.map((item, i) => (
                <tr key={item.name} className="border-b last:border-0">
                  <td className="py-3 text-gray-400">{i + 1}</td>
                  <td className="py-3 font-medium text-gray-700">{item.name}</td>
                  <td className="py-3 text-right text-gray-600">{item.count}</td>
                  <td className="py-3 text-right text-gray-800">{formatCurrency(item.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon,
  bg,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  bg: string;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className={`inline-flex p-2 rounded-lg ${bg} mb-3`}>{icon}</div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{title}</p>
    </div>
  );
}
