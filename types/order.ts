// Types related to orders

export type OrderStatus = "PENDING" | "PREPARING" | "READY" | "SERVED" | "CANCELLED";

export interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  menuItem: {
    id: string;
    name: string;
    category: string;
  };
}

export interface Order {
  id: string;
  tableNumber: number;
  status: OrderStatus;
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
  createdBy: {
    id: string;
    name: string;
  };
  items: OrderItem[];
}

// What we send when creating a new order
export interface CreateOrderInput {
  tableNumber: number;
  items: {
    menuItemId: string;
    quantity: number;
  }[];
}
