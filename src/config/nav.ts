import {
  LayoutDashboard,
  Settings,
  ShoppingCart,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  url?: string; // chỉ khai báo cho mục không có menu con
  icon?: LucideIcon; // nên có ở cấp 1
  children?: NavItem[];
};

export const navItems: NavItem[] = [
  { title: "Tổng quan", url: "/", icon: LayoutDashboard },
  // {
  //   title: "Người dùng",
  //   icon: Users,
  //   children: [
  //     { title: "Danh sách", url: "/users" },
  //     { title: "Vai trò", url: "/users/roles" },
  //   ],
  // },
  // {
  //   title: "Đơn hàng",
  //   icon: ShoppingCart,
  //   children: [
  //     { title: "Tất cả đơn", url: "/orders" },
  //     {
  //       title: "Đổi trả",
  //       children: [
  //         { title: "Chờ duyệt", url: "/orders/returns/pending" },
  //         { title: "Đã xử lý", url: "/orders/returns/done" },
  //       ],
  //     },
  //   ],
  // },
  // { title: "Cài đặt", url: "/settings", icon: Settings },
];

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
