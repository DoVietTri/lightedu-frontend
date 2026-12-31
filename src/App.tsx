import { BrowserRouter, Route, Routes } from "react-router";
import { AuthProvider } from "@/auth/AuthProvider";
import { RequireAuth } from "@/auth/RequireAuth";
import { LoginPage } from "@/pages/LoginPage";
import HomePage from "./pages/HomePage";
import AdminLayout from "./layouts/AdminLayout";
import UsersPage from "./pages/UsersPage";
import { RoleEnum } from "./types/user";
import BranchesPage from "./pages/BranchesPage";
import SettingsPage from "./pages/SettingsPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<AdminLayout />}>
            <Route element={<RequireAuth />}>
              <Route path="/" element={<HomePage />} />
            </Route>
            <Route element={<RequireAuth roles={[RoleEnum.ADMIN]} />}>
              <Route path="/users" element={<UsersPage />} />
            </Route>
            <Route element={<RequireAuth roles={[RoleEnum.ADMIN]} />}>
              <Route path="/branches" element={<BranchesPage />} />
            </Route>

            <Route element={<RequireAuth roles={[RoleEnum.ADMIN]} />}>
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
