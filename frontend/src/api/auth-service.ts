import { client } from "./client";
import type { LoginResponse, User } from "../types/user";

// POST /auth/register  → 201 { _id, name, email }
export async function register(name: string, email: string, password: string): Promise<User> {
  const { data } = await client.post<User>("/auth/register", { name, email, password });
  return data;
}

// POST /auth/login  → 200 { token, user }
export async function login(email: string, password: string): Promise<LoginResponse> {
  const { data } = await client.post<LoginResponse>("/auth/login", { email, password });
  return data;
}

// GET /auth/me  (token interceptor'dan gelir) → 200 { _id, name, email }
export async function getCurrentUser(): Promise<User> {
  const { data } = await client.get<User>("/auth/me");
  return data;
}
