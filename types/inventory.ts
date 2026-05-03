// Types related to inventory and menu items

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  isAvailable: boolean;
  inventory?: Inventory;
}

export interface Inventory {
  id: string;
  quantity: number;
  lowStockAlert: number;
  updatedAt: string;
  menuItem: {
    id: string;
    name: string;
    category: string;
  };
}

// What we send when updating inventory
export interface UpdateInventoryInput {
  quantity: number;
  lowStockAlert?: number;
}
