import { useEffect, useState, type ReactNode } from "react";
import { AuthContext } from "./authContext";
import type { User } from "@/types/users";
import { authService } from "@/services/auth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(
    () => !!sessionStorage.getItem("token"),
  );

  useEffect(() => {
    if (!sessionStorage.getItem("token")) return;
    authService
      .me()
      .then(setUser)
      .catch(() => sessionStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  async function login(phone: string, password: string) {
    const { accessToken } = await authService.login(phone, password);
    sessionStorage.setItem("token", accessToken);
    setUser(await authService.me());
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
