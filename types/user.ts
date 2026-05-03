// Types related to users and authentication

export type Role = "ADMIN" | "STAFF";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

// What we store inside the JWT token
export interface JwtPayload {
  userId: string;
  email: string;
  role: Role;
}

// What the login API returns
export interface AuthResponse {
  token: string;
  user: User;
}
