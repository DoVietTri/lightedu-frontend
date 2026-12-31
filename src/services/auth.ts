import { api } from "@/lib/api";
import type { LoginData, LoginPayload } from "@/types/auth";
import type { UserData } from "@/types/user";

export const authService = {
  login: (payload: LoginPayload) =>
    api<LoginData>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  me: () => api<UserData>("/auth/me"),
};
