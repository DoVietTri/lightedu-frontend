import {
  LayoutDashboard,
  Settings,
  Users,
  Houses,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  url?: string; // chỉ khai báo cho mục không có menu con
  icon?: LucideIcon; // nên có ở cấp 1
  children?: NavItem[];
};

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  {
    label: "Khu vực quản trị",
    items: [
      { title: "Tổng quan", url: "/", icon: LayoutDashboard },
      {
        title: "Cán bộ & Giáo viên",
        icon: Users,
        children: [{ title: "Danh sách", url: "/users" }],
      },
      {
        title: "Cơ sở & Vật chất",
        icon: Houses,
        children: [{ title: "Danh sách", url: "/branches" }],
      },
    ],
  },
  {
    label: "Hệ thống",
    items: [{ title: "Cài đặt", url: "/settings", icon: Settings }],
  },
];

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
