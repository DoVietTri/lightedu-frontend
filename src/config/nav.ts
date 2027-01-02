import { RoleEnum } from "@/types/user";
import {
  LayoutDashboard,
  Settings,
  Users,
  Houses,
  UserGroup,
  School,
  CalendarDays,
  Rocket,
  CircleDollarSign,
  type LucideIcon,
} from "lucide-react";
import { matchPath } from "react-router";

export type NavItem = {
  title: string;
  url?: string; // chỉ khai báo cho mục không có menu con
  icon?: LucideIcon; // nên có ở cấp 1
  children?: NavItem[];
  roles: RoleEnum[];
  subRoutes?: string[]; // trang con không hiện trên menu, dùng chung quyền
};

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    label: "Khu vực quản trị",
    items: [
      {
        title: "Tổng quan",
        url: "/",
        icon: LayoutDashboard,
        roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
      },
      {
        title: "Cán bộ & Giáo viên",
        icon: Users,
        roles: [RoleEnum.ADMIN],
        url: "/users",
      },
      {
        title: "Cơ sở & Phòng học",
        icon: Houses,
        roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
        url: "/branches",
      },
      {
        title: "Học viên & Phụ huynh",
        icon: UserGroup,
        roles: [RoleEnum.ADMIN, RoleEnum.STAFF],
        url: "/students",
      },
      {
        title: "Lớp học & Ghi danh",
        icon: School,
        roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
        url: "/classes",
      },
      {
        title: "Lịch học",
        icon: CalendarDays,
        roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
        children: [
          {
            title: "Danh sách",
            url: "/schedule",
            roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
          },
          {
            title: "Lịch",
            url: "/schedule-v2",
            roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
          },
        ],
      },
      {
        title: "Điểm danh",
        icon: Rocket,
        roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
        url: "/attendance",
        subRoutes: ["/attendance/:sessionId"],
      },
      {
        title: "Học phí",
        icon: CircleDollarSign,
        roles: [RoleEnum.ADMIN, RoleEnum.STAFF],
        url: "/invoices",
        subRoutes: ["/invoices/:id"],
      },
    ],
  },
  {
    label: "Hệ thống",
    items: [
      {
        title: "Cài đặt",
        url: "/settings",
        icon: Settings,
        roles: [RoleEnum.ADMIN],
      },
    ],
  },
];

export const ADMIN_PANEL_ROLES = [
  RoleEnum.ADMIN,
  RoleEnum.STAFF,
  RoleEnum.TEACHER,
]; // được vào trang quản trị

export const ADMIN_ONLY = [RoleEnum.ADMIN];

// Gộp mọi nhóm lại, dùng cho breadcrumb và route
export const navItems = navGroups.flatMap((group) => group.items);

// Đường đi từ cấp 1 đến trang hiện tại, vd: [Đơn hàng, Đổi trả, Chờ duyệt]
export function findTrail(path: string, items = navItems): NavItem[] {
  for (const item of items) {
    const patterns = item.url ? [item.url, ...(item.subRoutes ?? [])] : [];
    if (patterns.some((pattern) => matchPath(pattern, path))) return [item];
    const trail = findTrail(path, item.children ?? []);
    if (trail.length) return [item, ...trail];
  }
  return [];
}

// Tất cả mục có url, dùng để tạo route
export function flattenNav(items = navItems): NavItem[] {
  return items.flatMap((i) => (i.children ? flattenNav(i.children) : [i]));
}

export function canAccess(url: string, role: RoleEnum) {
  const trail = findTrail(url);
  // con thừa hưởng giới hạn của cha
  return (
    trail.length > 0 && trail.every((i) => !i.roles || i.roles.includes(role))
  );
}

export function filterNav(items: NavItem[], role: RoleEnum): NavItem[] {
  return items
    .filter((i) => !i.roles || i.roles.includes(role))
    .map((i) =>
      i.children ? { ...i, children: filterNav(i.children, role) } : i,
    )
    .filter((i) => !i.children || i.children.length > 0);
}
