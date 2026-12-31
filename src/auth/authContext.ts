import type { LoginPayload } from "@/types/auth";
import type { UserData } from "@/types/user";
import { createContext, useContext } from "react";

export type AuthValue = {
  user: UserData | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth phải nằm trong AuthProvider");
  return value;
}
