import { BrowserRouter, Route, Routes } from "react-router";
import { AuthProvider } from "@/auth/AuthProvider";
import { RequireAuth } from "@/auth/RequireAuth";
import { LoginPage } from "@/pages/LoginPage";
import HomePage from "./pages/HomePage";
import AdminLayout from "./layouts/AdminLayout";
import UsersPage from "./pages/UsersPage";
import BranchesPage from "./pages/BranchesPage";
import SettingsPage from "./pages/SettingsPage";
import type { ReactNode } from "react";
import { ADMIN_PANEL_ROLES, canAccess, flattenNav } from "./config/nav";
import StudentsPage from "./pages/StudentsPage";
import ClassesPage from "./pages/ClassesPage";
import SchedulePage from "./pages/SchedulePage";
import SchedulePageV2 from "./pages/SchedulePageV2";
import AttendancesPage from "./pages/AttendancesPage";
import AttendanceSheetPage from "./pages/AttendanceSheetPage";
import InvoicesPage from "./pages/InvoicesPage";
import InvoiceDetailPage from "./pages/InvoiceDetailPage";

const pages: Record<string, ReactNode> = {
  "/": <HomePage />,
  "/users": <UsersPage />,
  "/branches": <BranchesPage />,
  "/settings": <SettingsPage />,
  "/students": <StudentsPage />,
  "/classes": <ClassesPage />,
  "/schedule": <SchedulePage />,
  "/schedule-v2": <SchedulePageV2 />,
  "/attendance": <AttendancesPage />,
  "/attendance/:sessionId": <AttendanceSheetPage />,
  "/invoices": <InvoicesPage />,
  "/invoices/:id": <InvoiceDetailPage />,
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<RequireAuth roles={ADMIN_PANEL_ROLES} />}>
            <Route element={<AdminLayout />}>
              {flattenNav().map(({ url, subRoutes = [] }) => (
                <Route
                  key={url}
                  element={
                    <RequireAuth
                      roles={ADMIN_PANEL_ROLES.filter((r) =>
                        canAccess(url!, r),
                      )}
                    />
                  }
                >
                  {[url!, ...subRoutes].map((path) => (
                    <Route key={path} path={path} element={pages[path]} />
                  ))}
                </Route>
              ))}
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
