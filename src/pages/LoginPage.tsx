import { useState, type SubmitEvent } from "react";
import { Navigate } from "react-router";
import { useAuth } from "@/auth/authContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getErrorMessages, type ApiError } from "@/lib/apiError";

export function LoginPage() {
  const { user, login } = useAuth();
  const [error, setError] = useState<string[]>([]);
  const [pending, setPending] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setError([]);
    setPending(true);
    try {
      await login({
        phone: String(data.get("phone")),
        password: String(data.get("password")),
      });
    } catch (err) {
      const error = err as ApiError;
      setError(getErrorMessages(error));
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-svh place-items-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Đăng nhập LightEdu</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="phone">Số điện thoại</Label>
              <Input
                id="phone"
                name="phone"
                inputMode="tel"
                autoComplete="username"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Mật khẩu</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </div>
            {error.length > 0 && (
              <div className="grid gap-1">
                {error.map((message, index) => (
                  <p role="alert" className="text-sm text-red-600" key={index}>
                    {message}
                  </p>
                ))}
              </div>
            )}
            <Button type="submit" disabled={pending}>
              {pending ? "Đang đăng nhập..." : "Đăng nhập"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
