// Create order page - standalone page version of the order form

"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useOrders } from "@/hooks/useOrders";
import OrderForm from "@/components/orders/OrderForm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CreateOrderPage() {
  const router = useRouter();
  const { token } = useAuth();
  const { createOrder } = useOrders(token);

  const handleSubmit = async (data: Parameters<typeof createOrder>[0]) => {
    await createOrder(data);
    router.push("/dashboard/orders");
  };

  return (
    <div className="max-w-lg">
      <Link
        href="/dashboard/orders"
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6"
      >
        <ArrowLeft size={16} /> Back to Orders
      </Link>

      <h1 className="text-2xl font-bold text-gray-800 mb-6">Create New Order</h1>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {token && (
          <OrderForm
            token={token}
            onSubmit={handleSubmit}
            onCancel={() => router.push("/dashboard/orders")}
          />
        )}
      </div>
    </div>
  );
}
