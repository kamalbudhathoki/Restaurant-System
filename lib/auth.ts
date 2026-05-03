// auth.ts - helper functions for JWT token handling

import jwt from "jsonwebtoken";
import { JwtPayload } from "@/types/user";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";

// Create a JWT token for a user after login
export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" }); // token lasts 7 days
}

// Verify and decode a JWT token
export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JwtPayload;
  } catch {
    return null; // token is invalid or expired
  }
}

// Extract token from the Authorization header ("Bearer <token>")
export function extractToken(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  return authHeader.split(" ")[1];
}
