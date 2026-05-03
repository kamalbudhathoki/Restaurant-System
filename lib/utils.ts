// Utility/helper functions used across the app

import { ORDER_STATUSES } from "@/constants/roles";

// Format a number as currency (e.g. 12.5 -> "$12.50")
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

// Format a date string to a readable format
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Get the color class for an order status badge
export function getStatusColor(status: string): string {
  const found = ORDER_STATUSES.find((s) => s.value === status);
  return found?.color ?? "bg-gray-100 text-gray-800";
}

// Get the label for an order status
export function getStatusLabel(status: string): string {
  const found = ORDER_STATUSES.find((s) => s.value === status);
  return found?.label ?? status;
}

// Check if stock is low
export function isLowStock(quantity: number, lowStockAlert: number): boolean {
  return quantity <= lowStockAlert;
}
