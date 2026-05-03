// Orders page - view all orders and update their status

"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useOrders } from "@/hooks/useOrders";
import { OrderStatus } from "@/types/order";
import OrderCard from "@/components/orders/OrderCard";
import OrderForm from "@/components/orders/OrderForm";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { Plus, RefreshCw } from "lucide-react";
import { ORDER_STATUSES } from "@/constants/roles";

export default function OrdersPage() {
  const { token } = useAuth();
  const { orders, isLoading, error, fetchOrders, createOrder, updateStatus } = useOrders(token);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Filter orders by selected status
  const filteredOrders = statusFilter === "ALL"
    ? orders
    : orders.filter((o) => o.status === statusFilter);

  const handleCreateOrder = async (data: Parameters<typeof createOrder>[0]) => {
    await createOrder(data);
    setIsModalOpen(false);
  };

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Orders</h1>
          <p className="text-gray-500 text-sm mt-1">{orders.length} total orders</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={fetchOrders}>
            <RefreshCw size={14} className="mr-1" /> Refresh
          </Button>
          <Button size="sm" onClick={() => setIsModalOpen(true)}>
            <Plus size={14} className="mr-1" /> New Order
          </Button>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <FilterTab label="All" value="ALL" current={statusFilter} onClick={setStatusFilter} />
        {ORDER_STATUSES.map((s) => (
          <FilterTab key={s.value} label={s.label} value={s.value} current={statusFilter} onClick={setStatusFilter} />
        ))}
      </div>

      {/* Orders grid */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
        </div>
      ) : error ? (
        <p className="text-red-500 text-center py-12">{error}</p>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p>No orders found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} onStatusUpdate={updateStatus} />
          ))}
        </div>
      )}

      {/* Create order modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New Order">
        {token && (
          <OrderForm
            token={token}
            onSubmit={handleCreateOrder}
            onCancel={() => setIsModalOpen(false)}
          />
        )}
      </Modal>
    </div>
  );
}

// Filter tab button
function FilterTab({
  label,
  value,
  current,
  onClick,
}: {
  label: string;
  value: string;
  current: string;
  onClick: (v: string) => void;
}) {
  return (
    <button
      onClick={() => onClick(value)}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
        current === value
          ? "bg-orange-500 text-white"
          : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
      }`}
    >
      {label}
    </button>
  );
}
