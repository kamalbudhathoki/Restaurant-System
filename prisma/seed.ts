// seed.ts - fills the database with sample data for testing
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@restaurant.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@restaurant.com",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  // Create staff user
  const staffPassword = await bcrypt.hash("staff123", 10);
  const staff = await prisma.user.upsert({
    where: { email: "staff@restaurant.com" },
    update: {},
    create: {
      name: "Staff User",
      email: "staff@restaurant.com",
      password: staffPassword,
      role: "STAFF",
    },
  });

  // Create menu items
  const menuItems = [
    { name: "Burger", description: "Classic beef burger", price: 12.99, category: "Main" },
    { name: "Pizza", description: "Margherita pizza", price: 14.99, category: "Main" },
    { name: "Pasta", description: "Spaghetti carbonara", price: 11.99, category: "Main" },
    { name: "Salad", description: "Caesar salad", price: 8.99, category: "Starter" },
    { name: "Coke", description: "Cold coca-cola", price: 2.99, category: "Drink" },
    { name: "Water", description: "Mineral water", price: 1.99, category: "Drink" },
    { name: "Cheesecake", description: "New York cheesecake", price: 6.99, category: "Dessert" },
    { name: "Ice Cream", description: "Vanilla ice cream", price: 4.99, category: "Dessert" },
  ];

  for (const item of menuItems) {
    const menuItem = await prisma.menuItem.upsert({
      where: { id: item.name.toLowerCase().replace(" ", "-") },
      update: {},
      create: {
        id: item.name.toLowerCase().replace(" ", "-"),
        ...item,
        inventory: {
          create: {
            // Give some items low stock to test alerts
            quantity: item.name === "Burger" ? 5 : item.name === "Pizza" ? 3 : 50,
            lowStockAlert: 10,
          },
        },
      },
    });
    console.log(`Created menu item: ${menuItem.name}`);
  }

  // Create some sample orders
  const burger = await prisma.menuItem.findFirst({ where: { name: "Burger" } });
  const coke = await prisma.menuItem.findFirst({ where: { name: "Coke" } });

  if (burger && coke) {
    await prisma.order.create({
      data: {
        tableNumber: 1,
        status: "SERVED",
        totalPrice: burger.price + coke.price,
        createdById: staff.id,
        items: {
          create: [
            { quantity: 1, price: burger.price, menuItemId: burger.id },
            { quantity: 1, price: coke.price, menuItemId: coke.id },
          ],
        },
      },
    });

    await prisma.order.create({
      data: {
        tableNumber: 2,
        status: "PREPARING",
        totalPrice: burger.price * 2,
        createdById: admin.id,
        items: {
          create: [{ quantity: 2, price: burger.price, menuItemId: burger.id }],
        },
      },
    });
  }

  console.log("Seeding complete!");
  console.log("Admin login: admin@restaurant.com / admin123");
  console.log("Staff login: staff@restaurant.com / staff123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
