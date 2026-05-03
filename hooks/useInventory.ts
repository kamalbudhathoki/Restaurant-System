// useInventory.ts - fetches and manages inventory data

"use client";

import { useState, useEffect, useCallback } from "react";
import { Inventory, UpdateInventoryInput } from "@/types/inventory";

export function useInventory(token: string | null) {
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  // Fetch all inventory items
  const fetchInventory = useCallback(async (filter?: "low-stock") => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const url = filter ? `/api/inventory?filter=${filter}` : "/api/inventory";
      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error("Failed to fetch inventory");
      const data = await res.json();
      setInventory(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    fetchInventory();
  }, [fetchInventory]);

  // Update stock quantity for an item
  const updateStock = async (id: string, data: UpdateInventoryInput) => {
    const res = await fetch(`/api/inventory/${id}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to update inventory");
    }
    const updated = await res.json();
    // Update the item in the local list
    setInventory((prev) => prev.map((i) => (i.id === id ? updated : i)));
    return updated;
  };

  return { inventory, isLoading, error, fetchInventory, updateStock };
}
