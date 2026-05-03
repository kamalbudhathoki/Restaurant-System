// OrderCard.tsx - displays a single order in a card format

"use client";

import { Order, OrderStatus } from "@/types/order";
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";
import { ORDER_STATUSES } from "@/constants/roles";
import Button from "@/components/ui/Button";
import { useState } from "react";

interface OrderCardProps {
  order: Order;
  onStatusUpdate: (id: string, status: OrderStatus) => Promise<void>;
}

export default function OrderCard({ order, onStatusUpdate }: OrderCardProps) {
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (newStatus: OrderStatus) => {
    setIsUpdating(true);
    try {
      await onStatusUpdate(order.id, newStatus);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
      {/* Order header */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-800">Table #{order.tableNumber}</h3>
          <p className="text-xs text-gray-400 mt-0.5">{formatDate(order.createdAt)}</p>
        </div>
        {/* Status badge */}
        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
          {getStatusLabel(order.status)}
        </span>
      </div>

      {/* Order items list */}
      <div className="space-y-1 mb-3">
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between text-sm text-gray-600">
            <span>{item.menuItem.name} × {item.quantity}</span>
            <span>{formatCurrency(item.price * item.quantity)}</span>
          </div>
        ))}
      </div>

      {/* Total and created by */}
      <div className="border-t pt-3 flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400">By {order.createdBy.name}</p>
          <p className="font-semibold text-gray-800">{formatCurrency(order.totalPrice)}</p>
        </div>

        {/* Status update dropdown */}
        {order.status !== "SERVED" && order.status !== "CANCELLED" && (
          <select
            className="text-sm border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-orange-500"
            value={order.status}
            onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
            disabled={isUpdating}
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}
