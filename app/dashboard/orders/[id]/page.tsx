// Order detail page - view and update a single order's status

"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Order, OrderStatus } from "@/types/order";
import { formatCurrency, formatDate, getStatusColor, getStatusLabel } from "@/lib/utils";
import { ORDER_STATUSES } from "@/constants/roles";
import Button from "@/components/ui/Button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>("PENDING");

  useEffect(() => {
    if (!token || !id) return;
    fetch(`/api/orders/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        setOrder(data);
        setSelectedStatus(data.status);
        setIsLoading(false);
      });
  }, [token, id]);

  const handleUpdateStatus = async () => {
    if (!token || !order) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: selectedStatus }),
      });
      const updated = await res.json();
      setOrder(updated);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    );
  }

  if (!order) return <p className="text-gray-500">Order not found</p>;

  return (
    <div className="max-w-lg">
      <Link
        href="/dashboard/orders"
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <ArrowLeft size={16} /> Back to Orders
      </Link>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Order Details</h1>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
          {getStatusLabel(order.status)}
        </span>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        {/* Order info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-400">Table</p>
            <p className="font-medium">#{order.tableNumber}</p>
          </div>
          <div>
            <p className="text-gray-400">Created by</p>
            <p className="font-medium">{order.createdBy.name}</p>
          </div>
          <div>
            <p className="text-gray-400">Created at</p>
            <p className="font-medium">{formatDate(order.createdAt)}</p>
          </div>
          <div>
            <p className="text-gray-400">Last updated</p>
            <p className="font-medium">{formatDate(order.updatedAt)}</p>
          </div>
        </div>

        {/* Items */}
        <div className="border-t pt-4">
          <p className="text-sm font-medium text-gray-700 mb-2">Items</p>
          <div className="space-y-2">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-gray-600">{item.menuItem.name} × {item.quantity}</span>
                <span className="text-gray-800">{formatCurrency(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t mt-3 pt-3 flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatCurrency(order.totalPrice)}</span>
          </div>
        </div>

        {/* Update status */}
        {order.status !== "SERVED" && order.status !== "CANCELLED" && (
          <div className="border-t pt-4">
            <p className="text-sm font-medium text-gray-700 mb-2">Update Status</p>
            <div className="flex gap-2">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
                className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
              <Button onClick={handleUpdateStatus} isLoading={isUpdating}>
                Update
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
