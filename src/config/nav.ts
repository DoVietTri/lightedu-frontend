import { RoleEnum } from "@/types/user";
import {
  LayoutDashboard,
  Settings,
  Users,
  Houses,
  UserGroup,
  School,
  CalendarDays,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  url?: string; // chỉ khai báo cho mục không có menu con
  icon?: LucideIcon; // nên có ở cấp 1
  children?: NavItem[];
  roles: RoleEnum[];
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
        children: [
          { title: "Danh sách", url: "/users", roles: [RoleEnum.ADMIN] },
        ],
      },
      {
        title: "Cơ sở & Phòng học",
        icon: Houses,
        roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
        children: [
          {
            title: "Danh sách",
            url: "/branches",
            roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
          },
        ],
      },
      {
        title: "Học viên & Phụ huynh",
        icon: UserGroup,
        roles: [RoleEnum.ADMIN, RoleEnum.STAFF],
        children: [
          {
            title: "Danh sách",
            url: "/students",
            roles: [RoleEnum.ADMIN, RoleEnum.STAFF],
          },
        ],
      },
      {
        title: "Lớp học & Ghi danh",
        icon: School,
        roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
        children: [
          {
            title: "Danh sách",
            url: "/classes",
            roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
          },
        ],
      },
      {
        title: "Lịch học",
        icon: CalendarDays,
        roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
        children: [
          {
            title: "Dạng danh sách",
            url: "/schedule",
            roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
          },
          {
            title: "Dạng lịch",
            url: "/schedule-v2",
            roles: [RoleEnum.ADMIN, RoleEnum.STAFF, RoleEnum.TEACHER],
          },
        ],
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
    if (item.url === path) return [item];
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
