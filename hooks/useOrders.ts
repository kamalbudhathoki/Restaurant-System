// useOrders.ts - fetches and manages orders data

"use client";

import { useState, useEffect, useCallback } from "react";
import { Order, CreateOrderInput, OrderStatus } from "@/types/order";

export function useOrders(token: string | null) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Helper to build headers with the auth token
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // Fetch all orders from the API
  const fetchOrders = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", { headers });
      if (!res.ok) throw new Error("Failed to fetch orders");
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Auto-fetch when the hook is first used
  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Create a new order
  const createOrder = async (data: CreateOrderInput) => {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to create order");
    }
    const newOrder = await res.json();
    setOrders((prev) => [newOrder, ...prev]); // add to top of list
    return newOrder;
  };

  // Update an order's status
  const updateStatus = async (id: string, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update order");
    }
    const updated = await res.json();
    // Replace the old order in the list with the updated one
    setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
    return updated;
  };

  return { orders, isLoading, error, fetchOrders, createOrder, updateStatus };
}
