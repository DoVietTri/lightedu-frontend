import { useEffect, useState, type ReactNode } from "react";
import { AuthContext } from "./authContext";
import type { UserData } from "@/types/user";
import { authService } from "@/services/auth";
import type { LoginPayload } from "@/types/auth";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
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

  async function login(payload: LoginPayload) {
    const { accessToken } = await authService.login(payload);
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
