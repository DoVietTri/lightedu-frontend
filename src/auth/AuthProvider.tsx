import { useEffect, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import { AuthContext, type User } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(
    () => !!sessionStorage.getItem("token"),
  );

  useEffect(() => {
    if (!sessionStorage.getItem("token")) return;
    api<User>("/auth/me")
      .then(setUser)
      .catch(() => sessionStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  async function login(phone: string, password: string) {
    const { accessToken } = await api<{ accessToken: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ phone, password }),
    });
    sessionStorage.setItem("token", accessToken);
    setUser(await api<User>("/auth/me"));
  }

  function logout() {
    sessionStorage.removeItem("token");
    setUser(null);
  }

  return (
    <AuthContext value={{ user, loading, login, logout }}>
      {children}
    </AuthContext>
  );
}
