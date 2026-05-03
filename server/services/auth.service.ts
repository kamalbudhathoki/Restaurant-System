// auth.service.ts - handles login and register business logic

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { signToken } from "@/lib/auth";

// Register a new user
export async function registerUser(
  name: string,
  email: string,
  password: string,
  role: string = "STAFF"
) {
  // Check if email is already taken
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error("Email already in use");
  }

  // Hash the password before saving (never store plain text passwords!)
  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { name, email, password: hashedPassword, role },
  });

  // Create a token so the user is logged in right after registering
  const token = signToken({ userId: user.id, email: user.email, role: user.role as "ADMIN" | "STAFF" });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
}

// Login an existing user
export async function loginUser(email: string, password: string) {
  // Find user by email
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Compare the provided password with the stored hash
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    throw new Error("Invalid email or password");
  }

  // Create and return a JWT token
  const token = signToken({ userId: user.id, email: user.email, role: user.role as "ADMIN" | "STAFF" });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
}
