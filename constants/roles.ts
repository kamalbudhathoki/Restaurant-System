// Role constants used throughout the app

export const ROLES = {
  ADMIN: "ADMIN",
  STAFF: "STAFF",
} as const;

// Order status options with display labels and colors
export const ORDER_STATUSES = [
  { value: "PENDING", label: "Pending", color: "bg-yellow-100 text-yellow-800" },
  { value: "PREPARING", label: "Preparing", color: "bg-blue-100 text-blue-800" },
  { value: "READY", label: "Ready", color: "bg-green-100 text-green-800" },
  { value: "SERVED", label: "Served", color: "bg-gray-100 text-gray-800" },
  { value: "CANCELLED", label: "Cancelled", color: "bg-red-100 text-red-800" },
] as const;

// Menu categories
export const MENU_CATEGORIES = ["Main", "Starter", "Drink", "Dessert"] as const;
