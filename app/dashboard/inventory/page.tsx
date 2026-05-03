// Inventory page - view and update stock levels for all items

"use client";

import { useAuth } from "@/hooks/useAuth";
import { useInventory } from "@/hooks/useInventory";
import StockCard from "@/components/inventory/StockCard";
import Button from "@/components/ui/Button";
import { RefreshCw, AlertTriangle } from "lucide-react";
import Link from "next/link";

export default function InventoryPage() {
  const { token } = useAuth();
  const { inventory, isLoading, error, fetchInventory, updateStock } = useInventory(token);

  // Count how many items are low on stock
  const lowStockCount = inventory.filter((i) => i.quantity <= i.lowStockAlert).length;

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Inventory</h1>
          <p className="text-gray-500 text-sm mt-1">{inventory.length} items tracked</p>
        </div>
        <div className="flex gap-2">
          {lowStockCount > 0 && (
            <Link href="/dashboard/inventory/low-stock">
              <Button variant="danger" size="sm">
                <AlertTriangle size={14} className="mr-1" />
                {lowStockCount} Low Stock
              </Button>
            </Link>
          )}
          <Button variant="secondary" size="sm" onClick={() => fetchInventory()}>
            <RefreshCw size={14} className="mr-1" /> Refresh
          </Button>
        </div>
      </div>

      {/* Inventory grid */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
        </div>
      ) : error ? (
        <p className="text-red-500 text-center py-12">{error}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {inventory.map((item) => (
            <StockCard
              key={item.id}
              item={item}
              onUpdate={updateStock}
            />
          ))}
        </div>
      )}
    </div>
  );
}
