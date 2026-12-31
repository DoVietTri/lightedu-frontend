import { api } from "@/lib/api";
import type { User } from "@/types/users";

export const authService = {
  login: (phone: string, password: string) =>
    api<{ accessToken: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ phone, password }),
    }),
  me: () => api<User>("/auth/me"),
};
