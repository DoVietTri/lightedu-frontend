import { createContext, useContext } from "react";

export type Role = "ADMIN" | "STAFF" | "TEACHER" | "GUAARDIAN" | "STUDENT";

export type User = { id: string; fullName: string; phone: string; role: Role };
export type AuthValue = {
  user: User | null;
  loading: boolean;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth phải nằm trong AuthProvider");
  return value;
}
