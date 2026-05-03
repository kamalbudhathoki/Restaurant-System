// OrderForm.tsx - form to create a new order

"use client";

import { useState, useEffect } from "react";
import { MenuItem } from "@/types/inventory";
import { CreateOrderInput } from "@/types/order";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { formatCurrency } from "@/lib/utils";
import { Plus, Minus, Trash2 } from "lucide-react";

interface OrderFormProps {
  token: string;
  onSubmit: (data: CreateOrderInput) => Promise<void>;
  onCancel: () => void;
}

interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
}

export default function OrderForm({ token, onSubmit, onCancel }: OrderFormProps) {
  const [tableNumber, setTableNumber] = useState("");
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fetch available menu items when the form loads
  useEffect(() => {
    fetch("/api/inventory?filter=menu", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then(setMenuItems)
      .catch(() => setError("Failed to load menu items"));
  }, [token]);

  // Add an item to the cart or increase its quantity
  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === item.id);
      if (existing) {
        return prev.map((c) =>
          c.menuItemId === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }];
    });
  };

  // Change quantity of a cart item
  const updateQuantity = (menuItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.menuItemId === menuItemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0) // remove if quantity reaches 0
    );
  };

  // Remove item from cart
  const removeFromCart = (menuItemId: string) => {
    setCart((prev) => prev.filter((c) => c.menuItemId !== menuItemId));
  };

  // Calculate total price
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableNumber || cart.length === 0) {
      setError("Please enter a table number and add at least one item");
      return;
    }
    setIsSubmitting(true);
    setError("");
    try {
      await onSubmit({
        tableNumber: parseInt(tableNumber),
        items: cart.map((c) => ({ menuItemId: c.menuItemId, quantity: c.quantity })),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Group menu items by category
  const categories = [...new Set(menuItems.map((m) => m.category))];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Table Number"
        type="number"
        min="1"
        value={tableNumber}
        onChange={(e) => setTableNumber(e.target.value)}
        placeholder="e.g. 5"
        required
      />

      {/* Menu items grouped by category */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Menu Items</p>
        <div className="max-h-48 overflow-y-auto space-y-3 border rounded-lg p-3">
          {categories.map((category) => (
            <div key={category}>
              <p className="text-xs font-semibold text-gray-400 uppercase mb-1">{category}</p>
              <div className="space-y-1">
                {menuItems
                  .filter((m) => m.category === category)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-gray-700">{item.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">{formatCurrency(item.price)}</span>
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="text-orange-500 hover:text-orange-600 font-medium text-xs px-2 py-0.5 border border-orange-300 rounded"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cart */}
      {cart.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Order Summary</p>
          <div className="space-y-2">
            {cart.map((item) => (
              <div key={item.menuItemId} className="flex items-center justify-between text-sm">
                <span className="text-gray-700 flex-1">{item.name}</span>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => updateQuantity(item.menuItemId, -1)}>
                    <Minus size={14} className="text-gray-500 hover:text-gray-700" />
                  </button>
                  <span className="w-6 text-center font-medium">{item.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(item.menuItemId, 1)}>
                    <Plus size={14} className="text-gray-500 hover:text-gray-700" />
                  </button>
                  <span className="w-16 text-right text-gray-600">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                  <button type="button" onClick={() => removeFromCart(item.menuItemId)}>
                    <Trash2 size={14} className="text-red-400 hover:text-red-600 ml-1" />
                  </button>
                </div>
              </div>
            ))}
            <div className="border-t pt-2 flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting} className="flex-1">
          Create Order
        </Button>
      </div>
    </form>
  );
}
