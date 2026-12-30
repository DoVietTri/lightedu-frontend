import { useAuth } from "@/auth/auth-context";
import { Button } from "@base-ui/react/button";
import { Link } from "react-router";

const HomePage = () => {
  const { user, logout } = useAuth();
  return (
    <main className="grid gap-4 p-6">
      <h1 className="text-2xl font-semibold">Chào {user?.fullName}</h1>
      <p>Vai trò: {user?.role}</p>
      {user?.role === "admin" && (
        <Link to="/accounts" className="underline">
          Quản lý tài khoản
        </Link>
      )}
      <Button className="w-fit" onClick={logout}>
        Đăng xuất
      </Button>
    </main>
  );
};

export default HomePage;
