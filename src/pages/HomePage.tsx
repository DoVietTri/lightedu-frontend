import { useAuth } from "@/auth/auth-context";
import { Button } from "@base-ui/react/button";

const HomePage = () => {
  const { user, logout } = useAuth();
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Chào {user?.fullName}</h1>
      <p>Vai trò: {user?.role}</p>
      <Button className="w-fit" onClick={logout}>
        Đăng xuất
      </Button>
    </div>
  );
};

export default HomePage;
