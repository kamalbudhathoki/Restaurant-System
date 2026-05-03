// Low stock page - shows only items that need restocking

"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Inventory } from "@/types/inventory";
import StockCard from "@/components/inventory/StockCard";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function LowStockPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<Inventory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLowStock = async () => {
    if (!token) return;
    setIsLoading(true);
    const res = await fetch("/api/inventory?filter=low-stock", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setItems(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchLowStock();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleUpdate = async (id: string, quantity: number, lowStockAlert: number) => {
    await fetch(`/api/inventory/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ quantity, lowStockAlert }),
    });
    // Refresh the list after updating
    await fetchLowStock();
  };

  return (
    <div>
      <Link
        href="/dashboard/inventory"
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <ArrowLeft size={16} /> Back to Inventory
      </Link>

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-red-50 rounded-lg">
          <AlertTriangle size={20} className="text-red-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Low Stock Alerts</h1>
          <p className="text-gray-500 text-sm">{items.length} items need restocking</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-green-600 font-medium">All items are well stocked!</p>
          <p className="text-gray-400 text-sm mt-1">No items below their alert threshold</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {items.map((item) => (
            <StockCard key={item.id} item={item} onUpdate={handleUpdate} />
          ))}
        </div>
      )}
    </div>
  );
}
