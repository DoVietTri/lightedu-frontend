import { useAuth } from "@/auth/authContext";
import { ROLES } from "@/types/user";

const HomePage = () => {
  const { user } = useAuth();
  return (
    <div className="grid gap-4">
      <h1 className="text-2xl font-semibold">Chào {user?.fullName}</h1>
      {user?.phone && <p>Số điện thoại: {user.phone}</p>}
      {user?.role && <p>Vai trò: {ROLES[user?.role]}</p>}
    </div>
  );
};

export default HomePage;
