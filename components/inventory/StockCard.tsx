// StockCard.tsx - displays a single inventory item with stock level

"use client";

import { useState } from "react";
import { Inventory } from "@/types/inventory";
import { isLowStock, formatCurrency } from "@/lib/utils";
import { AlertTriangle, Package } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

interface StockCardProps {
  item: Inventory;
  onUpdate: (id: string, quantity: number, lowStockAlert: number) => Promise<void>;
}

export default function StockCard({ item, onUpdate }: StockCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [quantity, setQuantity] = useState(String(item.quantity));
  const [alertLevel, setAlertLevel] = useState(String(item.lowStockAlert));
  const [isSaving, setIsSaving] = useState(false);

  const low = isLowStock(item.quantity, item.lowStockAlert);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdate(item.id, parseInt(quantity), parseInt(alertLevel));
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className={`bg-white rounded-xl border p-4 shadow-sm ${low ? "border-red-300" : "border-gray-200"}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <Package size={16} className="text-gray-400" />
          <div>
            <h3 className="font-medium text-gray-800">{item.menuItem.name}</h3>
            <p className="text-xs text-gray-400">{item.menuItem.category}</p>
          </div>
        </div>
        {/* Low stock warning badge */}
        {low && (
          <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-full">
            <AlertTriangle size={12} />
            Low Stock
          </span>
        )}
      </div>

      {/* Stock info */}
      {isEditing ? (
        <div className="space-y-2">
          <Input
            label="Quantity"
            type="number"
            min="0"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
          <Input
            label="Alert when below"
            type="number"
            min="0"
            value={alertLevel}
            onChange={(e) => setAlertLevel(e.target.value)}
          />
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setIsEditing(false)} className="flex-1">
              Cancel
            </Button>
            <Button size="sm" isLoading={isSaving} onClick={handleSave} className="flex-1">
              Save
            </Button>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-500">In stock</span>
            <span className={`font-semibold ${low ? "text-red-600" : "text-gray-800"}`}>
              {item.quantity} units
            </span>
          </div>
          <div className="flex justify-between text-sm mb-3">
            <span className="text-gray-500">Alert level</span>
            <span className="text-gray-600">{item.lowStockAlert} units</span>
          </div>
          <Button size="sm" variant="secondary" onClick={() => setIsEditing(true)} className="w-full">
            Update Stock
          </Button>
        </div>
      )}
    </div>
  );
}
