// Sidebar.tsx - the left navigation sidebar for the dashboard

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  BarChart2,
  Shield,
  LogOut,
  ChefHat,
} from "lucide-react";

// Navigation links - some are admin-only
const navLinks = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, adminOnly: false },
  { href: "/dashboard/orders", label: "Orders", icon: ShoppingCart, adminOnly: false },
  { href: "/dashboard/inventory", label: "Inventory", icon: Package, adminOnly: false },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart2, adminOnly: false },
  { href: "/dashboard/admin", label: "Admin Panel", icon: Shield, adminOnly: true },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, isAdmin, logout } = useAuth();

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <ChefHat size={24} className="text-orange-400" />
          <span className="font-bold text-lg">RestaurantOS</span>
        </div>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 p-4 space-y-1">
        {navLinks
          .filter((link) => !link.adminOnly || isAdmin) // hide admin links for staff
          .map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/");

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors
                  ${isActive
                    ? "bg-orange-500 text-white"
                    : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  }
                `}
              >
                <Icon size={18} />
                {link.label}
              </Link>
            );
          })}
      </nav>

      {/* User info and logout at the bottom */}
      <div className="p-4 border-t border-gray-700">
        <div className="mb-3">
          <p className="text-sm font-medium text-white">{user?.name}</p>
          <p className="text-xs text-gray-400">{user?.role}</p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors w-full"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  );
}
